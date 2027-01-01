// Node 20+, no network, no real receipts. Run with node qr399.test.cjs
'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const {inflateSync} = require('node:zlib');
// Synthetic monochrome PNG QR, generated offline with qrcode-terminal.
// Checksum vectors independently verified with binascii.crc_hqx(...,0xffff).
const png64 = 'iVBORw0KGgoAAAANSUhEUgAAAM0AAADNCAAAAAA+16u1AAACN0lEQVR42u3bQVaDQBAE0Nz/0rp0E0gVMx2iflZGiPBd9Jupbh5ff+l40NDQ0NDQ0NDQ0NDQ0NDQrGoer4+f6559Lfjd4Y2qJ6ChoRnUHBeOUNOf7Z+AhoZmWhNUsmXXniegoaG5QxOsOp5d3NdNGhqaD9WkC5Nql0RDQ/NRmuBsGlIE9L7i0dDQDGqqrHPkp9uSWxoamrjN+Hp1Um18zivZdBeXhoYmjSaC9mYfjgS9lCAnpaGh2aS5GE2kd7+4gLmactDQ0CxnnUGiEd8uPDFYoWloaKqUI92ABGereae0eNLQ0NyhqToZh8yq7MUrKhoamj2afgezsjpJ/wnJACUNDc1GzcXq1ueVF3dTNDQ079OcV5SgPZLWuWCRtNTFpaGh6bPOnhSsXfoG6855aBoamn5/0+84+jeiqmJHQ0MzrQkevxpoiBsWCx1VGhqanZq081D1M+c+0tDQDGrSN5jOlx5B/BF8dymzoaGhWUkHg8VPNRy1MlexNNdJQ0PTdzzSOhdskNJpinRZRUNDM62pss49UWVVv2hoaAY11QuOaTgSrIWq62hoaAY1/UKnikTSScidmQ0NDc1K3zN9jmoAOp2aqpY3NDQ0OzX9BqSfmuqzje3JLQ0NTR9wXO1G1LuaKiyloaG5Q5PuPQLmeYiy6R0PGhqaEU0aYaQfD//KW2oaDQ1NP6iQlqk98w1LNY2GhmY460wnIi5e9+bklobmX2t+7UFDQ0NDQ0NDQ0NDQ0NDQ9Mc30dasmaPhSflAAAAAElFTkSuQmCC';
const raw = '0039000600000101030140218000PLKdemo-TEST0075102TH91046D2D';
const expected = {raw,ref:'000PLKdemo-TEST007',bank:'014'};
const raw2 = '0046000600000101030140225001234567890123456789ABCd5102TH9104D865';
const src = fs.existsSync(path.resolve(__dirname,'qr399.js')) ? __dirname : path.resolve(__dirname,'..');
const {parse} = require(path.join(src,'qr399.js'));
const png = Buffer.from(png64,'base64');
const width = png.readUInt32BE(16),height=png.readUInt32BE(20);
const pixels = inflateSync(png.subarray(41,41+png.readUInt32BE(33)));
function rgba() {
  const data = new Uint8ClampedArray(width*height*4);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const at=(y*width+x)*4;
    data.fill(pixels[y*(width+1)+x+1],at,at+3);
    data[at+3]=255;
  }
  return data;
}
async function main() {
  assert.deepEqual(parse(raw),expected);
  assert.equal(parse(raw2).ref,'001234567890123456789ABCd');
  assert.equal(parse('004000060000010103002021900021231231212000115102TH91049C30').bank,'002');
  assert.equal(parse('0023000600000101030140202145102TH9104A5A').ref,'14');
  for(const invalid of [
    undefined,null,{},0,raw+'\n',raw.slice(0,-1)+'0',raw.replace('0039','0038'),
    raw.replace('0218','0219'),raw.replace('000001','000002'),raw.replace('TH','SG'),
    raw.replace('014','000'),raw.replace('demo','DEMO'),raw.replace('demo','เดโม'),
    '0047000600000101030140226000000000000000000000000005102TH9104B565',
    '00210006000001010301402005102TH91042735','00020101021129370016A000000677010111',
    'https://example.invalid/', ' '.repeat(2000)
  ]) assert.equal(parse(invalid),null);
  console.log('PASS bank, leading zeroes, case, 25-char limit, checksum, lengths, API, country, non-slip and malformed data');
  let closed = 0;
  const ctx={drawImage(){},fillRect(){},getImageData(){return {data:rgba()}}};
  const env=vm.createContext({
    setTimeout,
    document:{createElement:t=>{assert.equal(t,'canvas');return {getContext:()=>ctx}}},
    createImageBitmap:async blob=>{assert.equal(blob.type,'image/png');return {width,height,close(){closed++}}}
  });
  for (const name of ['jsQR.js','qr399.js']) vm.runInContext(fs.readFileSync(path.join(src,name),'utf8'),env);
  const {read}=env.PLKSlipQR;
  const file = new Blob([png],{type:'image/png'});
  assert.deepEqual({...await read(file)},expected);
  env.BarcodeDetector=class {detect(){throw Error('No native implementation')}};
  assert.deepEqual({...await read(file)},expected);
  console.log('PASS actual synthetic PNG decoded with bundled jsQR, no native detector or network');
  env.BarcodeDetector=class {detect(){return [{rawValue:raw},{rawValue:raw2}]}};
  await assert.rejects(read(file),{code:'MULTIPLE_QR'});
  env.BarcodeDetector=class {detect(){return [{rawValue:'https://example.invalid'},{rawValue:raw},{rawValue:raw}]}};
  assert.deepEqual({...await read(file)},expected);
  assert.equal(closed,4);
  env.BarcodeDetector=undefined;
  ctx.getImageData=(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4).fill(255)});
  await assert.rejects(read(file),{code:'NO_QR'});
  env.jsQR=undefined;
  await assert.rejects(read(file),{code:'UNSUPPORTED'});
  await assert.rejects(read(new Blob(['<svg></svg>'],{type:'image/png'})),{code:'INVALID_FILE'});
  await assert.rejects(read({size:13*1024*1024,slice(){throw Error()}}),{code:'FILE_SIZE'});
  await assert.rejects(read(null),{code:'INVALID_FILE'});
  assert.equal(closed,6);
  console.log('PASS detector selection, unsupported files, duplicate/multiple QR, empty scans and resource release');
}
main().catch(e=>{console.error(e);process.exitCode=1});
