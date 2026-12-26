export const DEMO_ROLES = [
  "student",
  "mentor",
  "admin",
  "ambassador",
  "partner",
  "instructor",
] as const;

export type DemoRole = (typeof DEMO_ROLES)[number];

export const DEMO_COOKIE_NAME = "ecoweave_demo_role";
export const DEMO_SESSION_COOKIE_NAME = "ecoweave_demo_sid";

export const DEMO_ROLE_META: Record<
  DemoRole,
  {
    label: string;
    shortTitle: string;
    subtitle: string;
    description: string;
    defaultSection: string;
  }
> = {
  student: {
    label: "Student Demo",
    shortTitle: "Student",
    subtitle: "Learner & Intern Sandbox",
    description: "Edit profile, apply for internships, take courses/quizzes, simulate payments, download PDFs & message mentors.",
    defaultSection: "overview",
  },
  mentor: {
    label: "Mentor Demo",
    shortTitle: "Mentor",
    subtitle: "Supervision & Review Sandbox",
    description: "Create tasks & milestones, review submissions, grade, record attendance, evaluate & recommend completion.",
    defaultSection: "overview",
  },
  admin: {
    label: "Admin Demo",
    shortTitle: "Admin",
    subtitle: "Platform Control Sandbox",
    description: "Manage users, internships, applications, mentor assignments, offer letters, certificates, payments, emails & logs.",
    defaultSection: "overview",
  },
  ambassador: {
    label: "Ambassador Demo",
    shortTitle: "Ambassador",
    subtitle: "Campus Leadership Sandbox",
    description: "Edit profile, complete activities, submit reports, upload evidence, track achievements & certificates.",
    defaultSection: "overview",
  },
  partner: {
    label: "Partner Demo",
    shortTitle: "Partner",
    subtitle: "Industry Collaboration Sandbox",
    description: "Edit org profile, create & submit internship opportunities, review mock candidates & collaboration.",
    defaultSection: "overview",
  },
  instructor: {
    label: "Instructor Demo",
    shortTitle: "Instructor",
    subtitle: "LMS Teaching Sandbox",
    description: "Manage courses, add lessons & assignments, review submissions, grade assessments & track learners.",
    defaultSection: "overview",
  },
};

export type DemoNavSection = {
  slug: string;
  label: string;
};

export const DEMO_ROLE_SECTIONS: Record<DemoRole, DemoNavSection[]> = {
  student: [
    { slug: "overview", label: "Overview" },
    { slug: "profile", label: "Profile & Academics" },
    { slug: "applications", label: "Internships & Apps" },
    { slug: "internship", label: "Active Internship" },
    { slug: "tasks", label: "Tasks & Submissions" },
    { slug: "courses", label: "Courses & Quizzes" },
    { slug: "payments", label: "Payments & Receipts" },
    { slug: "research", label: "Research & Ideas" },
    { slug: "ambassador", label: "Ambassador Apply" },
    { slug: "documents", label: "Uploads & Offer PDFs" },
    { slug: "certificates", label: "Certificates" },
    { slug: "messages", label: "Messages" },
    { slug: "notifications", label: "Notifications" },
  ],
  mentor: [
    { slug: "overview", label: "Overview" },
    { slug: "students", label: "Assigned Students" },
    { slug: "tasks", label: "Tasks & Milestones" },
    { slug: "submissions", label: "Review Submissions" },
    { slug: "attendance", label: "Attendance" },
    { slug: "evaluations", label: "Evaluations & Recs" },
    { slug: "messages", label: "Messages" },
  ],
  admin: [
    { slug: "overview", label: "Overview" },
    { slug: "users", label: "Users" },
    { slug: "internships", label: "Internships" },
    { slug: "applications", label: "Applications" },
    { slug: "assignments", label: "Mentor Assignments" },
    { slug: "documents", label: "Offers & Certificates" },
    { slug: "courses", label: "Courses" },
    { slug: "payments", label: "Payments & Refunds" },
    { slug: "research-ambassadors", label: "Research & Ambassadors" },
    { slug: "partners", label: "Partners" },
    { slug: "emails", label: "Emails & Announcements" },
    { slug: "audit", label: "Analytics & Audit Logs" },
  ],
  ambassador: [
    { slug: "overview", label: "Overview" },
    { slug: "profile", label: "Profile" },
    { slug: "activities", label: "Activities & Reports" },
    { slug: "achievements", label: "Achievements & Certs" },
    { slug: "notifications", label: "Notifications" },
  ],
  partner: [
    { slug: "overview", label: "Overview" },
    { slug: "profile", label: "Org Profile" },
    { slug: "opportunities", label: "Opportunities" },
    { slug: "candidates", label: "Candidate Applications" },
    { slug: "collaboration", label: "Collaboration" },
  ],
  instructor: [
    { slug: "overview", label: "Overview" },
    { slug: "courses", label: "Courses & Lessons" },
    { slug: "students", label: "Enrolled Students" },
    { slug: "assignments", label: "Assignments & Quizzes" },
    { slug: "grading", label: "Pending Grading" },
  ],
};

export function isDemoRole(value: unknown): value is DemoRole {
  return (
    typeof value === "string" &&
    (DEMO_ROLES as readonly string[]).includes(value)
  );
}

export function isValidDemoSection(role: DemoRole, section: string): boolean {
  return DEMO_ROLE_SECTIONS[role].some((s) => s.slug === section);
}
