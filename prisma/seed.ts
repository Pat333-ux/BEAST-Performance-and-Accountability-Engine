
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const demonstrationAgencies = [
  {
    id: "demo-agency-community-services",
    name: "BEAST Demonstration Community Services",
    description:
      "Fictional agency record for development and performance testing."
  },
  {
    id: "demo-agency-family-support",
    name: "BEAST Demonstration Family Support",
    description:
      "Fictional agency record for service coordination demonstrations."
  },
  {
    id: "demo-agency-resource-coordination",
    name: "BEAST Demonstration Resource Coordination",
    description:
      "Fictional agency record for resource allocation testing."
  }
];

async function seedAgencies(): Promise<void> {
  for (const agency of demonstrationAgencies) {
    await prisma.agency.upsert({
      where: {
        id: agency.id
      },
      update: {
        name: agency.name,
        description: agency.description
      },
      create: agency
    });
  }

  console.info(
    `Successfully initialized ${demonstrationAgencies.length} demonstration agencies.`
  );
}

async function main(): Promise<void> {
  console.info("Starting BEAST demonstration database seed...");

  await seedAgencies();

  console.info("BEAST demonstration database seed completed.");
}

main()
  .catch((error: unknown) => {
    console.error("BEAST database seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
