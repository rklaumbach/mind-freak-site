#!/usr/bin/env node

/**
 * Script to upload all character images from /public/characters to Vercel Blob Storage
 * 
 * Usage:
 *   node scripts/upload-images-to-blob.js
 * 
 * This script will:
 * 1. Read all images from public/characters/{id}/
 * 2. Upload each image to Vercel Blob Storage
 * 3. Generate a mapping file with old paths -> new blob URLs
 * 4. Optionally update characters.ts with new blob URLs
 */

require('dotenv').config({ path: '.env.local' });
const fs = require('fs').promises;
const path = require('path');
const { put } = require('@vercel/blob');

const BLOB_READ_WRITE_TOKEN = process.env.BLOB_READ_WRITE_TOKEN;
const PUBLIC_DIR = path.join(process.cwd(), 'public', 'characters');

if (!BLOB_READ_WRITE_TOKEN) {
  console.error('❌ BLOB_READ_WRITE_TOKEN not found in .env.local');
  process.exit(1);
}

async function uploadImage(filePath, blobPath) {
  try {
    const fileBuffer = await fs.readFile(filePath);
    const blob = await put(blobPath, fileBuffer, {
      access: 'public',
      token: BLOB_READ_WRITE_TOKEN,
    });
    return blob.url;
  } catch (error) {
    console.error(`Error uploading ${filePath}:`, error.message);
    return null;
  }
}

async function getAllImages() {
  const images = [];
  
  try {
    const characterDirs = await fs.readdir(PUBLIC_DIR, { withFileTypes: true });
    
    for (const dir of characterDirs) {
      if (!dir.isDirectory()) continue;
      
      const characterId = dir.name;
      const characterPath = path.join(PUBLIC_DIR, characterId);
      const files = await fs.readdir(characterPath);
      
      for (const file of files) {
        const filePath = path.join(characterPath, file);
        const stat = await fs.stat(filePath);
        
        if (stat.isFile() && /\.(png|jpg|jpeg|gif|webp)$/i.test(file)) {
          const relativePath = `/characters/${characterId}/${file}`;
          const blobPath = `characters/${characterId}/${file}`;
          
          images.push({
            characterId,
            file,
            localPath: filePath,
            relativePath,
            blobPath,
          });
        }
      }
    }
  } catch (error) {
    console.error('Error reading public directory:', error);
  }
  
  return images;
}

async function main() {
  console.log('🚀 Starting image upload to Vercel Blob...\n');
  
  const images = await getAllImages();
  console.log(`Found ${images.length} images to upload\n`);
  
  if (images.length === 0) {
    console.log('No images found in public/characters/');
    return;
  }
  
  const mapping = {};
  let successCount = 0;
  let failCount = 0;
  
  for (let i = 0; i < images.length; i++) {
    const img = images[i];
    console.log(`[${i + 1}/${images.length}] Uploading ${img.relativePath}...`);
    
    const blobUrl = await uploadImage(img.localPath, img.blobPath);
    
    if (blobUrl) {
      mapping[img.relativePath] = blobUrl;
      successCount++;
      console.log(`  ✅ Uploaded: ${blobUrl}`);
    } else {
      failCount++;
      console.log(`  ❌ Failed to upload`);
    }
  }
  
  console.log(`\n📊 Summary:`);
  console.log(`  ✅ Success: ${successCount}`);
  console.log(`  ❌ Failed: ${failCount}`);
  
  // Save mapping to file
  const mappingPath = path.join(process.cwd(), 'image-mapping.json');
  await fs.writeFile(mappingPath, JSON.stringify(mapping, null, 2));
  console.log(`\n💾 Mapping saved to: ${mappingPath}`);
  
  console.log('\n📝 Next steps:');
  console.log('1. Review image-mapping.json to verify all uploads');
  console.log('2. Update src/data/characters.ts with the new blob URLs');
  console.log('3. Test the site to ensure images load correctly');
  console.log('4. Once verified, you can delete images from public/characters/');
}

main().catch(console.error);





