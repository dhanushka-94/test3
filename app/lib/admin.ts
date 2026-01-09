import * as bcrypt from "bcryptjs";
import { NextRequest } from "next/server";
import { getAdminConfig, setAdminConfig as setAdminConfigFirestore } from "./firestore-session";

/**
 * Validates admin API key from request headers
 */
export async function validateAdminKey(request: NextRequest): Promise<boolean> {
  const adminKey = request.headers.get("X-Admin-Key") || request.headers.get("Authorization")?.replace("Bearer ", "");

  if (!adminKey) {
    return false;
  }

  // First, check against environment variable (plain text comparison for simplicity)
  const envAdminKey = process.env.ADMIN_API_KEY;
  if (envAdminKey) {
    // Direct comparison for plain text keys
    if (adminKey === envAdminKey) {
      return true;
    }
    // Also try bcrypt comparison in case env key is hashed
    try {
      if (bcrypt.compareSync(adminKey, envAdminKey)) {
        return true;
      }
    } catch (error) {
      // bcrypt comparison failed, continue to check database
    }
  }

  // Get admin config from database (if exists)
  const adminConfig = await getAdminConfig();
  if (adminConfig) {
    const storedKey = adminConfig.adminKey as string;
    // Try direct comparison first (in case it's plain text)
    if (adminKey === storedKey) {
      return true;
    }
    // Try bcrypt comparison (in case it's hashed)
    try {
      if (bcrypt.compareSync(adminKey, storedKey)) {
        return true;
      }
    } catch (error) {
      // bcrypt comparison failed
    }
  }

  return false;
}

/**
 * Hashes an admin API key for storage
 */
export async function hashAdminKey(apiKey: string): Promise<string> {
  return bcrypt.hashSync(apiKey, 10);
}

/**
 * Sets or updates the admin API key in the database
 */
export async function setAdminKey(apiKey: string): Promise<void> {
  const hashedKey = await hashAdminKey(apiKey);
  await setAdminConfigFirestore(hashedKey);
}
