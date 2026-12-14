const fs = require('fs');

const input = './reports/run.json';
const output = './reports/user-product-map.json';

const lines = fs.readFileSync(input, 'utf8')
  .split('\n')
  .filter(l => l.trim());

const result = [];

for (const line of lines) {
  try {
    const obj = JSON.parse(line);
    if (obj.type === 'log' && obj.data?.username) {
      result.push(obj.data);
    }
  } catch {}
}

fs.writeFileSync(output, JSON.stringify(result, null, 2));
console.log(`✅ Records written: ${result.length}`);
