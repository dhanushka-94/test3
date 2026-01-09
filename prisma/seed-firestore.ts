import { config } from "dotenv";
import { resolve } from "path";

// Load environment variables from .env.local
config({ path: resolve(process.cwd(), ".env.local") });

import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";
import * as fs from "fs";

// Initialize Firebase directly in seed script
function initializeFirebaseForSeed() {
  if (getApps().length > 0) {
    return getFirestore();
  }

  const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
  const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

  if (!serviceAccountPath && !serviceAccountKey) {
    throw new Error("FIREBASE_SERVICE_ACCOUNT_PATH or FIREBASE_SERVICE_ACCOUNT_KEY must be set");
  }

  let serviceAccount: any;
  if (serviceAccountPath) {
    const path = require("path");
    const resolvedPath = path.resolve(process.cwd(), serviceAccountPath.replace(/^\.\//, ""));
    console.log(`Loading service account from: ${resolvedPath}`);
    if (!fs.existsSync(resolvedPath)) {
      throw new Error(`Service account file not found at: ${resolvedPath}`);
    }
    serviceAccount = JSON.parse(fs.readFileSync(resolvedPath, "utf8"));
  } else {
    serviceAccount = JSON.parse(serviceAccountKey!);
  }

  const app = initializeApp({
    credential: cert(serviceAccount),
  });

  return getFirestore(app);
}

async function main() {
  console.log("Seeding Firestore database with research questions...");

  const db = initializeFirebaseForSeed();
  const questionsCollection = db.collection("questions");

  // Delete existing questions to reseed
  console.log("Clearing existing questions...");
  const existingQuestions = await questionsCollection.get();
  const batch = db.batch();
  existingQuestions.docs.forEach((doc) => {
    batch.delete(doc.ref);
  });
  await batch.commit();
  console.log(`Cleared ${existingQuestions.size} existing questions.`);

  // Create research questions with age range and category options
  const questions = [
    {
      questionText: "What is your age range?",
      questionType: "multiple_choice",
      options: [
        "18-24",
        "25-34",
        "35-44",
        "45-54",
        "55-64",
        "65+",
        "Prefer not to say"
      ],
      required: true,
      order: 1,
      isActive: true,
      showImages: false,
      createdAt: Timestamp.now(),
    },
    {
      questionText: "Which categories interest you most? (Select all that apply)",
      questionType: "multiple_select",
      options: [
        {
          label: "Heterosexual",
          value: "heterosexual",
          imageUrl: "https://via.placeholder.com/300x200?text=Heterosexual"
        },
        {
          label: "Lesbian",
          value: "lesbian",
          imageUrl: "https://via.placeholder.com/300x200?text=Lesbian"
        },
        {
          label: "Gay",
          value: "gay",
          imageUrl: "https://via.placeholder.com/300x200?text=Gay"
        },
        {
          label: "Bisexual",
          value: "bisexual",
          imageUrl: "https://via.placeholder.com/300x200?text=Bisexual"
        },
        {
          label: "Transgender",
          value: "transgender",
          imageUrl: "https://via.placeholder.com/300x200?text=Transgender"
        },
        {
          label: "Threesome/MFF",
          value: "threesome_mff",
          imageUrl: "https://via.placeholder.com/300x200?text=Threesome+MFF"
        },
        {
          label: "Threesome/MMF",
          value: "threesome_mmf",
          imageUrl: "https://via.placeholder.com/300x200?text=Threesome+MMF"
        },
        {
          label: "Group",
          value: "group",
          imageUrl: "https://via.placeholder.com/300x200?text=Group"
        },
        {
          label: "BDSM",
          value: "bdsm",
          imageUrl: "https://via.placeholder.com/300x200?text=BDSM"
        },
        {
          label: "Fetish",
          value: "fetish",
          imageUrl: "https://via.placeholder.com/300x200?text=Fetish"
        },
        {
          label: "Anal",
          value: "anal",
          imageUrl: "https://via.placeholder.com/300x200?text=Anal"
        },
        {
          label: "Oral",
          value: "oral",
          imageUrl: "https://via.placeholder.com/300x200?text=Oral"
        },
        {
          label: "Interracial",
          value: "interracial",
          imageUrl: "https://via.placeholder.com/300x200?text=Interracial"
        },
        {
          label: "Amateur",
          value: "amateur",
          imageUrl: "https://via.placeholder.com/300x200?text=Amateur"
        },
        {
          label: "Professional/Studio",
          value: "professional",
          imageUrl: "https://via.placeholder.com/300x200?text=Professional"
        },
        {
          label: "MILF",
          value: "milf",
          imageUrl: "https://via.placeholder.com/300x200?text=MILF"
        },
        {
          label: "Teen",
          value: "teen",
          imageUrl: "https://via.placeholder.com/300x200?text=Teen"
        },
        {
          label: "Mature",
          value: "mature",
          imageUrl: "https://via.placeholder.com/300x200?text=Mature"
        },
        {
          label: "Asian",
          value: "asian",
          imageUrl: "https://via.placeholder.com/300x200?text=Asian"
        },
        {
          label: "Latina",
          value: "latina",
          imageUrl: "https://via.placeholder.com/300x200?text=Latina"
        },
        {
          label: "Ebony",
          value: "ebony",
          imageUrl: "https://via.placeholder.com/300x200?text=Ebony"
        },
        {
          label: "None of the above",
          value: "none"
        }
      ],
      required: true,
      order: 2,
      isActive: true,
      showImages: true, // Enable image display for this question
      createdAt: Timestamp.now(),
    },
    {
      questionText: "How often do you view adult content?",
      questionType: "multiple_choice",
      options: [
        "Daily",
        "Several times a week",
        "Once a week",
        "A few times a month",
        "Rarely",
        "Never",
        "Prefer not to say"
      ],
      required: true,
      order: 3,
      isActive: true,
      showImages: false,
      createdAt: Timestamp.now(),
    },
    {
      questionText: "What is your primary reason for viewing adult content?",
      questionType: "multiple_choice",
      options: [
        "Sexual arousal/pleasure",
        "Curiosity",
        "Education/learning",
        "Stress relief",
        "Entertainment",
        "Relationship enhancement",
        "Other",
        "Prefer not to say"
      ],
      required: false,
      order: 4,
      isActive: true,
      showImages: false,
      createdAt: Timestamp.now(),
    },
    {
      questionText: "What type of content duration do you prefer?",
      questionType: "multiple_select",
      options: [
        "Short clips (under 5 minutes)",
        "Medium length (5-20 minutes)",
        "Full length (20+ minutes)",
        "Series/episodes",
        "No preference"
      ],
      required: false,
      order: 5,
      isActive: true,
      showImages: false,
      createdAt: Timestamp.now(),
    },
    {
      questionText: "What is your gender identity?",
      questionType: "multiple_choice",
      options: [
        "Male",
        "Female",
        "Non-binary",
        "Genderqueer",
        "Other",
        "Prefer not to say"
      ],
      required: true,
      order: 6,
      isActive: true,
      showImages: false,
      createdAt: Timestamp.now(),
    },
  ];

  const seedBatch = db.batch();
  for (const question of questions) {
    const ref = questionsCollection.doc();
    // Clean up options - remove undefined imageUrl values
    const cleanQuestion = {
      ...question,
      options: question.options.map((opt: any) => {
        if (typeof opt === "object" && opt.imageUrl === undefined) {
          const { imageUrl, ...rest } = opt;
          return rest;
        }
        return opt;
      }),
    };
    seedBatch.set(ref, cleanQuestion);
  }

  await seedBatch.commit();

  console.log(`✅ Created ${questions.length} research questions.`);
  console.log("\nQuestions include:");
  console.log("- Age range collection");
  console.log("- Category preferences with image descriptions");
  console.log("- Viewing frequency");
  console.log("- Content preferences");
  console.log("\nNote: Category images use placeholder URLs.");
  console.log("Replace with your actual image URLs in Firebase Console or update this seed file.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    process.exit(0);
  });
