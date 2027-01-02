/* Two independent, local quick readings. Keep the same ordered positions, footer rule
   and partner exception as index.html. No birth data, paid engine, analytics or history. */
(function(root){
  'use strict';
  const positions=[
    ['ค่าใช้จ่าย การใช้ชีวิต',8,9,'กันงบสำหรับค่าใช้จ่ายประจำก่อนตัดสินใจซื้อ'],
    ['ตัวตน นิสัย',9,8,'ให้เวลาตัวเองคิดก่อนตอบรับข้อเสนอ'],
    ['รายได้',8,7,'แยกยอดที่รับแล้วออกจากงานที่ยังรอชำระ'],
    ['ผู้ใหญ่อุปถัมภ์',7,8,'ขอให้ผู้เกี่ยวข้องยืนยันสิ่งที่ช่วยได้ก่อนวางแผน'],
    ['การงาน',6,7,'ตกลงขอบเขตงานและวันส่งให้ชัดก่อนเริ่ม'],
    ['เพื่อน สังคม',7,6,'แจ้งคนที่ทำงานร่วมกันว่าใครจะรับผิดชอบขั้นตอนไหน'],
    ['โชคลาภ',5,6,'วางแผนจากสิ่งที่มีอยู่จริงก่อนหวังพึ่งโชค'],
    ['ทรัพย์สิน',6,5,'ทบทวนรายการที่ต้องดูแลและค่าใช้จ่ายที่ตามมา'],
    ['ลูกน้อง บริวาร',5,4,'แบ่งงานให้ชัดและนัดวันติดตามผล'],
    ['อุปสรรค เคราะห์',4,5,'เผื่อเวลาสำหรับสิ่งที่อาจเปลี่ยนแปลง'],
    ['ทางเข้าของทรัพย์',3,4,'ทบทวนว่างานแบบใดที่มีคนกลับมาใช้ซ้ำ'],
    ['ทางเข้าของปัญหา',4,3,'ตรวจเงื่อนไขที่ยังไม่ชัดก่อนรับปาก'],
    ['คู่ครอง',9,3,'บอกความคาดหวังให้ชัดและเปิดโอกาสให้อีกฝ่ายพูด'],
    ['ตัวเชื่อม',3,2,'ทวนข้อตกลงก่อนส่งต่องาน'],
    ['ภาพลักษณ์ภายนอก',2,1,'อธิบายสิ่งที่ทำให้คนที่เพิ่งรู้จักเข้าใจง่าย']
  ];
  // Goals only filter the positions to compare. There is no weighting or total score.
  const groups={
    'ภาพรวม':positions.map((_,i)=>i),
    'การเงิน':[2,0,7,10],
    'การงาน':[4,3,5,8],
    'ค้าขาย':[2,4,5,10],
    'ความรัก':[12,1]
  };
  function normalize(value){
    const raw=String(value||'').trim().replace(/[๐-๙]/g,c=>String(c.charCodeAt(0)-3664));
    if(!/^\+?[0-9() .\s-]+$/.test(raw))return '';
    const digits=raw.replace(/[() .\s-]/g,'');
    const n=digits.replace(/^\+?66(\d{9})$/,'0$1');
    return /^0\d{9}$/.test(n)&&n!=='0000000000'?n:'';
  }
  function evaluate(n,data){
    if(!n||!data?.p||!data?.g)throw Error('quick');
    const tail=data.p[n.slice(-2)]?.[3],caution=!!tail&&!/^วางท้ายได้ดี/.test(tail);
    return positions.map(([title,a,b,action],id)=>{
      const pair=n[a]+n[b], value=data.p[pair];
      if(!Array.isArray(value)||!value[0])throw Error('pair');
      const trigger=data.g[pair];
      let grade=/ควรระวัง/.test(value[0])?'warn':/กลาง/.test(value[0])?'fair':'good';
      const tailRule=id<2&&caution&&grade!=='warn';
      if(tailRule)grade='fair';
      if(id===12&&trigger)grade={g:'good',m:'fair',b:'warn'}[trigger];
      if(!grade)throw Error('grade');
      const issue=id===9||id===11;
      const text=issue?{good:'รับมือได้',fair:'ต้องคอยดูแล',warn:'ควรระวัง'}:
        {good:'ดี',fair:tailRule||id<2&&/กลางค่อนระวัง/.test(value[0])?'กลางค่อนระวัง':'กลาง',warn:'ควรระวัง'};
      return {id,title,pair,grade,label:text[grade],action};
    });
  }
  function guidance(rows,goal){
    const selected=groups[goal].map(i=>rows[i]);
    const plus=selected.find(r=>r.grade==='good');
    const watch=selected.find(r=>r.grade==='warn');
    const mixed=selected.find(r=>r.grade==='fair');
    const strength=plus?'เด่นที่'+plus.title+' คู่ '+plus.pair:'ยังไม่มีคู่ระดับดีในกลุ่มนี้';
    const area=watch||mixed;
    const next=watch?'ถ้าเรื่องนี้ตรงกับปัญหาจริง ค่อยเทียบทางเลือก':
      'ยังไม่ต้องรีบเปลี่ยนถ้าเบอร์เดิมใช้งานได้ดี';
    const note=area?'ดูเพิ่มที่'+area.title+' คู่ '+area.pair+' ('+area.label+')':'ไม่มีคู่ที่ต้องเฝ้าดูในกลุ่มนี้';
    return {strength,note,next,action:area?.action||'ดูค่าใช้จ่ายและความสะดวกในการใช้เบอร์เดิมประกอบด้วย'};
  }
  function compare(current,candidate,goal){
    const selected=groups[goal], gains=[],losses=[],other=[];
    const improves=(a,b)=>a!==b&&(b==='good'||a==='warn');
    current.forEach((row,i)=>{
      const a=row.grade,b=candidate[i].grade;
      if(a===b)return;
      if(!selected.includes(i)){
        if(!improves(a,b))other.push(row.title);
      }else (improves(a,b)?gains:losses).push(row.title);
    });
    const name=goal==='ภาพรวม'?'ทั้ง 15 ตำแหน่ง':'ด้าน'+goal;
    const verdict=gains.length
      ?(losses.length?'ได้อย่างเสียอย่าง ให้เลือกเรื่องสำคัญก่อน':other.length?'เบอร์ใหม่เด่นขึ้นในเป้าหมาย แต่มีจุดที่ลดลงนอกกลุ่ม':'เบอร์ใหม่เป็นตัวเลือกที่น่าเทียบต่อ')
      :(losses.length?'เบอร์เดิมได้เปรียบในกลุ่มที่เทียบ':'ระดับเท่ากัน ยังไม่เห็นเหตุให้เปลี่ยนจากจุดนี้');
    const explanation=['เมื่อดู'+name+' ระดับดีขึ้น '+gains.length+' จุด ลดลง '+losses.length+' จุด เท่าเดิม '+(selected.length-gains.length-losses.length)+' จุด'];
    if(gains.length)explanation.push('ดีขึ้นที่'+gains.join(' · '));
    if(losses.length)explanation.push('ลดลงที่'+losses.join(' · '));
    if(other.length)explanation.push('นอกกลุ่มนี้ ระดับลดลงที่'+other.join(' · '));
    return {verdict,explanation,gains,losses,other};
  }
  if(typeof module==='object'&&module.exports){
    module.exports={normalize,evaluate,guidance,compare,groups};
    return;
  }
  let pending;
  function load(){
    if(typeof root.PLKQuickRead?.load==='function')return root.PLKQuickRead.load();
    if(pending)return pending;
    const ctl=new AbortController(),clock=setTimeout(()=>ctl.abort(),9000);
    pending=fetch('/quick.json',{credentials:'omit',referrerPolicy:'no-referrer',signal:ctl.signal})
      .then(r=>{if(!r.ok)throw Error('quick');return r.json()})
      .then(d=>{if(!d?.p||!d.g||Object.keys(d.p).length!==100)throw Error('quick');return d})
      .catch(e=>{pending=null;throw e}).finally(()=>clearTimeout(clock));
    return pending;
  }
  function make(tag,text,id){
    const el=document.createElement(tag);
    if(text)el.textContent=text;
    if(id)el.id=id;
    if(tag==='button')el.type='button';
    return el;
  }
  root.PLKMatch80=function(box){
    if(root!==root.top||!box||box.querySelector('#match80')||document.documentElement.matches('.kid,.plk-app'))return;
    const source=document.getElementById('qkn')||document.getElementById('phone');
    const headline=box.querySelector('#title51');
    if(!source||!headline||!normalize(source.value))return;
    const panel=make('section','','match80');
    panel.setAttribute('aria-labelledby','matchTitle80');
    const title=make('h4','ใช้เบอร์เดิมหรือเทียบเบอร์ใหม่','matchTitle80');
    const brief=make('div','กำลังอ่านคู่เลขเบื้องต้น…','matchNote80');
    brief.setAttribute('role','status');
    const detail=make('details','','compare80');
    const summary=make('summary','ควรเปลี่ยนไหม · เทียบอีกเบอร์ฟรี');
    const info=make('p','เทียบคู่เลข 15 ตำแหน่งตามเกณฑ์หน้าแรก ไม่รวมพื้นดวงหรืออาชีพ ไม่ใช้สิทธิ์รายงาน และไม่แนบเบอร์ไปกับ LINE','scope80');
    const field=make('label','ดูตามเรื่องที่สนใจ');
    const priority=make('select','','priority80');
    for(const key of Object.keys(groups))priority.add(new Option(key,key));
    priority.autocomplete='off';
    field.append(priority);
    const action=make('p','','advice80'),row=make('label','เบอร์ที่กำลังสนใจ');
    const input=make('input','','candidate80');
    input.type='tel';input.inputMode='tel';input.autocomplete='off';input.dir='ltr';
    input.placeholder='0XX XXX XXXX หรือ +66';input.spellcheck=false;
    input.setAttribute('aria-describedby','feedback80 scope80');
    row.append(input);
    const controls=make('div','','controls80'),go=make('button','เปรียบเทียบ','run80'),clear=make('button','ล้างเบอร์ที่เทียบ','clear80');
    controls.append(go,clear);
    const feedback=make('div','','feedback80'),result=make('div','','verdict80');
    feedback.setAttribute('role','alert');result.setAttribute('role','status');
    const matrix=make('div');
    matrix.className='matrix80';matrix.tabIndex=0;matrix.hidden=true;
    matrix.setAttribute('role','region');
    matrix.setAttribute('aria-label','เลื่อนดูผลเปรียบเทียบ 15 ตำแหน่ง');
    const table=make('table','','pairs80');table.hidden=true;
    matrix.append(table);
    const retry=make('button','โหลดคำอ่านอีกครั้ง','retry80');retry.hidden=true;
    detail.append(summary,info,field,action,row,controls,feedback,result,matrix);
    panel.append(title,brief,retry,detail);
    headline.before(panel);
    const goal=box.querySelector('#goal62');
    const follow=()=>{
      const key=goal?.selectedOptions?.[0]?.textContent;
      priority.value=Object.prototype.hasOwnProperty.call(groups,key)?key:'ภาพรวม';
    };
    follow();
    let data,base,next;
    function advise(){
      if(!base)return;
      const {strength,note,next:verdict,action:tip}=guidance(base,priority.value);
      const intro=make('strong','คู่เลขเบื้องต้น · '+priority.value);
      brief.replaceChildren(intro,document.createTextNode(' — '+strength+' · '+note));
      action.textContent=verdict+' ลอง'+tip;
    }
    function wipe(){
      feedback.textContent='';
      result.replaceChildren();
      input.removeAttribute('aria-invalid');
      matrix.hidden=table.hidden=true;table.replaceChildren();
      next=null;
    }
    function reset(){
      input.value='';
      wipe();
    }
    function show(){
      const {verdict,explanation}=compare(base,next,priority.value);
      result.replaceChildren(make('strong',verdict),...explanation.map(t=>make('p',t)));
      const cap=make('caption','คู่เลขตามตำแหน่ง · อ่านตามความเชื่อ');
      const head=make('thead'),headers=make('tr'),body=make('tbody');
      for(const name of ['ตำแหน่ง','เบอร์เดิม','เบอร์ใหม่']){
        const th=make('th',name);th.scope='col';headers.append(th);
      }
      head.append(headers);
      const selected=groups[priority.value];
      const sequence=selected.concat(base.map(row=>row.id).filter(id=>!selected.includes(id)));
      for(const id of sequence){
        const tr=make('tr'),label=make('th',base[id].title);
        label.scope='row';
        if(selected.length<15&&selected.includes(id)){
          tr.className='chosen80';
          label.append(make('small',priority.value));
        }
        tr.append(label);
        for(const reading of [base[id],next[id]]){
          const cell=make('td');cell.className='level80-'+reading.grade;
          cell.append(make('b',reading.pair),make('span',reading.label));
          tr.append(cell);
        }
        body.append(tr);
      }
      table.replaceChildren(cap,head,body);matrix.hidden=table.hidden=false;
      matrix.scrollTop=0;
    }
    function refresh(){
      advise();if(next)show();
    }
    priority.onchange=refresh;
    goal?.addEventListener('change',()=>{follow();refresh()});
    input.oninput=wipe;
    input.onkeydown=e=>{
      if(e.key==='Enter'&&!e.isComposing){e.preventDefault();e.stopPropagation();go.click()}
    };
    clear.onclick=()=>{reset();input.focus()};
    go.onclick=()=>{
      wipe();
      const candidate=normalize(input.value);
      if(!candidate||candidate===normalize(source.value)){
        feedback.textContent=candidate?'เบอร์นี้ตรงกับเบอร์เดิม ลองใส่เบอร์อื่น':'กรอกเบอร์ 10 หลักขึ้นต้นด้วย 0 หรือ +66 ตามด้วย 9 หลัก';
        input.setAttribute('aria-invalid','true');input.focus();return;
      }
      if(!data||!base)return;
      try{next=evaluate(candidate,data);show()}
      catch(_){wipe();feedback.textContent='ข้อมูลคู่เลขไม่ครบ ลองโหลดหน้าใหม่'}
    };
    // Clear any comparison on navigation, including bfcache and paid restoration.
    const leave=()=>{
      reset();detail.open=false;
    };
    root.addEventListener('pagehide',leave);
    const parent=document.getElementById('qko')||document.getElementById('result');
    const watch=new MutationObserver(()=>{
      if(panel.isConnected&&(!parent||!parent.querySelector('#deep:not([hidden]), #r10Pass, section.pay.paiddone')))return;
      watch.disconnect();
      leave();base=data=null;
      root.removeEventListener('pagehide',leave);
      if(panel.isConnected)panel.remove();
    });
    if(parent){
      watch.observe(parent,{childList:true,subtree:true});
      const deep=parent.querySelector('#deep');
      if(deep)watch.observe(deep,{attributes:true,attributeFilter:['hidden']});
    }
    function start(){
      detail.hidden=true;retry.hidden=true;
      brief.textContent='กำลังอ่านคู่เลขเบื้องต้น…';
      Promise.resolve().then(load).then(d=>{
        if(!panel.isConnected)return;
        data=d;base=evaluate(normalize(source.value),data);
        advise();detail.hidden=false;
      }).catch(()=>{
        if(!panel.isConnected)return;
        brief.textContent='ยังโหลดตารางคู่เลขไม่ได้ ลองอีกครั้งได้โดยไม่ต้องกรอกข้อมูลใหม่';
        retry.hidden=false;
      });
    }
    retry.onclick=start;
    start();
  };
})(typeof window==='object'?window:null);
