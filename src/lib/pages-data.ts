/* ==========================================
   ABOUT PAGE DATA
========================================== */

export const ABOUT_CORE_VALUES = [
  {
    index: "01",
    title: "Curiosity",
    description:
      "We encourage thoughtful questioning, exploratory learning, and the confidence to examine unfamiliar disciplines with an open mind.",
  },
  {
    index: "02",
    title: "Academic Rigour",
    description:
      "Every curriculum outline, project brief, and research guide prioritizes conceptual clarity, sound methodology, and honest documentation.",
  },
  {
    index: "03",
    title: "Collaboration",
    description:
      "Meaningful innovation happens across disciplines. We cultivate respectful peer review, shared inquiry, and constructive team practice.",
  },
  {
    index: "04",
    title: "Responsible Innovation",
    description:
      "Technical progress should serve people and ecosystems thoughtfully. We emphasize ethics, accessibility, and sustainability in every domain.",
  },
];

export const ABOUT_APPROACH = [
  {
    phase: "Foundation",
    title: "Conceptual Clarity First",
    description:
      "Learners build structured mental models through curated reading, guided modules, and domain fundamentals before jumping into complex tooling.",
  },
  {
    phase: "Application",
    title: "Practice Through Real Workflows",
    description:
      "Guided assignments, internship projects, and collaborative labs translate abstract knowledge into documented, reviewable work.",
  },
  {
    phase: "Reflection",
    title: "Inquiry & Continuous Growth",
    description:
      "Peer dialogue, mentor feedback, and clear written reflection help students articulate what they built, why it matters, and what comes next.",
  },
];

export const ABOUT_FOCUS_AREAS = [
  {
    title: "Applied Internships",
    description:
      "Mentored, project-oriented cohorts connecting academic study with structured technical execution across nine core disciplines.",
    href: "/internships",
    linkLabel: "Explore Internships",
  },
  {
    title: "Online Learning",
    description:
      "Modular courses and study pathways emphasizing durable technical literacy, foundational depth, and self-directed pacing.",
    href: "/courses",
    linkLabel: "View Courses",
  },
  {
    title: "Research & Innovation",
    description:
      "Interdisciplinary inquiry encouraging literature synthesis, hypothesis testing, ethical evaluation, and prototype exploration.",
    href: "/research",
    linkLabel: "Discover Research",
  },
  {
    title: "Student Leadership",
    description:
      "A campus-connected ambassador community fostering peer knowledge sharing, study circles, and collaborative student events.",
    href: "/ambassador",
    linkLabel: "Ambassador Programme",
  },
];

/* ==========================================
   INTERNSHIPS PAGE DATA
========================================== */

export type InternshipCategory = "All" | "AI & Data" | "Engineering" | "Applied Science";

export type InternshipDomain = {
  id: string;
  title: string;
  category: Exclude<InternshipCategory, "All">;
  description: string;
  topics: string[];
  icon:
    | "brain"
    | "cpu"
    | "chart"
    | "radio"
    | "code"
    | "bot"
    | "shield"
    | "dna"
    | "sparkles";
};

export const INTERNSHIP_CATEGORIES: InternshipCategory[] = [
  "All",
  "AI & Data",
  "Engineering",
  "Applied Science",
];

export const INTERNSHIP_DOMAINS: InternshipDomain[] = [
  {
    id: "ai",
    title: "Artificial Intelligence",
    category: "AI & Data",
    description:
      "Explore foundational reasoning systems, prompt and model evaluation, and responsible AI workflow design for practical problem-solving.",
    topics: ["Reasoning Systems", "Evaluation Ethics", "Applied Workflows"],
    icon: "brain",
  },
  {
    id: "ml",
    title: "Machine Learning",
    category: "AI & Data",
    description:
      "Practice supervised and unsupervised modeling, feature engineering, validation habits, and reproducible experiment documentation.",
    topics: ["Model Training", "Feature Design", "Validation"],
    icon: "cpu",
  },
  {
    id: "data-science",
    title: "Data Science",
    category: "AI & Data",
    description:
      "Build fluency in exploratory analysis, data cleaning, statistical reasoning, and clear visual storytelling from structured datasets.",
    topics: ["Exploratory Analysis", "Data Pipelines", "Visualization"],
    icon: "chart",
  },
  {
    id: "iot",
    title: "Internet of Things",
    category: "Engineering",
    description:
      "Study connected sensor architectures, device-to-cloud telemetry concepts, and lightweight protocols for smart environments.",
    topics: ["Sensor Networks", "Edge Telemetry", "Connected Systems"],
    icon: "radio",
  },
  {
    id: "web-dev",
    title: "Web Development",
    category: "Engineering",
    description:
      "Design and engineer accessible, responsive, and maintainable full-stack web applications grounded in modern software practices.",
    topics: ["Frontend Systems", "API Architecture", "Accessibility"],
    icon: "code",
  },
  {
    id: "robotics",
    title: "Robotics",
    category: "Engineering",
    description:
      "Investigate control fundamentals, kinematics concepts, simulation environments, and autonomous perception pipelines.",
    topics: ["Control Systems", "Simulation", "Perception"],
    icon: "bot",
  },
  {
    id: "cybersecurity",
    title: "Cybersecurity",
    category: "Engineering",
    description:
      "Develop security-first thinking across threat modeling, defensive architecture, safe coding practices, and privacy fundamentals.",
    topics: ["Threat Modeling", "Secure Coding", "Privacy Basics"],
    icon: "shield",
  },
  {
    id: "biotechnology",
    title: "Biotechnology",
    category: "Applied Science",
    description:
      "Bridge life sciences and computation through bioinformatics literacy, literature synthesis, and sustainable bio-innovation concepts.",
    topics: ["Bioinformatics", "Data Literacy", "Bio-Innovation"],
    icon: "dna",
  },
  {
    id: "emerging-tech",
    title: "Emerging Technologies",
    category: "Applied Science",
    description:
      "Examine interdisciplinary frontiers including green computing, spatial interfaces, distributed ledgers, and human-centered tooling.",
    topics: ["Green Computing", "Systems Design", "Tech Assessment"],
    icon: "sparkles",
  },
];

export const INTERNSHIP_BENEFITS = [
  {
    title: "Structured Project Briefs",
    description:
      "Work against clearly scoped milestones that build habits in planning, version control, documentation, and review.",
  },
  {
    title: "Guided Mentorship",
    description:
      "Receive constructive direction on technical approach, code clarity, analytical rigor, and communication.",
  },
  {
    title: "Portfolio-Ready Documentation",
    description:
      "Conclude each track with well-structured project write-ups and artifacts you can discuss confidently in academic or career settings.",
  },
  {
    title: "Interdisciplinary Exposure",
    description:
      "Collaborate across perspectives where computing, design, engineering, and scientific inquiry intersect.",
  },
  {
    title: "Flexible Academic Alignment",
    description:
      "Designed to complement ongoing university coursework through structured, remote-first participation rhythms.",
  },
  {
    title: "Completion Recognition",
    description:
      "Participants who fulfill project milestones receive formal completion documentation reflecting their domain work.",
  },
];

export const INTERNSHIP_ELIGIBILITY = [
  "Undergraduate, postgraduate, or recent graduates from engineering, science, computing, or related disciplines.",
  "Demonstrated curiosity and foundational familiarity in the selected internship domain (prior industry experience is not required).",
  "Ability to commit consistent weekly hours for project work, review check-ins, and clear documentation.",
  "Commitment to academic integrity, original work, and respectful peer collaboration.",
];

export const INTERNSHIP_PROCESS = [
  {
    step: "01",
    title: "Select Your Domain",
    description:
      "Review available technical and scientific tracks and identify the discipline that best fits your academic direction.",
  },
  {
    step: "02",
    title: "Submit Interest",
    description:
      "Complete your profile registration and share your current background, learning goals, and preferred track.",
  },
  {
    step: "03",
    title: "Onboarding & Orientation",
    description:
      "Receive track guidelines, project scope expectations, communication norms, and milestone schedules.",
  },
  {
    step: "04",
    title: "Build & Review",
    description:
      "Progress through structured project tasks with check-ins, peer learning, and iterative feedback.",
  },
  {
    step: "05",
    title: "Completion & Recognition",
    description:
      "Present your finalized work and documentation to receive formal completion recognition.",
  },
];

export const INTERNSHIP_DURATIONS = [
  {
    label: "Exploratory Track",
    duration: "4 Weeks",
    format: "Foundational Remote Format",
    description:
      "Focused orientation ideal for first-time interns exploring domain workflows, core terminology, and a guided mini-project.",
  },
  {
    label: "Standard Cohort",
    duration: "6–8 Weeks",
    format: "Structured Remote Format",
    description:
      "Balanced timeframe allowing deeper technical implementation, iterative review cycles, and thorough documentation.",
  },
  {
    label: "Extended Research Track",
    duration: "12 Weeks",
    format: "In-Depth Collaborative Format",
    description:
      "Designed for ambitious projects involving literature synthesis, experimentation, prototyping, and reflective reporting.",
  },
];

/* ==========================================
   ONLINE COURSES PAGE DATA
========================================== */

export type CourseCategory =
  | "All"
  | "Foundations"
  | "AI & Data"
  | "Engineering"
  | "Research Skills";

export type CourseItem = {
  id: string;
  code: string;
  title: string;
  category: Exclude<CourseCategory, "All">;
  level: string;
  format: string;
  description: string;
  modules: string[];
};

export const COURSE_CATEGORIES: CourseCategory[] = [
  "All",
  "Foundations",
  "AI & Data",
  "Engineering",
  "Research Skills",
];

export const FEATURED_COURSES: CourseItem[] = [
  {
    id: "foundations-python",
    code: "EW-101",
    title: "Foundations of Computational Thinking & Python",
    category: "Foundations",
    level: "Beginner",
    format: "Self-Paced Curriculum",
    description:
      "Build clear problem-decomposition habits and expressive programming fundamentals tailored for scientific and analytical workflows.",
    modules: ["Structured Logic", "Data Structures", "Clean Scripting"],
  },
  {
    id: "applied-ml-essentials",
    code: "EW-204",
    title: "Applied Machine Learning Essentials",
    category: "AI & Data",
    level: "Intermediate",
    format: "Guided Modular Track",
    description:
      "Learn how to frame prediction problems, prepare clean datasets, evaluate models responsibly, and communicate trade-offs honestly.",
    modules: ["Data Preparation", "Supervised Models", "Evaluation"],
  },
  {
    id: "modern-web-architecture",
    code: "EW-212",
    title: "Modern Accessible Web Engineering",
    category: "Engineering",
    level: "Intermediate",
    format: "Project-Based Track",
    description:
      "Master semantic markup, TypeScript component design, responsive layouts, and performance-conscious web architecture.",
    modules: ["UI Architecture", "Accessibility", "TypeScript"],
  },
  {
    id: "data-storytelling",
    code: "EW-118",
    title: "Data Analysis & Academic Visualization",
    category: "AI & Data",
    level: "Beginner–Intermediate",
    format: "Self-Paced Curriculum",
    description:
      "Develop rigorous exploratory habits and craft clear, honest charts and analytical narratives suited for reports and presentations.",
    modules: ["Descriptive Stats", "Visual Clarity", "Insight Writing"],
  },
  {
    id: "security-fundamentals",
    code: "EW-225",
    title: "Cybersecurity & Privacy Principles",
    category: "Engineering",
    level: "Beginner–Intermediate",
    format: "Guided Modular Track",
    description:
      "Understand core security concepts, risk assessment frameworks, secure development checklists, and ethical digital stewardship.",
    modules: ["Threat Thinking", "Web Safety", "Privacy Design"],
  },
  {
    id: "research-methodology",
    code: "EW-301",
    title: "Technical Research & Academic Writing",
    category: "Research Skills",
    level: "All Levels",
    format: "Seminar-Style Modules",
    description:
      "Strengthen literature review workflows, experimental framing, citation discipline, and crisp technical manuscript structure.",
    modules: ["Literature Review", "Study Design", "Paper Structure"],
  },
];

export const COURSE_BENEFITS = [
  {
    title: "Distraction-Free Structure",
    description:
      "Calm, logically sequenced lessons built around deep comprehension rather than fragmented tutorials.",
  },
  {
    title: "Theory Connected to Practice",
    description:
      "Each course pairs conceptual explanations with guided exercises, design prompts, or documentation templates.",
  },
  {
    title: "Academic & Career Alignment",
    description:
      "Curriculum blueprints reinforce skills sought in internships, capstone projects, and interdisciplinary research.",
  },
  {
    title: "Self-Paced Flexibility",
    description:
      "Designed to fit naturally alongside semester schedules, exams, and independent study rhythms.",
  },
];

export const COURSE_PROCESS = [
  {
    number: "01",
    title: "Choose a Track",
    description:
      "Browse categories and select a course aligned with your current level and learning goals.",
  },
  {
    number: "02",
    title: "Register Your Interest",
    description:
      "Reserve your spot through the EcoWeave portal as upcoming cohort releases open.",
  },
  {
    number: "03",
    title: "Learn & Practice",
    description:
      "Work steadily through structured modules, guided reflections, and applied exercises.",
  },
  {
    number: "04",
    title: "Demonstrate Understanding",
    description:
      "Complete the closing capstone exercise to document your learning outcomes clearly.",
  },
];

/* ==========================================
   RESEARCH PAGE DATA
========================================== */

export const RESEARCH_PAGE_DOMAINS = [
  {
    title: "Sustainable Computing",
    subtitle: "Green Architecture & Resource Efficiency",
    description:
      "Studying energy-aware algorithms, lightweight web delivery, and carbon-conscious system design across modern software stacks.",
    icon: "leaf" as const,
  },
  {
    title: "Applied AI & Data Science",
    subtitle: "Interpretable & Ethical Intelligence",
    description:
      "Evaluating model fairness, explainability, dataset quality, and dependable decision support across real-world scenarios.",
    icon: "cpu" as const,
  },
  {
    title: "Human-Centered EdTech",
    subtitle: "Inclusive Digital Pedagogy",
    description:
      "Designing calm, accessible learning interfaces, knowledge mapping frameworks, and collaborative study environments.",
    icon: "globe" as const,
  },
  {
    title: "Connected Systems & IoT",
    subtitle: "Resilient Sensing & Edge Intelligence",
    description:
      "Examining reliable telemetry pipelines, interoperability patterns, and environmental monitoring architectures.",
    icon: "network" as const,
  },
  {
    title: "Computational Biotechnology",
    subtitle: "Bioinformatics & Life-Science Data",
    description:
      "Exploring accessible data analysis techniques and interdisciplinary inquiry connecting computing with biological sciences.",
    icon: "dna" as const,
  },
  {
    title: "Security & Trustworthy Systems",
    subtitle: "Privacy, Resilience & Governance",
    description:
      "Investigating privacy-preserving engineering, threat awareness, and transparent documentation for dependable software.",
    icon: "shield" as const,
  },
];

export const RESEARCH_OPPORTUNITIES = [
  {
    title: "Literature Synthesis Groups",
    description:
      "Collaborative reading circles focused on dissecting foundational and recent papers with structured summary notes.",
  },
  {
    title: "Applied Prototype Labs",
    description:
      "Small-team explorations translating well-framed research questions into testable proofs of concept.",
  },
  {
    title: "Methodology & Writing Guidance",
    description:
      "Structured feedback on problem statements, experimental design, citation discipline, and clear technical writing.",
  },
  {
    title: "Cross-Campus Study Exchanges",
    description:
      "Remote discussions connecting students from varied academic backgrounds around shared interdisciplinary themes.",
  },
];

export const IDEA_SUBMISSION_STEPS = [
  {
    index: "01",
    title: "Frame the Question",
    description:
      "Identify a clear problem space, explain why it matters, and note the domain it touches.",
  },
  {
    index: "02",
    title: "Outline Your Approach",
    description:
      "Briefly describe the methods, datasets, tools, or reading material you hope to explore.",
  },
  {
    index: "03",
    title: "Share for Review",
    description:
      "Send your concept note through the Contact page so mentors can assess fit and collaboration options.",
  },
];

/* ==========================================
   STUDENT AMBASSADOR PAGE DATA
========================================== */

export const AMBASSADOR_RESPONSIBILITIES = [
  {
    title: "Campus Representation",
    description:
      "Serve as a thoughtful point of contact sharing EcoWeave programmes, learning resources, and research initiatives within your institution.",
  },
  {
    title: "Community Building",
    description:
      "Foster inclusive study circles, peer discussions, and collaborative learning groups that encourage curiosity across departments.",
  },
  {
    title: "Event & Session Support",
    description:
      "Help coordinate introductory talks, reading groups, project showcases, and orientation sessions for fellow students.",
  },
  {
    title: "Feedback & Outreach",
    description:
      "Share constructive student perspectives that help EcoWeave refine courses, internship briefs, and communication clarity.",
  },
];

export const AMBASSADOR_BENEFITS = [
  {
    title: "Leadership Experience",
    description:
      "Develop practical skills in community coordination, event planning, and clear peer communication.",
  },
  {
    title: "Early Programme Visibility",
    description:
      "Stay informed on upcoming internship tracks, course releases, and interdisciplinary research initiatives.",
  },
  {
    title: "Collaborative Peer Network",
    description:
      "Connect with motivated student representatives across varied academic disciplines and regions.",
  },
  {
    title: "Formal Recognition",
    description:
      "Receive documentation acknowledging your term of service and active campus contributions.",
  },
];

export const AMBASSADOR_ELIGIBILITY = [
  "Currently enrolled undergraduate or postgraduate student at an accredited college or university.",
  "Genuine enthusiasm for technology, academic learning, research, and collaborative student communities.",
  "Reliable communication habits and the ability to balance ambassador activities alongside coursework.",
  "Respectful, inclusive conduct aligned with EcoWeave's academic values.",
];

export const AMBASSADOR_SELECTION = [
  {
    number: "01",
    title: "Express Interest",
    description:
      "Register your profile and share your institution, field of study, and motivation for joining.",
  },
  {
    number: "02",
    title: "Profile Review",
    description:
      "Applications are reviewed for clarity of intent, community mindset, and alignment with EcoWeave values.",
  },
  {
    number: "03",
    title: "Introductory Conversation",
    description:
      "Shortlisted students participate in a brief conversation about campus ideas and collaboration style.",
  },
  {
    number: "04",
    title: "Onboarding & Term Start",
    description:
      "Selected ambassadors receive orientation guides, communication resources, and a clear term roadmap.",
  },
];

export const AMBASSADOR_ACTIVITIES = [
  {
    label: "Study Circles",
    description: "Small peer-led gatherings exploring computing, AI, or research fundamentals.",
  },
  {
    label: "Campus Briefings",
    description: "Informative introductions explaining internship tracks and application pathways.",
  },
  {
    label: "Peer Mentoring",
    description: "Supporting younger students navigating projects, documentation, and technical tools.",
  },
  {
    label: "Knowledge Sharing",
    description: "Curating helpful reading lists, project reflections, and community summaries.",
  },
];
