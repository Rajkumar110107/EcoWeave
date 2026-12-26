/**
 * Idempotent catalog seed for EcoWeave Student Portal.
 * Seeds ONLY public curriculum & opportunity catalog entries (internships,
 * courses, lessons, assignments, assessments, and research tracks).
 *
 * Does NOT fabricate any student applications, payments, certificates,
 * ID cards, or notifications.
 *
 * Usage: npx tsx prisma/seed-student-catalog.ts
 */

import { MilestoneStatus, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const INTERNSHIPS = [
  {
    slug: "ai-reasoning-workflows",
    title: "Applied Artificial Intelligence Intern",
    domain: "Artificial Intelligence",
    summary: "Explore reasoning systems, prompt evaluation, and responsible AI workflows.",
    description:
      "Participate in structured project briefs examining transparent AI systems, evaluation rubrics, and documentation practices for reliable academic and civic applications.",
    eligibility:
      "Open to undergraduate and postgraduate students with foundational programming literacy and interest in ethical AI design.",
    durationLabel: "6–8 Weeks",
  },
  {
    slug: "machine-learning-fundamentals",
    title: "Machine Learning Research Intern",
    domain: "Machine Learning",
    summary: "Practice model training, feature design, validation, and reproducible reporting.",
    description:
      "Work through curated modeling tasks emphasizing clean data pipelines, rigorous validation splits, error analysis, and clear experimental write-ups.",
    eligibility:
      "Students comfortable with Python basics and introductory statistics or linear algebra.",
    durationLabel: "8 Weeks",
  },
  {
    slug: "data-science-analytics",
    title: "Data Science & Analytics Intern",
    domain: "Data Science",
    summary: "Build fluency in exploratory analysis, cleaning pipelines, and visual insight.",
    description:
      "Analyze structured datasets to answer clearly framed research questions, producing reproducible notebooks and honest visual narratives.",
    eligibility:
      "Students from computing, mathematics, sciences, or economics with analytical curiosity.",
    durationLabel: "6 Weeks",
  },
  {
    slug: "iot-sensor-systems",
    title: "Internet of Things Systems Intern",
    domain: "Internet of Things",
    summary: "Study connected telemetry architectures and lightweight edge protocols.",
    description:
      "Explore sensor-to-cloud data flow modeling, simulation concepts, and reliability design for environmental and campus monitoring systems.",
    eligibility:
      "Students in electronics, computer science, or related engineering branches.",
    durationLabel: "6–8 Weeks",
  },
  {
    slug: "modern-web-development",
    title: "Full-Stack Web Development Intern",
    domain: "Web Development",
    summary: "Build accessible, responsive web applications with modern TypeScript practices.",
    description:
      "Deliver clean component architectures, validated API routes, database schema integrations, and accessible UI states under guided review.",
    eligibility:
      "Students familiar with HTML, CSS, JavaScript, and basic Git workflows.",
    durationLabel: "6–8 Weeks",
  },
  {
    slug: "robotics-simulation",
    title: "Robotics & Control Simulation Intern",
    domain: "Robotics",
    summary: "Investigate kinematics fundamentals, control loops, and simulation tools.",
    description:
      "Explore perception concepts, motion planning basics, and reproducible simulation experiments documented in structured technical notes.",
    eligibility:
      "Students interested in mechanical, electrical, or robotics engineering.",
    durationLabel: "8–12 Weeks",
  },
  {
    slug: "cybersecurity-foundations",
    title: "Cybersecurity & Privacy Intern",
    domain: "Cybersecurity",
    summary: "Develop threat modeling, defensive architecture, and privacy-first habits.",
    description:
      "Assess common web application risks, review secure coding checklists, and write clear mitigation summaries grounded in industry standards.",
    eligibility:
      "Students with foundational networking or web development awareness.",
    durationLabel: "6 Weeks",
  },
  {
    slug: "biotechnology-bioinformatics",
    title: "Biotechnology & Bioinformatics Intern",
    domain: "Biotechnology",
    summary: "Bridge biological sciences with computational analysis and literature review.",
    description:
      "Conduct structured literature syntheses and introductory computational data workflows supporting sustainable bio-innovation inquiries.",
    eligibility:
      "Students in biotechnology, life sciences, bioinformatics, or allied fields.",
    durationLabel: "8 Weeks",
  },
  {
    slug: "emerging-technologies-lab",
    title: "Emerging Technologies Explorer Intern",
    domain: "Emerging Technologies",
    summary: "Examine green computing, systems architecture, and human-centered tooling.",
    description:
      "Produce comparative technology assessments and conceptual prototypes exploring sustainable, accessible computing paradigms.",
    eligibility:
      "Open to curious students across engineering, science, and design disciplines.",
    durationLabel: "4–6 Weeks",
  },
];

const COURSES = [
  {
    code: "EW-101",
    title: "Foundations of Computational Thinking & Python",
    category: "Foundations",
    level: "Beginner",
    format: "Self-Paced",
    summary: "Problem decomposition, clean scripting, and foundational data structures.",
    description:
      "Build calm, structured programming habits designed for academic analysis, automation, and future engineering coursework.",
    lessons: [
      {
        orderIndex: 1,
        title: "Decomposing Problems Clearly",
        durationMinutes: 25,
        content:
          "Before writing code, define inputs, constraints, invariants, and expected outputs. Clear problem statements reduce debugging effort and produce readable solutions.",
      },
      {
        orderIndex: 2,
        title: "Core Data Structures in Practice",
        durationMinutes: 35,
        content:
          "Choose lists, dictionaries, sets, and tuples intentionally based on lookup, ordering, and mutability needs rather than defaulting to a single structure.",
      },
      {
        orderIndex: 3,
        title: "Writing Clean, Reviewable Functions",
        durationMinutes: 30,
        content:
          "Isolate single responsibilities, name parameters descriptively, handle edge cases explicitly, and document assumptions concisely.",
      },
    ],
    assignmentTitle: "Mini Problem Decomposition Brief",
    assignmentInstructions:
      "Choose a repetitive academic task (such as organizing references or summarizing lab observations) and write a structured decomposition describing inputs, data structures, functions, and edge cases.",
    assessment: {
      title: "Foundations Checkpoint Quiz",
      description: "Check core concepts on decomposition and data structures.",
      passingScore: 60,
      questions: [
        {
          id: "q1",
          prompt: "Which structure is best for fast key-value lookup?",
          options: ["List", "Dictionary", "Plain string", "Unordered queue"],
          correctIndex: 1,
        },
        {
          id: "q2",
          prompt: "What should come first when solving a programming problem?",
          options: [
            "Optimizing micro-benchmarks",
            "Defining inputs, outputs, and constraints",
            "Installing extra libraries",
            "Copying a template without reading it",
          ],
          correctIndex: 1,
        },
        {
          id: "q3",
          prompt: "A single-responsibility function should primarily:",
          options: [
            "Handle unrelated UI, storage, and parsing tasks together",
            "Do one clear job cleanly with descriptive naming",
            "Avoid error checks entirely",
            "Use global mutable variables",
          ],
          correctIndex: 1,
        },
      ],
    },
  },
  {
    code: "EW-204",
    title: "Applied Machine Learning Essentials",
    category: "AI & Data",
    level: "Intermediate",
    format: "Guided Modular",
    summary: "Framing prediction tasks, data preparation, evaluation, and ethics.",
    description:
      "Learn dependable modeling practices emphasizing leakage prevention, interpretable baselines, and honest uncertainty reporting.",
    lessons: [
      {
        orderIndex: 1,
        title: "Framing Real-World ML Questions",
        durationMinutes: 30,
        content:
          "Not every problem requires a deep neural network. Start by verifying whether a clear heuristic or interpretable baseline meets the objective.",
      },
      {
        orderIndex: 2,
        title: "Preventing Data Leakage",
        durationMinutes: 35,
        content:
          "Split train, validation, and test sets before fitting scalers, encoders, or feature selectors so evaluation metrics reflect unseen reality.",
      },
    ],
    assignmentTitle: "Baseline Evaluation Plan",
    assignmentInstructions:
      "Draft a short evaluation plan for a classification or regression dataset explaining your split strategy, baseline model, chosen metric, and potential sources of bias.",
    assessment: {
      title: "ML Evaluation Check",
      description: "Verify key evaluation and leakage-prevention habits.",
      passingScore: 60,
      questions: [
        {
          id: "q1",
          prompt: "When should feature scaling be fitted?",
          options: [
            "On the full dataset before splitting",
            "On the training split only",
            "On the test split only",
            "Randomly on half the test rows",
          ],
          correctIndex: 1,
        },
        {
          id: "q2",
          prompt: "Why begin with a simple baseline model?",
          options: [
            "To skip validation",
            "To benchmark whether added complexity yields real improvement",
            "To hide dataset errors",
            "To maximize parameter count",
          ],
          correctIndex: 1,
        },
      ],
    },
  },
  {
    code: "EW-301",
    title: "Technical Research & Academic Writing",
    category: "Research Skills",
    level: "All Levels",
    format: "Seminar Modules",
    summary: "Literature synthesis, study design, citation integrity, and clear prose.",
    description:
      "Strengthen your ability to read technical papers critically, structure reproducible methodology sections, and communicate findings clearly.",
    lessons: [
      {
        orderIndex: 1,
        title: "Reading Papers Efficiently",
        durationMinutes: 25,
        content:
          "Use a multi-pass approach: skim title, abstract, and headings first; evaluate figures and methodology second; examine proofs and edge cases in depth.",
      },
      {
        orderIndex: 2,
        title: "Writing Crisp Problem Statements",
        durationMinutes: 30,
        content:
          "Connect a verifiable gap in prior work to a measurable research question and define explicit scope boundaries.",
      },
    ],
    assignmentTitle: "Annotated Mini Literature Review",
    assignmentInstructions:
      "Summarize two foundational ideas or papers in your chosen domain, noting their methodology, strengths, limitations, and an open question worth exploring.",
    assessment: {
      title: "Research Integrity Check",
      description: "Confirm core principles of synthesis and citation.",
      passingScore: 60,
      questions: [
        {
          id: "q1",
          prompt: "A strong problem statement should:",
          options: [
            "Make sweeping claims without scope",
            "State a clear gap, question, and scope boundary",
            "Omit prior related work",
            "Promise guaranteed outcomes",
          ],
          correctIndex: 1,
        },
        {
          id: "q2",
          prompt: "Why cite sources consistently?",
          options: [
            "To inflate page count",
            "To credit prior work and enable verification",
            "To avoid writing analysis",
            "Citations are optional in research",
          ],
          correctIndex: 1,
        },
      ],
    },
  },
];

const RESEARCH_PROJECTS = [
  {
    slug: "low-impact-web-architectures",
    title: "Lightweight Web & Cloud Blueprints",
    domain: "Sustainable Computing",
    summary: "Investigating resource-lean rendering, accessibility, and carbon-aware architecture.",
    description:
      "Collaborative inquiry comparing bundle strategies, caching policies, and media optimization approaches that reduce unnecessary energy and bandwidth demand.",
    milestones: [
      { title: "Literature & Benchmark Scoping", orderIndex: 1 },
      { title: "Prototype Architecture Comparison", orderIndex: 2 },
      { title: "Final Documentation Note", orderIndex: 3 },
    ],
  },
  {
    slug: "knowledge-graphs-learning",
    title: "Structured Learning & Knowledge Graphs",
    domain: "Human-Centered EdTech",
    summary: "Mapping prerequisites and concepts to guide calm self-directed study.",
    description:
      "Designing transparent concept graphs that help students understand how foundational topics connect to advanced projects and research questions.",
    milestones: [
      { title: "Curriculum Taxonomy Draft", orderIndex: 1 },
      { title: "Graph Model Prototype", orderIndex: 2 },
      { title: "Evaluation Reflection", orderIndex: 3 },
    ],
  },
  {
    slug: "civic-environmental-data",
    title: "Civic & Environmental Data Workflows",
    domain: "Applied AI & Data Science",
    summary: "Transparent pipelines for campus and community sustainability datasets.",
    description:
      "Examining clean data ingestion, uncertainty communication, and open reporting formats for small-scale environmental monitoring initiatives.",
    milestones: [
      { title: "Dataset Quality Review", orderIndex: 1 },
      { title: "Pipeline Specification", orderIndex: 2 },
      { title: "Visualization Draft", orderIndex: 3 },
    ],
  },
];

async function main() {
  for (const item of INTERNSHIPS) {
    await prisma.internship.upsert({
      where: { slug: item.slug },
      update: item,
      create: item,
    });
  }

  for (const courseData of COURSES) {
    const course = await prisma.course.upsert({
      where: { code: courseData.code },
      update: {
        title: courseData.title,
        category: courseData.category,
        level: courseData.level,
        format: courseData.format,
        summary: courseData.summary,
        description: courseData.description,
      },
      create: {
        code: courseData.code,
        title: courseData.title,
        category: courseData.category,
        level: courseData.level,
        format: courseData.format,
        summary: courseData.summary,
        description: courseData.description,
      },
    });

    for (const lesson of courseData.lessons) {
      const existingLesson = await prisma.courseLesson.findFirst({
        where: { courseId: course.id, title: lesson.title },
        select: { id: true },
      });
      if (existingLesson) {
        await prisma.courseLesson.update({
          where: { id: existingLesson.id },
          data: lesson,
        });
      } else {
        await prisma.courseLesson.create({
          data: { ...lesson, courseId: course.id },
        });
      }
    }

    const existingAssignment = await prisma.courseAssignment.findFirst({
      where: { courseId: course.id, title: courseData.assignmentTitle },
    });
    if (!existingAssignment) {
      await prisma.courseAssignment.create({
        data: {
          courseId: course.id,
          title: courseData.assignmentTitle,
          instructions: courseData.assignmentInstructions,
        },
      });
    }

    const existingAssessment = await prisma.courseAssessment.findFirst({
      where: { courseId: course.id, title: courseData.assessment.title },
    });
    if (!existingAssessment) {
      await prisma.courseAssessment.create({
        data: {
          courseId: course.id,
          title: courseData.assessment.title,
          description: courseData.assessment.description,
          passingScore: courseData.assessment.passingScore,
          questions: courseData.assessment.questions,
        },
      });
    }
  }

  for (const proj of RESEARCH_PROJECTS) {
    const research = await prisma.researchProject.upsert({
      where: { slug: proj.slug },
      update: {
        title: proj.title,
        domain: proj.domain,
        summary: proj.summary,
        description: proj.description,
      },
      create: {
        slug: proj.slug,
        title: proj.title,
        domain: proj.domain,
        summary: proj.summary,
        description: proj.description,
      },
    });

    const existingMsCount = await prisma.researchMilestone.count({
      where: { researchId: research.id },
    });
    if (existingMsCount === 0) {
      await prisma.researchMilestone.createMany({
        data: proj.milestones.map((m) => ({
          researchId: research.id,
          title: m.title,
          orderIndex: m.orderIndex,
          status: MilestoneStatus.PENDING,
        })),
      });
    }
  }

  console.log(
    `Seeded ${INTERNSHIPS.length} internships, ${COURSES.length} courses, and ${RESEARCH_PROJECTS.length} research projects.`
  );
}

main()
  .catch((error) => {
    console.error("Failed to seed student catalog:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
