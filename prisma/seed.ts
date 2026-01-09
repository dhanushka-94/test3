import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Check if questions already exist
  const existingQuestions = await prisma.question.count();
  if (existingQuestions > 0) {
    console.log("Questions already exist. Skipping seed.");
    return;
  }

  // Create sample questions
  const questions = [
    {
      questionText: "What is your primary interest in this topic?",
      questionType: "multiple_choice",
      options: ["Option A", "Option B", "Option C", "Option D"],
      required: true,
      order: 1,
      isActive: true,
    },
    {
      questionText: "Select all that apply to your viewing preferences:",
      questionType: "multiple_select",
      options: ["Preference 1", "Preference 2", "Preference 3", "Preference 4"],
      required: true,
      order: 2,
      isActive: true,
    },
  ];

  for (const question of questions) {
    await prisma.question.create({
      data: question,
    });
  }

  console.log(`Created ${questions.length} sample questions.`);
  console.log("\nPlease update these questions with your actual research questions.");
  console.log("You can do this through the database or by modifying this seed file.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
