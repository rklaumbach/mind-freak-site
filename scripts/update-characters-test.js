#!/usr/bin/env node

/**
 * Script to update first N characters in characters.ts with blob URLs
 * 
 * Usage:
 *   node scripts/update-characters-test.js [number-of-characters]
 * 
 * Example:
 *   node scripts/update-characters-test.js 3  # Update first 3 characters
 */

const fs = require('fs');
const path = require('path');

const NUM_CHARACTERS = parseInt(process.argv[2]) || 3;
const mappingPath = path.join(process.cwd(), 'image-mapping-test.json');
const charactersPath = path.join(process.cwd(), 'src/data/characters.ts');

if (!fs.existsSync(mappingPath)) {
  console.error('❌ image-mapping-test.json not found. Run check-blob-images.js first.');
  process.exit(1);
}

const mapping = JSON.parse(fs.readFileSync(mappingPath, 'utf8'));
let content = fs.readFileSync(charactersPath, 'utf8');

console.log(`🔄 Updating first ${NUM_CHARACTERS} characters with blob URLs...\n`);

// Replace paths for first N characters
let replacements = 0;
for (const [oldPath, newUrl] of Object.entries(mapping)) {
  // Escape special regex characters in paths
  const escapedPath = oldPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(escapedPath, 'g');
  
  if (content.includes(oldPath)) {
    content = content.replace(regex, newUrl);
    replacements++;
    console.log(`  ✅ ${oldPath} -> ${newUrl.substring(0, 60)}...`);
  }
}

// Save updated file
fs.writeFileSync(charactersPath, content, 'utf8');

console.log(`\n✅ Updated ${replacements} image paths in characters.ts`);
console.log(`\n🧪 Test the site now! First ${NUM_CHARACTERS} characters should load from blob.`);
console.log(`\n💡 To revert: git checkout src/data/characters.ts`);





