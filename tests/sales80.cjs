'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {tally}=require('../sales80-core.js').PLKSales80;
const header='วันที่,ที่มา,บริการ,เหตุการณ์,รหัสสมมติ,รหัสรายการ,ยอดรับจริง,ยอดในสลิป,ผลสลิป';
const run=(rows,from='2027-01-01',to='2027-01-31',source='all')=>tally(
  '\uFEFF'+header+'\r\n'+rows.join('\r\n')+'\r\n',from,to,source
);
const zero={chats:0,buyers:0,orders:0,baht:0};
const fixture=[
  '2027-01-01,PLK-PALM,2999,ทัก,C1',
  '2027-01-01,palm,2999,ทัก,c1,,,,',
  '01/01/2570,palm,5999,ทัก,C1',
  '2027-01-03,facebook,2999,ทัก,C2',
  '2027-01-03,facebook,2999,ทัก,C1',
  '01/01/2570,PLK-PALM,2999,รับ,C1,TX-01,"2,899.50","2,899.5",ผ่าน',
  '2027-01-01,palm,2999,รับ,C1,tx-01,2899.50,2899.50,ผ่าน',
  '2027-01-03,palm,2999,คืน,C1,TX-01,25.05',
  '2027-01-03,PLK-PALM,2999,คืน,C1,TX-01,25.05',
  '2027-01-31,phone,5999,รับ,C1,TX-02,5000,5000,ผ่าน',
  '2027-01-03,phone,5999,รับ,C1,TX-03,6200,6200,ผ่าน',
  '2027-01-04,line,399,รับ,C2,TX-04,370,370,ผ่าน',
  '2027-01-04,unknown,other,รับ,C3,TX-05,399,399,ผ่าน',
  '2027-01-05,guide,2999,ยกเลิก,C4,TX-06',
  '2027-01-02,guide,2999,รับ,C4,TX-06,2999,2999,ผ่าน',
  '2027-01-31,home,399,คืน,C5,X1,155.55',
  '2027-01-07,home,399,รับ,C5,X1,399,399,ผ่าน',
  '2027-01-12,home,399,คืน,C5,X1,243.45',
  '2027-02-01,phone,5999,ยกเลิก,C1,TX-02',
  '2026-12-31,duang,2999,รับ,C6,X8,2999,2999,ผ่าน',
  '2027-01-02,duang,2999,คืน,C6,X8,100'
];
const full=run(fixture);
assert.deepEqual(full,{
  rows:{
    '2999':{chats:2,buyers:1,orders:1,baht:2874.45},
    '5999':{chats:1,buyers:1,orders:2,baht:11200},
    '399':{chats:0,buyers:1,orders:1,baht:370},
    other:{chats:0,buyers:1,orders:1,baht:399}
  },
  total:{chats:2,buyers:3,orders:5,baht:14843.45},skipped:0,duplicates:3
});
assert.deepEqual(full,run(fixture.slice().reverse()));
assert.deepEqual(run(fixture,'2027-01-01','2027-01-01','palm').total,{chats:1,buyers:1,orders:1,baht:2899.5});
assert.deepEqual(run(fixture,'2027-01-01','2027-01-31','phone').total,{...zero,buyers:1,orders:2,baht:11200});
assert.deepEqual(run(fixture,'2027-01-01','2027-02-01','phone').total,{...zero,buyers:1,orders:1,baht:6200});
assert.deepEqual(run(fixture,'2026-12-31','2027-01-31','duang').total,{...zero,buyers:1,orders:1,baht:2899});
assert.deepEqual(run(fixture,'2027-01-01','2027-01-31','duang').total,zero);
const rejected=[
  '2027-01-01,palm,2999,รับ,C1,X1,900,899,ผ่าน',
  '2027-01-01,palm,2999,รับ,C1,X1,900,900,รอ',
  '2027-01-01,palm,2999,รับ,C1,X1,900,900,ไม่ผ่าน',
  '2027-01-01,palm,2999,รับ,C1,X1,900,900',
  '2027-01-01,palm,2999,รับ,C1,X1,0.001,0.001,ผ่าน',
  '2027-01-01,palm,2999,รับ,C1,X1,"9,00","9,00",ผ่าน',
  '2027-01-01,palm,2999,รับ,C1,X1,-5,-5,ผ่าน',
  '2027-01-01,palm,2999,รับ,C1,X1,0,0,ผ่าน',
  '2027-01-01,palm,2999,รับ,C1,X1,1e3,1e3,ผ่าน',
  '2027-01-01,palm,2999,รับ,C1,X1,=SUM(4),=SUM(4),ผ่าน',
  '2027-01-01,palm,num,รับ,C1,X1,2999,2999,ผ่าน',
  '2027-01-01,palm,399,รับ,C1,,399,399,ผ่าน',
  '2027-01-01,palm,399,รับ,C1,0800000000,399,399,ผ่าน',
  '2027-01-01,palm,399,รับ,C1,T-080-000-0000,399,399,ผ่าน',
  '2027-01-01,palm,399,ทัก,0800000000',
  '2027-01-01,palm,399,ทัก,Name',
  '2027-01-01,palm,399,ทัก,"line1\nline2"',
  '2027-01-01,palm,399,ทัก,"A""12"',
  '2027-01-01,palm,399,เปิด,C1',
  '2027-01-01,PLK-BAD,399,ทัก,C1',
  '2027-01-01,palm,399,คืน,C2,X2,100',
  '2027-01-01,palm,399,ยกเลิก,C2,X3',
  '2027-01-01,palm,399,ทัก,C1,unexpected',
  '2027-01-01,palm,399,ทัก,C1,,,,,',
  '2027-02-29,palm,399,ทัก,C1',
  '2027-01-32,palm,399,ทัก,C1'
];
assert.deepEqual(run(rejected).total,zero);
assert.equal(run(rejected).skipped,rejected.length);
const sale='2027-01-01,home,2999,รับ,A1,R1,1200,1200,ผ่าน';
const cross=[sale,sale.replace('home','line')];
const disputed=cross.concat(sale.replace('A1','A2'));
assert.deepEqual(run(disputed),run(disputed.slice().reverse()));
assert.equal(run(disputed).skipped,2);
assert.equal(run(disputed).duplicates,1);
assert.equal(run(cross).duplicates,1);
assert.equal(run(cross).total.baht,1200);
assert.equal(run(cross,'2027-01-01','2027-01-31','unknown').total.baht,1200);
assert.equal(run(cross,'2027-01-01','2027-01-31','home').total.baht,0);
for(const conflict of [
  sale.replace('A1','A2'),sale.replace('2999','5999'),sale.replaceAll('1200','2200'),
  '2027-01-02,home,2999,คืน,A1,R1,1300',
  '2027-01-02,home,2999,คืน,A3,R1,1200',
  '2027-01-02,home,2999,ยกเลิก,A1,R1,800',
  '2026-12-31,home,2999,คืน,A1,R1,400'
]){
  const result=run([sale,conflict]);
  assert.deepEqual(result.total,zero);
  assert.equal(result.skipped,2);
}
assert.deepEqual(run([sale,'2027-01-03,home,2999,ยกเลิก,A1,R1,1200']).total,zero);
for(const attempt of [
  ()=>tally('', '2027-01-01','2027-01-31','all'),
  ()=>run([]),
  ()=>run(['"RAW_VALUE']),
  ()=>run(['RAW_"VALUE"']),
  ()=>tally('RAW_VALUE','2027-01-01','2027-01-31','all'),
  ()=>run(fixture,'2027-02-30','2027-03-01'),
  ()=>run(fixture,'2027-01-03','2027-01-01'),
  ()=>run(fixture,'2027-01-01','2027-01-31','RAW_VALUE')
])assert.throws(attempt,e=>/[ก-๙]/.test(e.message)&&!e.message.includes('RAW'));
assert.doesNotMatch(JSON.stringify(full),/TX-|C1|C2|palm|facebook|\/01\//);
// Run the browser branch with no browser APIs available.
const sandbox={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../sales80-core.js'),'utf8'),sandbox);
const summary=sandbox.window.PLKSales80.tally([header,...fixture].join('\n'),'2027-01-01','2027-01-31','all');
assert.deepEqual(JSON.parse(JSON.stringify(summary)),full);
console.log('Private local sales ledger passed: Thai dates, verified satang, credits, cross-source deduplication, reversals, filters, privacy');
