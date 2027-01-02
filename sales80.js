/* Intentionally offline. The ledger and GA numbers live only in this page. */
(()=>{
  'use strict';
  const $=id=>document.getElementById(id+'80');
  const el=(t,v)=>{const n=document.createElement(t);n.textContent=v;return n};
  const header='วันที่,ที่มา,บริการ,เหตุการณ์,รหัสสมมติ,รหัสรายการ,ยอดรับจริง,ยอดในสลิป,ผลสลิป';
  const channels={home:'หน้าแรก',phone:'เทียบพื้นดวง',palm:'ลายมือ',duang:'ดวง',facebook:'Facebook',line:'LINE',guide:'เครื่องมือเสริม',unknown:'ไม่ทราบ'};
  const products=[['2999','2,999 · วางเลข'],['5999','5,999+ · หาเบอร์'],['399','399 · รายงาน'],['other','ยอดนอก 3 บริการ / แยกไม่ได้']];
  const today=new Date(Date.now()+7*3600000).toISOString().slice(0,10);
  $('origin').add(new Option('ทุกที่มา','all'));
  for(const [code,name] of Object.entries(channels)){
    for(const key of ['origin','via'])$(key).add(new Option(name+' · '+code,code));
  }
  let saved='',manual=[],sample=false,revision=0;
  const csv=()=>[saved||header,...manual].join('\r\n');
  const note=s=>{$('note').textContent=s};
  const cash=n=>n>0?n.toLocaleString('th-TH',{minimumFractionDigits:2,maximumFractionDigits:2})+' บาท':'—';
  const desc=x=>'ทักจริง '+(x.chats||'—')+' ห้อง · ซื้อ '+(x.buyers||'—')+' คน · '+(x.orders||'—')+' รายการ';
  function render(){
    const totals=$('totals'),summary=$('summary');
    totals.replaceChildren();summary.replaceChildren();
    $('sample').hidden=!sample;
    $('download').disabled=sample||(!saved&&!manual.length);
    $('undo').disabled=!manual.length;
    $('demo').disabled=!!(saved||manual.length);
    $('ledgerFile').disabled=!!saved||!!manual.length;
    $('entry').hidden=sample;
    if(!saved&&!manual.length){totals.textContent='ยังไม่มีข้อมูลยืนยัน';return}
    try{
      const r=window.PLKSales80.tally(csv(),$('from').value,$('to').value,$('origin').value);
      totals.append(el('strong','รับสุทธิ '+cash(r.total.baht)),el('div',desc(r.total)));
      for(const [code,title] of products){
        const row=r.rows[code],card=el('article','');
        card.append(el('h3',title),el('b',cash(row.baht)),el('div',desc(row)));
        summary.append(card);
      }
      note('ทั้งไฟล์ถึงวันสิ้นสุด · ตัดซ้ำ '+r.duplicates+' แถว · ข้าม '+r.skipped+' แถว'+
        (r.skipped?' โปรดตรวจรายการที่ไม่ครบหรือขัดกันก่อนนำยอดไปใช้':''));
    }catch(_){totals.textContent='ยังยืนยันไม่ได้';note('ตรวจสอบช่วงวันและรูปแบบรายการอีกครั้ง')}
  }
  function fields(){
    const type=$('kind').value,paid=type==='รับ',amount=paid||type==='คืน';
    $('orderBox').hidden=type==='ทัก';$('moneyBox').hidden=!amount;
    $('moneyLabel').textContent=paid?'รับจริง (บาท)':'ยอดคืนเป็นบวก (บาท)';
    $('slipBox').hidden=$('verifiedBox').hidden=!paid;$('verified').checked=false;
  }
  $('kind').onchange=fields;
  $('append').onsubmit=e=>{
    e.preventDefault();
    if(sample)return;
    const type=$('kind').value,paid=type==='รับ';
    const id=$('person').value.toUpperCase().trim();
    const order=type==='ทัก'?'':$('order').value.toUpperCase().trim();
    const valid=s=>/^[A-Z]{1,10}-?\d{1,8}$/.test(s);
    if(!valid(id)||(type!=='ทัก'&&!valid(order)))return note('ใช้รหัสสมมติ เช่น C1 และ T1 ห้ามใช้ชื่อหรือเบอร์');
    const money=paid||type==='คืน'?$('money').value.trim():'';
    const slip=paid?$('slip').value.trim():'';
    const value=m=>/^\d{1,10}(\.\d{1,2})?$/.test(m)&&Number(m)>0;
    if(!$('day').value||$('day').value>today)return note('กรุณาระบุวันที่เกิดรายการจริง');
    if((paid||type==='คืน')&&!value(money))return note('กรุณากรอกจำนวนเงินที่เป็นบวกโดยไม่ใส่จุลภาค');
    if(paid&&(!$('verified').checked||!value(slip)||Number(money)!==Number(slip)))return note('ตรวจสลิปและยอดเงินก่อนเพิ่มรายการ');
    manual.push([$('day').value,$('via').value,$('sku').value,type,id,order,money,slip,paid?'ผ่าน':''].join(','));
    for(const key of ['order','money','slip','person'])$(key).value='';
    $('verified').checked=false;render();
    const d=$('day').value;
    if(d<$('from').value||d>$('to').value||!['all',$('via').value].includes($('origin').value))
      note('บันทึกในหน้านี้แล้ว รายการอยู่นอกช่วงหรือที่มาที่เลือก');
  };
  $('undo').onclick=()=>{manual.pop();note('');render()};
  function download(body,file){
    const a=el('a','');const url=URL.createObjectURL(new Blob(['\uFEFF',body+'\r\n'],{type:'text/csv;charset=utf-8'}));
    a.href=url;a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
  }
  $('template').onclick=()=>download(header,'PLK-Template.csv');
  $('download').onclick=()=>{if(!sample&&(manual.length||saved))download(csv(),'PLK-Ledger-'+today+'.csv')};
  $('ledgerFile').onchange=async e=>{
    const file=e.target.files[0];e.target.value='';
    const rev=++revision;
    if(!file||manual.length||saved)return;
    try{
      if(file.size>4*1024*1024)throw Error();
      const raw=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer()).trim();
      if(rev!==revision||manual.length||saved)return;
      // Only export an imported ledger if all cells use the restricted vocabulary.
      const clean=window.PLKSales80.clean80(raw);
      if(!clean)throw Error();
      saved=clean;render();
    }catch(_){if(rev===revision)note('ใช้ CSV UTF-8 ตามหัวตารางและรหัสสมมติเท่านั้น ตรวจโครงสร้างข้อมูล ยอดเงิน และขนาดไฟล์') }
  };
  $('demo').onclick=()=>{
    if(manual.length||saved)return;
    sample=true;
    $('origin').value='all';$('to').value=$('from').value=today;
    saved=[header,today+',palm,2999,ทัก,C1,,,,',today+',palm,2999,รับ,C1,T1,2999,2999,ผ่าน',
      today+',palm,2999,รับ,C1,T1,2999,2999,ผ่าน',today+',phone,5999,ทัก,C2,,,,',
      today+',phone,5999,รับ,C2,T2,7200,7200,ผ่าน',today+',phone,5999,คืน,C2,T2,200,,'].join('\n');
    metrics();render();
  };
  function metrics(){
    const box=$('metrics'),source=$('origin').value,all=source==='all';
    box.replaceChildren();
    if(source==='unknown'||sample){box.append(el('p',sample?'ล้างข้อมูลจำลองก่อนกรอกยอดจริง':'ไม่มีที่มาสำหรับจับคู่กับสถิติเหล่านี้'));return}
    const prefix='path80_'+source+'_';
    function number(label,event){
      const wrap=el('label',''),field=el('input',''),title=el('span',label);
      field.inputMode='numeric';field.autocomplete='off';field.placeholder='—';field.maxLength=10;
      title.append(el('code',event));wrap.append(title,field);box.append(wrap);
      return ()=>/^\d+$/.test(field.value)?Number(field.value):null;
    }
    const free=number('ได้ผลฟรี · คน',all?'free_result_ready':prefix+'result');
    const ratios=[];
    for(const [key,label] of products.slice(0,3)){
      const event=all?'package_'+key+'_interest':prefix+'interest'+key;
      const people=number(label+' · คน',event),taps=number('กดสนใจ · ครั้ง',event);
      const out=el('output','');box.append(out);
      ratios.push(()=>{
        const f=free(),u=people(),n=taps();
        out.textContent=!f||u===null?'ยังคำนวณไม่ได้':u>f||n!==null&&n<u?'ตรวจช่วงและหน่วยนับอีกครั้ง':
          'ผู้สนใจเทียบกับผู้ได้ผลฟรี '+(100*u/f).toFixed(1)+'% · เปรียบเทียบยอดรวม';
      });
    }
    box.append(el('small','สลิป 399 ที่ยืนยันผ่านเส้นทางการ์ด · '+(all?'package_399_slip_confirmed':prefix+'paid399')+' · ใช้ตรวจเทียบเท่านั้น'));
    box.oninput=()=>ratios.forEach(fn=>fn());box.oninput();
  }
  function clear(){
    revision++;saved='';manual=[];sample=false;note('');
    $('append').reset();$('entry').open=false;$('via').value='unknown';$('origin').value='all';
    $('from').value=today.slice(0,8)+'01';$('to').value=$('day').value=today;
    $('ledgerFile').value='';fields();render();metrics();
  }
  for(const id of ['from','to','origin'])$(id).onchange=()=>{render();metrics()};
  $('clear').onclick=()=>{
    if(!manual.length||confirm('ล้างรายการในหน้านี้ทั้งหมด รวมรายการที่ยังไม่ได้ดาวน์โหลดหรือไม่'))clear();
  };
  addEventListener('pagehide',clear);
  clear();
})();
