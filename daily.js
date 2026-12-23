(()=>{
'use strict';
// ชุดสีและลำดับทักษาเดียวกับ renderToday ในหน้าหลัก
const TK_SEQ=[1,2,3,4,7,5,8,6];
const TK_COL={1:["แดง","#d64545"],2:["เหลือง ครีม","#f0d264"],3:["ชมพู","#ef8fb5"],4:["เขียว","#3fa45b"],5:["ส้ม แสด","#ef8a2f"],6:["ฟ้า น้ำเงิน","#3d7fd6"],7:["ม่วง","#8a5cc4"],8:["เทา ดำ","#6b6b6b"]};
const TK_USE=[[3,"การเงิน โชคลาภ"],[2,"การงาน อำนาจ"],[6,"ผู้ใหญ่เมตตา"],[1,"สุขภาพ เสน่ห์"],[0,"คนช่วยเหลือ"]];
const roles=p=>TK_SEQ.map((_,k)=>TK_SEQ[(TK_SEQ.indexOf(p)+k)%8]);
const birthDays=['','อาทิตย์','จันทร์','อังคาร','พุธกลางวัน','พฤหัสบดี','ศุกร์','เสาร์','พุธกลางคืน'];
const weekDays=['อาทิตย์','จันทร์','อังคาร','พุธ','พฤหัสบดี','ศุกร์','เสาร์'];
const months=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
const short=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
const deck=[["0", "คนเดินทาง", "The Fool", "กล้าเริ่ม แต่เตรียมแผนสำรองไว้ด้วย"], ["I", "นักมายากล", "The Magician", "เชื่อฝีมือตัวเอง แล้วลงมือทำให้เป็นรูปธรรม"], ["II", "สตรีนักบวช", "The High Priestess", "รอข้อมูลให้ครบก่อนตัดสินใจ และเชื่อความรู้สึกตัวเอง"], ["III", "จักรพรรดินี", "The Empress", "ดูแลสิ่งที่มีให้เติบโต และให้ความรักกับคนใกล้ตัว"], ["IV", "จักรพรรดิ", "The Emperor", "วางแผนให้ชัด คุมเกมด้วยเหตุผล ไม่ใช่อารมณ์"], ["V", "พระสังฆราช", "The Hierophant", "ปรึกษาผู้มีประสบการณ์ก่อนตัดสินใจ"], ["VI", "คนรัก", "The Lovers", "เลือกสิ่งที่ตรงกับใจจริง แล้วยืนยันในสิ่งที่เลือก"], ["VII", "รถศึก", "The Chariot", "ตั้งเป้าเดียว แล้วไปให้สุด"], ["VIII", "พลัง", "Strength", "ใช้ความอ่อนโยนแก้ปัญหา ไม่ต้องใช้กำลัง"], ["IX", "ฤๅษี", "The Hermit", "ถอยมาคิดให้ชัด แล้วค่อยกลับมาลงมือ"], ["X", "กงล้อแห่งโชคชะตา", "Wheel of Fortune", "จับจังหวะให้ทัน ของดีมาไม่นาน"], ["XI", "ความยุติธรรม", "Justice", "อ่านเอกสารให้ละเอียด และทำทุกอย่างให้ตรงไปตรงมา"], ["XII", "คนแขวน", "The Hanged Man", "อย่าฝืน รอจังหวะ และเปลี่ยนมุมมอง"], ["XIII", "การเปลี่ยนแปลง", "Death", "ยอมปิดเรื่องเก่า ทางใหม่ถึงจะเปิด"], ["XIV", "ความพอดี", "Temperance", "ทำทุกอย่างให้พอดี ไม่รีบ ไม่หักโหม"], ["XV", "ปีศาจ", "The Devil", "ระวังสิ่งล่อใจ และเลิกสิ่งที่รู้ว่าทำร้ายตัวเอง"], ["XVI", "หอคอย", "The Tower", "เตรียมรับมือเรื่องไม่คาดฝัน อย่าเอาทุกอย่างไปไว้ที่เดียว"], ["XVII", "ดวงดาว", "The Star", "ยังมีหวัง ทำต่อไปอย่างสม่ำเสมอ"], ["XVIII", "ดวงจันทร์", "The Moon", "อย่าเพิ่งเชื่อทุกอย่างที่ได้ยิน ตรวจสอบก่อน"], ["XIX", "ดวงอาทิตย์", "The Sun", "เดินหน้าอย่างมั่นใจ และแบ่งปันความสำเร็จ"], ["XX", "การฟื้นคืน", "Judgement", "ตัดสินใจเรื่องที่ค้างไว้ และให้อภัยตัวเอง"], ["XXI", "โลก", "The World", "ทำให้จบครบทุกขั้น แล้วค่อยเริ่มบทใหม่"]];
const rolesText=[
 ['บริวาร','แบ่งงานให้ชัด ลองถามคนในทีมว่าเรื่องไหนต้องการให้ช่วยก่อนเริ่มงาน','ถ้ามีค่าใช้จ่ายร่วมกัน ลองเปิดรายการให้ทุกคนเช็กพร้อมกัน'],
 ['อายุ','กันเวลาสำหรับงานที่ต้องใช้สมาธิ แล้ววางช่วงพักไว้ด้วย','ลองไล่ดูรายจ่ายประจำที่ต่ออายุเอง ยังได้ใช้อยู่ครบไหม'],
 ['เดช','เหมาะกับการนำเสนอหรือขอสรุปงาน เตรียมคำตอบเรื่องขอบเขตและกำหนดส่งไว้ก่อน','ก่อนตกลงราคา ลองเขียนต้นทุนและสิ่งที่รวมในราคานั้นให้ครบ'],
 ['ศรี','หยิบผลงานชิ้นที่ทำได้ดีขึ้นมาให้คนที่กำลังมองหางานแบบนี้เห็น','เหมาะกับการตามยอดค้างรับ ลองเริ่มจากรายการที่ส่งงานครบแล้ว'],
 ['มูละ','กลับมาจัดระเบียบเอกสารหรือเครื่องมือที่ต้องใช้ซ้ำ จะได้ไม่เสียเวลาหาทุกครั้ง','แยกรายจ่ายเพื่อดูแลของเดิมออกจากงบซื้อของใหม่ จะเห็นต้นทุนชัดขึ้น'],
 ['อุตสาหะ','เลือกงานค้างหนึ่งชิ้น แบ่งเป็นขั้นเล็ก ๆ แล้วปิดขั้นแรกให้จบ','เช็กค่าเดินทางและเวลาที่ใช้กับแต่ละงานก่อนวางแผนรับงานเพิ่ม'],
 ['มนตรี','ลองขอคำแนะนำจากคนที่เคยผ่านโจทย์นี้ พร้อมบอกว่าได้ลองทำอะไรไปแล้ว','ชวนคนที่ไว้ใจช่วยดูว่าตัวเลขในใบเสนอราคาตรงกับที่คุยกันไว้ไหม'],
 ['กาลกิณี','เผื่อเวลาทวนชื่อไฟล์ เวลานัด และคนรับงานก่อนกดส่ง','เช็กยอดกับหลักฐานอีกครั้ง โดยเฉพาะรายการที่ต้องรีบตัดสินใจ']
];
const highlights={2:['work','งาน'],3:['money','เงิน'],6:['support','ผู้ใหญ่']};
const $=id=>document.getElementById(id);
function node(tag,cls,text){
 const el=document.createElement(tag);
 if(cls)el.className=cls;
 if(text!==undefined)el.textContent=text;
 return el;
}
const timeFormat=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'});
function thaiNow(){
 const parts={};
 for(const o of timeFormat.formatToParts(new Date()))parts[o.type]=+o.value;
 return {date:new Date(Date.UTC(parts.year,parts.month-1,parts.day)),hour:parts.hour};
}
const key=d=>d.toISOString().slice(0,10);
const add=(d,n)=>new Date(d.getTime()+n*86400000);
const dateLabel=(d,full=false)=>'วัน'+weekDays[d.getUTCDay()]+' '+d.getUTCDate()+' '+(full?months[d.getUTCMonth()]+' '+(d.getUTCFullYear()+543):short[d.getUTCMonth()]);
const planet=(d,h)=>d.getUTCDay()===3&&h>=18?8:d.getUTCDay()+1;
const phase=p=>p===8?'หลัง 18.00 น.':p===4?'ก่อน 18.00 น.':'';
const periods=d=>d.getUTCDay()===3?[4,8]:[planet(d,12)];
let today,current,birth=0,picked,drawn=null;
const roleOf=p=>roles(birth).indexOf(p);
const pickButtons=[];
function colors(){
 $('todayDate').textContent=[dateLabel(today,true),phase(current),'เวลาไทย'].filter(Boolean).join(' · ');
 const row=roles(current);
 $('colors').replaceChildren();
 for(const [r,label] of TK_USE){
   const [name,color]=TK_COL[row[r]], sw=node('div','swatch'), dot=node('i'), group=node('div');
   dot.style.backgroundColor=color;
   group.append(node('small','',label),node('strong','',name));
   sw.append(dot,group);
   $('colors').append(sw);
 }
 $('avoid').textContent='สีกาลกิณีของวันนี้ตามทักษา · '+TK_COL[row[7]][0];
}
function reading(p){
 const r=roleOf(p);
 const [label,work,money]=rolesText[r];
 const box=node('div','reading');
 const a=node('p'),b=node('p');
 a.append(node('b','','งาน'),work);
 b.append(node('b','cash','เงิน'),money);
 box.append(node('h3','',[phase(p),label+' ของคนเกิดวัน'+birthDays[birth]].filter(Boolean).join(' · ')),a,b);
 return box;
}
function workWeek(){
 $('personal').replaceChildren(reading(current));
 $('weekRows').replaceChildren();
 for(let i=0;i<7;i++){
  const d=add(today,i), parts=periods(d);
  const row=node('details','day-row'), line=node('summary');
  line.append(node('b','',(i?'':'วันนี้ · ')+dateLabel(d)),node('small','',parts.map(p=>rolesText[roleOf(p)][0]).join(' / ')));
  row.append(line,...parts.map(reading));
  $('weekRows').append(row);
 }
}
function monthView(){
 $('calendarStart').hidden=true;
 $('calendar').hidden=false;
 const yy=picked.getUTCFullYear(),mm=picked.getUTCMonth();
 $('monthTitle').textContent=months[mm]+' '+(yy+543);
 const length=new Date(Date.UTC(yy,mm+1,0)).getUTCDate();
 const first=new Date(Date.UTC(yy,mm,1));
 const list=$('days');
 list.replaceChildren();
 for(let i=0;i<first.getUTCDay();i++)list.append(node('span'));
 const buttons=[];
 const choose=()=>{
   buttons.forEach((button,index)=>button.setAttribute('aria-pressed',String(index+1===picked.getUTCDate())));
   $('picked').replaceChildren(node('h3','',dateLabel(picked,true)), ...periods(picked).map(reading));
 };
 for(let day=1;day<=length;day++){
  const d=add(first,day-1), cell=node('button','',day);
  const marks=node('span','marks');
  const labels=[dateLabel(d,true)];
  for(const p of periods(d)){
   const h=highlights[roleOf(p)];
   if(h){marks.append(node('i','dot '+h[0]));labels.push(phase(p)+' '+h[1]);}
  }
  cell.append(marks);
  if(key(d)===key(today))cell.setAttribute('aria-current','date');
  cell.setAttribute('aria-label',labels.join(' · '));
  cell.onclick=()=>{picked=d;choose();};
  buttons.push(cell);
  list.append(cell);
 }
 choose();
}
function selectBirth(p){
 birth=p;
 pickButtons.forEach(([id,el])=>el.setAttribute('aria-pressed',String(id===p)));
 workWeek();
 monthView();
}
for(const p of [1,2,3,4,8,5,6,7]){
 const button=node('button','',birthDays[p]);
 button.setAttribute('aria-pressed','false');
 button.onclick=()=>selectBirth(p);
 $('birthdays').append(button);
 pickButtons.push([p,button]);
}
function changeMonth(n){
 const y=picked.getUTCFullYear(),m=picked.getUTCMonth()+n;
 const maxDay=new Date(Date.UTC(y,m+1,0)).getUTCDate();
 picked=new Date(Date.UTC(y,m,Math.min(picked.getUTCDate(),maxDay)));
 monthView();
}
$('previous').onclick=()=>changeMonth(-1);
$('next').onclick=()=>changeMonth(1);
$('backToday').onclick=()=>{picked=today;monthView();};
$('shareDay').onclick=()=>window.PLKShare.invite('day');
const art='<svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="50" cy="50" r="34"/><circle cx="50" cy="50" r="39" stroke-dasharray="1 5"/><path d="M50 4Q53 47 92 50Q53 53 50 96Q47 53 8 50Q47 47 50 4Z" fill="#bd813c"/><path d="M23 23 50 41 77 23 59 50 77 77 50 59 23 77 41 50Z" fill="#4f301a"/><circle cx="50" cy="50" r="7" fill="#ffe8b7"/></svg>';
const savedKey='plk.tarot.daily.v1';
const hint=$('cardHint').textContent;
function showCard(){
 const [roman,name,eng,advice]=deck[drawn];
 const face=node('div','tarot');
 face.innerHTML=art;
 face.append(node('b','',roman));
 const text=node('div');
 text.append(node('h3','',name),node('small','',eng),node('p','',advice));
 $('deck').hidden=true;
 $('reveal').hidden=false;
 $('reveal').replaceChildren(face,text);
}
function cards(){
 $('cardHint').textContent=hint;
 drawn=null;
 const day=key(today);
 try {
  const saved=JSON.parse(localStorage.getItem(savedKey));
  if(saved&&saved.date===day&&Number.isInteger(saved.card)&&deck[saved.card])drawn=saved.card;
 }catch(e){}
 if(drawn!==null){showCard();return;}
 $('deck').hidden=false;
 $('reveal').hidden=true;
 $('reveal').replaceChildren();
 $('choices').replaceChildren();
 const choices=deck.map((_,i)=>i);
 for(let i=0;i<3;i++){
   const index=choices.splice(Math.floor(Math.random()*choices.length),1)[0];
   const button=node('button','tarot');
   button.innerHTML=art;
   button.append(node('span','','ใบที่ '+(i+1)));
   button.onclick=()=>{
    if(drawn!==null)return;
    if(key(thaiNow().date)!==day){refresh();return;}
    drawn=index;
    try{localStorage.setItem(savedKey,JSON.stringify({date:day,card:index}));}
    catch(e){$('cardHint').textContent='เบราว์เซอร์นี้ไม่อนุญาตให้จำไพ่ เมื่อปิดหน้าผลนี้จะหายไป';}
    showCard();
   };
   $('choices').append(button);
 }
}
function refresh(){
 const now=thaiNow(),p=planet(now.date,now.hour);
 const newDay=!today||key(now.date)!==key(today);
 if(!newDay&&current===p)return;
 if(newDay&&(!picked||key(picked)===key(today)))picked=now.date;
 current=p;
 today=now.date;
 colors();
 if(newDay)cards();
 if(birth)selectBirth(birth);
}
window.addEventListener('storage',e=>{if(e.key===savedKey)cards();});
window.addEventListener('pageshow',refresh);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
setInterval(refresh,30000);
refresh();
})();
