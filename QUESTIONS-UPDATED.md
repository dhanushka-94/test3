# Questions Updated Successfully ✅

## What Was Added

I've successfully updated your survey with proper research questions including:

### 1. **Age Range Question**
- Single choice question
- Options: 18-24, 25-34, 35-44, 45-54, 55-64, 65+, Prefer not to say

### 2. **Category Preferences (With Images!)**
- Multiple select question
- **21 categories** with image placeholders:
  - Heterosexual
  - Lesbian
  - Gay
  - Bisexual
  - Transgender
  - Threesome/MFF
  - Threesome/MMF
  - Group
  - BDSM
  - Fetish
  - Anal
  - Oral
  - Interracial
  - Amateur
  - Professional/Studio
  - MILF
  - Teen
  - Mature
  - Asian
  - Latina
  - Ebony
  - None of the above

### 3. **Viewing Frequency**
- Single choice question
- Options: Daily, Several times a week, Once a week, A few times a month, Rarely, Never, Prefer not to say

### 4. **Primary Reason**
- Single choice question (optional)
- Options: Sexual arousal/pleasure, Curiosity, Education/learning, Stress relief, Entertainment, Relationship enhancement, Other, Prefer not to say

### 5. **Content Duration Preference**
- Multiple select question (optional)
- Options: Short clips (under 5 minutes), Medium length (5-20 minutes), Full length (20+ minutes), Series/episodes, No preference

### 6. **Gender Identity**
- Single choice question
- Options: Male, Female, Non-binary, Genderqueer, Other, Prefer not to say

## Image Support

The category question (Question 2) supports **images for each option**. Currently, it uses placeholder URLs:
- `https://via.placeholder.com/300x200?text=CategoryName`

### How to Add Your Own Images

You have two options:

#### Option 1: Update the Seed File

Edit `prisma/seed-firestore.ts` and replace the placeholder URLs with your actual image URLs:

```typescript
{
  label: "Heterosexual",
  value: "heterosexual",
  imageUrl: "https://your-domain.com/images/heterosexual.jpg" // Your actual URL
}
```

Then reseed:
```bash
npm run db:seed
```

#### Option 2: Update in Firebase Console

1. Go to Firebase Console → Firestore Database
2. Find the `questions` collection
3. Edit the document with `order: 2` (category question)
4. Update the `options` array with your image URLs
5. Save

### Image Requirements

- **Format**: JPG, PNG, or WebP
- **Recommended size**: 300x200 pixels (will auto-resize)
- **Hosting**: Images should be publicly accessible (no authentication required)
- **CDN recommended**: For better performance, use a CDN or image hosting service

### Where to Host Images

- **Firebase Storage**: Use Firebase Storage for hosting
- **Cloudinary**: Free tier available
- **Imgur**: Quick and easy
- **Your own server**: If you have one
- **GitHub**: For static images (not recommended for production)

## Testing

The questions have been seeded successfully! Test your survey:

1. **Start the dev server** (if not running):
   ```bash
   npm run dev
   ```

2. **Visit**: http://localhost:3000

3. **Test the flow**:
   - Consent form → Begin survey
   - Answer questions (especially notice the images on question 2)
   - Submit survey

## What Works Now

✅ Age range collection  
✅ Category selection with image descriptions  
✅ Viewing frequency tracking  
✅ Content preferences  
✅ Gender identity collection  
✅ Image display for categories  
✅ Proper validation  
✅ Data encryption  
✅ Progress saving  

## Customization Tips

### Adding More Questions

Edit `prisma/seed-firestore.ts` and add to the `questions` array:

```typescript
{
  questionText: "Your question here?",
  questionType: "multiple_choice", // or "multiple_select"
  options: ["Option 1", "Option 2", "Option 3"],
  required: true,
  order: 7, // Next order number
  isActive: true,
  showImages: false, // Set to true if using images
  createdAt: Timestamp.now(),
}
```

Then reseed: `npm run db:seed`

### Changing Question Order

Update the `order` field in the seed file. Lower numbers appear first.

### Making Questions Optional

Set `required: false` in the question object.

## Next Steps

1. **Replace placeholder images** with your actual category images
2. **Test the survey** thoroughly
3. **Customize questions** if needed for your research
4. **Deploy** when ready

## Important Notes

⚠️ **Privacy**: All responses are encrypted and anonymous  
⚠️ **Images**: Make sure images comply with your research ethics guidelines  
⚠️ **Content**: The placeholder images are just placeholders - replace with appropriate visuals  
⚠️ **Testing**: Test the survey before deploying to production  

All set! Your survey is ready to collect research data. 🎉
