// Device hints select categories only. Only the original service verifies a receipt or grants access.
(()=>{
'use strict';
const app='palangtuaylek.html',mode=k=>app+'?m='+k,chart='duang.html',line='https://lin.ee/TJ05Mnd';
const pages=[
 ['phone','รายงานเบอร์โทร 399 บาท','มือถือ เบอร์เดิม เปิดผล', 'เลือกตรวจสถานะถ้าเพิ่งโอน หรือเปิดด้วย LINE ที่เคยผูก รหัส 6 หลัก หรือสลิปเก่ากับข้อมูลตอนซื้อ เลือกเบอร์เดิมถ้าต้องการอ่านซ้ำ', [['เปิดรายงานของฉัน',app+'#return-report'],['ลืมรหัส ใช้สลิปเดิม',app+'#recover399']]],
 ['ebook','อีบุ๊ก 399 บาท','ebook หนังสือ อีบุค อีบุ๊ค อีบุ้ก อีบุก','ใช้เบอร์มือถือที่ซื้อกับรหัสอีบุ๊ก 6 หลัก ถ้าเคยเปิดในเครื่องนี้ ให้ลองอ่านจากเครื่องเดิมก่อน หากลืมรหัส ให้เลือกขอความช่วยเหลือเรื่องอีบุ๊กด้านล่าง', [['ซื้อแล้ว เปิดอ่าน','ebook.html#resume']]],
 ['name','ชื่อ นามสกุล ชื่อร้าน และตั้งชื่อลูก','399 ชื่อบริษัท ชื่อเด็ก','เลือกแบบที่ซื้อและใช้วันเดิม หากเป็นชื่อร้านให้ใช้วันเปิดร้าน เมื่อแสดงผลเบื้องต้นแล้วให้เปิดผลละเอียดด้วยรหัสเดิม', [['ชื่อและนามสกุล',mode('name')],['ตั้งชื่อลูก',mode('baby')],['ชื่อร้าน',mode('biz')]]],
 ['numbers','บ้าน ทะเบียน เลขที่ร้าน บัญชี และบัตร','เลขที่ห้อง 399 เลขบัญชี ทะเบียนรถ บัตรประชาชน บ้านเลขที่','เลือกประเภทที่ต้องการแล้วใช้ข้อมูลเกิดเดิม ระบบจะตรวจสิทธิ์ในหน้าผล กรุณาเก็บเลขเต็มและรหัสไว้กับตัว', [['บ้านเลขที่',mode('house')],['เลขที่ร้าน',mode('shop')],['ทะเบียนรถ',mode('plate')],['เลขบัญชี',mode('bank')],['บัตรประชาชน',mode('idcard')]]],
 ['duang','ผูกดวงฉบับละเอียด 399 บาท','พื้นดวง ดูดวง','ใช้วัน เวลา และจังหวัดเกิดชุดเดิม แล้วเลือกเปิดดวงฉบับละเอียดด้วยรหัสที่เคยได้รับ', [['ผูกดวงเดิม',chart+'#f']]],
 ['year','ดวงปี 2570 • 299 บาท','รายปี','ผูกดวงด้วยข้อมูลเดิม เปิดหัวข้อดวงปี 2570 แล้วใช้รหัสรายปี', [['ดูดวงปี 2570',chart+'#s-y2570']]],
 ['career','อาชีพที่ถูกโฉลก 199 บาท','ดูอาชีพ การงาน','กรอกข้อมูลเกิดเดิมแล้วเลือก “อาชีพที่ถูกโฉลกกับดวงคุณ” ในผลผูกดวง เพื่อเปิดด้วยรหัสของบริการนี้', [['เปิดหน้าผูกดวง',chart+'#f']]],
 ['pair','สมพงษ์คู่ 299 บาท','สมพงศ์ คู่รัก','เลือกความสัมพันธ์เดิมและใช้ข้อมูลเกิดของทั้งสองคน เลือกเปิดผลสมพงษ์คู่ด้วยรหัสเดิม', [['ไปที่สมพงษ์คู่',chart+'#pair']]],
 ['couple','ดวงคู่แบบละเอียด 399 บาท','คู่รัก เทียบดวง','ใส่ข้อมูลของทั้งสองคนในเครื่องมือดวงคู่และใช้รหัสดวงคู่เดิม ถ้าซื้อสมพงษ์ 299 บาท ให้เลือกสมพงษ์คู่', [['เปิดดวงคู่',mode('love')],['ไปที่สมพงษ์ 299 บาท','#pair']]],
 ['auspicious','ฤกษ์มงคล 399 บาท','หาฤกษ์ วันดี','ใส่ข้อมูลเกิดเดิม เลือกกิจกรรมและเดือน แล้วใช้รหัสที่เคยได้ในหน้าผล', [['เปิดหน้าหาฤกษ์',mode('rk')]]],
 ['wallpaper','วอลเปเปอร์ 99 บาท','ภาพพื้นหลัง wallpaper วอลเปเปอร์มือถือ วอลเปเปอร์','รหัส 8 หลักตามด้วยขีดและอีก 3 ตัว ให้ใช้ข้อมูลเกิดเดิมในหน้ารับภาพ หากมีเฉพาะรหัส 8 หลักจากบริการทาง LINE ให้เปิดช่องทางเดิมหรือติดต่อร้านก่อนชำระ', [['รับภาพด้วยรหัสเดิม','wallpaper.html?resume=1'],['รหัส 8 หลัก',mode('wall')]]],
 ['lucky','ชุดเลขมงคล 6 หลัก 99 บาท','pin รหัสเลข','เลือกชุดเลขตามความเชื่อแล้วใช้ข้อมูลเดิม อย่าส่งรหัสล็อกหน้าจอหรือรหัสธนาคารให้ใคร', [['ดูชุดเลข',mode('pin')]]],
 ['pack','แพ็กรวม 999 บาท','bundle เหมารวม','เลือกบริการที่อยู่ในแพ็กแล้วใช้ข้อมูลเกิดและรหัสเดิม หากเปิดไม่ได้ให้แจ้งว่าเป็นแพ็กรวมก่อนซื้อเพิ่ม', [['วิเคราะห์เบอร์',app],['ชื่อ',mode('name')],['ผูกดวง',chart]]],
 ['sim','ซิมและเรื่องที่แจ้ง','ติดตามเบอร์ จัดส่ง พัสดุ จองซิม','ใช้เลขติดตามที่ได้ตอนแจ้งเรื่องหรือดูรายการที่เก็บไว้ในเครื่อง ผลวิเคราะห์ที่แถมเมื่อซื้อซิมให้ติดต่อทาง LINE', [['ติดตามรายการ',app+'?easy=track']]],
 ['club','สมาชิกคลับและฝากขายเบอร์','199 499 990 gold plus pro','เข้า LINE บัญชีเดิมแล้วตรวจระดับสมาชิกและวันหมดอายุ สิทธิ์ฝากขายเบอร์แยกจากรายงานวิเคราะห์เบอร์', [['เข้าคลับ','https://young-mud-5850.lionizev.workers.dev/'],['ฝากขายเบอร์',app+'#consign']]],
 ['design','นามบัตร โลโก้ และแพ็กเปิดร้าน','299 999 1499 งานออกแบบ','เปิดแชต LINE ที่ใช้สั่งงาน แล้วแจ้งชื่องานและวันที่สั่งโดยประมาณเพื่อตามงานกับผู้ดูแล', [['กลับไปที่ LINE',line]]],
 ['custom','ร้อยเรียงและจัดหาเบอร์','2999 5999 วางเบอร์ เลือกเบอร์','ติดต่อผ่าน LINE เดิม แจ้งประเภทบริการและวันสั่งงานเพื่อให้ผู้ดูแลค้นหารายการ', [['ติดตามทาง LINE',line]]]
];
const id=k=>document.getElementById(k);
const norm=t=>String(t).toLowerCase().replace(/[๐-๙]/g,c=>String(c.charCodeAt(0)-3664)).replace(/[\s,.-]/g,'');
function hints(){
 const seen=new Set(),types={1:'pack',3:'ebook',4:'couple',5:'lucky',6:'auspicious',7:'name',9:'numbers'};
 for(const storage of ['localStorage','sessionStorage']){
  try{
   const get=k=>JSON.parse(window[storage].getItem(k)||'null');
   for(const rk of Object.keys(get('plk_rc')||{})){
    if(!rk.startsWith('u|'))continue;
    const k=rk.slice(2);
    if(/^0\d{9}(?:\||$)/.test(k))seen.add('phone');
    else if(k.startsWith('pair:'))seen.add('pair');
    else if(/^\d{4}-\d+-\d+-/.test(k))seen.add(k.endsWith('|job')?'career':k.endsWith('|y2570')?'year':'duang');
    else if(/^(?:[15679]\d{8}|30\d{9}|4\d{16})$/.test(k))seen.add(types[k[0]]);
   }
   if(get('plk_wppaid')?.c)seen.add('wallpaper');
   if(get('plk_ebook')?.p)seen.add('ebook');
   if(get('plk_cases_20')?.length)seen.add('sim');
  }catch(_){}
 }
 return seen;
}
const make=(parent,tag,text,cl)=>{const el=document.createElement(tag);if(cl)el.className=cl;if(text)el.textContent=text;parent.append(el);return el};
const rows=pages.map(([k,title,keys,description,links])=>{
 const det=make(id('list'),'details');det.id=k;
 const sum=make(det,'summary'),label=make(sum,'span',title);
 const info=make(det,'div','','info');make(info,'p',description);
 const nav=make(info,'div','','actions');
 for(const [name,url] of links){const a=make(nav,'a',name,'action');a.href=url;a.rel='noreferrer noopener'}
 const help=make(info,'a','ขอความช่วยเหลือเรื่อง'+title+' ทาง LINE','help');
 help.href='https://line.me/R/oaMessage/%40367xgtjh/?'+encodeURIComponent('ขอให้ช่วยตรวจรายการเดิม เรื่อง'+title+' ครับ');
 help.rel='noreferrer noopener';
 const marker=make(label,'small','พบข้อมูลในเครื่องนี้ • รอตรวจสิทธิ์');
 marker.hidden=true;
 return {k,det,sum,marker,match:norm(title+keys+links.map(a=>a[0]).join(' '))};
});
let local=false,found=new Set();
function filter(){
 const q=norm(id('find').value);
 let total=0;
 for(const {det,k,marker,match} of rows){
    det.hidden=(local&&!found.has(k))||!match.includes(q);
    marker.hidden=!local||!found.has(k);
    if(!det.hidden)total++;
 }
 id('local').setAttribute('aria-pressed',String(local));
 id('all').setAttribute('aria-pressed',String(!local));
 id('status').textContent=total?(local?'พบในเครื่อง '+total+' หมวด โปรดตรวจสิทธิ์ในหน้าบริการ':'เลือกจาก '+total+' หมวด'):(local?'ไม่พบในเครื่องนี้ ลองเลือกทุกบริการแล้วใช้ข้อมูลเดิม':'ไม่พบบริการ ลองพิมพ์ชื่อสั้น ๆ หรือขอให้ผู้ดูแลช่วยด้านล่าง');
}
function reset(only){
 local=only;found=only?hints():new Set();id('find').value='';
 for(const r of rows)r.det.open=false;
 filter();
}
function direct(){
 const target=rows.find(r=>r.k===location.hash.slice(1));
 reset(false);
 if(target){target.det.open=true;target.sum.focus({preventScroll:true});target.det.scrollIntoView({block:'start'})}
}
id('find').oninput=filter;
id('local').onclick=()=>reset(true);
id('all').onclick=()=>reset(false);
window.addEventListener('hashchange',direct);
window.addEventListener('pageshow',e=>{if(e.persisted)direct()});
direct();
})();
