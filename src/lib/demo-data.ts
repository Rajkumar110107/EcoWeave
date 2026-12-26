/**
 * Isolated synthetic preview datasets for the EcoWeave Technologies Demo Access System.
 * All names, IDs, records, and numbers here are fictional sample data created exclusively
 * for read-only interactive exploration inside `/demo/[role]`. They are NEVER stored in
 * PostgreSQL and NEVER mixed with real production user records.
 */

export const DEMO_STUDENT_DATA = {
  profile: {
    name: "Aarav Kulkarni (Demo)",
    email: "demo.student@ecoweave.preview",
    idCode: "EW-DEMO-STU-0142",
    college: "Sample Institute of Technology",
    department: "Computer Science & Engineering",
    degree: "B.Tech",
    year: "3rd Year",
    gpa: "8.7 / 10 (Preview)",
    skills: ["TypeScript", "Python", "Machine Learning", "React", "SQL"],
    interests: ["Sustainable Computing", "Applied AI", "IoT Systems"],
    profileCompletion: 92,
  },
  applications: [
    { id: "APP-D01", role: "Applied AI Research Intern", domain: "Artificial Intelligence", status: "SELECTED", appliedOn: "12 Nov 2026" },
    { id: "APP-D02", role: "Full-Stack Web Systems Intern", domain: "Web Development", status: "SHORTLISTED", appliedOn: "28 Nov 2026" },
    { id: "APP-D03", role: "IoT Telemetry Engineering Intern", domain: "Internet of Things", status: "UNDER_REVIEW", appliedOn: "05 Dec 2026" },
  ],
  activeInternship: {
    title: "Applied AI Research Intern",
    mentor: "Dr. Meera Nair (Demo)",
    cohort: "Winter 2026 Demo Cohort",
    mode: "Remote-First",
    duration: "10 Weeks",
    progress: 68,
    milestones: [
      { title: "Literature Survey & Problem Framing", due: "02 Dec 2026", status: "COMPLETED" },
      { title: "Baseline Dataset Pipeline", due: "16 Dec 2026", status: "COMPLETED" },
      { title: "Model Evaluation & Ablation Notes", due: "04 Jan 2027", status: "IN_PROGRESS" },
      { title: "Final Technical Brief", due: "18 Jan 2027", status: "PENDING" },
    ],
  },
  tasks: [
    { title: "Benchmark energy usage on quantized model", due: "02 Jan 2027", status: "IN_PROGRESS", priority: "High" },
    { title: "Upload clean preprocessing notebook", due: "28 Dec 2026", status: "SUBMITTED", priority: "Medium" },
    { title: "Incorporate mentor feedback on evaluation table", due: "20 Dec 2026", status: "APPROVED", priority: "Normal" },
  ],
  courses: [
    { code: "EW-101", title: "Foundations of Applied Machine Learning", progress: 78, lessons: "14 / 18", status: "In Progress" },
    { code: "EW-204", title: "Modern Full-Stack Architecture", progress: 100, lessons: "12 / 12", status: "Completed" },
    { code: "EW-308", title: "Research Writing & Literature Review", progress: 40, lessons: "4 / 10", status: "In Progress" },
  ],
  research: [
    { title: "Low-Power Edge Inference for Campus Sensors", domain: "Sustainable Computing", role: "Participant", mentor: "Dr. Meera Nair (Demo)", status: "APPROVED" },
    { title: "Idea: Lightweight Lab Equipment Standby Logger", domain: "IoT Systems", role: "Idea Bank Author", mentor: "Review Committee", status: "UNDER_REVIEW" },
  ],
  notifications: [
    { title: "Mentor feedback posted", category: "MENTOR_FEEDBACK", time: "2 hours ago", detail: "Evaluation table looks clear. Add variance across 3 runs." },
    { title: "Certificate ready (preview)", category: "CERTIFICATE_ISSUANCE", time: "1 day ago", detail: "EW-204 Modern Full-Stack Architecture completion record." },
    { title: "Upcoming milestone deadline", category: "PROJECT_ASSIGNMENT", time: "2 days ago", detail: "Model Evaluation & Ablation Notes due on 04 Jan 2027." },
  ],
  certificates: [
    { ref: "DEMO-CRS-2026-8F1A", title: "Modern Full-Stack Architecture (Sample)", issuedOn: "10 Dec 2026", status: "DEMO PREVIEW" },
  ],
};

export const DEMO_MENTOR_DATA = {
  profile: {
    name: "Dr. Meera Nair (Demo)",
    email: "demo.mentor@ecoweave.preview",
    qualification: "Ph.D. in Computer Science",
    institution: "EcoWeave Preview Faculty Collective",
    expertise: ["Machine Learning", "Sustainable AI", "Research Methodology"],
  },
  students: [
    { id: "STU-D1", name: "Aarav Kulkarni", track: "Applied AI Research", progress: 68, attendance: "94%", status: "Active" },
    { id: "STU-D2", name: "Diya Menon", track: "Applied AI Research", progress: 82, attendance: "100%", status: "On Track" },
    { id: "STU-D3", name: "Rohan Deshmukh", track: "Sustainable Edge Systems", progress: 51, attendance: "88%", status: "Needs Check-in" },
  ],
  projects: [
    { title: "Applied AI Research Cohort", participants: 2, duration: "10 Weeks", status: "PUBLISHED" },
    { title: "Sustainable Edge Inference Lab", participants: 1, duration: "12 Weeks", status: "IN_PROGRESS" },
  ],
  submissions: [
    { id: "SUB-D1", student: "Aarav Kulkarni", task: "Dataset Preprocessing Notebook", version: "v2", submittedOn: "25 Dec 2026", status: "PENDING_REVIEW" },
    { id: "SUB-D2", student: "Rohan Deshmukh", task: "Sensor Baseline Latency Log", version: "v1", submittedOn: "24 Dec 2026", status: "REVISION_REQUESTED" },
    { id: "SUB-D3", student: "Diya Menon", task: "Literature Synthesis Matrix", version: "v1", submittedOn: "22 Dec 2026", status: "APPROVED" },
  ],
  tasks: [
    { title: "Energy-aware model benchmark", assignee: "Aarav Kulkarni", due: "02 Jan 2027", status: "IN_PROGRESS" },
    { title: "Reproducible seed script", assignee: "All Cohort", due: "06 Jan 2027", status: "TODO" },
    { title: "Draft abstract review", assignee: "Diya Menon", due: "29 Dec 2026", status: "SUBMITTED" },
  ],
  feedback: [
    { student: "Diya Menon", date: "22 Dec 2026", note: "Strong comparison table and well-cited primary papers." },
    { student: "Rohan Deshmukh", date: "21 Dec 2026", note: "Include idle power draw baseline before finalizing the chart." },
  ],
  evaluations: [
    { student: "Diya Menon", technical: 9, communication: 9, reliability: 10, recommended: true },
    { student: "Aarav Kulkarni", technical: 8, communication: 8, reliability: 9, recommended: false },
  ],
};

export const DEMO_ADMIN_DATA = {
  stats: [
    { label: "Total Users (Demo)", value: "1,240" },
    { label: "Active Internships", value: "9" },
    { label: "Pending Applications", value: "47" },
    { label: "Published Courses", value: "12" },
    { label: "Research Projects", value: "6" },
    { label: "Active Ambassadors", value: "38" },
  ],
  users: [
    { name: "Aarav Kulkarni", email: "aarav.demo@example.invalid", role: "STUDENT", status: "Active" },
    { name: "Dr. Meera Nair", email: "meera.demo@example.invalid", role: "MENTOR", status: "Verified" },
    { name: "Kabir Verma", email: "kabir.demo@example.invalid", role: "AMBASSADOR", status: "Active" },
    { name: "Helios Labs Contact", email: "partner.demo@example.invalid", role: "PARTNER", status: "Approved" },
  ],
  internships: [
    { title: "Applied AI Research Intern", domain: "AI", openings: 6, applicants: 24, status: "PUBLISHED" },
    { title: "Web Systems Engineering Intern", domain: "Web Development", openings: 8, applicants: 31, status: "PUBLISHED" },
    { title: "Cybersecurity Foundations Intern", domain: "Cybersecurity", openings: 4, applicants: 15, status: "DRAFT" },
  ],
  applications: [
    { student: "Aarav Kulkarni", internship: "Applied AI Research Intern", submitted: "12 Nov 2026", status: "SELECTED" },
    { student: "Neha Rao", internship: "Web Systems Engineering Intern", submitted: "19 Dec 2026", status: "SHORTLISTED" },
    { student: "Siddharth Jain", internship: "Cybersecurity Foundations Intern", submitted: "23 Dec 2026", status: "UNDER_REVIEW" },
  ],
  courses: [
    { code: "EW-101", title: "Foundations of Applied ML", enrolled: 184, price: "Free", status: "PUBLISHED" },
    { code: "EW-204", title: "Modern Full-Stack Architecture", enrolled: 142, price: "₹1,499 (Demo)", status: "PUBLISHED" },
    { code: "EW-308", title: "Research Writing Lab", enrolled: 63, price: "Free", status: "PUBLISHED" },
  ],
  assignments: [
    { mentor: "Dr. Meera Nair", internship: "Applied AI Research Intern", students: 5 },
    { mentor: "Prof. Vikram Sen", internship: "Web Systems Engineering Intern", students: 6 },
  ],
  researchAndAmbassadors: [
    { item: "Sustainable Edge Inference Study", type: "Research Project", status: "PUBLISHED", detail: "12 approved participants" },
    { item: "Campus Reading Circles — South Zone", type: "Ambassador Campaign", status: "ACTIVE", detail: "14 reports awaiting review" },
    { item: "Zero-Trust IoT Auth Note", type: "Idea Bank", status: "UNDER_REVIEW", detail: "Submitted 22 Dec 2026" },
  ],
  analyticsSeries: [
    { month: "Jul", applications: 32, enrolments: 54 },
    { month: "Aug", applications: 48, enrolments: 71 },
    { month: "Sep", applications: 63, enrolments: 92 },
    { month: "Oct", applications: 58, enrolments: 108 },
    { month: "Nov", applications: 74, enrolments: 126 },
    { month: "Dec", applications: 81, enrolments: 139 },
  ],
};

export const DEMO_AMBASSADOR_DATA = {
  profile: {
    name: "Kabir Verma (Demo)",
    email: "demo.ambassador@ecoweave.preview",
    college: "National Sample Engineering College",
    region: "West India Zone",
    department: "Electronics & Communication",
    term: "2026–2027 Demo Cohort",
  },
  activities: [
    { title: "Host AI Ethics Reading Circle", due: "05 Jan 2027", status: "TODO", deliverable: "Attendance summary + 3 key takeaways" },
    { title: "Share Winter Internship Briefing", due: "28 Dec 2026", status: "SUBMITTED", deliverable: "Event link + slide deck" },
    { title: "Orientation Q&A Session", due: "10 Dec 2026", status: "APPROVED", deliverable: "Feedback summary" },
  ],
  campaigns: [
    { title: "Responsible Technology Campus Series", region: "All Regions", status: "ACTIVE", deadline: "31 Jan 2027" },
    { title: "Student Research Onboarding Drive", region: "West India Zone", status: "ACTIVE", deadline: "15 Feb 2027" },
  ],
  reports: [
    { campaign: "Responsible Technology Series", events: "1 Workshop", participants: 42, status: "APPROVED", submitted: "12 Dec 2026" },
    { campaign: "Research Onboarding Drive", events: "1 Info Session", participants: 28, status: "SUBMITTED", submitted: "23 Dec 2026" },
  ],
  achievements: [
    { title: "Campus Community Builder Recognition (Sample)", date: "15 Dec 2026", ref: "DEMO-AMB-2026-4C21" },
  ],
};

export const DEMO_PARTNER_DATA = {
  profile: {
    organization: "Helios Systems Lab (Demo)",
    contactPerson: "Ananya Kapoor (Demo)",
    email: "demo.partner@ecoweave.preview",
    type: "Technology & R&D Organization",
    website: "https://example.invalid",
    status: "Approved Partner (Preview)",
  },
  opportunities: [
    { title: "Embedded IoT Firmware Intern", domain: "Internet of Things", openings: 3, applicants: 14, status: "PUBLISHED" },
    { title: "Applied Cloud Observability Intern", domain: "Web Development", openings: 2, applicants: 19, status: "PUBLISHED" },
  ],
  candidates: [
    { name: "Tanvi Joshi", opportunity: "Embedded IoT Firmware Intern", year: "4th Year", skills: "C, FreeRTOS, MQTT", status: "SHORTLISTED" },
    { name: "Arjun Pillai", opportunity: "Applied Cloud Observability Intern", year: "3rd Year", skills: "TypeScript, Docker, Go", status: "UNDER_REVIEW" },
  ],
  collaboration: [
    { topic: "Capstone Problem Statement Review", schedule: "Bi-weekly", owner: "R&D Mentorship Liaison" },
    { topic: "Guest Technical Seminar Series", schedule: "Quarterly", owner: "Academic Partnerships Desk" },
  ],
};

export const DEMO_INSTRUCTOR_DATA = {
  profile: {
    name: "Prof. Vikram Sen (Demo)",
    email: "demo.instructor@ecoweave.preview",
    specialization: "Software Architecture & Applied Systems",
  },
  courses: [
    { code: "EW-204", title: "Modern Full-Stack Architecture", students: 142, lessons: 12, status: "PUBLISHED" },
    { code: "EW-312", title: "Designing Reliable APIs", students: 88, lessons: 10, status: "PUBLISHED" },
  ],
  students: [
    { name: "Aarav Kulkarni", course: "EW-204", progress: "100%", status: "Completed" },
    { name: "Priya Nair", course: "EW-204", progress: "75%", status: "In Progress" },
    { name: "Devansh Patel", course: "EW-312", progress: "60%", status: "In Progress" },
  ],
  lessons: [
    { course: "EW-204", title: "Server Components vs Client Boundaries", type: "VIDEO", duration: "28 min" },
    { course: "EW-204", title: "Database Indexing & Query Hygiene", type: "TEXT", duration: "22 min" },
    { course: "EW-312", title: "Idempotency & Rate Limiting Patterns", type: "PDF", duration: "30 min" },
  ],
  assignments: [
    { course: "EW-204", title: "Role-Based Access Control Design Brief", submissions: 34, due: "03 Jan 2027" },
    { course: "EW-312", title: "API Security Threat Model", submissions: 19, due: "08 Jan 2027" },
  ],
  pendingGrading: [
    { student: "Priya Nair", assignment: "RBAC Design Brief", submitted: "25 Dec 2026", type: "SHORT_ANSWER" },
    { student: "Devansh Patel", assignment: "API Security Threat Model", submitted: "24 Dec 2026", type: "FILE" },
  ],
};
