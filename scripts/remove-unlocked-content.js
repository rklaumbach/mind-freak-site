const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '../src/data/characters.ts');
let content = fs.readFileSync(filePath, 'utf8');

// Remove unlockedContent property in all its variations
content = content.replace(/,\s*unlockedContent:\s*\d+/g, '');
content = content.replace(/unlockedContent:\s*\d+\s*,/g, '');
content = content.replace(/unlockedContent:\s*\d+/g, '');

fs.writeFileSync(filePath, content, 'utf8');
console.log('✅ Removed all unlockedContent properties from characters.ts');





