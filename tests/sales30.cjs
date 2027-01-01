// Synthetic events and anonymised receipts only. No backend or owner credentials.
const fs=require("node:fs"),assert=require("node:assert/strict"),vm=require("node:vm");
const html=fs.readFileSync("palangtuaylek.html","utf8"),duang=fs.readFileSync("duang.html","utf8");
function part(s,a,b){const i=s.indexOf(a),j=s.indexOf(b,i+1);assert.ok(i>=0&&j>i,a);return s.slice(i,j)}
const main=[
  part(html,"const PX_PRICE=","function pxEv"),
  part(html,"const CNT_KEYS=","let _CQ="),
  part(html,"const ST_MAIN=","let ST_RUN="),
  part(html,"function csvRows(","function consignLoad"),
  part(fs.readFileSync("plk-campaign.js","utf8"),"function hPaidEvent30(","// Full and pair")
].join("\n");
const {summary,event,price,keys,shown,labels}=vm.runInNewContext(main+'\n({summary:receiptSummary30,event:hPaidEvent30,price:PX_PRICE,keys:CNT_KEYS,shown:ST_MAIN,labels:saleLabels30})');
const controls=fs.readFileSync('plk-campaign.js','utf8');
assert(controls.includes("countChart30(pair)")&&controls.includes("pair?'slipst2':'slipst'"));
assert(duang.includes("id=\"slipst'+id+'")&&duang.includes("pay-job"));
const requested=[];
const report=vm.runInNewContext('(function(){'+part(controls,"if(location.pathname.endsWith('/palangtuaylek.html'))","if(!book&&!duang)return;")+'})();cntGet',{CNT_KEYS:keys,saleLabels30:labels,location:{pathname:'/palangtuaylek.html'},cntGet:k=>requested.push(k)});
report('pay-horo');report('pay-horo-2027-01-01');report('pay-pair');report('pay-job');
assert.deepEqual(requested,['pay-chart30','pay-chart30-2027-01-01','pay-pair','pay-job']);
assert.ok(!html.includes("ยอดสลิปผ่านวันนี้"));
assert.ok(!html.includes("ขายได้จากสลิปบนเว็บ"));
for(const k of Object.keys(labels)){
  assert.equal(keys.filter(([key])=>k===key).length,1);
  assert.ok(shown.includes(k));
  assert.ok(price[k]>0);
}
const examples=[["pair:love:key1|key2","pay-pair",299],["time|job","pay-job",199],["time|y2570","pay-y2570",299],["time","pay-horo",399]];
assert.equal(event("pair:biz:x|y"),"pay-pair");
assert.equal(examples.reduce((s,[key,category,amount])=>{
  assert.equal(event(key),category);assert.equal(price[category],amount);return s+price[category];
},0),1196);
const csv="\uFEFFเวลา,เว็บ,ยอดที่ต้องจ่าย,เลขอ้างอิงสลิป,ยอดในสลิป,ชื่อผู้โอน,ผล,บริการ\r\n";
const rows=examples.map(([k,t,b],i)=>`เวลา,duang,${b},S${i},${b}.00,"private,name",ผ่าน,${t}`);
const sample=csv+rows.join("\r\n");
const s=summary(sample+"\r\n"+rows[0]+"\nเวลา,duang,299,SS,299,-,ไม่ผ่าน,pair\nเวลา,duang,299,SX,399,-,ผ่าน,pair\nเวลา,duang,299,,299,-,ผ่าน,pair");
assert.equal(s.total,119600);assert.equal(s.count,4);assert.equal(s.duplicates,1);
assert.equal(s.items.length,4);assert.equal(s.skipped,3);assert.ok(!JSON.stringify(s).includes("private"));
assert.equal(summary(sample+"\nเวลา,duang,399,S0,399,-,ผ่าน,horo").total,89700);
assert.throws(()=>summary("test,other\nx,test"));
const old=summary("เวลา,เว็บ,ยอดที่ต้องจ่าย,เลขอ้างอิงสลิป,ยอดในสลิป,ชื่อผู้โอน,ผล\nเวลา,sim20,\"1,200\",K1,1200,x,ผ่าน\nเวลา,duang,299,K2,299,x,ผ่าน\nเวลา,<img>,999,K3,999,x,ผ่าน");
assert.equal(old.total,249800);assert.equal(old.items[1].label,"ดวงปีหรือสมพงษ์คู่");
assert.ok(!JSON.stringify(old).includes("<img>"));
console.log("sales30 passed: 4 categories, 1,196 THB, separate historical counters, duplicate/conflict/pending/invalid rows, no personal fields");

// Exercise the actual counter render and CSV event handlers with no page network.
(async()=>{
  const elements={};
  function el(){return {value:"",hidden:false,innerHTML:"",textContent:"",querySelectorAll(){return []}}}
  for(const id of ["admp-stats","adminpage","admin","admstats","admstp","admstout"])elements[id]=el();
  elements["admp-stats"].insertBefore=()=>{for(const k of ["salesFile30","salesOut30","salesClear30"])elements[k]=el()};
  const fake={
    document:{createElement:el},$:id=>elements[id],addEventListener(){},MutationObserver:class {observe(){}},
    TextDecoder,localStorage:{getItem:()=>null,setItem(k,v){assert.equal(k,"plk_stats_v1");assert.ok(!v.includes("private"))}},
    setInterval:()=>0,clearInterval(){},cntGet:async k=>/^(?:pay-(?:pair|job|horo|y2570))/.test(k)?1:0
  };
  const loaded=main+part(html,"let ST_RUN=0","document.addEventListener(\"click\"");
  await vm.runInNewContext(loaded+"\nmountReceipts30();admStatsUI();",fake);
  const dom=elements.admstout.innerHTML;
  for(const name of ["สมพงษ์คู่ 299","ดูอาชีพ 199","ดวงปี 2570 299","ดวงเต็ม 399"])assert.ok(dom.includes(name),name);
  const input=elements.salesFile30;
  input.files=[{size:sample.length,arrayBuffer:async()=>Buffer.from(sample)}];
  await input.onchange();
  assert.ok(elements.salesOut30.innerHTML.includes("1,196 บาท"));
  assert.ok(!elements.salesOut30.innerHTML.includes("private"));
  assert.equal(elements.salesClear30.hidden,false);
  elements.salesClear30.onclick();
  assert.equal(elements.salesClear30.hidden,true);
  assert.equal(elements.salesOut30.textContent,"");
  console.log("sales30 owner counter UI and in-memory CSV file handling passed");
})().catch(err=>{console.error(err);process.exitCode=1});
