export type NavItem = {
  label: string;
  href: string;
  sectionId: string;
};

export const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/", sectionId: "home" },
  { label: "About", href: "/about", sectionId: "about" },
  { label: "Internships", href: "/internships", sectionId: "internships" },
  { label: "Courses", href: "/courses", sectionId: "courses" },
  { label: "Research", href: "/research", sectionId: "research" },
  {
    label: "Ambassador Programme",
    href: "/ambassador",
    sectionId: "ambassador",
  },
  { label: "Contact", href: "/contact", sectionId: "contact" },
];

export type ProgrammeItem = {
  id: string;
  index: string;
  title: string;
  eyebrow: string;
  description: string;
  highlights: string[];
  icon: "briefcase" | "book-open" | "flask" | "users";
  href: string;
  linkLabel: string;
};

export const PROGRAMMES: ProgrammeItem[] = [
  {
    id: "internships",
    index: "01",
    title: "Internship Programmes",
    eyebrow: "Applied Practice",
    description:
      "Structured, project-oriented internships that immerse students in real engineering, design, and analytical workflows under guided mentorship.",
    highlights: ["Guided Projects", "Mentor Reviews", "Applied Workflows"],
    icon: "briefcase",
    href: "#how-it-works",
    linkLabel: "View participation path",
  },
  {
    id: "courses",
    index: "02",
    title: "Online Learning",
    eyebrow: "Structured Curriculum",
    description:
      "Thoughtfully curated courses balancing core academic theory with hands-on technical literacy across contemporary computing and innovation disciplines.",
    highlights: ["Modular Tracks", "Foundational Depth", "Self-Paced Study"],
    icon: "book-open",
    href: "#how-it-works",
    linkLabel: "Explore learning journey",
  },
  {
    id: "research-programme",
    index: "03",
    title: "Research & Innovation",
    eyebrow: "Interdisciplinary Inquiry",
    description:
      "Collaborative research cohorts encouraging critical inquiry, literature synthesis, technical prototyping, and thoughtful documentation of emerging ideas.",
    highlights: ["Domain Inquiry", "Prototype Labs", "Academic Writing"],
    icon: "flask",
    href: "#research",
    linkLabel: "Explore research domains",
  },
  {
    id: "ambassador",
    index: "04",
    title: "Student Ambassador Programme",
    eyebrow: "Campus Leadership",
    description:
      "A student-led fellowship equipping engaged learners to represent EcoWeave on campus, foster peer communities, and coordinate knowledge-sharing initiatives.",
    highlights: ["Campus Chapters", "Peer Mentorship", "Community Events"],
    icon: "users",
    href: "#how-it-works",
    linkLabel: "Learn how to participate",
  },
];

export type WhyPillar = {
  index: string;
  title: string;
  description: string;
  icon: "layers" | "building" | "microscope" | "graduation";
};

export const WHY_ECOWEAVE: WhyPillar[] = [
  {
    index: "01",
    title: "Practical learning",
    description:
      "Every curriculum module and internship track emphasizes tangible problem-solving, enabling learners to move beyond passive theory into thoughtful execution.",
    icon: "layers",
  },
  {
    index: "02",
    title: "Industry collaboration",
    description:
      "Programme structures are shaped around real-world standards, documentation habits, and collaborative practices valued across modern technical organizations.",
    icon: "building",
  },
  {
    index: "03",
    title: "Research opportunities",
    description:
      "Students are encouraged to investigate open questions, test emerging methodologies, and contribute structured insights across interdisciplinary domains.",
    icon: "microscope",
  },
  {
    index: "04",
    title: "Professional development",
    description:
      "Beyond technical mastery, participants cultivate communication, leadership, teamwork, and reflective career readiness for academic and industry paths.",
    icon: "graduation",
  },
];

export type ResearchDomain = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  focusAreas: string[];
  icon: "leaf" | "cpu" | "globe" | "network";
};

export const RESEARCH_DOMAINS: ResearchDomain[] = [
  {
    id: "sustainable-computing",
    title: "Sustainable Computing",
    subtitle: "Green Systems & Efficient Architecture",
    description:
      "Exploring resource-conscious software design, energy-aware cloud infrastructure, and computational approaches that support long-term environmental stewardship.",
    focusAreas: [
      "Low-Energy Algorithms",
      "Responsible Cloud Design",
      "Lifecycle Metrics",
    ],
    icon: "leaf",
  },
  {
    id: "applied-ai",
    title: "Applied AI & Data Science",
    subtitle: "Interpretable & Reliable Intelligence",
    description:
      "Investigating transparent machine learning workflows, structured data analysis, and ethical evaluation frameworks tailored to academic and civic challenges.",
    focusAreas: [
      "Interpretable Models",
      "Data Quality Pipelines",
      "Evaluation Ethics",
    ],
    icon: "cpu",
  },
  {
    id: "edtech-design",
    title: "Human-Centered EdTech",
    subtitle: "Accessible Digital Learning Systems",
    description:
      "Designing inclusive, distraction-free learning tools that elevate comprehension, collaborative study, and structured mentorship across diverse cohorts.",
    focusAreas: [
      "Accessible Interfaces",
      "Interactive Pedagogy",
      "Knowledge Mapping",
    ],
    icon: "globe",
  },
  {
    id: "connected-systems",
    title: "Connected Systems",
    subtitle: "Interoperable Networks & IoT Concepts",
    description:
      "Studying resilient architectures, sensor-informed workflows, and distributed tooling that bridge physical environments with clear digital insight.",
    focusAreas: [
      "Distributed Tooling",
      "Edge Data Workflows",
      "System Reliability",
    ],
    icon: "network",
  },
];

export type InnovationInitiative = {
  code: string;
  domain: string;
  title: string;
  summary: string;
};

export const INNOVATION_INITIATIVES: InnovationInitiative[] = [
  {
    code: "Track A",
    domain: "Architecture",
    title: "Lightweight Web & Cloud Blueprints",
    summary:
      "Reference guidelines and open prototypes exploring fast, accessible, and resource-lean web applications built with modern engineering standards.",
  },
  {
    code: "Track B",
    domain: "Education",
    title: "Structured Learning & Knowledge Graphs",
    summary:
      "Experimental study frameworks mapping concepts, prerequisites, and project milestones to help self-directed learners progress with clarity.",
  },
  {
    code: "Track C",
    domain: "Sustainability",
    title: "Civic & Environmental Data Workflows",
    summary:
      "Collaborative inquiry into transparent data collection, visualization, and reporting patterns for campus and community sustainability initiatives.",
  },
];

export type WorkflowStep = {
  number: string;
  title: string;
  description: string;
  icon: "user-plus" | "search" | "sparkles" | "award";
};

export const HOW_IT_WORKS_STEPS: WorkflowStep[] = [
  {
    number: "01",
    title: "Register",
    description:
      "Create your EcoWeave profile and outline your academic background, technical curiosity, and learning objectives.",
    icon: "user-plus",
  },
  {
    number: "02",
    title: "Explore opportunities",
    description:
      "Review available internship tracks, online courses, research domains, and student ambassador initiatives aligned with your goals.",
    icon: "search",
  },
  {
    number: "03",
    title: "Participate",
    description:
      "Engage actively in guided coursework, mentor-reviewed projects, collaborative research sprints, and peer community sessions.",
    icon: "sparkles",
  },
  {
    number: "04",
    title: "Complete and earn recognition",
    description:
      "Submit your completed work for review and receive formal recognition documenting your participation and contributions.",
    icon: "award",
  },
];

export const HERO_PILLARS = [
  {
    index: "01",
    title: "Internships",
    detail: "Applied project cohorts",
    href: "#internships",
  },
  {
    index: "02",
    title: "Online Learning",
    detail: "Structured academic tracks",
    href: "#courses",
  },
  {
    index: "03",
    title: "Research",
    detail: "Interdisciplinary inquiry",
    href: "#research",
  },
  {
    index: "04",
    title: "Ambassadors",
    detail: "Student leadership network",
    href: "#ambassador",
  },
];

export const ETHOS_VALUES = [
  "Curiosity",
  "Academic Rigour",
  "Collaboration",
  "Responsible Innovation",
];
