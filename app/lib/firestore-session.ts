import { randomBytes } from "crypto";
import { getDb } from "./firebase";
import { Timestamp } from "firebase-admin/firestore";

const SESSION_DURATION_HOURS = 48; // Sessions expire after 48 hours
const SESSIONS_COLLECTION = "surveySessions";
const RESPONSES_COLLECTION = "responses";
const QUESTIONS_COLLECTION = "questions";
const ADMIN_COLLECTION = "adminConfig";

export interface SurveySession {
  id: string;
  sessionToken: string;
  createdAt: Date;
  expiresAt: Date;
  isCompleted: boolean;
  completedAt?: Date;
}

/**
 * Generates a cryptographically random session token
 */
export function generateSessionToken(): string {
  return randomBytes(32).toString("hex");
}

/**
 * Creates a new survey session
 */
export async function createSession(): Promise<{
  sessionToken: string;
  expiresAt: Date;
  id: string;
}> {
  const db = getDb();
  const sessionToken = generateSessionToken();
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + SESSION_DURATION_HOURS);

  const sessionRef = db.collection(SESSIONS_COLLECTION).doc();
  await sessionRef.set({
    sessionToken,
    createdAt: Timestamp.now(),
    expiresAt: Timestamp.fromDate(expiresAt),
    isCompleted: false,
    completedAt: null,
  });

  // Create index on sessionToken for quick lookups
  // Note: In production, create these indexes in Firebase Console
  const sessionTokenIndexRef = db.collection("sessionTokenIndex").doc(sessionToken);
  await sessionTokenIndexRef.set({
    sessionId: sessionRef.id,
  });

  return {
    sessionToken,
    expiresAt,
    id: sessionRef.id,
  };
}

/**
 * Validates a session token and checks if it's still valid
 */
export async function validateSession(
  sessionToken: string
): Promise<{
  id: string;
  isCompleted: boolean;
  expiresAt: Date;
} | null> {
  const db = getDb();

  // Look up session ID from index
  const tokenIndexDoc = await db
    .collection("sessionTokenIndex")
    .doc(sessionToken)
    .get();

  if (!tokenIndexDoc.exists) {
    return null;
  }

  const sessionId = tokenIndexDoc.data()?.sessionId;
  if (!sessionId) {
    return null;
  }

  const sessionDoc = await db.collection(SESSIONS_COLLECTION).doc(sessionId).get();

  if (!sessionDoc.exists) {
    return null;
  }

  const data = sessionDoc.data()!;
  const expiresAt = (data.expiresAt as Timestamp)?.toDate() || new Date();

  // Check if session has expired
  if (new Date() > expiresAt) {
    return null;
  }

  return {
    id: sessionDoc.id,
    isCompleted: data.isCompleted || false,
    expiresAt,
  };
}

/**
 * Marks a session as completed
 */
export async function completeSession(sessionToken: string): Promise<void> {
  const db = getDb();

  const tokenIndexDoc = await db
    .collection("sessionTokenIndex")
    .doc(sessionToken)
    .get();

  if (!tokenIndexDoc.exists) {
    throw new Error("Session not found");
  }

  const sessionId = tokenIndexDoc.data()?.sessionId;
  if (!sessionId) {
    throw new Error("Session ID not found");
  }

  await db.collection(SESSIONS_COLLECTION).doc(sessionId).update({
    isCompleted: true,
    completedAt: Timestamp.now(),
  });
}

/**
 * Cleans up expired sessions
 */
export async function cleanupExpiredSessions(): Promise<number> {
  const db = getDb();
  const now = Timestamp.now();

  const expiredSessions = await db
    .collection(SESSIONS_COLLECTION)
    .where("expiresAt", "<", now)
    .where("isCompleted", "==", false)
    .get();

  const batch = db.batch();
  let count = 0;

  for (const doc of expiredSessions.docs) {
    const sessionToken = doc.data().sessionToken;
    // Delete session and index
    batch.delete(doc.ref);
    if (sessionToken) {
      const tokenIndexRef = db.collection("sessionTokenIndex").doc(sessionToken);
      batch.delete(tokenIndexRef);
    }
    count++;
  }

  await batch.commit();
  return count;
}

/**
 * Save or update responses for a session
 */
export async function saveResponses(
  sessionId: string,
  responses: Array<{ questionId: string; encryptedData: string }>
): Promise<void> {
  const db = getDb();

  // Delete existing responses for this session
  const existingResponses = await db
    .collection(RESPONSES_COLLECTION)
    .where("sessionId", "==", sessionId)
    .get();

  const batch = db.batch();
  existingResponses.docs.forEach((doc) => {
    batch.delete(doc.ref);
  });

  // Add new responses
  responses.forEach((response) => {
    const ref = db.collection(RESPONSES_COLLECTION).doc();
    batch.set(ref, {
      sessionId,
      questionId: response.questionId,
      encryptedData: response.encryptedData,
      createdAt: Timestamp.now(),
    });
  });

  await batch.commit();
}

/**
 * Get responses for a session
 */
export async function getSessionResponses(sessionId: string) {
  const db = getDb();
  const snapshot = await db
    .collection(RESPONSES_COLLECTION)
    .where("sessionId", "==", sessionId)
    .get();

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
}

/**
 * Get all completed sessions with responses
 */
export async function getCompletedSessions() {
  const db = getDb();
  
  try {
    // Try to use orderBy (requires index)
    const snapshot = await db
      .collection(SESSIONS_COLLECTION)
      .where("isCompleted", "==", true)
      .orderBy("completedAt", "desc")
      .get();

    const sessions = await Promise.all(
      snapshot.docs.map(async (doc) => {
        const data = doc.data();
        const responsesSnapshot = await db
          .collection(RESPONSES_COLLECTION)
          .where("sessionId", "==", doc.id)
          .get();

        // Sort responses by questionId in memory
        const responses = responsesSnapshot.docs
          .map((rDoc) => ({
            id: rDoc.id,
            ...rDoc.data(),
          }))
          .sort((a: any, b: any) => (a.questionId || "").localeCompare(b.questionId || ""));

        return {
          id: doc.id,
          ...data,
          responses,
        };
      })
    );

    return sessions;
  } catch (error: any) {
    // If index doesn't exist, fetch and sort in memory
    if (error.code === "failed-precondition") {
      console.warn("Firestore index not found, sorting in memory. Please create a composite index for completedAt.");
      const snapshot = await db
        .collection(SESSIONS_COLLECTION)
        .where("isCompleted", "==", true)
        .get();

      const sessions = await Promise.all(
        snapshot.docs.map(async (doc) => {
          const data = doc.data();
          const responsesSnapshot = await db
            .collection(RESPONSES_COLLECTION)
            .where("sessionId", "==", doc.id)
            .get();

          const responses = responsesSnapshot.docs
            .map((rDoc) => ({
              id: rDoc.id,
              ...rDoc.data(),
            }))
            .sort((a: any, b: any) => (a.questionId || "").localeCompare(b.questionId || ""));

          return {
            id: doc.id,
            ...data,
            responses,
          };
        })
      );

      // Sort by completedAt in memory
      return sessions.sort((a: any, b: any) => {
        const aTime = a.completedAt instanceof Timestamp ? a.completedAt.toMillis() : 0;
        const bTime = b.completedAt instanceof Timestamp ? b.completedAt.toMillis() : 0;
        return bTime - aTime; // Descending order
      });
    }
    throw error;
  }
}

/**
 * Get all active questions
 */
export async function getActiveQuestions() {
  const db = getDb();
  
  try {
    // First, try with orderBy (requires composite index)
    const snapshot = await db
      .collection(QUESTIONS_COLLECTION)
      .where("isActive", "==", true)
      .orderBy("order", "asc")
      .get();

    const questions = snapshot.docs.map((doc) => {
      const data = doc.data();
      // Convert Firestore Timestamps to regular objects/dates for serialization
      const cleanData: any = {
        id: doc.id,
        ...data,
      };
      
      // Convert any Timestamp fields to Date objects (they can be serialized)
      Object.keys(cleanData).forEach((key) => {
        const value = cleanData[key];
        if (value && typeof value.toDate === "function") {
          // It's a Firestore Timestamp
          cleanData[key] = value.toDate();
        } else if (value && typeof value.toMillis === "function") {
          // It's a Timestamp, convert to Date
          cleanData[key] = new Date(value.toMillis());
        }
      });
      
      return cleanData;
    });
    
    return questions;
  } catch (error: any) {
    // If index doesn't exist, fetch and sort in memory
    if (error.code === "failed-precondition") {
      console.warn("Firestore index not found, sorting in memory. Please create a composite index for questions.");
      const snapshot = await db
        .collection(QUESTIONS_COLLECTION)
        .where("isActive", "==", true)
        .get();

      const questions = snapshot.docs.map((doc) => {
        const data = doc.data();
        const cleanData: any = {
          id: doc.id,
          ...data,
        };
        
        // Convert any Timestamp fields to Date objects
        Object.keys(cleanData).forEach((key) => {
          const value = cleanData[key];
          if (value && typeof value.toDate === "function") {
            cleanData[key] = value.toDate();
          } else if (value && typeof value.toMillis === "function") {
            cleanData[key] = new Date(value.toMillis());
          }
        });
        
        return cleanData;
      });

      // Sort by order in memory
      return questions.sort((a: any, b: any) => (a.order || 0) - (b.order || 0));
    }
    throw error;
  }
}

/**
 * Get admin config
 */
export async function getAdminConfig() {
  const db = getDb();
  const snapshot = await db.collection(ADMIN_COLLECTION).limit(1).get();

  if (snapshot.empty) {
    return null;
  }

  return {
    id: snapshot.docs[0].id,
    ...snapshot.docs[0].data(),
  };
}

/**
 * Set or update admin config
 */
export async function setAdminConfig(adminKey: string): Promise<void> {
  const db = getDb();
  const existing = await getAdminConfig();

  const adminData = {
    adminKey,
    createdAt: existing?.createdAt || Timestamp.now(),
    updatedAt: Timestamp.now(),
  };

  if (existing) {
    await db.collection(ADMIN_COLLECTION).doc(existing.id).update(adminData);
  } else {
    await db.collection(ADMIN_COLLECTION).add(adminData);
  }
}
