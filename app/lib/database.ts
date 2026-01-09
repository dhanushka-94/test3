// This file is kept for compatibility but now uses Firebase
// Use app/lib/firebase.ts directly instead
import { getDb } from "./firebase";

export const db = getDb();
