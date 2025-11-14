# Testing Blob Images for First Few Characters

Since you've hit the 1GB limit, let's test with just the first few characters to make sure everything works.

## Step 1: Check What's in Blob Storage

Run this to see what images were uploaded and create a test mapping:

```bash
node scripts/check-blob-images.js 3
```

This will:
- List all images in your Vercel Blob storage
- Show which characters have images
- Create `image-mapping-test.json` with mappings for first 3 characters
- Display the old paths → new blob URLs

**Example output:**
```
Found 150 images in blob storage

Found images for 50 characters:

Character 1:
  /characters/1/profile.png -> https://your-blob.vercel-storage.com/characters/1/profile.png
  /characters/1/gallery1.png -> https://your-blob.vercel-storage.com/characters/1/gallery1.png
  ...

💾 Test mapping saved to: image-mapping-test.json
```

## Step 2: Update First Few Characters

Update `characters.ts` with blob URLs for the first few characters:

```bash
node scripts/update-characters-test.js 3
```

This will:
- Read `image-mapping-test.json`
- Replace all image paths in first 3 characters with blob URLs
- Show what was replaced
- Save the updated `characters.ts`

**Example output:**
```
🔄 Updating first 3 characters with blob URLs...

  ✅ /characters/1/profile.png -> https://your-blob.vercel-storage.com/characters/1/profile.png...
  ✅ /characters/1/gallery1.png -> https://your-blob.vercel-storage.com/characters/1/gallery1.png...
  ...

✅ Updated 24 image paths in characters.ts
```

## Step 3: Test the Site

1. Start the dev server (if not running):
   ```bash
   npm run dev
   ```

2. Navigate to the site and test:
   - Open character 1, 2, 3 profiles
   - Check that images load from blob URLs
   - Verify gallery images work
   - Check chat interface gallery

3. Open browser DevTools → Network tab:
   - Filter by "Img"
   - Check that images are loading from `vercel-storage.com` domains
   - Verify no 404 errors

## Step 4: Verify Blob URLs Work

You can also test blob URLs directly in your browser:
- Open a blob URL from `image-mapping-test.json` in a new tab
- It should display the image
- If it doesn't, check:
  - Blob storage is public
  - Token has correct permissions
  - URL is correct

## Troubleshooting

### "No images found in blob storage"
- Check that images were actually uploaded
- Verify `BLOB_READ_WRITE_TOKEN` is correct
- Check Vercel Dashboard → Storage → Blob to see uploaded files

### "image-mapping-test.json not found"
- Run `check-blob-images.js` first
- Make sure you're in the project root directory

### Images not loading
- Check browser console for errors
- Verify blob URLs are accessible (try opening directly)
- Check CORS settings in Vercel Blob
- Verify the blob URLs in `characters.ts` match what's in blob storage

### Want to test more characters?
```bash
# Test first 5 characters
node scripts/check-blob-images.js 5
node scripts/update-characters-test.js 5
```

## Reverting Changes

If something goes wrong, revert `characters.ts`:
```bash
git checkout src/data/characters.ts
```

Or manually replace blob URLs back to `/characters/...` paths.

## Next Steps

Once you've verified it works:
1. **Upgrade Vercel Blob plan** (if needed) to get more storage
2. **Upload remaining images** for other characters
3. **Update all characters** with blob URLs
4. **Remove images from `/public/characters/`** to save space





