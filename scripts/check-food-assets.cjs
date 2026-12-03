const fs=require('node:fs');
const assert=require('node:assert/strict');
const menus=require('../dist/menu.js');
const images=require('../dist/food-images.js');
const names=[...new Set(Object.values(menus).flatMap(m=>[m.am,...m.lunch,...m.snack]))];
for(const name of names){
 const file=images[name];assert(file,`Missing image mapping: ${name}`);
 assert(!file.includes('..')&&!file.startsWith('/'),`Invalid asset path: ${file}`);
 const asset='dist/assets/'+file;assert(fs.existsSync(asset),`Missing image: ${name} (${asset})`);
 const bytes=fs.readFileSync(asset);assert(bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])),`Not PNG: ${asset}`);
 assert(bytes.readUInt32BE(16)>0&&bytes.readUInt32BE(20)>0,`Invalid dimensions: ${asset}`);
}
console.log(`Passed: all ${names.length} unique breakfast, lunch and snack entries have real PNG assets.`);
