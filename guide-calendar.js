/* Free calendar projections use the weekday rotation and highlights of daily.js.
   The full chart, exact electional times and entitlements stay in their original pages. */
;(function () {
  'use strict';
  const guides = window.plkGuide;
  const rotation = [1,2,3,4,7,5,8,6];
  const names = ['', 'อาทิตย์','จันทร์','อังคาร','พุธก่อน 18.00 น.','พฤหัสบดี','ศุกร์','เสาร์','พุธตั้งแต่ 18.00 น.'];
  const months = ['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
  const short = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
  const weekday = () => ({
    key:'weekday', type:'select', label:'เกิดวันไหน',
    options:[1,2,3,4,8,5,6,7].map(n => [String(n),'วัน'+names[n]]),
    hint:'ใช้วันเกิดตามปฏิทินทักษา ถ้าเกิดวันพุธให้เลือกช่วงเวลาด้วย'
  });
  const themes = {
    work:{
      role:2, name:'เดช', label:'งานและการตัดสินใจ',
      advice:'นัดเสนอผลงานหรือขอข้อสรุป เตรียมขอบเขตงานและวันส่งให้ชัด',
      quarters:['เลือกผลงานที่อยากสร้าง','ทดลองกับกลุ่มเล็ก','นำเสนอผลงานและขอความคิดเห็น','ทบทวนงานที่ควรทำต่อ'],
      plan:['กำหนดงานหลักหนึ่งชิ้น','เขียนขอบเขตและกำหนดส่ง','นัดคุยเรื่องทรัพยากร','ทดลองทำชิ้นแรก','ให้คนที่ใช้จริงลองดู','ปรับขั้นตอนที่ช้าที่สุด','จัดชุดตัวอย่างผลงาน','ซ้อมตอบข้อสงสัย','นัดสรุปกับทีม','ตรวจงานที่ยังค้าง','เทียบผลกับเป้าต้นปี','เลือกงานหลักของปีหน้า']
    },
    money:{
      role:3, name:'ศรี', label:'การเงินและรายรับ',
      advice:'ทบทวนยอดที่ส่งงานครบแล้ว จับคู่ใบแจ้งยอดกับรายการรับจริงก่อนติดตาม',
      quarters:['ดูรายรับและรายจ่ายประจำ','จัดระเบียบยอดค้าง','ติดตามต้นทุนจริง','สรุปบัญชีและทบทวนแผน'],
      plan:['รวบรวมรายรับทุกช่องทาง','ทวนค่าบริการที่ต่ออายุ','แยกค่าใช้จ่ายบ้านกับงาน','เช็กยอดที่ยังไม่ได้รับ','จัดใบเสร็จแยกตามงาน','สรุปยอดรับจริงครึ่งปี','รวมค่าส่งและค่าธรรมเนียม','เทียบต้นทุนงานแต่ละแบบ','ทวนรายการคืนเงิน','ตรวจเอกสารที่ยังขาด','ปิดรายการค้างให้ครบ','สรุปยอดคงเหลือสิ้นปี']
    },
    support:{
      role:6, name:'มนตรี', label:'ผู้ใหญ่และคนช่วยเหลือ',
      advice:'ขอคำแนะนำจากคนที่เคยผ่านโจทย์นี้ บอกสิ่งที่ลองแล้วและถามทีละเรื่อง',
      quarters:['หาคนให้คำแนะนำที่ตรงโจทย์','ทดลองและรายงานผล','แลกเปลี่ยนกับทีม','ติดตามผลและส่งต่อความรู้'],
      plan:['เขียนเรื่องที่อยากขอคำปรึกษา','เลือกคนที่มีประสบการณ์ตรง','นัดคุยพร้อมคำถามหลัก','เลือกข้อเสนอไปลอง','จดผลและจุดติดขัด','นัดแจ้งผลกลับ','ชวนทีมทบทวนบทเรียน','ตกลงหน้าที่ของแต่ละคน','ขอความเห็นจากคนนอกทีม','ปรับวิธีทำงานร่วมกัน','สรุปสิ่งที่ได้จากผู้ช่วย','ขอบคุณและส่งต่อสิ่งที่เรียนรู้']
    }
  };
  const goal = () => ({
    key:'goal', type:'select', label:'อยากวางแผนเรื่องไหน',
    options:Object.entries(themes).map(([k,t]) => [k,t.label])
  });
  const roles = b => {
    const start = rotation.indexOf(Number(b));
    if (start < 0) throw new Error('เลือกวันเกิดก่อนดูปฏิทิน');
    return rotation.map((_,i) => rotation[(start+i)%8]);
  };
  function selection(v) {
    const row=roles(v.weekday);
    if (!Object.prototype.hasOwnProperty.call(themes,v.goal)) throw new Error('เลือกหัวข้อที่จะวางแผน');
    const t=themes[v.goal], p=row[t.role];
    return {row,t,p};
  }
  // h.today is the Thai civil date. UTC arithmetic avoids browser timezone and DST shifts.
  const dateAt = (y,m,d) => new Date(Date.UTC(y,m,d));
  const today = h => new Date(h.today+'T00:00:00Z');
  const label = d => d.getUTCDate()+' '+short[d.getUTCMonth()]+' '+(d.getUTCFullYear()+543);
  const daysFor = (y,m,p) => {
    const weekdayNumber = p===8 ? 3 : p-1;
    const first = 1+(weekdayNumber-dateAt(y,m,1).getUTCDay()+7)%7;
    const end = dateAt(y,m+1,0).getUTCDate(), dates=[];
    for (let i=first;i<=end;i+=7) dates.push(i);
    return dates;
  };
  const slots = v => 'วัน'+names[v];
  const dailyLink=()=>['ดูปฏิทินรายวันและสีประจำวัน','daily.html#birth'];
  const yearLink=y=>y===2027 ? ['ดูดวงปี 2570 และเงื่อนไขฉบับเต็ม','duang.html#s-y2570'] : ['ผูกดวงตามเวลาและสถานที่เกิด','duang.html#f'];
  guides.monthly={
    title:'ดวงรายเดือน', desc:'ดูวันที่เด่นด้านงาน เงิน และคนช่วยเหลือ ตามวันเกิด',
    fields:[weekday(),goal(),{key:'period',label:'เดือนที่อยากดู',type:'select',
      options:Array.from({length:12},(_,i)=>[String(i),i===0?'เดือนนี้':i===1?'เดือนหน้า':'อีก '+i+' เดือน'])}],
    read(v,h) {
      const {row,t,p}=selection(v), now=today(h);
      const start=dateAt(now.getUTCFullYear(),now.getUTCMonth()+Number(v.period),1);
      const y=start.getUTCFullYear(), m=start.getUTCMonth(), month=months[m]+' '+(y+543);
      const matches=daysFor(y,m,p);
      const upcoming=matches.filter(day=>dateAt(y,m,day)>=now);
      const next=upcoming.length?dateAt(y,m,upcoming[0]):dateAt(y,m+1,daysFor(y,m+1,p)[0]);
      const cards=[t,...Object.values(themes).filter(th=>th!==t)].map(th=>{
        const planet=row[th.role];
        return {title:th.name+' · '+th.label, text:th.advice,
          items:[slots(planet)+' ตรงกับวันที่ '+daysFor(y,m,planet).join(' · ')+' '+short[m]]};
      });
      cards.push({title:'วันที่ควรเผื่อเวลาทวนอีกครั้ง',text:slots(row[7])+' ตรงกับทักษากาลกิณี ให้ทวนเอกสารและเวลานัดก่อนยืนยัน ยังทำงานตามปกติได้',
        items:['วันที่ '+daysFor(y,m,row[7]).join(' · ')+' '+short[m]]});
      return {
        headline:month+' · '+t.name+'ตรงกับ'+slots(p),
        intro:'ปฏิทินทักษาของคนเกิด'+slots(v.weekday)+' แสดงวันที่ทั้งเดือนตามเวลาไทย เน้นเรื่อง'+t.label,
        cards,
        steps:[(upcoming.length?'วันแรกที่พิจารณาได้ในเดือนที่เลือกคือ ':'ผ่านวันของหัวข้อนี้ในเดือนนี้แล้ว ครั้งถัดไปคือ ')+label(next)+' ให้ดูช่วงเวลาข้างต้นและเลือกตามความสะดวกจริง',
          'ลองทำหนึ่งอย่างในเดือนนี้ เช่น '+t.plan[m]+' แล้วจดผลไว้ทบทวนสิ้นเดือน'],
        links:[dailyLink(),yearLink(y)]
      };
    }
  };
  guides.yearly={
    title:'ภาพรวมชีวิตรายปี', desc:'ทำแผน 12 เดือนตามทักษาวันเกิด พร้อมเป้าหมายรายไตรมาส',
    fields:[weekday(),goal(),{key:'year',label:'ปีที่วางแผน',type:'select',options:[['0','ปีนี้'],['1','ปีหน้า'],['2','อีก 2 ปี']]}],
    read(v,h) {
      const {row,t,p}=selection(v), y=today(h).getUTCFullYear()+Number(v.year);
      const dates=months.map((_,m)=>daysFor(y,m,p));
      const extra=months.filter((_,m)=>dates[m].length===5);
      const cards=[{
        title:'วันประจำแต่ละเรื่อง',
        text:'ตามทักษาของคนเกิด'+slots(v.weekday)+' เดือนที่มี'+slots(p)+' 5 ครั้งคือ '+extra.slice(0,-1).join(' ')+' และ'+extra[extra.length-1]+' มีวันให้เลือกเพิ่มตามปฏิทิน ไม่ได้หมายความว่าเดือนนั้นดีกว่าเดือนอื่น',
        items:Object.values(themes).map(th=>th.label+' · '+slots(row[th.role])+' ('+th.name+')')
      }];
      t.quarters.forEach((task,i)=>{
        const items=[];
        for(let m=i*3;m<i*3+3;m++) items.push(months[m]+' · '+t.plan[m]+'\nวันที่ '+dates[m].join(' · ')+' '+short[m]);
        cards.push({title:'ไตรมาส '+(i+1)+' · '+task,text:'วัน'+t.name+'ตามทักษา · '+slots(p),items});
      });
      return {
        headline:'แผนปี '+(y+543)+' · '+t.label,
        intro:'ปฏิทินทักษาฟรีตามวันเกิด ใช้เวลาไทยตลอดปี แผนแต่ละเดือนเป็นข้อเสนอให้ลงมือทำ ส่วนคำพยากรณ์จากดวงดาวเฉพาะบุคคลอยู่ในรายงานเดิม',
        cards,
        steps:[t.advice,'ใช้เดือนที่ผ่านมาเพื่อทบทวน เลือกวันที่สะดวกในเดือนถัดไป แล้วเช็กทุกสิ้นไตรมาสว่าสิ่งที่ทำช่วยเป้าหมายจริงแค่ไหน'],
        links:[yearLink(y),dailyLink()]
      };
    }
  };

  // Same LETTER, DIGIT_MEAN, hsParse and calcPlate rules as palangtuaylek.html.
  const letter={};
  ['','กดถทภฤฦาำุ่','ขฃชงบปเแู้','ฆตฑฒ๋','คฅธญรษะโัิ','ฉฌณนมหฎฮฬึ','จลวอใ','ซศสีื๊','ผฝพฟย็','ฏฐไ์']
    .forEach((chars,value)=>Array.from(chars,c=>letter[c]=value));
  const meaning=['ความแปลกใหม่ การเปลี่ยนแปลงฉับพลัน','ชื่อเสียง ความเป็นผู้นำ','เสน่ห์ ความอ่อนโยน เมตตา','ความขยัน ความกล้า การลงมือ','การพูด การค้า การสื่อสาร','ปัญญา ผู้ใหญ่ ความน่าเชื่อถือ','ความรัก ความสุข ศิลปะ','ความอดทน ภาระ ความรับผิดชอบ','ทรัพย์ ความทะเยอทะยาน ทางลัด','โชค สัญชาตญาณ สิ่งศักดิ์สิทธิ์'];
  const digits=s=>s.trim().replace(/[๐-๙]/g,c=>String(c.charCodeAt(0)-0x0e50));
  const sum=s=>Array.from(s).reduce((a,c)=>a+Number(c),0);
  function propertyNumbers(v,h,home){
    const s=digits(home?v.house:v.plate);
    let main, total, explanation, parts;
    if(home){
      if(!/^\d+(?:\s*\/\s*\d+)?$/.test(s)) throw new Error('ใส่บ้านเลขที่เป็นตัวเลข เช่น 123 หรือ 123/45');
      parts=s.split('/').map(x=>x.trim());
      main=parts[parts.length-1];
      total=sum(parts.join(''));
      explanation=parts.length===2?'รวมเลขส่วนหน้า '+sum(parts[0])+' กับส่วนหลัง '+sum(main)+' อ่านคู่ท้ายจากส่วนหลังโดยไม่จับคู่ข้ามเครื่องหมาย /':'บวกทุกหลักเข้าด้วยกัน แล้วอ่านคู่ท้ายแยกจากผลรวม';
    } else {
      const normalized=s.replace(/\s+/g,'');
      if(!/^\d*[ก-ฮ]+\d+$/.test(normalized)) throw new Error('ใส่หมวดอักษรไทยตามด้วยเลขทะเบียน เช่น 1กข 2345 ไม่ต้องใส่จังหวัด');
      const letterSum=Array.from(normalized).reduce((n,c)=>n+(letter[c]||0),0);
      const numberSum=sum(normalized.replace(/[^0-9]/g,''));
      main=normalized.match(/\d+$/)[0];
      total=letterSum+numberSum;
      explanation='ค่าอักษร '+letterSum+' บวกตัวเลขทุกหลัก '+numberSum+' ส่วนคู่ท้ายอ่านจากเลขหลังหมวดอักษร';
    }
    const pair=main.slice(-2), entry=h.data.p[pair];
    const reading=pair.length===2 ? 'คู่ท้าย '+pair+(entry?' · '+entry[1]+' ตามคำอ่านคู่เลขเบื้องต้น':'') : 'เลขท้ายเดี่ยว '+pair+' · '+meaning[Number(pair)];
    return {title:(home?'บ้านเลขที่':'ทะเบียนรถ')+' · ผลรวม '+total,text:explanation,items:[reading, ...(pair.length===2&&entry?[entry[2]]:[])]};
  }
  guides.property={
    title:'บ้าน รถ และวันนัดหมาย',desc:'ดูผลรวมและเลขท้าย พร้อมคัดวันย้ายบ้านหรือรับรถใน 30 วัน',
    fields:[
      {key:'asset',label:'เรื่องที่กำลังวางแผน',type:'select',options:[['house','ย้ายบ้านหรือขึ้นบ้านใหม่'],['car','รับรถใหม่']]},
      {key:'house',label:'บ้านเลขที่',type:'text',max:20,hint:'เช่น 123/45 ใช้เฉพาะเลขที่บ้าน',show:v=>v.asset==='house'},
      {key:'plate',label:'ทะเบียนรถ',type:'text',max:12,hint:'เช่น 1กข 2345 ไม่ต้องใส่จังหวัด',show:v=>v.asset==='car'},
      weekday(),
      {key:'available',label:'วันที่สะดวกช่วงกลางวัน',type:'select',options:[['all','ทุกวัน'],['workdays','จันทร์ถึงศุกร์'],['weekend','เสาร์และอาทิตย์']]}
    ],
    read(v,h){
      const home=v.asset==='house', event=home?'ย้ายบ้าน':'รับรถ';
      const summary=propertyNumbers(v,h,home), row=roles(v.weekday), now=today(h);
      const days=[], highlights=[];
      const ahead=i=>new Date(now.getTime()+i*86400000);
      for(let i=1;i<=30;i++){
        const d=ahead(i), dp=d.getUTCDay()+1, weekend=dp===1||dp===7;
        if((v.available==='workdays'&&weekend)||(v.available==='weekend'&&!weekend)) continue;
        if(home&&(dp===3||dp===7))continue;
        const role=row.indexOf(dp), th=Object.values(themes).find(t=>t.role===role);
        const when=slots(dp)+' '+label(d);
        if(th)highlights.push(when+' · '+th.name+' ด้าน'+th.label);
        else days.push(when+' · '+['บริวาร','อายุ','เดช','ศรี','มูละ','อุตสาหะ','มนตรี','กาลกิณี'][role]);
      }
      const note=highlights.length?'วันที่ตรงกับเดช ศรี หรือมนตรีตามทักษา เรียงตามปฏิทิน':'ไม่มีวันเดช ศรี หรือมนตรีในช่วงที่เลือก ต่อไปนี้เป็นวันว่างอื่นตามเงื่อนไข ให้ดูความสะดวกจริงก่อนนัด';
      return {
        headline:'เตรียม'+event+' · '+(highlights.length?'มีวันเด่นให้เทียบ '+highlights.length+' วัน':'ลองขยายวันที่สะดวก'),
        intro:'เทียบหมายเลขกับปฏิทินของคนเกิด'+slots(v.weekday)+' แยกคำอ่านเลขออกจากการเลือกวัน',
        cards:[summary,{title:'วันนัดช่วงกลางวัน',text:note,items:highlights.length?highlights:days},
          {title:'ขอบเขตของวันนัด',text:'ตั้งแต่ '+label(ahead(1))+' ถึง '+label(ahead(30))+' เวลาไทย ใช้ทักษากลางวัน'+(home?' เว้นอังคารและเสาร์ตามธรรมเนียมขึ้นบ้านใหม่':'')+' หากต้องการฤกษ์ระบุเวลา ให้เลือกงาน'+(home?'ขึ้นบ้านใหม่':'ออกรถ')+'ในหน้าฤกษ์เฉพาะดวง'}],
        steps:home?['เช็กวันรับกุญแจและเวลาที่ขนของได้จริงก่อนนัดรถ','ตรวจสภาพบ้านและบันทึกเลขมิเตอร์ก่อนรับมอบ']:['ยืนยันว่าศูนย์เปิดและเจ้าหน้าที่ส่งมอบรถได้ในวันที่เลือก','ตรวจเอกสารและสภาพรถตามรายการส่งมอบก่อนเซ็นรับ'],
        links:[home?['ดูบ้านเลขที่กับพื้นดวง','sv-house.html']:['ดูทะเบียนกับพื้นดวง','sv-plate.html'],['ดูฤกษ์เฉพาะดวงและเงื่อนไข','sv-rk.html']]
      };
    }
  };
})();
