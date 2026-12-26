import { NextResponse } from "next/server";
import { getActiveDemoContext } from "@/lib/demo-session";
import { getDemoDb, nextDemoId, saveDemoDb, todayIso } from "@/lib/demo-store";

type ActionBody = {
  action: string;
  payload?: Record<string, unknown>;
};

const s = (v: unknown, max = 500) => String(v ?? "").trim().slice(0, max);

export async function POST(request: Request) {
  const ctx = await getActiveDemoContext();
  if (!ctx) {
    return NextResponse.json({ error: "Demo session required." }, { status: 401 });
  }

  let body: ActionBody;
  try {
    body = (await request.json()) as ActionBody;
  } catch {
    return NextResponse.json({ error: "Invalid action payload." }, { status: 400 });
  }

  const action = s(body.action, 80);
  const p = body.payload ?? {};
  const [namespace] = action.split(".");

  // Strict server-side role boundary enforcement inside Demo Mode
  if (namespace !== ctx.role) {
    return NextResponse.json(
      { error: `Action "${action}" is not permitted for the active ${ctx.role} demo role.` },
      { status: 403 }
    );
  }

  const db = await getDemoDb(ctx.sessionId);
  const ids = db.activeIdentities;
  let message = "Action completed in demo sandbox.";

  const notify = (userId: string, category: string, title: string, msg: string) => {
    db.notifications.unshift({
      id: nextDemoId("not"),
      userId,
      category,
      title,
      message: msg,
      isRead: false,
      createdAt: todayIso(),
    });
  };
  const email = (to: string, subject: string, preview: string, failed = false) => {
    db.emailLogs.unshift({
      id: nextDemoId("eml"),
      to,
      subject: `[DEMO] ${subject}`,
      bodyPreview: preview,
      status: failed ? "SIMULATED_FAILED" : "SIMULATED_SENT",
      createdAt: todayIso(),
    });
  };
  const audit = (act: string, detail: string) => {
    db.auditLogs.unshift({
      id: nextDemoId("aud"),
      actorRole: ctx.role.toUpperCase(),
      action: act,
      detail,
      createdAt: todayIso(),
    });
  };

  try {
    switch (action) {
      /* ---------------- STUDENT ---------------- */
      case "student.updateProfile": {
        const u = db.users.find((x) => x.id === ids.studentId);
        if (!u) return NextResponse.json({ error: "Demo student not found." }, { status: 404 });
        u.name = s(p.name, 100) || u.name;
        u.institution = s(p.institution, 120);
        u.department = s(p.department, 100);
        u.skills = s(p.skills, 200);
        u.bio = s(p.bio, 400);
        message = "Demo student profile saved.";
        audit("PROFILE_UPDATED", `${u.name} updated demo profile.`);
        break;
      }
      case "student.applyInternship": {
        const internshipId = s(p.internshipId);
        const coverNote = s(p.coverNote, 500);
        if (!internshipId || coverNote.length < 5) {
          return NextResponse.json({ error: "Select an internship and enter a brief cover note." }, { status: 400 });
        }
        const exists = db.applications.some(
          (a) => a.internshipId === internshipId && a.studentId === ids.studentId
        );
        if (exists) {
          return NextResponse.json({ error: "Already applied to this internship in demo." }, { status: 409 });
        }
        const intern = db.internships.find((i) => i.id === internshipId);
        if (!intern) return NextResponse.json({ error: "Internship not found." }, { status: 404 });
        db.applications.unshift({
          id: nextDemoId("app"),
          internshipId,
          studentId: ids.studentId,
          status: "SUBMITTED",
          coverNote,
          appliedAt: todayIso(),
          completionStatus: "IN_PROGRESS",
        });
        notify(ids.adminId, "APPLICATION", "New Demo Application", `Aarav Kulkarni applied for ${intern.title}.`);
        notify(ids.studentId, "APPLICATION", "Application Submitted", `Your application for ${intern.title} is now visible in Admin Demo.`);
        email("stu-01.demo@example.invalid", "Application Confirmation", `Received application for ${intern.title}.`);
        audit("APPLICATION_SUBMITTED", `Demo student applied to ${intern.title}.`);
        message = `Applied for "${intern.title}"! Switch to Admin Demo to review & shortlist it.`;
        break;
      }
      case "student.submitTask": {
        const task = db.tasks.find((t) => t.id === s(p.taskId) && t.studentId === ids.studentId);
        if (!task) return NextResponse.json({ error: "Task not found." }, { status: 404 });
        const note = s(p.submissionNote, 600);
        if (note.length < 5) return NextResponse.json({ error: "Add submission notes (min 5 chars)." }, { status: 400 });
        task.status = "SUBMITTED";
        task.submissionNote = note;
        task.submissionFileName = s(p.fileName, 80) || "submission-demo.pdf";
        notify(task.mentorId, "SUBMISSION", "Task Submitted for Review", `Aarav submitted "${task.title}".`);
        audit("TASK_SUBMITTED", `Submitted task "${task.title}".`);
        message = "Task submitted! Switch to Mentor Demo to review & grade it.";
        break;
      }
      case "student.enrollCourse": {
        const course = db.courses.find((c) => c.id === s(p.courseId));
        if (!course) return NextResponse.json({ error: "Course not found." }, { status: 404 });
        const already = db.enrollments.some((e) => e.courseId === course.id && e.studentId === ids.studentId);
        if (already) return NextResponse.json({ error: "Already enrolled in this course." }, { status: 409 });

        const outcome = s(p.paymentOutcome) || "PAID";
        if (course.priceCents > 0) {
          const ref = `DEMO-RCP-${Date.now().toString(36).toUpperCase()}`;
          db.payments.unshift({
            id: nextDemoId("pay"),
            receiptRef: ref,
            studentId: ids.studentId,
            courseId: course.id,
            amountCents: course.priceCents,
            status: outcome === "FAILED" ? "FAILED" : outcome === "PENDING" ? "PENDING" : "PAID",
            createdAt: todayIso(),
          });
          if (outcome === "FAILED") {
            email("stu-01.demo@example.invalid", "Simulated Payment Failed", `Payment ${ref} failed for ${course.title}.`, true);
            message = "Simulated FAILED payment logged. No enrolment activated.";
            break;
          }
          if (outcome === "PENDING") {
            message = "Simulated PENDING payment logged. Enrolment awaits confirmation.";
            break;
          }
          db.documents.unshift({
            id: nextDemoId("doc"),
            type: "RECEIPT",
            refCode: ref,
            title: `Receipt — ${course.title}`,
            ownerId: ids.studentId,
            issuedBy: "EcoWeave Demo Checkout (No Real Charge)",
            status: "APPROVED",
            metaLine: `Amount: INR ${(course.priceCents / 100).toFixed(2)} (Simulated)`,
            createdAt: todayIso(),
          });
          email("stu-01.demo@example.invalid", `Receipt ${ref}`, `Simulated payment succeeded for ${course.title}.`);
        }

        db.enrollments.unshift({
          id: nextDemoId("enr"),
          courseId: course.id,
          studentId: ids.studentId,
          completedLessonIds: [],
          quizPassed: false,
          enrolledAt: todayIso(),
        });
        notify(ids.studentId, "COURSE", "Enrolled in Course", `You are now enrolled in ${course.title}.`);
        audit("COURSE_ENROLLED", `Enrolled in ${course.code}.`);
        message = `Enrolled in ${course.title}${course.priceCents > 0 ? " (receipt PDF generated)" : ""}.`;
        break;
      }
      case "student.toggleLesson": {
        const enr = db.enrollments.find((e) => e.courseId === s(p.courseId) && e.studentId === ids.studentId);
        if (!enr) return NextResponse.json({ error: "Not enrolled." }, { status: 400 });
        const lid = s(p.lessonId);
        if (enr.completedLessonIds.includes(lid)) {
          enr.completedLessonIds = enr.completedLessonIds.filter((x) => x !== lid);
        } else {
          enr.completedLessonIds.push(lid);
        }
        message = "Lesson progress updated.";
        break;
      }
      case "student.submitQuiz": {
        const course = db.courses.find((c) => c.id === s(p.courseId));
        const enr = db.enrollments.find((e) => e.courseId === s(p.courseId) && e.studentId === ids.studentId);
        if (!course || !enr) return NextResponse.json({ error: "Enrolment required." }, { status: 400 });
        const selected = Number(p.selectedIndex);
        const passed = selected === course.quiz.correctIndex;
        enr.quizPassed = passed;
        enr.quizScore = passed ? 100 : 0;
        message = passed ? "Quiz passed (100%)!" : "Incorrect answer — try again.";
        break;
      }
      case "student.submitCourseAssignment": {
        const asg = db.assignments.find((a) => a.id === s(p.assignmentId));
        const text = s(p.text, 500);
        if (!asg || text.length < 5) return NextResponse.json({ error: "Enter your assignment response." }, { status: 400 });
        asg.submissions.unshift({
          id: nextDemoId("asub"),
          studentId: ids.studentId,
          text,
          status: "SUBMITTED",
          submittedAt: todayIso(),
        });
        notify(ids.instructorId, "GRADING", "New Assignment Submission", `Submitted "${asg.title}" for grading.`);
        message = "Assignment submitted! Switch to Instructor Demo to grade it.";
        break;
      }
      case "student.submitIdea": {
        const title = s(p.title, 120);
        const domain = s(p.domain, 80) || "Sustainable Computing";
        const summary = s(p.summary, 600);
        if (title.length < 4 || summary.length < 10) return NextResponse.json({ error: "Title and summary required." }, { status: 400 });
        db.researchIdeas.unshift({
          id: nextDemoId("idea"),
          studentId: ids.studentId,
          title,
          domain,
          summary,
          status: "SUBMITTED",
          createdAt: todayIso(),
        });
        notify(ids.adminId, "RESEARCH", "New Research Idea", `${title} submitted to Idea Bank.`);
        message = "Research idea submitted! Review it in Admin Demo.";
        break;
      }
      case "student.applyAmbassador": {
        const college = s(p.college, 120);
        const motivation = s(p.motivation, 600);
        if (!college || motivation.length < 10) return NextResponse.json({ error: "College and motivation required." }, { status: 400 });
        db.ambassadorApplications.unshift({
          id: nextDemoId("aapp"),
          studentId: ids.studentId,
          college,
          motivation,
          status: "SUBMITTED",
          createdAt: todayIso(),
        });
        notify(ids.adminId, "AMBASSADOR", "Ambassador Application", `New demo application from ${college}.`);
        message = "Ambassador application submitted! Review it in Admin Demo.";
        break;
      }
      case "student.sendMessage":
      case "mentor.sendMessage": {
        const recipientId = s(p.recipientId);
        const bodyText = s(p.body, 800);
        if (!recipientId || !bodyText) return NextResponse.json({ error: "Recipient and message required." }, { status: 400 });
        const senderId = ctx.role === "mentor" ? ids.mentorId : ids.studentId;
        db.messages.unshift({
          id: nextDemoId("msg"),
          senderId,
          recipientId,
          subject: s(p.subject, 120) || "Demo Message",
          body: bodyText,
          createdAt: todayIso(),
        });
        notify(recipientId, "MESSAGE", "New Demo Message", bodyText.slice(0, 120));
        message = "Message sent in demo inbox.";
        break;
      }
      case "student.markNotificationsRead":
      case "ambassador.markNotificationsRead": {
        const uid = ctx.role === "ambassador" ? ids.ambassadorId : ids.studentId;
        for (const n of db.notifications) if (n.userId === uid) n.isRead = true;
        message = "All demo notifications marked read.";
        break;
      }

      /* ---------------- MENTOR ---------------- */
      case "mentor.createTask": {
        const title = s(p.title, 120);
        const studentId = s(p.studentId) || ids.studentId;
        const internId = s(p.internshipId) || "int-01";
        if (title.length < 3) return NextResponse.json({ error: "Task title required." }, { status: 400 });
        db.tasks.unshift({
          id: nextDemoId("tsk"),
          internshipId: internId,
          mentorId: ids.mentorId,
          studentId,
          title,
          description: s(p.description, 400) || "Complete deliverable and share notes.",
          dueDate: s(p.dueDate) || "2027-01-15",
          status: "TODO",
        });
        notify(studentId, "TASK", "New Task Assigned by Mentor", `"${title}" is due ${s(p.dueDate) || "2027-01-15"}.`);
        audit("TASK_CREATED", `Mentor created "${title}".`);
        message = `Task "${title}" assigned! Switch to Student Demo to submit it.`;
        break;
      }
      case "mentor.createMilestone": {
        const title = s(p.title, 120);
        if (!title) return NextResponse.json({ error: "Milestone title required." }, { status: 400 });
        db.milestones.push({
          id: nextDemoId("ms"),
          internshipId: s(p.internshipId) || "int-01",
          title,
          dueDate: s(p.dueDate) || "2027-01-20",
          status: "PENDING",
        });
        message = "Milestone added.";
        break;
      }
      case "mentor.reviewSubmission": {
        const task = db.tasks.find((t) => t.id === s(p.taskId));
        if (!task) return NextResponse.json({ error: "Task not found." }, { status: 404 });
        const nextStatus = s(p.status) === "REVISION_REQUESTED" ? "REVISION_REQUESTED" : "APPROVED";
        task.status = nextStatus;
        task.grade = s(p.grade, 20) || task.grade;
        task.feedback = s(p.feedback, 400) || "Reviewed in Demo Mode.";
        notify(task.studentId, "FEEDBACK", `Task ${nextStatus}: ${task.title}`, task.feedback);
        audit("SUBMISSION_REVIEWED", `Mentor marked "${task.title}" as ${nextStatus}.`);
        message = `Submission marked ${nextStatus}. Student Demo updated!`;
        break;
      }
      case "mentor.recordAttendance": {
        db.attendance.unshift({
          id: nextDemoId("att"),
          studentId: s(p.studentId) || ids.studentId,
          mentorId: ids.mentorId,
          sessionTitle: s(p.sessionTitle, 100) || "Cohort Check-in",
          date: todayIso(),
          status: (s(p.status) as "PRESENT" | "ABSENT" | "EXCUSED") || "PRESENT",
        });
        message = "Attendance recorded.";
        break;
      }
      case "mentor.submitEvaluation": {
        const appId = s(p.applicationId);
        const app = db.applications.find((a) => a.id === appId);
        if (!app) return NextResponse.json({ error: "Selected application not found." }, { status: 404 });
        const recommended = Boolean(p.recommended);
        db.evaluations.unshift({
          id: nextDemoId("eval"),
          applicationId: app.id,
          studentId: app.studentId,
          mentorId: ids.mentorId,
          technical: Math.min(10, Math.max(1, Number(p.technical || 8))),
          communication: Math.min(10, Math.max(1, Number(p.communication || 8))),
          reliability: Math.min(10, Math.max(1, Number(p.reliability || 9))),
          summary: s(p.summary, 400) || "Solid technical delivery throughout the demo cohort.",
          recommended,
          submittedAt: todayIso(),
        });
        if (recommended) {
          app.completionStatus = "RECOMMENDED";
          notify(ids.adminId, "COMPLETION", "Completion Recommended", `Mentor recommended completion for app ${app.id}.`);
        }
        notify(app.studentId, "EVALUATION", "Evaluation Posted", "Your mentor submitted a performance evaluation.");
        audit("EVALUATION_SUBMITTED", `Evaluation recorded for ${app.studentId}.`);
        message = recommended
          ? "Evaluation saved & completion recommended! Approve it in Admin Demo."
          : "Evaluation saved.";
        break;
      }

      /* ---------------- ADMIN ---------------- */
      case "admin.toggleUserStatus": {
        const u = db.users.find((x) => x.id === s(p.userId));
        if (!u) return NextResponse.json({ error: "User not found." }, { status: 404 });
        u.status = u.status === "SUSPENDED" ? "ACTIVE" : "SUSPENDED";
        audit("USER_STATUS_CHANGED", `${u.name} → ${u.status}.`);
        message = `${u.name} is now ${u.status}.`;
        break;
      }
      case "admin.createInternship": {
        const title = s(p.title, 120);
        if (title.length < 3) return NextResponse.json({ error: "Title required." }, { status: 400 });
        db.internships.unshift({
          id: nextDemoId("int"),
          title,
          domain: s(p.domain, 80) || "Artificial Intelligence",
          duration: s(p.duration, 40) || "8 Weeks",
          mode: s(p.mode, 40) || "Remote",
          stipend: s(p.stipend, 40) || "Unpaid",
          openings: Math.max(1, Number(p.openings || 3)),
          status: s(p.status) === "DRAFT" ? "DRAFT" : "PUBLISHED",
          description: s(p.description, 400) || "Demo internship opportunity.",
        });
        audit("INTERNSHIP_CREATED", `Created "${title}".`);
        message = `Internship "${title}" created.`;
        break;
      }
      case "admin.updateInternshipStatus": {
        const intern = db.internships.find((i) => i.id === s(p.internshipId));
        if (!intern) return NextResponse.json({ error: "Internship not found." }, { status: 404 });
        intern.status = (s(p.status) as "DRAFT" | "PUBLISHED" | "ARCHIVED") || "PUBLISHED";
        audit("INTERNSHIP_STATUS", `${intern.title} → ${intern.status}.`);
        message = `Updated status to ${intern.status}.`;
        break;
      }
      case "admin.reviewApplication": {
        const app = db.applications.find((a) => a.id === s(p.applicationId));
        if (!app) return NextResponse.json({ error: "Application not found." }, { status: 404 });
        const status = s(p.status) as "SHORTLISTED" | "SELECTED" | "REJECTED" | "UNDER_REVIEW";
        app.status = status;
        if (p.mentorId) app.mentorId = s(p.mentorId);
        if (p.adminNote) app.adminNote = s(p.adminNote, 200);
        const intern = db.internships.find((i) => i.id === app.internshipId);
        const stu = db.users.find((u) => u.id === app.studentId);
        notify(app.studentId, "APPLICATION", `Application ${status}`, `Your application for ${intern?.title ?? "internship"} is now ${status}.`);
        if (stu) email(stu.email, `Application ${status}`, `Status updated to ${status}.`);
        audit("APPLICATION_REVIEWED", `${stu?.name ?? app.studentId} → ${status}.`);
        message = `Application updated to ${status}. Student Demo updated!`;
        break;
      }
      case "admin.assignMentor": {
        const app = db.applications.find((a) => a.id === s(p.applicationId));
        const mentor = db.users.find((u) => u.id === s(p.mentorId) && u.role === "MENTOR");
        if (!app || !mentor) return NextResponse.json({ error: "Valid application and mentor required." }, { status: 400 });
        app.mentorId = mentor.id;
        app.status = "SELECTED";
        notify(app.studentId, "MENTOR", "Mentor Assigned", `${mentor.name} assigned to your internship.`);
        notify(mentor.id, "MENTOR", "New Mentee Assigned", `Student assigned on app ${app.id}.`);
        audit("MENTOR_ASSIGNED", `${mentor.name} → app ${app.id}.`);
        message = `Assigned ${mentor.name}! Check Student & Mentor Demos.`;
        break;
      }
      case "admin.issueOfferLetter": {
        const app = db.applications.find((a) => a.id === s(p.applicationId));
        if (!app) return NextResponse.json({ error: "Application not found." }, { status: 404 });
        const intern = db.internships.find((i) => i.id === app.internshipId);
        const ref = `DEMO-OFR-${Date.now().toString(36).toUpperCase()}`;
        db.documents.unshift({
          id: nextDemoId("doc"),
          type: "OFFER_LETTER",
          refCode: ref,
          title: `${intern?.title ?? "Internship"} — Sample Offer Letter`,
          ownerId: app.studentId,
          issuedBy: "EcoWeave Demo Sandbox",
          status: "APPROVED",
          metaLine: "Watermarked Sample Offer Letter",
          createdAt: todayIso(),
        });
        const stu = db.users.find((u) => u.id === app.studentId);
        notify(app.studentId, "OFFER_LETTER", "Sample Offer Letter Ready", `Download PDF ${ref} in Uploads & Offer PDFs.`);
        if (stu) email(stu.email, `Sample Offer Letter ${ref}`, `Your demo offer letter is ready.`);
        audit("OFFER_ISSUED", `Generated ${ref} for ${stu?.name ?? app.studentId}.`);
        message = `Watermarked Offer Letter ${ref} issued! Student can download PDF now.`;
        break;
      }
      case "admin.approveCompletion":
      case "admin.issueCertificate": {
        const studentId = s(p.studentId) || ids.studentId;
        const appId = s(p.applicationId);
        if (appId) {
          const app = db.applications.find((a) => a.id === appId);
          if (app) app.completionStatus = "APPROVED";
        }
        const ref = `DEMO-CRT-${Date.now().toString(36).toUpperCase()}`;
        db.documents.unshift({
          id: nextDemoId("doc"),
          type: "CERTIFICATE",
          refCode: ref,
          title: s(p.title, 120) || "EcoWeave Demo Completion — Sample Certificate",
          ownerId: studentId,
          issuedBy: "EcoWeave Demo Sandbox",
          status: "APPROVED",
          metaLine: "Watermarked Demo Certificate (Not Official)",
          createdAt: todayIso(),
        });
        const recipient = db.users.find((u) => u.id === studentId);
        notify(studentId, "CERTIFICATE", "Sample Certificate Ready", `Download PDF ${ref} in Certificates.`);
        if (recipient) email(recipient.email, `Sample Certificate ${ref}`, `Your demo certificate PDF is ready.`);
        audit("CERTIFICATE_ISSUED", `Generated ${ref}.`);
        message = `Watermarked Certificate ${ref} generated for download!`;
        break;
      }
      case "admin.createCourse": {
        const title = s(p.title, 120);
        if (!title) return NextResponse.json({ error: "Course title required." }, { status: 400 });
        db.courses.unshift({
          id: nextDemoId("crs"),
          code: s(p.code, 16) || `EW-${Math.floor(500 + Math.random() * 99)}`,
          title,
          category: s(p.category, 60) || "Emerging Tech",
          instructorId: s(p.instructorId) || ids.instructorId,
          priceCents: Math.max(0, Number(p.priceRupees || 0) * 100),
          status: "PUBLISHED",
          lessons: [{ id: nextDemoId("les"), title: "Introduction Module", type: "TEXT", duration: "15 min" }],
          quiz: { question: "Sample knowledge check: Ready to proceed?", options: ["Yes", "No"], correctIndex: 0 },
        });
        audit("COURSE_CREATED", `Published demo course "${title}".`);
        message = `Course "${title}" added to catalog.`;
        break;
      }
      case "admin.refundPayment": {
        const pay = db.payments.find((x) => x.id === s(p.paymentId));
        if (!pay) return NextResponse.json({ error: "Payment not found." }, { status: 404 });
        pay.status = "REFUNDED";
        audit("PAYMENT_REFUNDED", `Simulated refund on ${pay.receiptRef}.`);
        message = `Simulated refund completed for ${pay.receiptRef}.`;
        break;
      }
      case "admin.reviewIdea": {
        const idea = db.researchIdeas.find((i) => i.id === s(p.ideaId));
        if (!idea) return NextResponse.json({ error: "Idea not found." }, { status: 404 });
        idea.status = (s(p.status) as "APPROVED" | "REJECTED" | "UNDER_REVIEW") || "APPROVED";
        idea.reviewNote = s(p.reviewNote, 200) || "Reviewed in Admin Demo.";
        notify(idea.studentId, "RESEARCH", `Idea ${idea.status}`, `${idea.title}: ${idea.reviewNote}`);
        message = `Idea marked ${idea.status}.`;
        break;
      }
      case "admin.reviewAmbassadorActivity": {
        const act = db.ambassadorActivities.find((a) => a.id === s(p.activityId));
        if (!act) return NextResponse.json({ error: "Activity not found." }, { status: 404 });
        act.status = s(p.status) === "REVISION_REQUESTED" ? "REVISION_REQUESTED" : "APPROVED";
        act.adminFeedback = s(p.feedback, 200) || "Reviewed in Demo Mode.";
        notify(act.ambassadorId, "AMBASSADOR", `Activity ${act.status}`, `${act.title}: ${act.adminFeedback}`);
        message = `Ambassador activity marked ${act.status}.`;
        break;
      }
      case "admin.reviewAmbassadorApp": {
        const aapp = db.ambassadorApplications.find((a) => a.id === s(p.appId));
        if (!aapp) return NextResponse.json({ error: "Application not found." }, { status: 404 });
        aapp.status = s(p.status) === "REJECTED" ? "REJECTED" : "APPROVED";
        notify(aapp.studentId, "AMBASSADOR", `Ambassador Application ${aapp.status}`, "Review updated in Demo Mode.");
        message = `Ambassador application ${aapp.status}.`;
        break;
      }
      case "admin.createAnnouncement": {
        const title = s(p.title, 120);
        const bodyText = s(p.body, 400);
        if (!title || !bodyText) return NextResponse.json({ error: "Title and body required." }, { status: 400 });
        db.announcements.unshift({ id: nextDemoId("ann"), title, body: bodyText, targetRoles: ["ALL"], createdAt: todayIso() });
        notify(ids.studentId, "ANNOUNCEMENT", title, bodyText);
        notify(ids.mentorId, "ANNOUNCEMENT", title, bodyText);
        audit("ANNOUNCEMENT_POSTED", title);
        message = "Announcement published across demo roles.";
        break;
      }
      case "admin.simulateEmail": {
        const to = s(p.to, 120) || "stu-01.demo@example.invalid";
        const subj = s(p.subject, 120) || "Demo Dispatch Test";
        email(to, subj, s(p.body, 300) || "Simulated message preview — no real email sent.");
        message = `Simulated email logged to ${to}.`;
        break;
      }

      /* ---------------- AMBASSADOR ---------------- */
      case "ambassador.updateProfile": {
        const u = db.users.find((x) => x.id === ids.ambassadorId);
        if (!u) return NextResponse.json({ error: "Ambassador not found." }, { status: 404 });
        u.institution = s(p.institution, 120) || u.institution;
        u.region = s(p.region, 80) || u.region;
        message = "Demo ambassador profile updated.";
        break;
      }
      case "ambassador.submitActivityReport": {
        const act = db.ambassadorActivities.find((a) => a.id === s(p.activityId));
        if (!act) return NextResponse.json({ error: "Activity not found." }, { status: 404 });
        act.status = "SUBMITTED";
        act.reportNote = s(p.reportNote, 400) || "Activity completed in demo.";
        act.participantsCount = Math.max(0, Number(p.participantsCount || 0));
        act.evidenceName = s(p.evidenceName, 80) || "demo-evidence.pdf";
        notify(ids.adminId, "AMBASSADOR", "Ambassador Report Submitted", `${act.title} awaiting admin review.`);
        message = "Activity report submitted! Approve it in Admin Demo.";
        break;
      }

      /* ---------------- PARTNER ---------------- */
      case "partner.updateProfile": {
        const u = db.users.find((x) => x.id === ids.partnerId);
        if (!u) return NextResponse.json({ error: "Partner not found." }, { status: 404 });
        u.name = s(p.name, 120) || u.name;
        u.orgType = s(p.orgType, 80) || u.orgType;
        u.website = s(p.website, 160) || u.website;
        message = "Organization profile updated in demo.";
        break;
      }
      case "partner.createOpportunity": {
        const title = s(p.title, 120);
        if (!title) return NextResponse.json({ error: "Opportunity title required." }, { status: 400 });
        db.internships.unshift({
          id: nextDemoId("int"),
          title,
          domain: s(p.domain, 80) || "Internet of Things",
          partnerId: ids.partnerId,
          duration: s(p.duration, 40) || "10 Weeks",
          mode: "Hybrid",
          stipend: s(p.stipend, 40) || "Unpaid",
          openings: Math.max(1, Number(p.openings || 2)),
          status: "PENDING_APPROVAL",
          description: s(p.description, 400) || "Submitted by Industry Partner Demo.",
        });
        notify(ids.adminId, "PARTNER", "Partner Opportunity Submitted", `${title} awaiting approval.`);
        message = "Opportunity submitted for approval! Publish it in Admin Demo.";
        break;
      }

      /* ---------------- INSTRUCTOR ---------------- */
      case "instructor.addLesson": {
        const course = db.courses.find((c) => c.id === s(p.courseId));
        if (!course) return NextResponse.json({ error: "Course not found." }, { status: 404 });
        course.lessons.push({
          id: nextDemoId("les"),
          title: s(p.title, 120) || "New Demo Lesson",
          type: (s(p.type) as "TEXT" | "VIDEO" | "PDF") || "TEXT",
          duration: s(p.duration, 24) || "20 min",
        });
        message = "Lesson added! Visible in Student Demo courses.";
        break;
      }
      case "instructor.createAssignment": {
        const courseId = s(p.courseId);
        const title = s(p.title, 120);
        if (!courseId || !title) return NextResponse.json({ error: "Course & title required." }, { status: 400 });
        db.assignments.unshift({
          id: nextDemoId("asg"),
          courseId,
          title,
          dueDate: s(p.dueDate) || "2027-01-22",
          submissions: [],
        });
        message = "Assignment created!";
        break;
      }
      case "instructor.gradeSubmission": {
        const asg = db.assignments.find((a) => a.id === s(p.assignmentId));
        const sub = asg?.submissions.find((x) => x.id === s(p.submissionId));
        if (!asg || !sub) return NextResponse.json({ error: "Submission not found." }, { status: 404 });
        sub.status = "GRADED";
        sub.score = Math.min(100, Math.max(0, Number(p.score || 85)));
        sub.feedback = s(p.feedback, 300) || "Graded in Instructor Demo.";
        notify(sub.studentId, "GRADING", `Assignment Graded: ${asg.title}`, `Score: ${sub.score}/100. ${sub.feedback}`);
        audit("ASSIGNMENT_GRADED", `${asg.title} graded (${sub.score}/100).`);
        message = "Grade & feedback posted to Student Demo!";
        break;
      }

      default:
        return NextResponse.json({ error: `Unsupported demo action: ${action}` }, { status: 400 });
    }

    await saveDemoDb(ctx.sessionId, db);
    return NextResponse.json({ message, db });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Demo action failed." },
      { status: 500 }
    );
  }
}
