import { initializeApp, getApps, cert, App } from "firebase-admin/app";
import { getFirestore, Firestore } from "firebase-admin/firestore";

let firestore: Firestore | null = null;

/**
 * Initialize Firebase Admin SDK
 */
function initializeFirebase(): Firestore {
  if (firestore) {
    return firestore;
  }

  // Check if Firebase is already initialized
  let app: App;
  if (getApps().length === 0) {
    // Initialize Firebase Admin
    const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
    const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;

    if (!serviceAccountKey && !serviceAccountPath) {
      // Try to use default credentials (for Firebase Emulator or other auth methods)
      try {
        app = initializeApp({
          projectId: process.env.FIREBASE_PROJECT_ID || "default-project",
        });
      } catch (error) {
        throw new Error(
          "FIREBASE_SERVICE_ACCOUNT_KEY or FIREBASE_SERVICE_ACCOUNT_PATH environment variable is required. " +
          "Or set FIREBASE_PROJECT_ID for default credentials."
        );
      }
    } else {
      try {
        let serviceAccount: any;
        
        if (serviceAccountPath) {
          // Load from file path
          const fs = require("fs");
          const path = require("path");
          // Resolve path relative to project root
          // Handle "./" prefix by removing it before resolving
          const cleanPath = serviceAccountPath.replace(/^\.\//, "");
          const resolvedPath = path.isAbsolute(serviceAccountPath)
            ? serviceAccountPath
            : path.resolve(process.cwd(), cleanPath);
          
          if (!fs.existsSync(resolvedPath)) {
            throw new Error(`Firebase service account file not found at: ${resolvedPath}. Checked path: ${serviceAccountPath}`);
          }
          
          console.log(`Loading Firebase service account from: ${resolvedPath}`);
          serviceAccount = JSON.parse(fs.readFileSync(resolvedPath, "utf8"));
        } else if (serviceAccountKey) {
          // Parse from JSON string
          serviceAccount = JSON.parse(serviceAccountKey);
        }

        app = initializeApp({
          credential: cert(serviceAccount),
          projectId: serviceAccount.project_id,
        });
        console.log(`Firebase initialized for project: ${serviceAccount.project_id}`);
      } catch (error: any) {
        console.error("Firebase service account error:", error.message);
        console.error("Error stack:", error.stack);
        throw new Error(
          `Invalid Firebase service account: ${error.message}. Please check FIREBASE_SERVICE_ACCOUNT_KEY or FIREBASE_SERVICE_ACCOUNT_PATH.`
        );
      }
    }
  } else {
    app = getApps()[0];
  }

  firestore = getFirestore(app);
  return firestore;
}

/**
 * Get Firestore instance
 */
export function getDb(): Firestore {
  return initializeFirebase();
}

// Initialize on module load (server-side only)
if (typeof window === "undefined") {
  try {
    initializeFirebase();
  } catch (error: any) {
    console.error("Firebase initialization error:", error.message);
    // Don't throw in module load - let it fail when actually used
  }
}
