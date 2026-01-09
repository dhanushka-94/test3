#!/usr/bin/env node

/**
 * Script to generate encryption key and admin API key
 * Usage: node scripts/generate-keys.js
 */

const crypto = require("crypto");

console.log("Generating security keys for survey platform...\n");

// Generate 32-byte encryption key (hex string)
const encryptionKey = crypto.randomBytes(32).toString("hex");
console.log("ENCRYPTION_KEY (add to .env.local):");
console.log(`ENCRYPTION_KEY="${encryptionKey}"\n`);

// Generate admin API key (32-byte hex string)
const adminApiKey = crypto.randomBytes(32).toString("hex");
console.log("ADMIN_API_KEY (add to .env.local):");
console.log(`ADMIN_API_KEY="${adminApiKey}"\n`);

console.log("⚠️  IMPORTANT: Keep these keys secure and never commit them to version control!");
console.log("⚠️  Store the ADMIN_API_KEY securely - you'll need it to access the admin dashboard.");
