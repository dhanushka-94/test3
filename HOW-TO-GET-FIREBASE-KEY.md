# How to Get Your Firebase Service Account Key

## Step-by-Step Instructions

### Step 1: Go to Firebase Console
1. Visit: https://console.firebase.google.com/
2. Sign in with your Google account
3. Select your project (or create a new one)

### Step 2: Enable Firestore (if not already enabled)
1. In the left sidebar, click **Firestore Database**
2. If you see "Create Database", click it
3. Choose **Start in production mode**
4. Select a location close to you
5. Click **Enable**

### Step 3: Get Service Account Key
1. Click the **gear icon** (⚙️) next to "Project Overview" in the left sidebar
2. Click **Project Settings**
3. Go to the **Service Accounts** tab
4. Click the **Generate New Private Key** button
5. A warning popup will appear - click **Generate Key**
6. A JSON file will download automatically

### Step 4: Configure Your Project

**Option A: Save the file (Recommended for local development)**
1. Save the downloaded JSON file in your project root
2. Name it: `firebase-service-account.json`
3. Add to `.env.local`:
   ```env
   FIREBASE_SERVICE_ACCOUNT_PATH="./firebase-service-account.json"
   ```

**Option B: Use as environment variable (For deployment)**
1. Open the downloaded JSON file
2. Copy ALL the contents
3. Paste it into `.env.local` as:
   ```env
   FIREBASE_SERVICE_ACCOUNT_KEY='{"type":"service_account","project_id":"...",...}'
   ```
   (Make sure it's all on one line, or properly escaped)

### Step 5: Test It
Run your development server:
```bash
npm run dev
```

If it works, you should see no Firebase errors in the console.

## What the Key You Provided Looks Like

The key you provided (`hb758_SfwwdoMlwW7c4FtZHE1RYuK2O3UdmtXO-mc1Y`) looks like it might be:
- A Firebase API key (different from service account)
- Part of a private key from a service account
- A project ID or other identifier

**However, for Firebase Admin SDK to work properly, we need the COMPLETE service account JSON file**, which includes:
- `type`: "service_account"
- `project_id`: Your project ID
- `private_key`: The full private key (starts with "-----BEGIN PRIVATE KEY-----")
- `client_email`: The service account email
- And other required fields

## Next Steps

1. **Get the full service account JSON file** using the steps above
2. **Save it** in your project or add it to `.env.local`
3. **Test** the application

If you're having trouble finding it in Firebase Console, let me know and I can help you locate it!
