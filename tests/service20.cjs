// Run from repo root with node tests/service20.cjs. All orders and Google services are mock-only.
const {readFileSync}=require('node:fs'), vm=require('node:vm'),
      assert=require('node:assert/strict'), crypto=require('node:crypto');
const source=readFileSync('_workers/service20.gs','utf8');
const one='0800000123',two='0800000456',third='0800000789',price=890;
const token=n=>n.toString(16).padStart(32,'0');
const order=(i=1,ph=one)=>({action:'e20.order',ticket:token(i),consent:true,
  ph,price,pick:false,name:'ผู้รับสมมติ',contact:'0800000999',addr:'บ้านจำลอง สำหรับทดสอบ 42000',
  line:'mock-line-id',base64:'Z'.repeat(1100)});
const available=(ph=one,pick=false,amt=price)=>({action:'e20.available',ph,pick,price:amt});
const help=(i,topic='lost')=>({action:'e20.help',ticket:token(i),consent:true,topic});
const status=i=>({action:'e20.status',ticket:token(i)});
const admin=(op,fields={})=>({action:'e20.'+op,verified:true,...fields});
function env(){
  const rows=[],log=[],properties=new Map(),cache=new Map(),checks=[],urls=[];
  let seq=100,locked=false,clock=1700000000000;
  class MockDate extends Date{static now(){return ++clock}}
  const sh={
    setName(){},setFrozenRows(){},getLastRow(){return rows.length},
    appendRow(row){rows.push([...row]);return this},
    getRange(r,c,n=1,m=1){
      return {getValues(){return rows.slice(r-1,r+n-1).map(row=>row.slice(c-1,c+m-1))},
        setNumberFormat(){return this},
        clearContent(){for(let i=0;i<n;i++)for(let j=0;j<m;j++)rows[r-1+i][c-1+j]='';
          while(rows.length&&rows[rows.length-1].every(x=>x===''))rows.pop();
          return this;
        },
        setValues(values){
          if(state.failSave&&values[0][4]==='accepted'){state.failSave=false;throw Error('lost write')}
          values.forEach((line,i)=>line.forEach((v,j)=>{rows[r+i-1][c+j-1]=v}));return this},
        setValue(v){return this.setValues([[v]])}};
    }
  };
  const book={getSheets:()=>[sh],getId:()=>'offline-only',getSheetByName:()=>sh};
  const state={
    stock:[[one,price,'เติมเงิน','',0],[two,price,'TRUE รายเดือน','เดือนละ 399 บาท สัญญา 6 เดือน',0],[third,price,'เติมเงิน','',0]],
    rows,checks,log,cache,urls,ref:'transaction-test-001',amount:price,ok:true,duplicate:false,
    failResponse:false,rate:false,busy:false,reenter:null
  };
  const global=vm.createContext({
    Date:MockDate,MIN_AMOUNT:1,MAX_AMOUNT:100000,SHEET_NAME:'sales',
    owner20_:b=>b.verified===true,
    payRlOver_:()=>state.rate, payRlAdd_:(k,ttl)=>{if(ttl>21600)throw Error('TTL')},
    Utilities:{
      DigestAlgorithm:{SHA_256:'sha256'},
      computeDigest:(alg,s)=>crypto.createHash(alg).update(s).digest(),
      base64EncodeWebSafe:bytes=>Buffer.from(bytes).toString('base64url'),
      getUuid:()=> (++seq).toString(16).padStart(12,'0')+'-1234-1234-1234-123456789000'
    },
    LockService:{getScriptLock:()=>({
      tryLock(){if(state.busy||locked)return false;locked=true;return true},
      releaseLock(){locked=false}
    })},
    CacheService:{getScriptCache:()=>({
      get:k=>cache.get(k),put:(k,v)=>cache.set(k,v),remove:k=>cache.delete(k)
    })},
    PropertiesService:{getScriptProperties:()=>({
      getProperty:k=>properties.get(k),setProperty:(k,v)=>properties.set(k,v)
    })},
    SpreadsheetApp:{create:()=>book,openById:()=>book,flush(){
      if(rows.length>1 && rows.at(-1)[4]==='accepted' && state.failResponse){state.failResponse=false;throw Error('Simulated lost response after write')}
    }},
    UrlFetchApp:{fetch(url){urls.push(url);return {getContentText:()=>JSON.stringify(state.stock)}}},
    sheet:()=>({appendRow:r=>{log.push([...r])}}),
    verify(base,amount){
      checks.push({amount,size:base.length});
      const run=state.reenter;state.reenter=null;if(run)run();
      if(state.failFinalLock)state.busy=true;
      if(state.failure)throw Error('Offline provider not reached');
      return {success:state.ok,data:{rawSlip:{transRef:state.ref,amount:{amount:state.amount}},isDuplicate:state.duplicate}};
    }
  });
  vm.runInContext(source,global);
  state.call=b=>JSON.parse(JSON.stringify(global.service20_(b)));
  return state;
}
function redacted(obj,n=1){
  for(const field of ['phone','contact','address','ticket','reference','name','related','line','base64','addr','key'])assert.ok(!(field in obj),field);
  const text=JSON.stringify(obj);
  for(const s of [one,two,third,'0800000999','transaction-test-001','mock-line-id',token(n),'ผู้รับสมมติ','บ้านจำลอง','ZZZZZZZZZ'])assert.ok(!text.includes(s));
}
{
  const {call,checks,rows}=env();
  assert.equal(call({action:'e20.ping'}).service,20);
  assert.equal(call({action:'e20.inbox',verified:false}).reason,'owner');
  assert.equal(call({action:'e20.update',id:'S000000000001'}).reason,'owner');
  assert.equal(call({...order(),consent:false}).reason,'consent');
  assert.equal(call({...help(5),consent:'true'}).reason,'consent');
  assert.equal(call({...status(1),ticket:'invalid'}).ok,false);
  assert.equal(call(status(77)).reason,'missing');
  assert.equal(call(help(6,'unlisted')).ok,false);
  assert.equal(rows.length,0);assert.equal(checks.length,0);
}
{
  const s=env(),{call,checks,rows,log}=s;
  let race,raceTicket;
  s.reenter=()=>{race=call(order(2));raceTicket=call(order(1,third))};
  assert.deepEqual(call(available()),{ok:true,available:true});
  const first=call(order());
  assert.deepEqual(call(available()),{ok:true,available:false});
  assert.equal(raceTicket.reason,'busy');
  assert.equal(call(help(1)).reason,'changed');
  assert.equal(first.ok,true);assert.equal(race.reason,'busy');assert.equal(first.item.kind,'deliver');
  assert.equal(first.item.state,'accepted');assert.equal(first.item.tail,one.slice(-4));redacted(first.item);
  assert.equal(rows.length,2);assert.equal(checks.length,1);assert.equal(log.length,1);
  assert.ok(!JSON.stringify([...rows,...log]).includes(token(1)));
  assert.ok(!JSON.stringify([...rows,...log]).includes(order().base64));
  assert.deepEqual(call(order()),first);assert.deepEqual(call(status(1)),first);
  assert.equal(call(status(2)).reason,'missing');
  assert.equal(call(order(2)).reason,'taken');
  assert.equal(call({...order(),price:price+1}).reason,'changed');
  assert.equal(call(order(1,third)).reason,'changed');assert.equal(checks.length,1);
  assert.equal(call(order(3,third)).reason,'duplicate');
  assert.equal(rows.length,2);assert.equal(checks.length,2);
  const item=call(admin('inbox')).items[0];
  assert.equal(item.phone,one);assert.equal(item.address.addr,order().addr);assert.equal(item.reference,s.ref);
  const update={id:item.id,updated:item.updated,state:'shipped'};
  assert.equal(call(admin('update',update)).ok,false);
  const ship={...update,carrier:'ขนส่งทดสอบ',parcel:'ab0000th',gift:true};
  assert.equal(call({...admin('update',ship),verified:false}).reason,'owner');
  assert.equal(call(admin('update',ship)).ok,true);
  assert.equal(call(admin('update',ship)).reason,'changed');
  const next=call(status(1)).item;redacted(next);
  assert.equal(next.state,'shipped');assert.equal(next.parcel,'AB0000TH');assert.equal(next.gift,true);
  const support=call({...help(4,'sim'),related:token(1)});
  assert.equal(support.item.state,'received');redacted(support.item,4);
  assert.deepEqual(call({...help(4,'sim'),related:token(1)}),support);
  const index=call(admin('inbox',{find:support.item.id}));
  assert.equal(index.items.length,1);assert.equal(index.items[0].related,item.id);
  assert.equal(index.active,2);assert.equal(index.counts.sim,1);assert.equal(index.counts.deliver,1);
  const answer={id:support.item.id,updated:support.item.updated,state:'reply'};
  for(const reply of ['','=1+2','+CMD','-1','@FORMULA','ติดต่อ 0800000999','ลิงก์ https://example.test'])assert.equal(call(admin('update',{...answer,reply})).ok,false);
  assert.equal(call(admin('update',{...answer,reply:'ตรวจสอบแล้ว'})).ok,true);
  assert.equal(call(status(4)).item.reply,'ตรวจสอบแล้ว');
  const close=call(admin('update',{...answer,updated:call(status(4)).item.updated,state:'closed'}));
  assert.equal(close.ok,true);assert.equal(call(admin('inbox',{open:true})).total,1);
  assert.equal(checks.length,2);
}
{
  const s=env();s.failResponse=true;
  assert.equal(s.call(order()).ok,false);
  const found=s.call(status(1));assert.equal(found.ok,true);redacted(found.item);
  assert.deepEqual(s.call(order()),found);
  assert.equal(s.checks.length,1);assert.equal(s.rows.length,2);
}
{
  for(const field of [{price:price+1},{contact:'000'},{base64:'none'},{pick:true},{addr:'no postal code'},{ph:'0100000009'}]){
    const s=env();assert.equal(s.call({...order(),...field}).ok,false);assert.equal(s.checks.length,0);
  }
  for(const row of [[one,price,'เติมเงิน','',1],[one,price,'เติมเงิน','',2],[one,price,'เติมเงิน','ฝากขาย',0],
      [one,price,'เติมเงิน','',0,0,'c'],[one,price,'AIS รายเดือน','ไม่ทราบระยะสัญญา',0],
      [one,price,'AIS รายเดือน','เริ่มต้นเดือนละ 299 สัญญา 6 เดือน',0]]){
    const s=env();s.stock=[row];assert.equal(s.call(available()).available,false);assert.equal(s.call(order()).reason,'stock');assert.equal(s.checks.length,0);
  }
  const s=env();s.stock.push(s.stock[0]);assert.equal(s.call(order()).reason,'stock');assert.equal(s.checks.length,0);
  const z=env();const result=z.call({...order(2,two),pick:true,addr:''});
  assert.equal(result.item.kind,'pickup');redacted(result.item,2);
  assert.equal(z.call(admin('inbox')).items[0].address.addr,'');
  const fields={id:result.item.id,updated:result.item.updated};
  assert.equal(z.call(admin('update',{...fields,state:'shipped',parcel:'ABC123',carrier:'Test'})).ok,false);
  assert.equal(z.call(admin('update',{...fields,state:'ready'})).ok,true);
}
{
  for(const bad of [{amount:123},{ok:false},{duplicate:true},{busy:true},{rate:true}]){
    const s=Object.assign(env(),bad);
    assert.equal(s.call(order()).ok,false);
    assert.equal(s.call(status(1)).ok,false);
    assert.equal(s.log.length,0);
    assert.equal(s.call(available()).available,true);
    assert.ok(!JSON.stringify(s.rows).includes(order().contact));
    assert.ok(!s.cache.get('pending20'+one));
  }
}
{
  const s=env();
  assert.equal(s.call(available(one,false,price+1)).available,false);
  assert.equal(s.call(available(one,true)).available,false);
  assert.equal(s.call(available(two,true)).available,true);
  assert.equal(s.call(available(two,false)).available,false);
  assert.equal(s.call(available(one,false,0)).available,false);
  assert.equal(s.call({action:'e20.available',ph:one}).available,false);
  assert.equal(s.checks.length,0);
  assert.equal(s.rows.length,0);
}
{
  for(const bad of [{ref:''},{failure:true},{failFinalLock:true},{failSave:true}]){
    const s=Object.assign(env(),bad),confirmed=!!(bad.failFinalLock||bad.failSave);
    assert.equal(s.call(order()).reason,'review');s.busy=false;
    const entry=s.call(status(1));assert.equal(entry.ok,true);redacted(entry.item);
    assert.equal(entry.item.kind,'sim');assert.equal(entry.item.state,'review');assert.equal(entry.item.tail,'');
    assert.ok(entry.item.id.startsWith('H'));
    const review=s.call(admin('inbox')).items[0];
    assert.equal(review.paymentReview,true);assert.equal(review.paymentConfirmed,confirmed);
    assert.equal(review.address.addr,order().addr);assert.equal(review.phone,one);assert.equal(review.amount,price);
    assert.equal(review.reference,confirmed?s.ref:'');
    assert.equal(s.call(available()).available,!confirmed);
    assert.equal(s.call(order()).reason,'review');assert.equal(s.checks.length,1);
    assert.equal(s.call(help(1,'sim')).reason,'changed');
    assert.equal(s.call(admin('update',{id:review.id,updated:review.updated,state:'reply',reply:'ร้านกำลังตรวจสอบ'})).ok,true);
    assert.equal(s.call(status(1)).item.reply,'ร้านกำลังตรวจสอบ');
    assert.equal(s.call(admin('update',{id:review.id,updated:s.call(status(1)).item.updated,state:'closed'})).ok,true);
    assert.equal(s.call(available()).available,true);assert.equal(s.log.length,0);
  }
}
{
  const s=env();let helpResult,blocked;
  s.reenter=()=>{helpResult=s.call(help(1,'sim'));s.cache.clear();blocked=s.call(order(2))};
  assert.equal(s.call(order()).ok,true);
  assert.equal(helpResult.reason,'changed');assert.equal(blocked.reason,'taken');assert.equal(s.checks.length,1);
  const q=env();q.duplicate=true;
  q.reenter=()=>{q.call(help(5))};
  assert.equal(q.call(order()).reason,'duplicate');
  const inbox=q.call(admin('inbox'));assert.equal(inbox.total,1);
  assert.equal(q.call(admin('update',{id:inbox.items[0].id,state:'review',updated:inbox.items[0].updated})).ok,true);
  assert.equal(q.call(status(5)).item.state,'review');assert.equal(q.call(status(1)).ok,false);
}
console.log('Service 20 passed offline: privacy and consent, stock and price, pickup and delivery, duplicate and concurrent submits, lost response, private status, support, owner-only inbox, optimistic updates and limits.');
