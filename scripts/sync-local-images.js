#!/usr/bin/env node

/**
 * Script to sync local images from public/characters/ with characters.ts
 * Finds images that exist locally but aren't in characters.ts and adds them
 */

const fs = require('fs');
const path = require('path');

const PUBLIC_DIR = path.join(process.cwd(), 'public', 'characters');
const CHARACTERS_FILE = path.join(process.cwd(), 'src/data/characters.ts');

// Read characters.ts as a string
let charactersContent = fs.readFileSync(CHARACTERS_FILE, 'utf8');

// Parse characters.ts to extract current image paths
function getCurrentImages(content, characterId) {
  const images = new Set();
  
  // Find the character block - use regex with word boundary to match exact ID (handles 1 vs 10, etc.)
  // Look for "id: X," or "id: X\n" to ensure we match the exact character ID
  const idRegex = new RegExp(`id:\\s*${characterId}(?:,|\\n)`);
  const idMatch = content.match(idRegex);
  
  if (!idMatch) return images;
  
  const idIndex = idMatch.index;
  
  // Find the start of this character object (look backwards for opening brace)
  let startIndex = content.lastIndexOf('  {', idIndex);
  if (startIndex === -1) startIndex = content.lastIndexOf('{', idIndex);
  
  // Find the end of this character object (matching closing brace)
  let braceCount = 0;
  let endIndex = startIndex;
  
  for (let i = startIndex; i < content.length; i++) {
    if (content[i] === '{') braceCount++;
    if (content[i] === '}') {
      braceCount--;
      if (braceCount === 0) {
        endIndex = i + 1;
        break;
      }
    }
  }
  
  if (endIndex === startIndex) return images;
  
  const charBlock = content.substring(startIndex, endIndex);
  
  // Extract profileImage
  const profileMatch = charBlock.match(/profileImage:\s*["']([^"']+)["']/);
  if (profileMatch) {
    images.add(profileMatch[1]);
  }
  
  // Extract gallery array
  const galleryMatch = charBlock.match(/gallery:\s*\[([\s\S]*?)\]/);
  if (galleryMatch) {
    const galleryContent = galleryMatch[1];
    const imageMatches = galleryContent.matchAll(/["']([^"']+)["']/g);
    for (const match of imageMatches) {
      images.add(match[1]);
    }
  }
  
  return images;
}

// Get all local images for a character
async function getLocalImages(characterId) {
  const charDir = path.join(PUBLIC_DIR, characterId.toString());
  const images = [];
  
  try {
    const files = await fs.promises.readdir(charDir);
    for (const file of files) {
      const filePath = path.join(charDir, file);
      const stat = await fs.promises.stat(filePath);
      
      if (stat.isFile() && /\.(png|jpg|jpeg|gif|webp)$/i.test(file)) {
        const relativePath = `/characters/${characterId}/${file}`;
        images.push({
          filename: file,
          path: relativePath,
        });
      }
    }
  } catch (error) {
    // Directory doesn't exist
    return [];
  }
  
  return images.sort((a, b) => a.filename.localeCompare(b.filename));
}

// Update characters.ts with missing images
function updateCharacterImages(content, characterId, localImages, currentImages) {
  const missingImages = localImages.filter(img => !currentImages.has(img.path));
  
  if (missingImages.length === 0) {
    return { content, added: 0 };
  }
  
  console.log(`  Found ${missingImages.length} missing images for character ${characterId}`);
  
  // Find the character block - use regex to match exact ID (handles 1 vs 10, etc.)
  // Look for "id: X," or "id: X\n" to ensure we match the exact character ID
  const idRegex = new RegExp(`id:\\s*${characterId}(?:,|\\n)`);
  const idMatch = content.match(idRegex);
  
  if (!idMatch) {
    console.log(`  ⚠️  Could not find character ${characterId} block`);
    return { content, added: 0 };
  }
  
  const idIndex = idMatch.index;
  
  // Find the gallery array starting from the character ID
  const galleryStart = content.indexOf('gallery:', idIndex);
  if (galleryStart === -1) {
    console.log(`  ⚠️  Could not find gallery for character ${characterId}`);
    return { content, added: 0 };
  }
  
  // Find the opening bracket
  const bracketStart = content.indexOf('[', galleryStart);
  if (bracketStart === -1) {
    console.log(`  ⚠️  Could not find gallery array start for character ${characterId}`);
    return { content, added: 0 };
  }
  
  // Find the closing bracket (handle nested brackets)
  let bracketCount = 1;
  let bracketEnd = bracketStart + 1;
  for (let i = bracketStart + 1; i < content.length; i++) {
    if (content[i] === '[') bracketCount++;
    if (content[i] === ']') bracketCount--;
    if (bracketCount === 0) {
      bracketEnd = i;
      break;
    }
  }
  
  const before = content.substring(0, bracketEnd);
  const after = content.substring(bracketEnd);
  const galleryContent = content.substring(bracketStart + 1, bracketEnd);
  
  // Parse existing gallery items
  const existingItems = galleryContent.match(/["']([^"']+)["']/g) || [];
  
  // Add missing images to gallery
  const newItems = missingImages.map(img => `      "${img.path}"`);
  const updatedGallery = [
    ...existingItems.map(item => `      ${item}`),
    ...newItems,
  ].join(',\n');
  
  const updatedContent = before + '\n' + updatedGallery + '\n    ' + after;
  
  return { content: updatedContent, added: missingImages.length };
}

async function main() {
  console.log('🔍 Syncing local images with characters.ts...\n');
  
  // Get all character directories
  let characterDirs = [];
  try {
    const dirs = await fs.promises.readdir(PUBLIC_DIR, { withFileTypes: true });
    characterDirs = dirs
      .filter(d => d.isDirectory() && /^\d+$/.test(d.name))
      .map(d => parseInt(d.name))
      .sort((a, b) => a - b);
  } catch (error) {
    console.error('❌ Error reading public/characters directory:', error.message);
    process.exit(1);
  }
  
  console.log(`Found ${characterDirs.length} character directories\n`);
  
  let totalAdded = 0;
  let updatedContent = charactersContent;
  
  for (const charId of characterDirs) {
    console.log(`Checking character ${charId}...`);
    
    const localImages = await getLocalImages(charId);
    const currentImages = getCurrentImages(charactersContent, charId);
    
    console.log(`  Local: ${localImages.length} images`);
    console.log(`  In characters.ts: ${currentImages.size} images`);
    
    if (localImages.length === 0) {
      console.log(`  ⚠️  No local images found\n`);
      continue;
    }
    
    // Check for missing images
    const missing = localImages.filter(img => !currentImages.has(img.path));
    
    if (missing.length > 0) {
      console.log(`  ➕ Adding ${missing.length} missing images:`);
      missing.forEach(img => console.log(`     - ${img.path}`));
      
      const result = updateCharacterImages(updatedContent, charId, localImages, currentImages);
      updatedContent = result.content;
      totalAdded += result.added;
    } else {
      console.log(`  ✅ All images already in characters.ts`);
    }
    
    console.log('');
  }
  
  // Write updated content
  if (totalAdded > 0) {
    fs.writeFileSync(CHARACTERS_FILE, updatedContent, 'utf8');
    console.log(`\n✅ Added ${totalAdded} missing images to characters.ts`);
    console.log(`\n📝 File updated: ${CHARACTERS_FILE}`);
  } else {
    console.log(`\n✅ All local images are already in characters.ts`);
  }
}

main().catch(console.error);

