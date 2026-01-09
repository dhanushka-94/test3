# Firebase Setup Guide

This project has been migrated to use **Firebase Firestore** instead of PostgreSQL. Follow these steps to set up Firebase.

## Prerequisites

1. A Firebase project (create one at [Firebase Console](https://console.firebase.google.com/))
2. Node.js 18+ and npm

## Setup Steps

### 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" or select an existing project
3. Follow the setup wizard
4. Enable **Firestore Database** in the project

### 2. Get Service Account Key

1. In Firebase Console, go to **Project Settings** (gear icon)
2. Go to **Service Accounts** tab
3. Click **Generate New Private Key**
4. Save the JSON file securely

### 3. Configure Environment Variables

Add to your `.env.local` file:

**Option 1: Service Account as JSON String (Recommended for Deployment)**
```env
FIREBASE_SERVICE_ACCOUNT_KEY='{"type":"service_account","project_id":"your-project-id",...}'
```

**Option 2: Service Account File Path (For Local Development)**
```env
FIREBASE_SERVICE_ACCOUNT_PATH="./path/to/serviceAccountKey.json"
```

**Option 3: Project ID Only (For Firebase Emulator)**
```env
FIREBASE_PROJECT_ID="your-project-id"
```

### 4. Create Firestore Collections

Firestore will create collections automatically when you first run the app, but you can create them manually:

Collections needed:
- `surveySessions` - Stores survey session data
- `sessionTokenIndex` - Index for looking up sessions by token
- `responses` - Stores encrypted survey responses
- `questions` - Stores survey questions
- `adminConfig` - Stores admin configuration

### 5. Create Firestore Indexes

Firebase will prompt you to create indexes when needed. You can also create them manually in Firebase Console:

**For Questions:**
- Collection: `questions`
- Fields: `isActive` (Ascending), `order` (Ascending)

**For Completed Sessions:**
- Collection: `surveySessions`
- Fields: `isCompleted` (Ascending), `completedAt` (Descending)

**For Responses:**
- Collection: `responses`
- Fields: `sessionId` (Ascending), `questionId` (Ascending)

### 6. Set Up Security Rules

In Firebase Console > Firestore Database > Rules, add:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Survey sessions - only server can write
    match /surveySessions/{sessionId} {
      allow read, write: if false; // Only server-side access
    }
    
    // Session token index - only server can access
    match /sessionTokenIndex/{token} {
      allow read, write: if false; // Only server-side access
    }
    
    // Responses - only server can access (encrypted data)
    match /responses/{responseId} {
      allow read, write: if false; // Only server-side access
    }
    
    // Questions - read only for public
    match /questions/{questionId} {
      allow read: if request.resource.data.isActive == true;
      allow write: if false; // Only server-side access
    }
    
    // Admin config - only server can access
    match /adminConfig/{configId} {
      allow read, write: if false; // Only server-side access
    }
  }
}
```

**Note**: Since this app uses Firebase Admin SDK (server-side), all database operations happen server-side, so these rules are primarily for extra security and preventing direct client access.

### 7. Seed Initial Questions

After setting up Firebase, seed the database with sample questions:

```bash
npm run db:seed
```

**Important**: Update `prisma/seed-firestore.ts` with your actual research questions before seeding in production.

## Firestore Collections Structure

### `surveySessions`
```
{
  id: string (auto-generated)
  sessionToken: string
  createdAt: Timestamp
  expiresAt: Timestamp
  isCompleted: boolean
  completedAt: Timestamp | null
}
```

### `sessionTokenIndex`
```
{
  id: string (sessionToken)
  sessionId: string
}
```

### `responses`
```
{
  id: string (auto-generated)
  sessionId: string
  questionId: string
  encryptedData: string
  createdAt: Timestamp
}
```

### `questions`
```
{
  id: string (auto-generated)
  questionText: string
  questionType: "multiple_choice" | "multiple_select"
  options: string[]
  required: boolean
  order: number
  isActive: boolean
  createdAt: Timestamp
}
```

### `adminConfig`
```
{
  id: string (auto-generated)
  adminKey: string (hashed)
  createdAt: Timestamp
  updatedAt: Timestamp
}
```

## Troubleshooting

### Error: "FIREBASE_SERVICE_ACCOUNT_KEY is required"
- Make sure you've added the service account key to `.env.local`
- Verify the JSON is valid (no syntax errors)
- Check that the file path is correct if using `FIREBASE_SERVICE_ACCOUNT_PATH`

### Error: "Failed to start survey"
- Check Firebase initialization in `app/lib/firebase.ts`
- Verify your service account key has the correct permissions
- Check that Firestore is enabled in your Firebase project

### Error: "Index not found"
- Firebase will prompt you to create indexes when needed
- Follow the link in the error message to create the index
- Or create them manually in Firebase Console

### Firestore Rules Errors
- Make sure security rules are set correctly
- The app uses Admin SDK (server-side), so rules are mainly for extra security
- All database operations happen server-side, not client-side

## Using Firebase Emulator (Optional)

For local development, you can use Firebase Emulator:

1. Install Firebase CLI:
```bash
npm install -g firebase-tools
```

2. Initialize emulator:
```bash
firebase init emulators
```

3. Start emulator:
```bash
firebase emulators:start
```

4. Update `.env.local`:
```env
FIREBASE_PROJECT_ID="demo-project"
FIRESTORE_EMULATOR_HOST="localhost:8080"
```

## Deployment

When deploying to production (e.g., Vercel):

1. Set `FIREBASE_SERVICE_ACCOUNT_KEY` as an environment variable in your hosting platform
2. Copy the entire JSON content from your service account key file
3. Paste it as a single-line JSON string in the environment variable
4. Make sure to escape quotes if needed

## Benefits of Firebase Firestore

- **No database setup required** - Firebase manages everything
- **Automatic scaling** - Handles traffic spikes automatically
- **Real-time updates** - Can add real-time features later
- **Easy backup** - Firebase handles backups automatically
- **Free tier available** - Good for development and small projects
