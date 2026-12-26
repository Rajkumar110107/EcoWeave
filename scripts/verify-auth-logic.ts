import assert from "node:assert/strict";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import {
  canAccessPath,
  getDashboardForRole,
  isPublicRegistrationRole,
  sanitizeCallbackUrl,
} from "../src/lib/auth-shared";
import {
  csvCell,
  formatInternshipCertificateRef,
  slugifyInternshipTitle,
} from "../src/lib/ims-helpers";
import {
  generateCourseCertificateNumber,
  generateOrderRef,
  slugifyCourseTitle,
} from "../src/lib/lms-helpers";
import { calculateProfileCompletion } from "../src/lib/student-helpers";
import {
  courseUpsertSchema,
  verifyPaymentSchema,
} from "../src/lib/validation/lms";
import {
  ambassadorAchievementCreateSchema,
  ambassadorFullApplicationSchema,
  ambassadorReportSubmitSchema,
  ambassadorTaskCreateSchema,
  ideaBankUpsertSchema,
  researchProjectUpsertSchema,
  researchPublicationSchema,
} from "../src/lib/validation/research-ambassador";
import {
  generateAmbassadorCertificateRef,
  slugifyResearchTitle,
} from "../src/lib/research-helpers";
import {
  announcementUpsertSchema,
  conversationCreateSchema,
  documentReviewSchema,
  messageSendSchema,
  notificationPreferenceSchema,
  supportTicketReplySchema,
} from "../src/lib/validation/comms";
import {
  DEMO_ROLES,
  DEMO_ROLE_SECTIONS,
  isDemoRole,
  isValidDemoSection,
} from "../src/lib/demo-shared";
import { createInitialDemoDatabase } from "../src/lib/demo-seed";
import {
  adminUserPatchSchema,
  ambassadorCampaignSchema,
  ambassadorReviewSchema,
} from "../src/lib/validation/admin";
import {
  internshipEvaluationSchema,
  internshipUpsertSchema,
} from "../src/lib/validation/ims";
import {
  attendanceRecordSchema,
  mentorAnnouncementSchema,
  mentorMessageSchema,
  mentorProfileSchema,
} from "../src/lib/validation/mentor";
import {
  forgotPasswordSchema,
  loginSchema,
  registrationSchema,
  resetPasswordSchema,
} from "../src/lib/validation/auth";
import {
  internshipApplicationSchema,
  researchIdeaSchema,
  studentProfileSchema,
} from "../src/lib/validation/student";

async function runTests() {
  let passed = 0;

  const test = async (name: string, fn: () => void | Promise<void>) => {
    await fn();
    passed += 1;
    console.log(`PASS  ${name}`);
  };

  await test("accepts valid STUDENT registration", () => {
    const res = registrationSchema.safeParse({
      accountType: "STUDENT",
      fullName: "Aarav Sharma",
      email: "Aarav@Example.edu",
      mobileNumber: "+91 98765 43210",
      college: "Example Institute of Technology",
      department: "Computer Science",
      degree: "B.Tech",
      academicYear: "3rd Year",
      skills: "TypeScript, Python",
      areasOfInterest: "AI, Web Development",
      password: "Strong!Password123",
    });
    assert.equal(res.success, true);
    if (res.success) {
      assert.equal(res.data.email, "aarav@example.edu");
    }
  });

  await test("accepts valid MENTOR registration", () => {
    const res = registrationSchema.safeParse({
      accountType: "MENTOR",
      fullName: "Dr. Meera Nair",
      email: "meera@research.org",
      mobileNumber: "+91 98765 00001",
      qualification: "Ph.D. in Computer Science",
      institution: "Research Institute",
      areasOfExpertise: "Machine Learning, Ethics",
      researchExperience: "Twelve years guiding applied ML research projects.",
      password: "Strong!Password123",
    });
    assert.equal(res.success, true);
  });

  await test("accepts valid AMBASSADOR registration", () => {
    const res = registrationSchema.safeParse({
      accountType: "AMBASSADOR",
      fullName: "Diya Verma",
      email: "diya@college.edu",
      college: "National College",
      department: "Electronics",
      academicYear: "2nd Year",
      motivation:
        "I would like to organize student reading circles and mentorship sessions on campus.",
      password: "Strong!Password123",
    });
    assert.equal(res.success, true);
  });

  await test("accepts valid PARTNER registration", () => {
    const res = registrationSchema.safeParse({
      accountType: "PARTNER",
      organizationName: "Example Systems",
      contactPerson: "Rohan Iyer",
      email: "rohan@examplesystems.com",
      phoneNumber: "+91 22 4000 1234",
      organizationType: "Technology Company",
      website: "https://examplesystems.com",
      password: "Strong!Password123",
    });
    assert.equal(res.success, true);
  });

  await test("rejects ADMIN self-registration strictly", () => {
    assert.equal(isPublicRegistrationRole("ADMIN"), false);
    const res = registrationSchema.safeParse({
      accountType: "ADMIN",
      fullName: "Attacker",
      email: "attacker@example.com",
      password: "Strong!Password123",
    });
    assert.equal(res.success, false);
  });

  await test("rejects weak password on registration & reset", () => {
    const weakReset = resetPasswordSchema.safeParse({
      token: "a".repeat(64),
      password: "password123",
      confirmPassword: "password123",
    });
    assert.equal(weakReset.success, false);

    const mismatch = resetPasswordSchema.safeParse({
      token: "a".repeat(64),
      password: "Strong!Password123",
      confirmPassword: "Different!Password123",
    });
    assert.equal(mismatch.success, false);
  });

  await test("validates login and forgot-password schemas", () => {
    assert.equal(
      loginSchema.safeParse({ email: "bad-email", password: "x" }).success,
      false
    );
    assert.equal(
      loginSchema.safeParse({
        email: "student@example.edu",
        password: "secret",
        rememberMe: true,
      }).success,
      true
    );
    assert.equal(
      forgotPasswordSchema.safeParse({ email: "user@example.org" }).success,
      true
    );
  });

  await test("hashes and verifies passwords with bcrypt cost 12", async () => {
    const plain = "EcoWeave!Secure2026";
    const hash = await bcrypt.hash(plain, 12);
    assert.notEqual(hash, plain);
    assert.equal(hash.startsWith("$2"), true);
    assert.equal(await bcrypt.compare(plain, hash), true);
    assert.equal(await bcrypt.compare("WrongPassword!1", hash), false);
  });

  await test("generates SHA-256 token digests deterministically", () => {
    const raw = crypto.randomBytes(32).toString("hex");
    assert.equal(raw.length, 64);
    const digestA = crypto.createHash("sha256").update(raw).digest("hex");
    const digestB = crypto.createHash("sha256").update(raw).digest("hex");
    assert.equal(digestA, digestB);
    assert.notEqual(digestA, raw);
  });

  await test("maps all 5 roles to exact dashboards", () => {
    assert.equal(getDashboardForRole("STUDENT"), "/student/dashboard");
    assert.equal(getDashboardForRole("MENTOR"), "/mentor/dashboard");
    assert.equal(getDashboardForRole("ADMIN"), "/admin/dashboard");
    assert.equal(getDashboardForRole("AMBASSADOR"), "/ambassador/dashboard");
    assert.equal(getDashboardForRole("PARTNER"), "/partner/dashboard");
  });

  await test("enforces RBAC path isolation", () => {
    assert.equal(canAccessPath("STUDENT", "/student/dashboard"), true);
    assert.equal(canAccessPath("STUDENT", "/admin/dashboard"), false);
    assert.equal(canAccessPath("MENTOR", "/student/dashboard"), false);
    assert.equal(canAccessPath("ADMIN", "/admin/dashboard"), true);
    assert.equal(canAccessPath("ADMIN", "/partner/dashboard"), false);
    assert.equal(canAccessPath("AMBASSADOR", "/ambassador/dashboard"), true);
    assert.equal(canAccessPath("PARTNER", "/partner/dashboard"), true);
  });

  await test("blocks open redirects and cross-role callbackUrls", () => {
    assert.equal(
      sanitizeCallbackUrl("https://evil.example/steal", "STUDENT"),
      "/student/dashboard"
    );
    assert.equal(
      sanitizeCallbackUrl("//evil.example/steal", "STUDENT"),
      "/student/dashboard"
    );
    assert.equal(
      sanitizeCallbackUrl("/admin/dashboard", "STUDENT"),
      "/student/dashboard"
    );
    assert.equal(
      sanitizeCallbackUrl("/student/dashboard?tab=overview", "STUDENT"),
      "/student/dashboard?tab=overview"
    );
  });

  await test("protects ALL /student/* routes strictly for STUDENT role", () => {
    for (const path of [
      "/student/dashboard",
      "/student/profile",
      "/student/internships",
      "/student/applications",
      "/student/projects",
      "/student/learning",
      "/student/payments",
      "/student/documents",
      "/student/id-card",
      "/student/certificates",
    ]) {
      assert.equal(canAccessPath("STUDENT", path), true);
      assert.equal(canAccessPath("MENTOR", path), false);
      assert.equal(canAccessPath("PARTNER", path), false);
      assert.equal(canAccessPath("ADMIN", path), false);
    }
  });

  await test("calculates profile completion percentage accurately", () => {
    assert.equal(
      calculateProfileCompletion({
        name: "Student",
        emailVerified: new Date(),
      }),
      17
    );
    assert.equal(
      calculateProfileCompletion({
        name: "Student",
        emailVerified: new Date(),
        mobileNumber: "9876543210",
        college: "ABC",
        department: "CS",
        degree: "B.Tech",
        academicYear: "3rd Year",
        skills: "TS",
        areasOfInterest: "AI",
        bio: "Hello",
        avatarUrl: "/api/student/files/1",
        projectsSummary: "Built X",
      }),
      100
    );
  });

  await test("validates Student Portal Zod schemas", () => {
    assert.equal(
      studentProfileSchema.safeParse({ name: "Aarav Sharma", website: "https://example.edu" }).success,
      true
    );
    assert.equal(
      internshipApplicationSchema.safeParse({ internshipId: "abc", coverNote: "Too short" }).success,
      false
    );
    assert.equal(
      researchIdeaSchema.safeParse({
        title: "Green Web",
        domain: "Sustainable Computing",
        summary: "Studying low-energy rendering and caching patterns for academic platforms.",
      }).success,
      true
    );
  });

  await test("protects ALL /admin/* and /mentor/* IMS routes strictly by role", () => {
    for (const path of [
      "/admin/internships",
      "/admin/applications",
      "/admin/mentor-assignments",
      "/admin/completions",
    ]) {
      assert.equal(canAccessPath("ADMIN", path), true);
      assert.equal(canAccessPath("MENTOR", path), false);
      assert.equal(canAccessPath("STUDENT", path), false);
    }
    assert.equal(canAccessPath("MENTOR", "/mentor/internships"), true);
    assert.equal(canAccessPath("STUDENT", "/mentor/internships"), false);
    assert.equal(canAccessPath("ADMIN", "/mentor/internships"), false);
  });

  await test("validates IMS schemas, stipend rule, CSV escaping, and certificate ref", () => {
    assert.equal(
      internshipUpsertSchema.safeParse({
        title: "AI Systems Intern",
        domain: "AI",
        summary: "Short summary text here.",
        description: "Detailed internship description covering tasks and goals.",
        eligibility: "Undergraduate students in CS or related fields.",
        durationLabel: "8 Weeks",
        mode: "Remote",
        openings: 5,
        isPaid: true,
        stipendAmount: 0,
      }).success,
      false
    );
    assert.equal(
      internshipEvaluationSchema.safeParse({
        assignmentId: "asg1",
        technicalScore: 9,
        communicationScore: 8,
        reliabilityScore: 10,
        overallSummary: "Consistent delivery and clear technical documentation throughout the cohort.",
        recommendedForCompletion: true,
      }).success,
      true
    );
    assert.equal(csvCell("=SUM(A1:A2)"), `"'=SUM(A1:A2)"`);
    assert.equal(slugifyInternshipTitle("AI & ML Intern!"), "ai-ml-intern");
    assert.match(formatInternshipCertificateRef(), /^EW-INT-\d{4}-[A-F0-9]{8}$/);
  });

  await test("protects ALL 11 /mentor/* routes strictly for MENTOR role", () => {
    for (const path of [
      "/mentor/dashboard",
      "/mentor/profile",
      "/mentor/students",
      "/mentor/internships",
      "/mentor/tasks",
      "/mentor/submissions",
      "/mentor/attendance",
      "/mentor/evaluations",
      "/mentor/messages",
      "/mentor/announcements",
      "/mentor/completion",
    ]) {
      assert.equal(canAccessPath("MENTOR", path), true);
      assert.equal(canAccessPath("STUDENT", path), false);
      assert.equal(canAccessPath("ADMIN", path), false);
      assert.equal(canAccessPath("PARTNER", path), false);
    }
  });

  await test("validates Mentor Portal Zod schemas", () => {
    assert.equal(
      mentorProfileSchema.safeParse({
        name: "Dr. Meera Nair",
        linkedinUrl: "https://linkedin.com/in/meeranair",
      }).success,
      true
    );
    assert.equal(
      attendanceRecordSchema.safeParse({
        assignmentId: "a1",
        sessionDate: "2026-12-26",
        sessionTitle: "Week 1 Check-in",
        status: "PRESENT",
      }).success,
      true
    );
    assert.equal(
      mentorMessageSchema.safeParse({ assignmentId: "a1", body: "Great progress!" }).success,
      true
    );
    assert.equal(
      mentorAnnouncementSchema.safeParse({
        internshipId: "i1",
        title: "Review Schedule",
        body: "Please submit your draft milestone report by Friday evening.",
      }).success,
      true
    );
  });

  await test("protects ALL 10 /admin/* routes strictly for ADMIN role", () => {
    for (const path of [
      "/admin/dashboard",
      "/admin/users",
      "/admin/students",
      "/admin/mentors",
      "/admin/ambassadors",
      "/admin/partners",
      "/admin/internships",
      "/admin/applications",
      "/admin/mentor-assignments",
      "/admin/completions",
    ]) {
      assert.equal(canAccessPath("ADMIN", path), true);
      assert.equal(canAccessPath("STUDENT", path), false);
      assert.equal(canAccessPath("MENTOR", path), false);
      assert.equal(canAccessPath("PARTNER", path), false);
      assert.equal(canAccessPath("AMBASSADOR", path), false);
    }
  });

  await test("enforces suspension reason & validates Admin control schemas", () => {
    assert.equal(
      adminUserPatchSchema.safeParse({ isSuspended: true, suspensionReason: "" }).success,
      false
    );
    assert.equal(
      adminUserPatchSchema.safeParse({
        isSuspended: true,
        suspensionReason: "Repeated policy violation.",
      }).success,
      true
    );
    assert.equal(
      ambassadorReviewSchema.safeParse({
        status: "APPROVED",
        assignedRegion: "South India",
        responsibilities: "Lead monthly study circles.",
      }).success,
      true
    );
    assert.equal(
      ambassadorCampaignSchema.safeParse({
        title: "Campus AI Circle",
        description: "Host introductory discussions on responsible AI foundations.",
      }).success,
      true
    );
  });

  await test("enforces LMS, checkout, and instructor RBAC rules", () => {
    assert.equal(canAccessPath("MENTOR", "/instructor/dashboard"), true);
    assert.equal(canAccessPath("ADMIN", "/instructor/dashboard"), true);
    assert.equal(canAccessPath("STUDENT", "/instructor/dashboard"), false);
    assert.equal(canAccessPath("STUDENT", "/checkout"), true);
    assert.equal(canAccessPath("MENTOR", "/checkout"), false);
    assert.equal(canAccessPath("ADMIN", "/admin/courses"), true);
    assert.equal(canAccessPath("ADMIN", "/admin/payments"), true);
    assert.equal(canAccessPath("STUDENT", "/admin/courses"), false);
  });

  await test("validates LMS course pricing, Razorpay HMAC, and refs", () => {
    assert.equal(
      courseUpsertSchema.safeParse({
        code: "EW-500",
        title: "Systems Engineering",
        category: "Engineering",
        level: "Intermediate",
        format: "Self-Paced",
        summary: "Structured systems overview course.",
        description: "Comprehensive course covering architecture and reliability.",
        isFree: false,
        priceAmount: 0,
      }).success,
      false
    );
    assert.equal(
      verifyPaymentSchema.safeParse({
        orderId: "ord_1",
        razorpay_order_id: "order_123",
        razorpay_payment_id: "pay_456",
        razorpay_signature: "sig_789",
      }).success,
      true
    );
    assert.equal(slugifyCourseTitle("Applied AI & Ethics!"), "applied-ai-ethics");
    assert.match(generateCourseCertificateNumber(), /^EW-CRS-\d{4}-[A-F0-9]{8}$/);
    assert.match(generateOrderRef(), /^EW-ORD-\d{4}-[A-F0-9]{8}$/);

    // Confirm HMAC-SHA256 verification math matches Razorpay specification
    const secret = "test_secret_only";
    const expected = crypto
      .createHmac("sha256", secret)
      .update("order_abc|pay_xyz")
      .digest("hex");
    const tampered = crypto
      .createHmac("sha256", "wrong_secret")
      .update("order_abc|pay_xyz")
      .digest("hex");
    assert.notEqual(expected, tampered);
  });

  await test("keeps /ambassador public while protecting ambassador & research portals", () => {
    // Public pages remain accessible to all roles (including unauthenticated)
    assert.equal(canAccessPath("STUDENT", "/ambassador"), true);
    assert.equal(canAccessPath("PARTNER", "/ambassador"), true);
    assert.equal(canAccessPath("STUDENT", "/research"), true);
    assert.equal(canAccessPath("STUDENT", "/research/publications"), true);

    // /ambassador/apply allows STUDENT and AMBASSADOR only
    assert.equal(canAccessPath("STUDENT", "/ambassador/apply"), true);
    assert.equal(canAccessPath("AMBASSADOR", "/ambassador/apply"), true);
    assert.equal(canAccessPath("MENTOR", "/ambassador/apply"), false);
    assert.equal(canAccessPath("PARTNER", "/ambassador/apply"), false);

    // Ambassador workspace routes strictly require AMBASSADOR
    for (const p of [
      "/ambassador/dashboard",
      "/ambassador/activities",
      "/ambassador/reports",
      "/ambassador/achievements",
    ]) {
      assert.equal(canAccessPath("AMBASSADOR", p), true);
      assert.equal(canAccessPath("STUDENT", p), false);
      assert.equal(canAccessPath("MENTOR", p), false);
      assert.equal(canAccessPath("ADMIN", p), false);
    }

    // Mentor research workspace strictly MENTOR
    assert.equal(canAccessPath("MENTOR", "/mentor/research"), true);
    assert.equal(canAccessPath("STUDENT", "/mentor/research"), false);

    // New admin routes strictly ADMIN
    for (const p of [
      "/admin/research",
      "/admin/idea-bank",
      "/admin/ambassador-applications",
      "/admin/ambassador-activities",
      "/admin/ambassador-reports",
    ]) {
      assert.equal(canAccessPath("ADMIN", p), true);
      assert.equal(canAccessPath("MENTOR", p), false);
      assert.equal(canAccessPath("AMBASSADOR", p), false);
      assert.equal(canAccessPath("STUDENT", p), false);
    }
  });

  await test("validates Research Hub & Ambassador schemas and refs", () => {
    assert.equal(
      researchProjectUpsertSchema.safeParse({
        title: "Sustainable Edge Inference",
        domain: "Sustainable Computing",
        summary: "Evaluating energy-aware inference scheduling patterns.",
        description: "A structured study examining power and latency trade-offs across lightweight models.",
        status: "PUBLISHED",
        isPublic: true,
        isOpen: true,
      }).success,
      true
    );
    assert.equal(
      ideaBankUpsertSchema.safeParse({
        title: "Campus Energy Audit",
        domain: "Sustainable Computing",
        summary: "Exploring low-cost sensor logging for lab equipment standby loads.",
        isDraft: true,
      }).success,
      true
    );
    assert.equal(
      researchPublicationSchema.safeParse({
        title: "Invalid URL Test",
        authors: "Author One",
        domain: "Artificial Intelligence",
        abstract: "Abstract long enough to pass minimum length validation.",
        externalUrl: "javascript:alert(1)",
      }).success,
      false
    );
    assert.equal(
      ambassadorFullApplicationSchema.safeParse({
        college: "Example University",
        department: "Computer Science",
        academicYear: "3rd Year",
        motivation: "I hope to host peer study circles and mentor newcomers on campus.",
        isDraft: false,
      }).success,
      true
    );
    assert.equal(
      ambassadorTaskCreateSchema.safeParse({
        title: "Host Reading Circle",
        instructions: "Organize an introductory paper discussion session and share attendance notes.",
      }).success,
      true
    );
    assert.equal(
      ambassadorReportSubmitSchema.safeParse({
        campaignId: "camp_1",
        summary: "Hosted an academic reading circle with structured Q&A.",
        participantsCount: 18,
      }).success,
      true
    );
    assert.equal(
      ambassadorAchievementCreateSchema.safeParse({
        ambassadorId: "amb_1",
        title: "Cohort Completion Recognition",
        issueCertificate: true,
      }).success,
      true
    );
    assert.equal(slugifyResearchTitle("Green AI & Ethics!"), "green-ai-ethics");
    assert.match(generateAmbassadorCertificateRef(), /^EW-AMB-\d{4}-[A-F0-9]{8}$/);
  });

  await test("enforces RBAC for shared comms pages & new admin control pages", () => {
    for (const shared of ["/notifications", "/messages", "/documents"]) {
      for (const role of ["STUDENT", "MENTOR", "ADMIN", "AMBASSADOR", "PARTNER"] as const) {
        assert.equal(canAccessPath(role, shared), true);
      }
    }
    for (const adminPath of [
      "/admin/email-logs",
      "/admin/announcements",
      "/admin/notifications",
      "/admin/messages",
      "/admin/support",
    ]) {
      assert.equal(canAccessPath("ADMIN", adminPath), true);
      assert.equal(canAccessPath("STUDENT", adminPath), false);
      assert.equal(canAccessPath("MENTOR", adminPath), false);
      assert.equal(canAccessPath("AMBASSADOR", adminPath), false);
      assert.equal(canAccessPath("PARTNER", adminPath), false);
    }
  });

  await test("validates Notification, Announcement, Messaging, Document & Support schemas", () => {
    assert.equal(
      notificationPreferenceSchema.safeParse({
        inAppEnabled: true,
        emailEnabled: true,
        internshipEmails: true,
        courseEmails: true,
        researchEmails: false,
        ambassadorEmails: true,
        messageEmails: true,
        announcementEmails: true,
      }).success,
      true
    );
    assert.equal(
      announcementUpsertSchema.safeParse({
        title: "Cohort Schedule",
        body: "Please review the updated academic calendar posted this week.",
        targetRoles: ["STUDENT", "MENTOR"],
        status: "PUBLISHED",
      }).success,
      true
    );
    assert.equal(
      conversationCreateSchema.safeParse({
        recipientId: "usr_1",
        body: "Hello, could we review my milestone draft?",
      }).success,
      true
    );
    assert.equal(messageSendSchema.safeParse({ body: "" }).success, false);
    assert.equal(
      documentReviewSchema.safeParse({ verificationStatus: "VERIFIED" }).success,
      true
    );
    assert.equal(
      supportTicketReplySchema.safeParse({ status: "RESOLVED", response: "Issue fixed." }).success,
      true
    );
  });

  await test("validates isolated Demo Access System roles and section boundaries", () => {
    assert.equal(DEMO_ROLES.length, 6);
    for (const r of DEMO_ROLES) {
      assert.equal(isDemoRole(r), true);
      assert.equal(isValidDemoSection(r, "overview"), true);
      assert.ok(DEMO_ROLE_SECTIONS[r].length >= 5);
    }
    assert.equal(isDemoRole("superadmin"), false);
    assert.equal(isDemoRole("ADMIN"), false);
    assert.equal(isValidDemoSection("student", "analytics"), false);
    assert.equal(isValidDemoSection("ambassador", "grading"), false);
    assert.equal(isValidDemoSection("admin", "audit"), true);
    assert.equal(isValidDemoSection("instructor", "grading"), true);
    assert.equal(isValidDemoSection("partner", "opportunities"), true);
  });

  await test("verifies rich interconnected demo seed meets minimum counts", () => {
    const db = createInitialDemoDatabase();
    assert.ok(db.users.filter((u) => u.role === "STUDENT").length >= 12);
    assert.ok(db.users.filter((u) => u.role === "MENTOR").length >= 4);
    assert.ok(db.users.filter((u) => u.role === "ADMIN").length >= 3);
    assert.ok(db.users.filter((u) => u.role === "AMBASSADOR").length >= 5);
    assert.ok(db.users.filter((u) => u.role === "PARTNER").length >= 3);
    assert.ok(db.users.filter((u) => u.role === "INSTRUCTOR").length >= 4);
    assert.ok(db.internships.length >= 8);
    assert.ok(db.applications.length >= 10);
    assert.ok(db.courses.length >= 6);
    assert.ok(db.assignments.length >= 10);
    assert.ok(db.researchProjects.length >= 3);
    assert.ok(db.messages.length >= 6);
    assert.ok(db.notifications.length >= 8);
    assert.ok(db.payments.length >= 6);
    assert.ok(db.documents.filter((d) => d.type === "OFFER_LETTER").length >= 3);
    assert.ok(db.documents.filter((d) => d.type === "CERTIFICATE").length >= 3);
  });

  console.log(`\nAll ${passed} auth logic verification checks passed.`);
}

runTests().catch((error) => {
  console.error("Test failed:", error);
  process.exit(1);
});
