export type DemoUserRole =
  | "STUDENT"
  | "MENTOR"
  | "ADMIN"
  | "AMBASSADOR"
  | "PARTNER"
  | "INSTRUCTOR";

export type DemoUser = {
  id: string;
  name: string;
  email: string;
  role: DemoUserRole;
  status: "ACTIVE" | "PENDING" | "SUSPENDED" | "VERIFIED";
  department?: string;
  institution?: string;
  degree?: string;
  year?: string;
  skills?: string;
  bio?: string;
  region?: string;
  orgType?: string;
  website?: string;
};

export type DemoInternship = {
  id: string;
  title: string;
  domain: string;
  partnerId?: string;
  duration: string;
  mode: string;
  stipend: string;
  openings: number;
  status: "DRAFT" | "PENDING_APPROVAL" | "PUBLISHED" | "ARCHIVED";
  description: string;
  mentorId?: string;
};

export type DemoApplication = {
  id: string;
  internshipId: string;
  studentId: string;
  status: "SUBMITTED" | "UNDER_REVIEW" | "SHORTLISTED" | "SELECTED" | "REJECTED";
  coverNote: string;
  appliedAt: string;
  mentorId?: string;
  completionStatus: "IN_PROGRESS" | "RECOMMENDED" | "APPROVED";
  adminNote?: string;
};

export type DemoTask = {
  id: string;
  internshipId: string;
  mentorId: string;
  studentId: string; // "" for all assigned on internship
  title: string;
  description: string;
  dueDate: string;
  status: "TODO" | "SUBMITTED" | "REVISION_REQUESTED" | "APPROVED";
  submissionNote?: string;
  submissionFileName?: string;
  grade?: string;
  feedback?: string;
};

export type DemoMilestone = {
  id: string;
  internshipId: string;
  title: string;
  dueDate: string;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED";
};

export type DemoAttendance = {
  id: string;
  studentId: string;
  mentorId: string;
  sessionTitle: string;
  date: string;
  status: "PRESENT" | "ABSENT" | "EXCUSED";
};

export type DemoEvaluation = {
  id: string;
  applicationId: string;
  studentId: string;
  mentorId: string;
  technical: number;
  communication: number;
  reliability: number;
  summary: string;
  recommended: boolean;
  submittedAt: string;
};

export type DemoCourse = {
  id: string;
  code: string;
  title: string;
  category: string;
  instructorId: string;
  priceCents: number;
  status: "DRAFT" | "PUBLISHED";
  lessons: Array<{ id: string; title: string; type: "TEXT" | "VIDEO" | "PDF"; duration: string }>;
  quiz: {
    question: string;
    options: string[];
    correctIndex: number;
  };
};

export type DemoEnrollment = {
  id: string;
  courseId: string;
  studentId: string;
  completedLessonIds: string[];
  quizPassed: boolean;
  quizScore?: number;
  enrolledAt: string;
};

export type DemoAssignment = {
  id: string;
  courseId: string;
  title: string;
  dueDate: string;
  submissions: Array<{
    id: string;
    studentId: string;
    text: string;
    status: "SUBMITTED" | "GRADED";
    score?: number;
    feedback?: string;
    submittedAt: string;
  }>;
};

export type DemoPayment = {
  id: string;
  receiptRef: string;
  studentId: string;
  courseId: string;
  amountCents: number;
  status: "PAID" | "PENDING" | "FAILED" | "REFUNDED";
  createdAt: string;
};

export type DemoResearchProject = {
  id: string;
  title: string;
  domain: string;
  mentorId: string;
  status: "PUBLISHED" | "COMPLETED";
  participantIds: string[];
  description: string;
};

export type DemoResearchIdea = {
  id: string;
  studentId: string;
  title: string;
  domain: string;
  summary: string;
  status: "SUBMITTED" | "UNDER_REVIEW" | "APPROVED" | "REJECTED";
  reviewNote?: string;
  createdAt: string;
};

export type DemoAmbassadorActivity = {
  id: string;
  ambassadorId: string;
  title: string;
  dueDate: string;
  status: "TODO" | "SUBMITTED" | "APPROVED" | "REVISION_REQUESTED";
  reportNote?: string;
  evidenceName?: string;
  participantsCount?: number;
  adminFeedback?: string;
};

export type DemoAmbassadorApplication = {
  id: string;
  studentId: string;
  college: string;
  motivation: string;
  status: "SUBMITTED" | "APPROVED" | "REJECTED";
  createdAt: string;
};

export type DemoDocument = {
  id: string;
  type: "OFFER_LETTER" | "CERTIFICATE" | "RECEIPT" | "UPLOAD";
  refCode: string;
  title: string;
  ownerId: string;
  issuedBy: string;
  fileName?: string;
  mimeType?: string;
  sizeBytes?: number;
  status: "APPROVED" | "PENDING" | "SIMULATED";
  metaLine?: string;
  createdAt: string;
};

export type DemoMessage = {
  id: string;
  senderId: string;
  recipientId: string;
  subject: string;
  body: string;
  createdAt: string;
};

export type DemoNotification = {
  id: string;
  userId: string;
  category: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
};

export type DemoEmailLog = {
  id: string;
  to: string;
  subject: string;
  bodyPreview: string;
  status: "SIMULATED_SENT" | "SIMULATED_FAILED";
  createdAt: string;
};

export type DemoAuditLog = {
  id: string;
  actorRole: string;
  action: string;
  detail: string;
  createdAt: string;
};

export type DemoDatabase = {
  activeIdentities: {
    studentId: string;
    mentorId: string;
    adminId: string;
    ambassadorId: string;
    partnerId: string;
    instructorId: string;
  };
  users: DemoUser[];
  internships: DemoInternship[];
  applications: DemoApplication[];
  tasks: DemoTask[];
  milestones: DemoMilestone[];
  attendance: DemoAttendance[];
  evaluations: DemoEvaluation[];
  courses: DemoCourse[];
  enrollments: DemoEnrollment[];
  assignments: DemoAssignment[];
  payments: DemoPayment[];
  researchProjects: DemoResearchProject[];
  researchIdeas: DemoResearchIdea[];
  ambassadorActivities: DemoAmbassadorActivity[];
  ambassadorApplications: DemoAmbassadorApplication[];
  documents: DemoDocument[];
  messages: DemoMessage[];
  notifications: DemoNotification[];
  emailLogs: DemoEmailLog[];
  auditLogs: DemoAuditLog[];
  announcements: Array<{ id: string; title: string; body: string; targetRoles: string[]; createdAt: string }>;
  updatedAt: string;
};

const nowDate = () => "2026-12-26";

export function createInitialDemoDatabase(): DemoDatabase {
  const students: DemoUser[] = [
    ["stu-01", "Aarav Kulkarni (Demo)", "Computer Science", "Sample Tech Institute", "B.Tech", "3rd Year", "TypeScript, Python, ML"],
    ["stu-02", "Diya Menon (Demo)", "AI & Data Science", "Horizon Engineering College", "B.Tech", "4th Year", "PyTorch, SQL, Analytics"],
    ["stu-03", "Rohan Deshmukh (Demo)", "Electronics & IoT", "Central Science Institute", "B.E.", "3rd Year", "C++, ESP32, MQTT"],
    ["stu-04", "Priya Nair (Demo)", "Information Tech", "Coastal Tech University", "B.Tech", "2nd Year", "Next.js, Tailwind, Git"],
    ["stu-05", "Devansh Patel (Demo)", "Cybersecurity", "Apex Institute of Tech", "B.Tech", "4th Year", "Linux, Networking, OWASP"],
    ["stu-06", "Tanvi Joshi (Demo)", "Robotics", "National Sample College", "B.Tech", "3rd Year", "ROS2, Python, CAD"],
    ["stu-07", "Arjun Pillai (Demo)", "Computer Science", "Metro Engineering School", "M.Tech", "1st Year", "Go, Docker, Postgres"],
    ["stu-08", "Neha Rao (Demo)", "Biotechnology", "Evergreen Bio College", "B.Sc", "3rd Year", "R, Bioinformatics"],
    ["stu-09", "Siddharth Jain (Demo)", "Data Science", "Summit Tech Academy", "B.Tech", "2nd Year", "Pandas, Tableau, Python"],
    ["stu-10", "Anushka Roy (Demo)", "Web Systems", "Heritage Institute", "BCA", "3rd Year", "React, Node.js, CSS"],
    ["stu-11", "Karthik Reddy (Demo)", "Embedded Systems", "Deccan Polytech", "B.E.", "4th Year", "STM32, FreeRTOS"],
    ["stu-12", "Ishita Verma (Demo)", "Sustainable Tech", "Greenfield University", "M.Sc", "1st Year", "GIS, Energy Modeling"],
  ].map(([id, name, department, institution, degree, year, skills]) => ({
    id,
    name,
    email: `${id}.demo@example.invalid`,
    role: "STUDENT",
    status: "ACTIVE",
    department,
    institution,
    degree,
    year,
    skills,
    bio: "Synthetic learner profile created exclusively for EcoWeave Demo Mode.",
  }));

  const mentors: DemoUser[] = [
    { id: "men-01", name: "Dr. Meera Nair (Demo)", email: "meera.mentor@example.invalid", role: "MENTOR", status: "VERIFIED", department: "Applied AI", institution: "EcoWeave Faculty Sandbox", skills: "ML, Research Design" },
    { id: "men-02", name: "Prof. Vikram Sen (Demo)", email: "vikram.mentor@example.invalid", role: "MENTOR", status: "VERIFIED", department: "Web Architecture", institution: "EcoWeave Faculty Sandbox", skills: "Distributed Systems, APIs" },
    { id: "men-03", name: "Dr. Shalini Gupta (Demo)", email: "shalini.mentor@example.invalid", role: "MENTOR", status: "VERIFIED", department: "IoT & Robotics", institution: "EcoWeave Faculty Sandbox", skills: "Embedded AI, Sensors" },
    { id: "men-04", name: "Raghav Iyer (Demo)", email: "raghav.mentor@example.invalid", role: "MENTOR", status: "VERIFIED", department: "Cybersecurity", institution: "EcoWeave Faculty Sandbox", skills: "AppSec, Zero Trust" },
  ];

  const admins: DemoUser[] = [
    { id: "adm-01", name: "Nandini Bose (Demo Admin)", email: "admin1.demo@example.invalid", role: "ADMIN", status: "VERIFIED", department: "Platform Operations" },
    { id: "adm-02", name: "Sanjay Mehta (Demo Admin)", email: "admin2.demo@example.invalid", role: "ADMIN", status: "VERIFIED", department: "Academic Review" },
    { id: "adm-03", name: "Farah Khan (Demo Admin)", email: "admin3.demo@example.invalid", role: "ADMIN", status: "VERIFIED", department: "Partnerships Desk" },
  ];

  const ambassadors: DemoUser[] = [
    { id: "amb-01", name: "Kabir Verma (Demo)", email: "kabir.amb@example.invalid", role: "AMBASSADOR", status: "ACTIVE", institution: "National Sample College", region: "West India" },
    { id: "amb-02", name: "Sanya Kapoor (Demo)", email: "sanya.amb@example.invalid", role: "AMBASSADOR", status: "ACTIVE", institution: "Coastal Tech University", region: "South India" },
    { id: "amb-03", name: "Manav Sharma (Demo)", email: "manav.amb@example.invalid", role: "AMBASSADOR", status: "ACTIVE", institution: "Apex Institute", region: "North India" },
    { id: "amb-04", name: "Riya Das (Demo)", email: "riya.amb@example.invalid", role: "AMBASSADOR", status: "ACTIVE", institution: "Heritage Institute", region: "East India" },
    { id: "amb-05", name: "Vivek Rao (Demo)", email: "vivek.amb@example.invalid", role: "AMBASSADOR", status: "PENDING", institution: "Metro Engineering School", region: "Central India" },
  ];

  const partners: DemoUser[] = [
    { id: "ptr-01", name: "Helios Systems Lab (Demo)", email: "helios.partner@example.invalid", role: "PARTNER", status: "VERIFIED", orgType: "R&D & IoT", website: "https://example.invalid/helios" },
    { id: "ptr-02", name: "Vertex Cloud Group (Demo)", email: "vertex.partner@example.invalid", role: "PARTNER", status: "VERIFIED", orgType: "Cloud Software", website: "https://example.invalid/vertex" },
    { id: "ptr-03", name: "Verdant BioWorks (Demo)", email: "verdant.partner@example.invalid", role: "PARTNER", status: "PENDING", orgType: "Biotechnology", website: "https://example.invalid/verdant" },
  ];

  const instructors: DemoUser[] = [
    { id: "ins-01", name: "Prof. Vikram Sen (Demo)", email: "vikram.ins@example.invalid", role: "INSTRUCTOR", status: "VERIFIED", department: "Web Architecture" },
    { id: "ins-02", name: "Dr. Meera Nair (Demo)", email: "meera.ins@example.invalid", role: "INSTRUCTOR", status: "VERIFIED", department: "Applied AI" },
    { id: "ins-03", name: "Dr. Anil Kapoor (Demo)", email: "anil.ins@example.invalid", role: "INSTRUCTOR", status: "VERIFIED", department: "Data Science" },
    { id: "ins-04", name: "Kavita Joshi (Demo)", email: "kavita.ins@example.invalid", role: "INSTRUCTOR", status: "VERIFIED", department: "Cybersecurity" },
  ];

  const internships: DemoInternship[] = [
    { id: "int-01", title: "Applied AI Research Intern (Demo)", domain: "Artificial Intelligence", duration: "10 Weeks", mode: "Remote", stipend: "₹8,000 / mo (Demo)", openings: 6, status: "PUBLISHED", mentorId: "men-01", description: "Explore quantized ML inference and structured academic evaluation benchmarks." },
    { id: "int-02", title: "Full-Stack Web Systems Intern (Demo)", domain: "Web Development", partnerId: "ptr-02", duration: "8 Weeks", mode: "Remote", stipend: "Unpaid", openings: 8, status: "PUBLISHED", mentorId: "men-02", description: "Build modular Next.js portals with strict RBAC and accessible design systems." },
    { id: "int-03", title: "IoT Telemetry Firmware Intern (Demo)", domain: "Internet of Things", partnerId: "ptr-01", duration: "12 Weeks", mode: "Hybrid", stipend: "₹10,000 / mo (Demo)", openings: 3, status: "PUBLISHED", mentorId: "men-03", description: "Develop low-power telemetry pipelines for campus sensor prototypes." },
    { id: "int-04", title: "Cybersecurity Foundations Intern (Demo)", domain: "Cybersecurity", duration: "8 Weeks", mode: "Remote", stipend: "Unpaid", openings: 4, status: "PUBLISHED", mentorId: "men-04", description: "Threat-model APIs, verify OWASP defenses, and author security audit checklists." },
    { id: "int-05", title: "Data Science Analytics Intern (Demo)", domain: "Data Science", duration: "10 Weeks", mode: "Remote", stipend: "₹6,000 / mo (Demo)", openings: 5, status: "PUBLISHED", mentorId: "men-01", description: "Analyze longitudinal sustainability datasets and create reproducible notebooks." },
    { id: "int-06", title: "Robotics Simulation Intern (Demo)", domain: "Robotics", duration: "12 Weeks", mode: "Hybrid", stipend: "Unpaid", openings: 3, status: "PUBLISHED", mentorId: "men-03", description: "Prototype path-planning benchmarks inside simulated environments." },
    { id: "int-07", title: "Bioinformatics Data Intern (Demo)", domain: "Biotechnology", partnerId: "ptr-03", duration: "8 Weeks", mode: "Remote", stipend: "Unpaid", openings: 2, status: "PENDING_APPROVAL", description: "Structure open-access sequence metadata for academic literature review." },
    { id: "int-08", title: "Sustainable Cloud Ops Intern (Demo)", domain: "Emerging Technologies", partnerId: "ptr-02", duration: "10 Weeks", mode: "Remote", stipend: "₹7,500 / mo (Demo)", openings: 4, status: "DRAFT", description: "Measure request efficiency and cold-start footprints for edge workloads." },
  ];

  const applications: DemoApplication[] = [
    { id: "app-01", internshipId: "int-01", studentId: "stu-01", status: "SELECTED", mentorId: "men-01", completionStatus: "IN_PROGRESS", coverNote: "Eager to contribute to quantized inference experiments.", appliedAt: "2026-11-12" },
    { id: "app-02", internshipId: "int-01", studentId: "stu-02", status: "SELECTED", mentorId: "men-01", completionStatus: "RECOMMENDED", coverNote: "Published capstone on efficient transformers.", appliedAt: "2026-11-14" },
    { id: "app-03", internshipId: "int-02", studentId: "stu-04", status: "SHORTLISTED", completionStatus: "IN_PROGRESS", coverNote: "Built accessible Next.js student portal prototypes.", appliedAt: "2026-11-28" },
    { id: "app-04", internshipId: "int-03", studentId: "stu-03", status: "SELECTED", mentorId: "men-03", completionStatus: "IN_PROGRESS", coverNote: "Hands-on with ESP32 and MQTT sensor arrays.", appliedAt: "2026-11-30" },
    { id: "app-05", internshipId: "int-04", studentId: "stu-05", status: "UNDER_REVIEW", completionStatus: "IN_PROGRESS", coverNote: "Focusing on OWASP Top 10 and secure auth flows.", appliedAt: "2026-12-03" },
    { id: "app-06", internshipId: "int-06", studentId: "stu-06", status: "SUBMITTED", completionStatus: "IN_PROGRESS", coverNote: "ROS2 navigation lab assistant experience.", appliedAt: "2026-12-08" },
    { id: "app-07", internshipId: "int-02", studentId: "stu-07", status: "SHORTLISTED", completionStatus: "IN_PROGRESS", coverNote: "Backend APIs and PostgreSQL indexing.", appliedAt: "2026-12-10" },
    { id: "app-08", internshipId: "int-05", studentId: "stu-09", status: "UNDER_REVIEW", completionStatus: "IN_PROGRESS", coverNote: "Statistical modeling and Python dashboards.", appliedAt: "2026-12-14" },
    { id: "app-09", internshipId: "int-02", studentId: "stu-10", status: "SUBMITTED", completionStatus: "IN_PROGRESS", coverNote: "Frontend engineering and responsive UI systems.", appliedAt: "2026-12-18" },
    { id: "app-10", internshipId: "int-04", studentId: "stu-11", status: "REJECTED", completionStatus: "IN_PROGRESS", adminNote: "Insufficient prerequisite coursework for this cohort.", coverNote: "Interested in embedded security.", appliedAt: "2026-12-01" },
  ];

  const tasks: DemoTask[] = [
    { id: "tsk-01", internshipId: "int-01", mentorId: "men-01", studentId: "stu-01", title: "Benchmark Quantized Model Latency", description: "Compare FP32 vs INT8 inference on sample dataset.", dueDate: "2027-01-05", status: "TODO" },
    { id: "tsk-02", internshipId: "int-01", mentorId: "men-01", studentId: "stu-01", title: "Upload Preprocessing Notebook", description: "Share reproducible data cleaning steps and summary.", dueDate: "2026-12-28", status: "SUBMITTED", submissionNote: "Uploaded cleaned pipeline with seed locking.", submissionFileName: "preprocessing-demo.pdf" },
    { id: "tsk-03", internshipId: "int-01", mentorId: "men-01", studentId: "stu-02", title: "Literature Synthesis Matrix", description: "Summarize 8 peer-reviewed papers on edge ML.", dueDate: "2026-12-20", status: "APPROVED", submissionNote: "Matrix submitted with DOI links.", grade: "92/100", feedback: "Excellent coverage and clear comparisons." },
    { id: "tsk-04", internshipId: "int-03", mentorId: "men-03", studentId: "stu-03", title: "MQTT Broker Stress Report", description: "Measure drop rates under 50 simulated nodes.", dueDate: "2026-12-30", status: "REVISION_REQUESTED", submissionNote: "Initial graph uploaded.", feedback: "Include idle power baseline before approval." },
    { id: "tsk-05", internshipId: "int-02", mentorId: "men-02", studentId: "stu-04", title: "RBAC Matrix Draft", description: "Document role permissions across routes.", dueDate: "2027-01-08", status: "TODO" },
  ];

  const milestones: DemoMilestone[] = [
    { id: "ms-01", internshipId: "int-01", title: "Literature Survey & Framing", dueDate: "2026-12-05", status: "COMPLETED" },
    { id: "ms-02", internshipId: "int-01", title: "Baseline Pipeline Ready", dueDate: "2026-12-20", status: "IN_PROGRESS" },
    { id: "ms-03", internshipId: "int-01", title: "Final Technical Brief", dueDate: "2027-01-18", status: "PENDING" },
  ];

  const courses: DemoCourse[] = [
    {
      id: "crs-01", code: "EW-101", title: "Foundations of Applied ML (Demo)", category: "AI & ML", instructorId: "ins-02", priceCents: 0, status: "PUBLISHED",
      lessons: [
        { id: "les-01", title: "Problem Framing & Data Hygiene", type: "TEXT", duration: "20 min" },
        { id: "les-02", title: "Evaluation Metrics Beyond Accuracy", type: "VIDEO", duration: "26 min" },
      ],
      quiz: { question: "Which metric best measures class imbalance error?", options: ["F1 Score", "Raw Count", "Batch Size"], correctIndex: 0 },
    },
    {
      id: "crs-02", code: "EW-204", title: "Modern Full-Stack Architecture (Demo)", category: "Web Engineering", instructorId: "ins-01", priceCents: 149900, status: "PUBLISHED",
      lessons: [
        { id: "les-03", title: "Server Components vs Client Boundaries", type: "VIDEO", duration: "28 min" },
        { id: "les-04", title: "Database Indexing & Transactions", type: "PDF", duration: "24 min" },
      ],
      quiz: { question: "Where should authorization checks ALWAYS run?", options: ["Browser only", "Server-side on every request", "CSS rules"], correctIndex: 1 },
    },
    {
      id: "crs-03", code: "EW-308", title: "Research Writing Lab (Demo)", category: "Research", instructorId: "ins-02", priceCents: 0, status: "PUBLISHED",
      lessons: [
        { id: "les-05", title: "Structuring a Literature Review", type: "TEXT", duration: "22 min" },
        { id: "les-06", title: "Citations & Reproducibility", type: "PDF", duration: "18 min" },
      ],
      quiz: { question: "What ensures an experiment can be repeated reliably?", options: ["Random seeds & clear docs", "Hidden spreadsheets", "Screenshots only"], correctIndex: 0 },
    },
    {
      id: "crs-04", code: "EW-312", title: "Designing Reliable APIs (Demo)", category: "Systems", instructorId: "ins-01", priceCents: 99900, status: "PUBLISHED",
      lessons: [
        { id: "les-07", title: "Idempotency & Rate Limiting", type: "TEXT", duration: "25 min" },
      ],
      quiz: { question: "Which HTTP status signals too many requests?", options: ["401", "429", "200"], correctIndex: 1 },
    },
    {
      id: "crs-05", code: "EW-401", title: "Applied Data Storytelling (Demo)", category: "Data Science", instructorId: "ins-03", priceCents: 79900, status: "PUBLISHED",
      lessons: [
        { id: "les-08", title: "Designing Clear Analytical Charts", type: "VIDEO", duration: "21 min" },
      ],
      quiz: { question: "Which chart best compares category totals?", options: ["Bar chart", "Unlabeled scatter", "Blank card"], correctIndex: 0 },
    },
    {
      id: "crs-06", code: "EW-410", title: "API Security Essentials (Demo)", category: "Cybersecurity", instructorId: "ins-04", priceCents: 129900, status: "DRAFT",
      lessons: [
        { id: "les-09", title: "Preventing IDOR & Mass Assignment", type: "PDF", duration: "30 min" },
      ],
      quiz: { question: "How should passwords be stored?", options: ["Plain text", "Slow salted hash (bcrypt)", "Base64"], correctIndex: 1 },
    },
  ];

  const assignments: DemoAssignment[] = [
    { id: "asg-01", courseId: "crs-01", title: "Bias Audit Checklist", dueDate: "2027-01-04", submissions: [{ id: "asub-01", studentId: "stu-01", text: "Checked demographic splits and calibration drift.", status: "SUBMITTED", submittedAt: "2026-12-24" }] },
    { id: "asg-02", courseId: "crs-01", title: "Confusion Matrix Commentary", dueDate: "2027-01-11", submissions: [] },
    { id: "asg-03", courseId: "crs-02", title: "RBAC Design Brief", dueDate: "2027-01-03", submissions: [{ id: "asub-02", studentId: "stu-04", text: "Defined 5 roles and route matrix.", status: "GRADED", score: 88, feedback: "Clean separation of duties.", submittedAt: "2026-12-22" }] },
    { id: "asg-04", courseId: "crs-02", title: "Transaction Safety Essay", dueDate: "2027-01-12", submissions: [] },
    { id: "asg-05", courseId: "crs-03", title: "Annotated Bibliography (5 Papers)", dueDate: "2027-01-09", submissions: [] },
    { id: "asg-06", courseId: "crs-04", title: "Rate Limiter Spec", dueDate: "2027-01-14", submissions: [{ id: "asub-03", studentId: "stu-07", text: "Token bucket design with Redis fallback.", status: "SUBMITTED", submittedAt: "2026-12-25" }] },
    { id: "asg-07", courseId: "crs-05", title: "Executive Chart Redesign", dueDate: "2027-01-16", submissions: [] },
    { id: "asg-08", courseId: "crs-04", title: "Webhook Signature Verification", dueDate: "2027-01-19", submissions: [] },
    { id: "asg-09", courseId: "crs-03", title: "Reproducibility Checklist", dueDate: "2027-01-21", submissions: [] },
    { id: "asg-10", courseId: "crs-06", title: "OWASP Threat Model", dueDate: "2027-01-25", submissions: [] },
  ];

  return {
    activeIdentities: {
      studentId: "stu-01",
      mentorId: "men-01",
      adminId: "adm-01",
      ambassadorId: "amb-01",
      partnerId: "ptr-01",
      instructorId: "ins-01",
    },
    users: [...students, ...mentors, ...admins, ...ambassadors, ...partners, ...instructors],
    internships,
    applications,
    tasks,
    milestones,
    attendance: [
      { id: "att-01", studentId: "stu-01", mentorId: "men-01", sessionTitle: "Week 1 Check-in", date: "2026-12-12", status: "PRESENT" },
      { id: "att-02", studentId: "stu-02", mentorId: "men-01", sessionTitle: "Week 1 Check-in", date: "2026-12-12", status: "PRESENT" },
      { id: "att-03", studentId: "stu-01", mentorId: "men-01", sessionTitle: "Lab Review #2", date: "2026-12-19", status: "PRESENT" },
    ],
    evaluations: [
      { id: "eval-01", applicationId: "app-02", studentId: "stu-02", mentorId: "men-01", technical: 9, communication: 9, reliability: 10, summary: "Consistently high-quality research synthesis and reproducible benchmarks.", recommended: true, submittedAt: "2026-12-23" },
    ],
    courses,
    enrollments: [
      { id: "enr-01", courseId: "crs-01", studentId: "stu-01", completedLessonIds: ["les-01"], quizPassed: false, enrolledAt: "2026-12-01" },
      { id: "enr-02", courseId: "crs-02", studentId: "stu-04", completedLessonIds: ["les-03", "les-04"], quizPassed: true, quizScore: 100, enrolledAt: "2026-11-22" },
      { id: "enr-03", courseId: "crs-04", studentId: "stu-07", completedLessonIds: [], quizPassed: false, enrolledAt: "2026-12-10" },
    ],
    assignments,
    payments: [
      { id: "pay-01", receiptRef: "DEMO-RCP-2026-1001", studentId: "stu-04", courseId: "crs-02", amountCents: 149900, status: "PAID", createdAt: "2026-11-22" },
      { id: "pay-02", receiptRef: "DEMO-RCP-2026-1002", studentId: "stu-07", courseId: "crs-04", amountCents: 99900, status: "PENDING", createdAt: "2026-12-10" },
      { id: "pay-03", receiptRef: "DEMO-RCP-2026-1003", studentId: "stu-09", courseId: "crs-05", amountCents: 79900, status: "FAILED", createdAt: "2026-12-15" },
      { id: "pay-04", receiptRef: "DEMO-RCP-2026-1004", studentId: "stu-10", courseId: "crs-02", amountCents: 149900, status: "REFUNDED", createdAt: "2026-12-02" },
      { id: "pay-05", receiptRef: "DEMO-RCP-2026-1005", studentId: "stu-02", courseId: "crs-05", amountCents: 79900, status: "PAID", createdAt: "2026-12-05" },
      { id: "pay-06", receiptRef: "DEMO-RCP-2026-1006", studentId: "stu-03", courseId: "crs-04", amountCents: 99900, status: "PAID", createdAt: "2026-12-08" },
    ],
    researchProjects: [
      { id: "res-01", title: "Sustainable Edge Inference Study (Demo)", domain: "Sustainable Computing", mentorId: "men-01", status: "PUBLISHED", participantIds: ["stu-01", "stu-02"], description: "Evaluating power/latency trade-offs of lightweight models." },
      { id: "res-02", title: "Campus Sensor Telemetry Reliability (Demo)", domain: "Internet of Things", mentorId: "men-03", status: "PUBLISHED", participantIds: ["stu-03"], description: "Measuring packet loss across low-cost mesh topologies." },
      { id: "res-03", title: "Zero-Trust API Access Patterns (Demo)", domain: "Cybersecurity", mentorId: "men-04", status: "PUBLISHED", participantIds: ["stu-05"], description: "Comparative audit of session & RBAC enforcement models." },
      { id: "res-04", title: "Accessible EdTech Interfaces (Demo)", domain: "Human-Centered EdTech", mentorId: "men-02", status: "COMPLETED", participantIds: ["stu-04", "stu-10"], description: "Evaluating keyboard-first workflows in academic portals." },
    ],
    researchIdeas: [
      { id: "idea-01", studentId: "stu-01", title: "Standby Power Audit Logger", domain: "Sustainable Computing", summary: "Low-cost USB telemetry monitor for university computer labs.", status: "UNDER_REVIEW", createdAt: "2026-12-19" },
      { id: "idea-02", studentId: "stu-08", title: "Open Bio-Dataset Indexer", domain: "Biotechnology", summary: "Lightweight metadata search for student literature reviews.", status: "APPROVED", reviewNote: "Strong scope — proceed to proposal.", createdAt: "2026-12-11" },
      { id: "idea-03", studentId: "stu-12", title: "Microgrid Forecast Benchmark", domain: "Data Science", summary: "Comparing open weather feeds for solar output estimation.", status: "SUBMITTED", createdAt: "2026-12-23" },
    ],
    ambassadorActivities: [
      { id: "aact-01", ambassadorId: "amb-01", title: "Host AI Ethics Reading Circle", dueDate: "2027-01-05", status: "TODO" },
      { id: "aact-02", ambassadorId: "amb-01", title: "Winter Internship Orientation", dueDate: "2026-12-15", status: "APPROVED", reportNote: "Hosted 38 students with live Q&A.", participantsCount: 38, evidenceName: "orientation-summary.pdf", adminFeedback: "Great engagement!" },
      { id: "aact-03", ambassadorId: "amb-02", title: "Campus Research Briefing", dueDate: "2026-12-28", status: "SUBMITTED", reportNote: "Shared open tracks with CSE dept.", participantsCount: 24 },
      { id: "aact-04", ambassadorId: "amb-03", title: "Git & OSS Study Session", dueDate: "2027-01-12", status: "TODO" },
    ],
    ambassadorApplications: [
      { id: "aapp-01", studentId: "stu-04", college: "Coastal Tech University", motivation: "I want to host peer web-systems study circles.", status: "SUBMITTED", createdAt: "2026-12-20" },
    ],
    documents: [
      { id: "doc-01", type: "OFFER_LETTER", refCode: "DEMO-OFR-2026-001", title: "Applied AI Research Intern — Sample Offer Letter", ownerId: "stu-01", issuedBy: "EcoWeave Demo Sandbox", status: "APPROVED", metaLine: "Cohort: Winter 2026 (Demo) · Mentor: Dr. Meera Nair (Demo)", createdAt: "2026-11-18" },
      { id: "doc-02", type: "OFFER_LETTER", refCode: "DEMO-OFR-2026-002", title: "Applied AI Research Intern — Sample Offer Letter", ownerId: "stu-02", issuedBy: "EcoWeave Demo Sandbox", status: "APPROVED", metaLine: "Cohort: Winter 2026 (Demo)", createdAt: "2026-11-19" },
      { id: "doc-03", type: "OFFER_LETTER", refCode: "DEMO-OFR-2026-003", title: "IoT Telemetry Firmware Intern — Sample Offer Letter", ownerId: "stu-03", issuedBy: "EcoWeave Demo Sandbox", status: "APPROVED", metaLine: "Partner: Helios Systems Lab (Demo)", createdAt: "2026-12-04" },
      { id: "doc-04", type: "CERTIFICATE", refCode: "DEMO-CRS-2026-8F1A", title: "Modern Full-Stack Architecture — Sample Certificate", ownerId: "stu-04", issuedBy: "EcoWeave Demo Sandbox", status: "APPROVED", metaLine: "Course Completion Preview", createdAt: "2026-12-10" },
      { id: "doc-05", type: "CERTIFICATE", refCode: "DEMO-AMB-2026-4C21", title: "Campus Community Builder — Sample Recognition", ownerId: "amb-01", issuedBy: "EcoWeave Demo Sandbox", status: "APPROVED", metaLine: "Ambassador Activity Recognition", createdAt: "2026-12-16" },
      { id: "doc-06", type: "CERTIFICATE", refCode: "DEMO-INT-2026-9B72", title: "Applied AI Research — Sample Completion", ownerId: "stu-02", issuedBy: "EcoWeave Demo Sandbox", status: "PENDING", metaLine: "Awaiting Admin Approval", createdAt: "2026-12-23" },
    ],
    messages: [
      { id: "msg-01", senderId: "men-01", recipientId: "stu-01", subject: "Welcome to Applied AI Cohort", body: "Please share your baseline notebook before our next check-in.", createdAt: "2026-12-15" },
      { id: "msg-02", senderId: "stu-01", recipientId: "men-01", subject: "Re: Welcome to Applied AI Cohort", body: "Thanks Dr. Nair! Uploaded the cleaned preprocessing draft.", createdAt: "2026-12-16" },
      { id: "msg-03", senderId: "adm-01", recipientId: "amb-01", subject: "Winter Briefing Approved", body: "Your orientation report looks great. Ready for the next circle.", createdAt: "2026-12-18" },
      { id: "msg-04", senderId: "ptr-01", recipientId: "adm-01", subject: "Firmware Cohort Openings", body: "We submitted a new opportunity for review in the Partner Portal.", createdAt: "2026-12-20" },
      { id: "msg-05", senderId: "ins-01", recipientId: "stu-04", subject: "RBAC Brief Graded", body: "Score 88/100 posted for your design brief.", createdAt: "2026-12-22" },
      { id: "msg-06", senderId: "men-03", recipientId: "stu-03", subject: "Revision Note", body: "Add idle power baseline measurements to the broker stress report.", createdAt: "2026-12-24" },
    ],
    notifications: [
      { id: "not-01", userId: "stu-01", category: "OFFER_LETTER", title: "Sample Offer Letter Available", message: "Download DEMO-OFR-2026-001 from Uploads & Offer PDFs.", isRead: false, createdAt: "2026-12-18" },
      { id: "not-02", userId: "stu-01", category: "TASK", title: "New Task Assigned", message: "Benchmark Quantized Model Latency due 2027-01-05.", isRead: false, createdAt: "2026-12-22" },
      { id: "not-03", userId: "men-01", category: "SUBMISSION", title: "Submission Ready for Review", message: "Aarav Kulkarni submitted Upload Preprocessing Notebook.", isRead: false, createdAt: "2026-12-24" },
      { id: "not-04", userId: "adm-01", category: "APPLICATION", title: "Applications Pending Review", message: "4 demo applications are awaiting shortlisting.", isRead: false, createdAt: "2026-12-25" },
      { id: "not-05", userId: "adm-01", category: "COMPLETION", title: "Mentor Recommended Completion", message: "Dr. Meera Nair recommended Diya Menon for completion.", isRead: false, createdAt: "2026-12-23" },
      { id: "not-06", userId: "amb-01", category: "AMBASSADOR", title: "New Activity Assigned", message: "Host AI Ethics Reading Circle due 2027-01-05.", isRead: false, createdAt: "2026-12-20" },
      { id: "not-07", userId: "ptr-01", category: "PARTNER", title: "Opportunity Status", message: "IoT Telemetry Firmware Intern is live in Demo Mode.", isRead: true, createdAt: "2026-12-12" },
      { id: "not-08", userId: "ins-01", category: "GRADING", title: "Submission Awaiting Grading", message: "Devansh Patel submitted Rate Limiter Spec.", isRead: false, createdAt: "2026-12-25" },
    ],
    emailLogs: [
      { id: "eml-01", to: "stu-01.demo@example.invalid", subject: "[DEMO] Sample Offer Letter Issued", bodyPreview: "Your watermarked sample offer letter DEMO-OFR-2026-001 is ready.", status: "SIMULATED_SENT", createdAt: "2026-11-18" },
      { id: "eml-02", to: "stu-04.demo@example.invalid", subject: "[DEMO] Receipt DEMO-RCP-2026-1001", bodyPreview: "Simulated payment verified for EW-204.", status: "SIMULATED_SENT", createdAt: "2026-11-22" },
      { id: "eml-03", to: "stu-09.demo@example.invalid", subject: "[DEMO] Payment Retry Needed", bodyPreview: "Simulated failure recorded for EW-401.", status: "SIMULATED_FAILED", createdAt: "2026-12-15" },
      { id: "eml-04", to: "amb-01.demo@example.invalid", subject: "[DEMO] Recognition Awarded", bodyPreview: "Sample certificate DEMO-AMB-2026-4C21 issued.", status: "SIMULATED_SENT", createdAt: "2026-12-16" },
    ],
    auditLogs: [
      { id: "aud-01", actorRole: "ADMIN", action: "SEED_DEMO", detail: "Initialized isolated synthetic demo environment.", createdAt: nowDate() },
      { id: "aud-02", actorRole: "ADMIN", action: "OFFER_ISSUED", detail: "Issued sample offer letter DEMO-OFR-2026-001.", createdAt: "2026-11-18" },
      { id: "aud-03", actorRole: "MENTOR", action: "EVALUATION_SAVED", detail: "Recommended Diya Menon for completion.", createdAt: "2026-12-23" },
      { id: "aud-04", actorRole: "ADMIN", action: "PARTNER_VERIFIED", detail: "Approved Helios Systems Lab (Demo).", createdAt: "2026-11-29" },
      { id: "aud-05", actorRole: "INSTRUCTOR", action: "ASSIGNMENT_GRADED", detail: "Graded RBAC Design Brief for Priya Nair.", createdAt: "2026-12-22" },
      { id: "aud-06", actorRole: "ADMIN", action: "PAYMENT_REFUNDED", detail: "Simulated refund on DEMO-RCP-2026-1004.", createdAt: "2026-12-03" },
    ],
    announcements: [
      { id: "ann-01", title: "Winter 2026 Demo Cohort Active", body: "Try switching between Student, Admin, and Mentor Demo to watch workflow updates propagate live!", targetRoles: ["ALL"], createdAt: nowDate() },
    ],
    updatedAt: new Date().toISOString(),
  };
}
