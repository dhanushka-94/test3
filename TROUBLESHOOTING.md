# Troubleshooting Guide

## Error: "Failed to fetch questions"

If you're seeing this error, follow these steps:

### Step 1: Check Firestore Connection

Verify Firebase is properly configured:

```bash
# Check if questions exist
node -e "require('dotenv').config({path: '.env.local'}); const {initializeApp, cert, getApps} = require('firebase-admin/app'); const {getFirestore} = require('firebase-admin/firestore'); const fs = require('fs'); const path = require('path'); const keyPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH.replace('./', ''); const resolvedPath = path.resolve(process.cwd(), keyPath); const serviceAccount = JSON.parse(fs.readFileSync(resolvedPath, 'utf8')); if (getApps().length === 0) { initializeApp({credential: cert(serviceAccount)}); } const db = getFirestore(); db.collection('questions').get().then(snapshot => { console.log('Questions count:', snapshot.size); process.exit(0); }).catch(err => { console.error('Error:', err.message); process.exit(1); });"
```

Expected output: `Questions count: 6`

### Step 2: Check Server Logs

1. Make sure your dev server is running: `npm run dev`
2. Look at the terminal/console output when you visit the survey page
3. Check for any Firebase initialization errors
4. Check for any "Error fetching questions" messages with details

### Step 3: Verify Environment Variables

Check `.env.local` file:

```env
FIREBASE_SERVICE_ACCOUNT_PATH="./surv3-ad9c5-firebase-adminsdk-fbsvc-ff226d7e85.json"
ENCRYPTION_KEY="28b6d20658b3d681f743174d85afb2870ef1244ae678dc1955b4591b47f71deb"
ADMIN_API_KEY="b331aa6f7344aa0a714860033a9a66bd6c5ebb7c4ab8950f04ee77c663317302"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### Step 4: Verify Questions Exist

Run the seed script again to ensure questions are in the database:

```bash
npm run db:seed
```

### Step 5: Check API Route Directly

Test the API endpoint directly:

```bash
curl http://localhost:3000/api/survey/questions
```

Or visit in browser: `http://localhost:3000/api/survey/questions`

You should see JSON with 6 questions.

### Step 6: Common Issues

**Issue: Firebase Service Account File Not Found**
- Make sure the JSON file exists in the project root
- Check the path in `.env.local` is correct
- The path should be relative to project root: `"./filename.json"`

**Issue: Firestore Not Enabled**
- Go to Firebase Console
- Enable Firestore Database if not already enabled
- Make sure you're in the correct project: `surv3-ad9c5`

**Issue: Index Missing**
- If you see "index not found" warnings, Firebase will provide a link
- Click the link to create the required index
- Or the app will sort in memory (slower but works)

**Issue: Timestamp Serialization**
- Already fixed in the code
- If still seeing issues, check server logs for serialization errors

### Step 7: Restart Dev Server

After making changes to `.env.local` or Firebase configuration:

1. Stop the dev server (Ctrl+C)
2. Restart: `npm run dev`
3. Clear browser cache if needed
4. Try again

### Getting More Detailed Error Messages

The API route now logs detailed errors. Check your terminal/console when the error occurs to see:
- Firebase initialization errors
- Firestore connection errors
- Data serialization errors
- Specific error codes

### Still Having Issues?

1. Check the browser's Network tab to see the actual API response
2. Check the server terminal for detailed error logs
3. Verify Firebase project permissions
4. Make sure Firestore is enabled and accessible
