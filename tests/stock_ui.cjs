// Run with node tests/stock_ui.cjs from the repository root. No browser, payment or customer data.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const html=fs.readFileSync("palangtuaylek.html","utf8");
const cut=(first,last)=>{
  const a=html.indexOf(first),b=html.indexOf(last,a+1);
  assert(a>=0&&b>a,first);return html.slice(a,b);
};
const fields=new Map();
function $(id){
  if(!fields.has(id))fields.set(id,{
    value:"",textContent:"",innerHTML:"",hidden:false,dataset:{},
    setAttribute(){},removeAttribute(){},focus(){},closest(){return null},
    querySelectorAll(){return []},querySelector(){return {}},addEventListener(){}
  });
  return fields.get(id);
}
const STOCK=[
 ["0000000001",750,"AIS ระบบเติมเงิน",""],
 ["0000000002",1500,"True ระบบรายเดือน","เดือนละ 399 สัญญา 12 เดือน"],
 ["0000000003",1000,"True ระบบรายเดือน","เดือนละ 299 สัญญา 6 เดือน"],
 ["0000000004",0,"AIS ระบบเติมเงิน",""],
 ["0000000005",850,"True ระบบรายเดือน","เริ่มต้นเดือนละ 99 สัญญา 6 เดือน"],
 ["0000000006",990,"True ระบบรายเดือน","",2],
 ["0000000007",1050,"AIS ระบบเติมเงิน",""],
];
const items=STOCK.map(([ph,price,net,note])=>({ph,price,net,note,x:{s1000:888},why:[]}));
const storage=new Map();
const ctx=vm.createContext({
  $,STOCK,items,window:{_smAll:items,_smCmp:[]},CONFIG:{chatUrl:"#"},document:$(null),
  sessionStorage:{getItem:k=>storage.get(k),removeItem:k=>storage.delete(k)},
  localStorage:{getItem:()=>JSON.stringify(["0000000001"])},
  clearTimeout(){},rsvLoadAll(){},RSV:{},netLbl:x=>x,phFull:x=>x,esc:x=>x,isCons:()=>false,
  sumGen:()=>["g",""],libPair:()=>["g",""],recMeaning:()=>"",stockRecAll:()=>items
});
vm.runInContext([
 cut("function normDigits(s)","\n"),
 cut("function stockState(r)","async function rsvLoadAll()"),
 cut('let stockCat="all";','function stockRender(){'),
 cut("const SM_GOAL=","function stkMatchCard(){"),
 cut("function stkCmpHtml(){","function stkMatchRun(){"),
 cut("function stkMatchShow(reset){","document.addEventListener("),
 cut("function stkAvailable(items,F){","// ===== คู่เลขกับการค้าขาย"),
 cut("function stockRecList(inp,r){","function stockTeaserHtml(")
].join("\n"),ctx);
const run=s=>vm.runInContext(s,ctx);
let checks=0;
const same=(actual,expected)=>{assert.deepEqual(actual,expected);checks++};
const numbers=(id,attribute)=>Array.from($(id).innerHTML.matchAll(new RegExp(attribute+'="000000000(\\d)"','g')),m=>Number(m[1])).sort();
function expectRows(allowed){
  run("stockList()");
  same(numbers("stlist","data-ph"),allowed);
  same(numbers("smout","data-smph"),allowed);
  same($("smfiltersummary").textContent,$("stfiltersummary").textContent);
  same([...run("stockRecList().map(o=>+o.ph)")],allowed.slice(0,3));
  assert(!$("smout").innerHTML.includes("ใกล้เคียง"));
}
storage.set("plkStkPreset",JSON.stringify({max:1000,type:"pre"}));
run("stkPreset()");same(storage.size,0);same($("stmax").value,"1000");
expectRows([1]);
assert.match($("smfiltersummary").textContent,/1,000 บาท · เติมเงิน/);
run('stockType="post"');expectRows([3,5]);
$("stfee").value="299";expectRows([3]);
$("stcon").value="5";expectRows([]);
$("stcon").value="6";expectRows([3]);
$("stfee").value=$("stcon").value="";
run('stockType="all";stockNet="ais"');expectRows([1]);
run('stockNet="all"');$("stmax").value="๑,๐๐๐";expectRows([1,3,5]);
ctx.window._smCmp=["0000000001","0000000003","0000000007"];
$("stmax").value="800";expectRows([1]);same([...ctx.window._smCmp],["0000000001"]);
$("stmax").value="0";expectRows([]);
$("stmax").value="1O00";expectRows([]);same($("stferr").hidden,false);
$("stmax").value="1000";$("stmin").value="1050";expectRows([]);same($("stferr").hidden,false);
$("stmin").value="";$("stq").value="01";expectRows([1]);
$("stq").value="";$("stno").value="๑๕";expectRows([3]);
$("stno").value="";$("stsum").value="5";expectRows([5]);
$("stsum").value="";run('stockFavOnly=true');expectRows([1]);
run('stockFavOnly=false');$("stmax").value="";expectRows([1,2,3,4,5,7]);
assert.match(run("stkTermsHtml(STOCK[1][3],1500,STOCK[1][2])"),/6,288/);
assert(!run("stkTermsHtml(STOCK[4][3],850,STOCK[4][2])").includes("ตลอดสัญญารวม"));
same(run('stkNeedAsk(STOCK[4][3],850,STOCK[4][2])'),true);
same((html.match(/id="stmax"/g)||[]).length,1);
assert(!/id="smuse"|id="smbud"/.test(html));
console.log("Shared SIM filters and recommendations passed",checks,"assertions");
