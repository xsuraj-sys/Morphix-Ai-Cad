import fs from 'fs';
// Check if the file looks like a valid GLB
const buf = fs.readFileSync('backend/models/9cfe2c68-5d93-46c8-a66f-79b38da15d3b.glb');
console.log('Magic header:', buf.toString('utf8', 0, 4));
console.log('Version:', buf.readUInt32LE(4));
console.log('Length:', buf.readUInt32LE(8));
