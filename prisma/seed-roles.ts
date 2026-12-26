import { PrismaClient, RoleKey } from "@prisma/client";

const prisma = new PrismaClient();

const ROLES: Array<{ key: RoleKey; name: string; description: string }> = [
  {
    key: RoleKey.STUDENT,
    name: "Student",
    description:
      "Learners participating in EcoWeave internships, courses, and research tracks.",
  },
  {
    key: RoleKey.MENTOR,
    name: "Mentor",
    description:
      "Educators, researchers, and practitioners guiding student cohorts and projects.",
  },
  {
    key: RoleKey.AMBASSADOR,
    name: "Student Ambassador",
    description:
      "Student representatives coordinating campus outreach and peer communities.",
  },
  {
    key: RoleKey.PARTNER,
    name: "Industry Partner",
    description:
      "Organizations collaborating on applied learning, mentorship, and innovation.",
  },
  {
    key: RoleKey.ADMIN,
    name: "Administrator",
    description:
      "Privileged platform administrator provisioned strictly via secure CLI.",
  },
];

async function main() {
  for (const role of ROLES) {
    await prisma.role.upsert({
      where: { key: role.key },
      update: {
        name: role.name,
        description: role.description,
      },
      create: role,
    });
  }
  console.log(`Seeded ${ROLES.length} EcoWeave roles successfully.`);
}

main()
  .catch((error) => {
    console.error("Failed to seed roles:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
