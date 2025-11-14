# Upload Images to Vercel Blob Storage

This guide will help you migrate all character images from `/public/characters` to Vercel Blob Storage.

## Prerequisites

1. **Vercel Blob Storage set up**:
   - Go to your Vercel Dashboard
   - Navigate to Storage > Blob
   - Create a new Blob store (or use existing)
   - Copy the `BLOB_READ_WRITE_TOKEN` and add it to `.env.local`

2. **Environment variable**:
   ```env
   BLOB_READ_WRITE_TOKEN=vercel_blob_rw_your-token-here
   ```

## Step 1: Upload Images

Run the upload script:

```bash
node scripts/upload-images-to-blob.js
```

This script will:
- Find all images in `public/characters/{id}/`
- Upload each image to Vercel Blob Storage
- Create a mapping file (`image-mapping.json`) with old paths → new blob URLs
- Show progress and summary

**Example output:**
```
🚀 Starting image upload to Vercel Blob...

Found 150 images to upload

[1/150] Uploading /characters/1/profile.png...
  ✅ Uploaded: https://your-blob.vercel-storage.com/characters/1/profile.png
[2/150] Uploading /characters/1/gallery1.png...
  ✅ Uploaded: https://your-blob.vercel-storage.com/characters/1/gallery1.png
...

📊 Summary:
  ✅ Success: 150
  ❌ Failed: 0

💾 Mapping saved to: image-mapping.json
```

## Step 2: Review the Mapping

Check `image-mapping.json` to verify all images were uploaded correctly:

```json
{
  "/characters/1/profile.png": "https://your-blob.vercel-storage.com/characters/1/profile.png",
  "/characters/1/gallery1.png": "https://your-blob.vercel-storage.com/characters/1/gallery1.png",
  ...
}
```

## Step 3: Update characters.ts

You have two options:

### Option A: Manual Update (Recommended for small changes)
1. Open `src/data/characters.ts`
2. Replace all image paths with blob URLs from `image-mapping.json`
3. Update `profileImage` and `gallery` arrays

### Option B: Automated Script (For bulk updates)
Create a script to automatically replace paths in `characters.ts`:

```javascript
// scripts/update-character-urls.js
const fs = require('fs');
const mapping = require('../image-mapping.json');
const characters = require('../src/data/characters.ts');

// Replace all paths with blob URLs
// (You'll need to write the replacement logic)
```

## Step 4: Test

1. Start the dev server: `npm run dev`
2. Navigate to the site and check:
   - Character gallery images load correctly
   - Profile images display
   - Chat interface gallery works
   - All images are visible (no broken images)

## Step 5: Clean Up (Optional)

Once everything is verified working:

1. **Backup** (just in case):
   ```bash
   cp -r public/characters public/characters.backup
   ```

2. **Delete old images**:
   ```bash
   rm -rf public/characters/*
   ```

   Or keep them as backup and delete later.

## Troubleshooting

### "BLOB_READ_WRITE_TOKEN not found"
- Make sure `.env.local` exists and has the token
- Restart the script after adding the token

### "Error uploading [file]"
- Check your Vercel Blob quota
- Verify the token has write permissions
- Check file size limits (Vercel Blob has limits)

### Images not loading after update
- Check browser console for errors
- Verify blob URLs are accessible (try opening in browser)
- Make sure CORS is enabled for your domain
- Check that blob URLs are public (not private)

### Some images failed to upload
- Check the error messages in the script output
- Re-run the script - it will skip already uploaded files (or you can modify the script to handle this)

## Blob URL Format

Uploaded images will be accessible at:
```
https://[your-blob-store].public.blob.vercel-storage.com/characters/{id}/{filename}
```

These URLs are:
- Publicly accessible
- Served via CDN (fast global delivery)
- Cached for performance
- No authentication required

## Cost Considerations

Vercel Blob Storage pricing:
- **Free tier**: Limited storage and bandwidth
- **Paid tiers**: Based on storage and bandwidth usage

Monitor your usage in the Vercel Dashboard to avoid unexpected charges.

## Future: User-Specific Unlocked Content

When you're ready to implement user-specific unlocked content:

1. Create a `UserUnlockedContent` model in MongoDB:
   ```typescript
   {
     userId: ObjectId,
     characterId: number,
     unlockedImageIndices: number[], // [0, 1, 2] for first 3 images
   }
   ```

2. Update components to check user's unlocked content
3. Show locked/unlocked states based on user data

For now, all images are visible to all users.





