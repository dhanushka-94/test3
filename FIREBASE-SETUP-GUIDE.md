# Quick Firebase Setup Guide

## What You Need

For Firebase Admin SDK to work, you need a **complete service account JSON file**, not just a key string.

## How to Get Your Service Account JSON

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project (or create a new one)
3. Click the **gear icon** (⚙️) next to "Project Overview"
4. Select **Project Settings**
5. Go to the **Service Accounts** tab
6. Click **Generate New Private Key**
7. A JSON file will download - this is your service account key

## What the JSON File Looks Like

```json
{
  "type": "service_account",
  "project_id": "your-project-id",
  "private_key_id": "abc123...",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com",
  "client_id": "123456789",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/..."
}
```

## Setup Options

### Option 1: Use JSON File Path (Recommended for Local Development)

1. Save the downloaded JSON file in your project root (e.g., `firebase-service-account.json`)
2. Add to `.env.local`:
   ```env
   FIREBASE_SERVICE_ACCOUNT_PATH="./firebase-service-account.json"
   ```

### Option 2: Use JSON String (Recommended for Deployment)

1. Copy the entire contents of the JSON file
2. Add to `.env.local` (remove all line breaks, or keep as single-line JSON):
   ```env
   FIREBASE_SERVICE_ACCOUNT_KEY='{"type":"service_account","project_id":"your-project-id",...}'
   ```

**Important**: When using as a string, you may need to escape quotes properly, or use single quotes around the entire JSON.

## Enable Firestore

1. In Firebase Console, go to **Firestore Database**
2. Click **Create Database**
3. Choose **Start in production mode** (we'll secure it with rules)
4. Select a location for your database
5. Click **Enable**

## Quick Test

After setup, test with:
```bash
npm run dev
```

Then visit: `http://localhost:3000`

## Troubleshooting

**"Invalid Firebase service account" error:**
- Make sure you copied the ENTIRE JSON file
- Check that the JSON is valid (use a JSON validator)
- Verify no extra quotes or characters

**"Permission denied" error:**
- Make sure Firestore is enabled in your Firebase project
- Check that the service account has proper permissions

**Still having issues?**
- Make sure the `.env.local` file is in the project root
- Restart your development server after changing `.env.local`
- Check the console for specific error messages
