# Exact Setup Steps for Your Firebase Key

## ⚠️ Important: What You Need

The key you provided (`hb758_SfwwdoMlwW7c4FtZHE1RYuK2O3UdmtXO-mc1Y`) alone is **not enough**. 

For Firebase Admin SDK, you need the **COMPLETE service account JSON file** that looks like this:

```json
{
  "type": "service_account",
  "project_id": "your-project-id",
  "private_key_id": "some-id",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com",
  "client_id": "123456789",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/..."
}
```

## 📋 Quick Setup (5 Minutes)

### Step 1: Get Your Full Service Account JSON

1. **Open**: https://console.firebase.google.com/
2. **Select** your project
3. **Click** the gear icon ⚙️ → **Project Settings**
4. **Click** the **Service Accounts** tab
5. **Click** **Generate New Private Key** button
6. **Click** **Generate Key** in the popup
7. **Download** the JSON file (e.g., `your-project-firebase-adminsdk-xxxxx.json`)

### Step 2: Save the File

**Option A: Save as file (Easiest)**
1. Copy the downloaded JSON file to your project folder
2. Rename it to: `firebase-service-account.json`
3. Update `.env.local`:
   ```env
   FIREBASE_SERVICE_ACCOUNT_PATH="./firebase-service-account.json"
   ```

**Option B: Use as environment variable**
1. Open the JSON file in a text editor
2. Copy ALL the content
3. Update `.env.local`:
   ```env
   FIREBASE_SERVICE_ACCOUNT_KEY='{"type":"service_account","project_id":"...","private_key":"...","client_email":"..."}'
   ```
   (Make sure all content is on one line, or escape quotes properly)

### Step 3: Generate Other Keys

Generate encryption and admin keys:
```bash
npm run generate-keys
```

This will output keys you need to add to `.env.local`:
- `ENCRYPTION_KEY`
- `ADMIN_API_KEY`

### Step 4: Enable Firestore

1. In Firebase Console, go to **Firestore Database**
2. Click **Create Database** (if not already created)
3. Choose **Start in production mode**
4. Select a location
5. Click **Enable**

### Step 5: Test

```bash
npm run dev
```

Visit: http://localhost:3000

## 🎯 Your Current Key

The key you provided (`hb758_SfwwdoMlwW7c4FtZHE1RYuK2O3UdmtXO-mc1Y`) might be:
- A Firebase API key (for client-side, not Admin SDK)
- Part of a service account private key
- A project identifier

**However, for the survey platform to work, you MUST get the complete service account JSON file** using the steps above.

## ✅ Checklist

- [ ] Firebase project created
- [ ] Service account JSON file downloaded
- [ ] JSON file saved in project OR added to `.env.local`
- [ ] Firestore Database enabled
- [ ] `ENCRYPTION_KEY` generated and added to `.env.local`
- [ ] `ADMIN_API_KEY` generated and added to `.env.local`
- [ ] Tested with `npm run dev`

## 🆘 Need Help?

If you can't find the service account key:
1. Make sure you're the project owner/admin
2. Try refreshing the Firebase Console
3. Check if you're in the correct Firebase project
4. The key should be under: Project Settings → Service Accounts tab
