#!/usr/bin/env node

/**
 * Script to check what images are in Vercel Blob and update first few characters
 * 
 * Usage:
 *   node scripts/check-blob-images.js [number-of-characters]
 * 
 * Example:
 *   node scripts/check-blob-images.js 3  # Check and update first 3 characters
 */

require('dotenv').config({ path: '.env.local' });
const { list } = require('@vercel/blob');
const fs = require('fs');
const path = require('path');

const BLOB_READ_WRITE_TOKEN = process.env.BLOB_READ_WRITE_TOKEN;
const NUM_CHARACTERS = parseInt(process.argv[2]) || 3;

if (!BLOB_READ_WRITE_TOKEN) {
  console.error('❌ BLOB_READ_WRITE_TOKEN not found in .env.local');
  process.exit(1);
}

async function checkBlobImages() {
  try {
    console.log('🔍 Checking Vercel Blob for uploaded images...\n');
    
    // List all images in the characters folder
    const { blobs } = await list({
      prefix: 'characters/',
      token: BLOB_READ_WRITE_TOKEN,
    });
    
    console.log(`Found ${blobs.length} images in blob storage\n`);
    
    // Group by character ID
    const byCharacter = {};
    blobs.forEach(blob => {
      const match = blob.pathname.match(/^characters\/(\d+)\/(.+)$/);
      if (match) {
        const [, characterId, filename] = match;
        if (!byCharacter[characterId]) {
          byCharacter[characterId] = [];
        }
        byCharacter[characterId].push({
          filename,
          url: blob.url,
          pathname: blob.pathname,
        });
      }
    });
    
    console.log(`Found images for ${Object.keys(byCharacter).length} characters:\n`);
    
    // Show first few characters
    const characterIds = Object.keys(byCharacter).sort((a, b) => parseInt(a) - parseInt(b));
    const charactersToUpdate = characterIds.slice(0, NUM_CHARACTERS);
    
    for (const charId of charactersToUpdate) {
      console.log(`Character ${charId}:`);
      byCharacter[charId].forEach(img => {
        const oldPath = `/characters/${charId}/${img.filename}`;
        console.log(`  ${oldPath} -> ${img.url}`);
      });
      console.log('');
    }
    
    // Create mapping for first few characters
    const mapping = {};
    for (const charId of charactersToUpdate) {
      byCharacter[charId].forEach(img => {
        const oldPath = `/characters/${charId}/${img.filename}`;
        mapping[oldPath] = img.url;
      });
    }
    
    // Save mapping for first few characters
    const mappingPath = path.join(process.cwd(), 'image-mapping-test.json');
    fs.writeFileSync(mappingPath, JSON.stringify(mapping, null, 2));
    console.log(`💾 Test mapping saved to: ${mappingPath}`);
    console.log(`\n📝 Next: Run 'node scripts/update-characters-test.js ${NUM_CHARACTERS}' to update characters.ts`);
    
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

checkBlobImages();





