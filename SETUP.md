# Quick Setup Guide

## Initial Setup Steps

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Generate encryption and admin keys:**
   ```bash
   npm run generate-keys
   ```
   Copy the generated keys to your `.env.local` file.

3. **Configure environment variables:**
   Create `.env.local` file with:
   - Database connection strings
   - Generated encryption key
   - Generated admin API key
   - Public URL

4. **Setup database:**
   ```bash
   npm run db:push
   ```

5. **Seed sample questions (optional):**
   ```bash
   npm run db:seed
   ```
   **Important**: Update `prisma/seed.ts` with your actual research questions!

6. **Run development server:**
   ```bash
   npm run dev
   ```

## Access Points

- **Public Survey**: `http://localhost:3000/`
- **Admin Dashboard**: `http://localhost:3000/dashboard`
- **Privacy Policy**: `http://localhost:3000/privacy`

## Next Steps

1. Update contact information in:
   - `app/components/survey/ConsentForm.tsx`
   - `app/(public)/privacy/page.tsx`
   - `app/(public)/thank-you/page.tsx`

2. Update research information in:
   - `app/components/survey/ConsentForm.tsx`
   - `app/(public)/page.tsx`

3. Add your research questions:
   - Edit `prisma/seed.ts` with your questions
   - Run `npm run db:seed`

4. Test the survey flow:
   - Complete a test survey submission
   - Verify data appears in admin dashboard
   - Test data export functionality

5. Deploy to production:
   - Set up PostgreSQL database
   - Configure environment variables
   - Deploy to Vercel or your preferred platform
   - Run database migrations
   - Verify HTTPS is enabled

## Security Reminders

- Never commit `.env.local` to version control
- Keep encryption key secure - changing it after data is stored will make data unreadable
- Keep admin API key secure
- Enable HTTPS in production
- Regularly audit security settings
