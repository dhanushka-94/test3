# Privacy-Secured Survey Platform

A fully anonymous, privacy-secured survey platform built with Next.js for academic research data collection. This platform prioritizes participant privacy and data security while providing essential features for research.

## Features

- **Full Anonymity**: No user authentication, no IP logging, no tracking cookies
- **Data Encryption**: AES-256 encryption for all sensitive responses
- **Progress Saving**: Auto-save to localStorage and server-side backup
- **Admin Dashboard**: Real-time statistics and data export
- **Compliance**: Informed consent, privacy policy, data retention information
- **Security**: HTTPS enforcement, CSP headers, rate limiting

## Technology Stack

- **Framework**: Next.js 14+ (App Router) with TypeScript
- **Database**: Firebase Firestore (NoSQL document database)
- **UI**: Tailwind CSS with shadcn/ui components
- **Charts**: Recharts for data visualization
- **Encryption**: AES-256 (crypto-js)

## Prerequisites

- Node.js 18+ and npm
- Firebase project with Firestore enabled
- Firebase service account key
- Environment variables configured

**See [README-FIREBASE.md](README-FIREBASE.md) for detailed Firebase setup instructions.**

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
# Firebase
# Option 1: Service account as JSON string (recommended for deployment)
FIREBASE_SERVICE_ACCOUNT_KEY='{"type":"service_account","project_id":"your-project-id",...}'

# Option 2: Service account file path (for local development)
FIREBASE_SERVICE_ACCOUNT_PATH="./path/to/serviceAccountKey.json"

# Option 3: Project ID only (for Firebase Emulator)
FIREBASE_PROJECT_ID="your-project-id"

# Encryption
# Generate a 32-byte hex string: openssl rand -hex 32
ENCRYPTION_KEY="your-32-byte-hex-encryption-key-here"

# Admin
# Generate a secure API key and hash it, or use plain text initially
ADMIN_API_KEY="your-admin-api-key-here"

# Next.js
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

**Important**: Get your Firebase service account key from Firebase Console > Project Settings > Service Accounts > Generate New Private Key.

### 3. Generate Encryption Key

Generate a secure 32-byte encryption key:

```bash
# Using OpenSSL (if available)
openssl rand -hex 32

# Or using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Add the generated key to your `.env.local` file as `ENCRYPTION_KEY`.

### 4. Setup Firebase

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Firestore Database
3. Get your service account key (Project Settings > Service Accounts > Generate New Private Key)
4. Add the service account key to `.env.local` as `FIREBASE_SERVICE_ACCOUNT_KEY`

**See [README-FIREBASE.md](README-FIREBASE.md) for detailed Firebase setup instructions.**

### 5. Seed Sample Questions (Optional)

Seed the database with sample questions:

```bash
npm run db:seed
```

**Important**: Update the seed file (`prisma/seed.ts`) with your actual research questions before seeding in production.

### 6. Run Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

## Usage

### For Participants

1. Visit the landing page
2. Read and consent to the research participation
3. Complete the survey questions
4. Submit your responses (progress is auto-saved)

### For Researchers/Admins

1. Navigate to `/dashboard` (e.g., `http://localhost:3000/dashboard`)
2. Enter your admin API key (from `ADMIN_API_KEY` environment variable)
3. View real-time statistics and charts
4. Export data as CSV or Excel

## Admin Dashboard

The admin dashboard provides:

- Total responses and completion rates
- Question-by-question statistics
- Visual charts (bar charts for single choice, pie charts for multiple select)
- Data export functionality (CSV/Excel)

Access the dashboard at `/dashboard` and authenticate with your admin API key.

## Project Structure

```
survey-platform/
├── app/
│   ├── (public)/              # Public routes
│   │   ├── page.tsx           # Landing/consent page
│   │   ├── survey/[sessionId]/ # Survey interface
│   │   ├── thank-you/         # Completion page
│   │   └── privacy/           # Privacy policy
│   ├── (admin)/               # Admin routes
│   │   └── dashboard/         # Admin dashboard
│   ├── api/                   # API routes
│   │   ├── survey/            # Survey APIs
│   │   └── admin/             # Admin APIs
│   ├── lib/                   # Utilities
│   │   ├── encryption.ts      # Encryption functions
│   │   ├── session.ts         # Session management
│   │   ├── validation.ts      # Response validation
│   │   ├── admin.ts           # Admin authentication
│   │   └── database.ts        # Prisma client
│   ├── components/            # React components
│   │   ├── survey/            # Survey components
│   │   └── admin/             # Admin components
│   └── types/                 # TypeScript types
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts                # Database seed file
└── middleware.ts              # Security middleware
```

## Firestore Collections

- **surveySessions**: Anonymous session management
- **responses**: Encrypted survey responses
- **questions**: Survey questions configuration
- **adminConfig**: Admin authentication configuration
- **sessionTokenIndex**: Index for looking up sessions by token

**See [README-FIREBASE.md](README-FIREBASE.md) for detailed collection structure and setup.**

## Security Features

- HTTPS enforcement in production
- Content Security Policy (CSP) headers
- Rate limiting on API routes
- No IP address logging
- Encrypted data storage
- Anonymous session tokens
- Input validation and sanitization

## Compliance Features

- Informed consent form
- Privacy policy page
- Data retention information
- Right to withdraw notice
- IRB/Ethics approval information
- GDPR-style privacy notice

## Adding Questions

You can add questions to the survey in two ways:

### Method 1: Database Seeding

Edit `prisma/seed.ts` and run:

```bash
npm run db:seed
```

### Method 2: Direct Database Insert

Use Prisma Studio or direct SQL:

```bash
npx prisma studio
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `DIRECT_URL` | Direct PostgreSQL connection (for migrations) | Yes |
| `ENCRYPTION_KEY` | 32-byte hex string for data encryption | Yes |
| `ADMIN_API_KEY` | API key for admin dashboard access | Yes |
| `NEXT_PUBLIC_APP_URL` | Public URL of the application | Yes |

## Deployment

### Recommended Platforms

- **Hosting**: Vercel (optimal for Next.js)
- **Database**: Firebase Firestore (managed by Google)

### Deployment Steps

1. Set up a Firebase project and enable Firestore
2. Configure environment variables in your hosting platform:
   - `FIREBASE_SERVICE_ACCOUNT_KEY` (entire JSON as string)
   - `ENCRYPTION_KEY`
   - `ADMIN_API_KEY`
   - `NEXT_PUBLIC_APP_URL`
3. Deploy the application (Vercel: `vercel deploy`)
4. Seed initial questions: `npm run db:seed` (run locally or via script)

**Note**: Make sure to escape quotes properly when setting `FIREBASE_SERVICE_ACCOUNT_KEY` in deployment platforms.

### Security Checklist

- [ ] Encryption key is securely generated and stored
- [ ] Admin API key is strong and securely stored
- [ ] HTTPS is enabled and enforced
- [ ] Environment variables are set correctly
- [ ] Database credentials are secure
- [ ] Rate limiting is configured
- [ ] Privacy policy is updated with actual contact information

## Important Notes

- **Privacy First**: All data collection is fully anonymous - no way to link responses to individuals
- **Encryption**: The encryption key should be generated once and stored securely - never commit it to version control
- **Admin Access**: Admin dashboard access should be restricted and monitored
- **Data Retention**: Consider implementing data deletion after the research period
- **Regular Audits**: Perform regular security audits given the sensitive nature of the research

## Customization

### Update Contact Information

Update the following files with your actual contact information:

- `app/components/survey/ConsentForm.tsx`
- `app/(public)/privacy/page.tsx`
- `app/(public)/thank-you/page.tsx`

### Update Research Information

Update the consent form and landing page with your specific research details.

### Add Questions

Modify `prisma/seed.ts` with your actual research questions, or add them directly to the database.

## Troubleshooting

### Firebase Connection Issues

- Verify `FIREBASE_SERVICE_ACCOUNT_KEY` is set correctly
- Check that Firestore is enabled in your Firebase project
- Verify the service account has correct permissions
- Check Firebase Console for any errors

### Encryption Errors

- Ensure `ENCRYPTION_KEY` is a valid 32-byte hex string
- Never change the encryption key after data is stored (data cannot be decrypted)

### Admin Dashboard Access

- Verify `ADMIN_API_KEY` is set correctly
- Check that the API key matches what you're using to log in

## License

This project is for academic research purposes. Please ensure compliance with your institution's ethics and privacy policies.

## Support

For issues or questions, please contact the research team at [RESEARCHER EMAIL].
