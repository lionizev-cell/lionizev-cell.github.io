/* Aggregate a pasted/exported Thai sales ledger in memory. No IO, identifiers in
   output, storage, networking or analytics. Amounts are integer satang until display.
   Cohort = chats and receipts dated in [from,to], reconciled through to.
   A refund against an older sale is visible when that sale's date is included. */
(function(root){
  'use strict';
  const header=['วันที่','ที่มา','บริการ','เหตุการณ์','รหัสสมมติ','รหัสรายการ','ยอดรับจริง','ยอดในสลิป','ผลสลิป'];
  const origins=['home','phone','palm','duang','facebook','line','guide','unknown'];
  const products=['2999','5999','399','other'];
  const events=['ทัก','รับ','คืน','ยกเลิก'];
  function invalid(){throw new Error('เปิด CSV ไม่ได้ กรุณาตรวจเครื่องหมายคำพูดและรูปแบบไฟล์ UTF-8')}
  // RFC-style doubled quotes, embedded separators and LF/CRLF. Reject malformed
  // quoting instead of shifting amounts to a neighbouring column or record.
  function* records(csv){
    if(typeof csv!=='string'||!csv.trim())invalid();
    const s=csv.replace(/^\uFEFF/,'');
    let cell='',row=[],quoted=false,closed=false;
    for(let i=0;i<=s.length;i++){
      const c=i===s.length?'\n':s[i];
      if(quoted){
        if(c!=='"')cell+=c;
        else if(s[i+1]==='"'){cell+='"';i++}
        else {quoted=false;closed=true}
        continue;
      }
      if(c===','||c==='\n'||c==='\r'){
        row.push(cell.trim());cell='';closed=false;
        if(c!==','){
          if(row.some(Boolean))yield row;
          row=[];
          if(c==='\r'&&s[i+1]==='\n')i++;
        }
      }else if(closed){
        if(c!==' '&&c!=='\t')invalid();
      }else if(c==='"'){
        if(cell.trim())invalid();
        cell='';quoted=true;
      }else cell+=c;
    }
    if(quoted)invalid();
  }
  function day(value){
    const iso=/^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    const thai=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value);
    if(!iso&&!thai)return '';
    const raw=+(iso?iso[1]:thai[3]);
    const year=raw>=2400?raw-543:raw,month=+(iso?iso[2]:thai[2]),date=+(iso?iso[3]:thai[1]);
    if(year<1900||year>2299)return '';
    const check=new Date(Date.UTC(year,month-1,date));
    if(check.getUTCFullYear()!==year||check.getUTCMonth()+1!==month||check.getUTCDate()!==date)return '';
    return check.toISOString().slice(0,10);
  }
  function origin(value){
    const code=value.toLowerCase().replace(/^plk-/,'');
    return origins.includes(code)?code:'';
  }
  function code(value){
    // Never accept a phone number, even one split with hyphens or prefixed.
    if(!/^[a-zA-Z]{1,24}-?\d+(?:-\d+)*$/.test(value)||value.replace(/\D/g,'').length>=9)return '';
    return value.toUpperCase();
  }
  function money(value){
    if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(value))return 0;
    const [whole,fraction='']=value.replace(/,/g,'').split('.');
    const n=Number(whole)*100+Number(fraction.padEnd(2,'0'));
    return Number.isSafeInteger(n)&&n>0?n:0;
  }
  function add(a,b){
    const n=a+b;
    if(!Number.isSafeInteger(n))throw new Error('ยอดรวมสูงเกินช่วงคำนวณ กรุณาตรวจยอดในไฟล์');
    return n;
  }
  const bucket=()=>({contacts:new Set(),people:new Set(),orders:0,amount:0});
  const output=b=>({chats:b.contacts.size,buyers:b.people.size,orders:b.orders,baht:b.amount/100});
  function tally(csv,from,to,source='all'){
    const start=day(from),end=day(to);
    if(!start||!end||end<start)throw new Error('กรุณาตรวจวันเริ่มต้นและวันสิ้นสุด');
    if(!origins.includes(source)&&source!=='all')throw new Error('กรุณาเลือกที่มาจากรายการ');
    const accepts=(date,src)=>date>=start&&date<=end&&(source==='all'||src===source);
    const stats=Object.fromEntries(products.map(k=>[k,bucket()]));
    const all=bucket(),ledger=new Map(),seen=new Set();
    let hasHeader=false,hasRows=false,skipped=0,duplicates=0;
    for(const fields of records(csv)){
      if(!hasHeader){
        if(fields.length!==header.length||fields.some((v,i)=>v!==header[i]))
          throw new Error('หัวตารางไม่ตรง กรุณาใช้ CSV ตัวอย่างที่มี 9 คอลัมน์ตามลำดับ');
        hasHeader=true;
        continue;
      }
      hasRows=true;
      const [when='',channel='',service='',event='',alias='',transaction='',paid='',slip='',verified='']=fields;
      const date=day(when),src=origin(channel),customer=code(alias),id=code(transaction);
      if(date&&date>end)continue;
      if(fields.length>9||!date||!src||!customer||!products.includes(service)||!events.includes(event)){
        skipped++;continue;
      }
      if(event==='ทัก'){
        if(transaction||paid||slip||verified){skipped++;continue}
        const key=[date,src,service,customer].join('|');
        if(seen.has(key)){duplicates++;continue}
        seen.add(key);
        if(accepts(date,src)){stats[service].contacts.add(customer);all.contacts.add(customer)}
        continue;
      }
      if(!id){skipped++;continue}
      const amount=money(paid);
      if(event==='รับ'){
        if(!amount||money(slip)!==amount||verified!=='ผ่าน'){skipped++;continue}
      }else if((event==='คืน'&&!amount)||(paid&&!amount)||(slip&&(!amount||money(slip)!==amount))||(verified&&verified!=='ผ่าน')){
        skipped++;continue;
      }
      if(!ledger.has(id))ledger.set(id,{sale:null,updates:[],conflict:false,channels:new Set(),copies:new Set()});
      const entry=ledger.get(id);
      const row={date,src,service,customer,amount,event};
      // Apply duplicate detection *before* quarantining conflicts, so reconciliation
      // and all warning counts stay invariant when file rows are reordered.
      const key=[date,service,customer,event,amount].join('|');
      if(entry.copies.has(key)){
        if(event==='รับ')entry.channels.add(src);
        duplicates++;
        continue;
      }
      entry.copies.add(key);
      if(event==='รับ'){
        if(!entry.sale){entry.sale=row;entry.channels.add(src)}
        else{
          // Different signatures for one receipt are unsafe to attribute or total.
          entry.conflict=true;skipped++;
        }
      }else{
        entry.updates.push(row);
      }
    }
    if(!hasHeader||!hasRows)throw new Error('ไฟล์นี้ยังไม่มีแถวข้อมูลสำหรับสรุป');
    for(const entry of ledger.values()){
      const sale=entry.sale;
      if(!sale||entry.conflict){skipped+=entry.updates.length+Number(!!sale);continue}
      let refunded=0,cancelled=false,invalidUpdate=false;
      for(const update of entry.updates){
        if(update.date<sale.date||update.customer!==sale.customer||update.service!==sale.service){
          invalidUpdate=true;break;
        }
        if(update.event==='ยกเลิก'){
          if(update.amount&&update.amount!==sale.amount){invalidUpdate=true;break}
          cancelled=true;
        }else{
          refunded=add(refunded,update.amount);
          if(refunded>sale.amount){invalidUpdate=true;break}
        }
      }
      if(invalidUpdate){skipped+=entry.updates.length+1;continue}
      entry.channels.delete('unknown');
      const src=entry.channels.size===1?entry.channels.values().next().value:'unknown';
      if(cancelled||sale.amount===refunded||!accepts(sale.date,src))continue;
      const net=sale.amount-refunded;
      for(const group of [stats[sale.service],all]){
        group.people.add(sale.customer);
        group.orders++;
        group.amount=add(group.amount,net);
      }
    }
    const rows=Object.fromEntries(products.map(k=>[k,output(stats[k])]));
    return {rows,total:output(all),skipped,duplicates};
  }
  // Allow only anonymous, fixed-format rows to be saved back to a file.
  function clean80(csv){
    const data=[];
    for(const row of records(csv)){
      if(!data.length){
        if(row.length!==header.length||row.some((v,i)=>v!==header[i]))invalid();
        data.push(header.join(','));
        continue;
      }
      const [when,channel,service,event,alias,transaction='',paid='',slip='',verified='']=row;
      if(row.length>9||row.length<5||!day(when)||!origin(channel)||!products.includes(service)||
        !events.includes(event)||!code(alias)||(transaction&&!code(transaction))||
        (paid&&!money(paid))||(slip&&!money(slip))||
        !['','ผ่าน','รอตรวจ','ไม่ผ่าน'].includes(verified))invalid();
      data.push([day(when),origin(channel),service,event,code(alias),code(transaction),
        paid.replace(/,/g,''),slip.replace(/,/g,''),verified].join(','));
    }
    if(data.length<2)invalid();
    return data.join('\r\n');
  }
  root.PLKSales80=Object.freeze({tally,clean80});
})(typeof module==='object'&&module.exports?module.exports:window);
