const fs = require('fs');
const content = fs.readFileSync('src/components/ui/PreparationPanel.jsx', 'utf8');
let balance = 0;
let inString = false;
let stringChar = '';
let inTemplate = false;
for (let i = 0; i < content.length; i++) {
  const c = content[i];
  if (!inString && !inTemplate) {
    if (c === '{') balance++;
    else if (c === '}') balance--;
    else if (c === '`') inTemplate = true;
    else if (c === '"' || c === "'") { inString = true; stringChar = c; }
  } else if (inString) {
    if (c === stringChar && content[i-1] !== '\\') inString = false;
  } else if (inTemplate) {
    if (c === '`') inTemplate = false;
  }
  if (balance < 0) {
    console.log('Negative balance at char', i, 'line', content.substring(0,i).split('\n').length);
    break;
  }
}
console.log('Final balance:', balance);