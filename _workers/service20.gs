// Existing Apps Script V5. Call service20_(b) for e20.* before payRoute.
// owner20_ uses the same server-side owner receipt verification as payAdm_.
function service20_(b) {
  var fail=function(s){return {ok:false,reason:s||'invalid'}};
  var op=String(b.action||'').slice(4), admin=op==='inbox'||op==='update';
  var topics=['paid','lost','chart','sim','other'], status=['received','review','reply','closed'];
  var sid=String(b.ticket||''), valid=/^[a-f0-9]{32}$/.test(sid);
  function digest(s){return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,s));}
  function clean(s,n){return typeof s==='string'?s.replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,n):''}
  function locked(fn){
    var lock=LockService.getScriptLock();
    if(!lock.tryLock(3500))return fail('busy');
    try {return fn()} finally {lock.releaseLock()}
  }
  function rate(k,n,t){
    if(payRlOver_('easy20:'+k,n))return false;
    payRlAdd_('easy20:'+k,t);return true;
  }
  function book(create){
    var props=PropertiesService.getScriptProperties(),id=props.getProperty('PLK_EASY20');
    if(id)return SpreadsheetApp.openById(id).getSheetByName('รายการ');
    if(!create)return null;
    var ss=SpreadsheetApp.create('ความลับพลังตัวเลข - คิวบริการและส่งซิม');
    var sh=ss.getSheets()[0];sh.setName('รายการ');
    sh.appendRow(['เวลา','เลขรายการ','สิทธิ์ติดตาม','เรื่อง','สถานะ','อัปเดต','ขนส่ง','เลขพัสดุ','ตอบกลับ','เบอร์จอง','ยอด','ผู้รับและที่อยู่','อ้างอิง','ผลแถม']);
    sh.setFrozenRows(1);props.setProperty('PLK_EASY20',ss.getId());return sh;
  }
  function records(sh){
    var n=sh?sh.getLastRow()-1:0;
    return n>0?sh.getRange(2,1,n,14).getValues():[];
  }
  function view(r,isAdmin){
    var item={id:r[1],at:+r[0],kind:r[3],state:r[4],updated:+r[5],carrier:r[6],parcel:r[7],reply:r[8],tail:String(r[9]).slice(-4),amount:r[10],gift:r[13]==='sent'};
    if(isAdmin&&!r[9]&&r[12])item.related=r[12];if(isAdmin&&r[9]){item.phone=String(r[9]).slice(1);item.address=JSON.parse(r[11]);item.reference=String(r[12]).slice(1)}
    return item;
  }
  function add(sh,topic,state,order,ref){
    var now=Date.now(),id=(order?'S':'H')+Utilities.getUuid().replace(/-/g,'').slice(0,12).toUpperCase();
    var row=[now,id,'k'+digest(sid),topic,state,now,'','','',order?'p'+order.ph:'',order?order.price:'',order?JSON.stringify(order):'',order?'r'+ref:'',''];
    sh.appendRow(row);SpreadsheetApp.flush();return {ok:true,item:view(row,false)};
  }
  try{
    if(op==='ping')return {ok:true,service:20};
    if(admin){
      if(!owner20_(b))return fail('owner');
      return locked(function(){
        var sh=book(false),rs=records(sh);
        if(op==='inbox'){
          var skip=Math.max(0,Math.floor(Number(b.skip)||0)),counts={},week=Date.now()-604800000,active=0;
          rs.slice().forEach(function(r){
            if(r[4]!=='closed')active++;
            if(+r[0]>=week)counts[r[3]]=(counts[r[3]]||0)+1;
          });
          if(b.find&&/^[HS][A-F0-9]{12}$/.test(b.find))rs=rs.filter(function(r){return r[1]===b.find});
          else if(b.open===true)rs=rs.filter(function(r){return r[4]!=='closed'});
          return {ok:true,active:active,counts:counts,total:rs.length,items:rs.reverse().slice(skip,skip+20).map(function(r){return view(r,true)})};
        }
        var i=rs.findIndex(function(r){return r[1]===b.id});if(i<0)return fail();
        var r=rs[i];if(+r[5]!==b.updated)return fail('changed');
        var choices=r[3]==='deliver'?['accepted','packing','shipped','delivered','closed']:r[3]==='pickup'?['accepted','register','ready','collected','closed']:status;
        var parcel=clean(b.parcel,40).toUpperCase(),carrier=clean(b.carrier,35),reply=clean(b.reply,240);
        if(/https?:|[0-9๐-๙]{5}|@/.test(reply)||choices.indexOf(b.state)<0||(reply&&/^[=+@-]/.test(reply))||(carrier&&!/^[ก-๙A-Za-z0-9 ._-]+$/.test(carrier))||
           (parcel&&!/^[A-Z0-9][A-Z0-9-]{3,39}$/.test(parcel))||
           (b.state==='shipped'&&(!parcel||!carrier))||(b.state==='reply'&&!reply))return fail();
        if(r[3]!=='deliver'){parcel='';carrier=''}
        var fields=[b.state,Date.now(),carrier,parcel,reply];
        sh.getRange(i+2,5,1,5).setNumberFormat('@').setValues([fields]);
        if(r[9])sh.getRange(i+2,14).setValue(b.gift===true?'sent':'');
        SpreadsheetApp.flush();return {ok:true};
      });
    }
    if(op==='available'&&/^0[0-9]{9}$/.test(String(b.ph||''))){
      return {ok:true,available:!records(book(false)).some(function(r){return r[9]==='p'+b.ph})&&!CacheService.getScriptCache().get('pending20'+b.ph)};
    }
    if(!valid||['status','help','order'].indexOf(op)<0)return fail();
    var key='k'+digest(sid);
    if(op==='status'){
      var hit=records(book(false)).find(function(r){return r[2]===key});
      return hit?{ok:true,item:view(hit,false)}:fail('missing');
    }
    if(b.consent!==true)return fail('consent');
    if(op==='help'){
      if(topics.indexOf(b.topic)<0)return fail();
      return locked(function(){
        var sh=book(true),rs=records(sh),old=rs.find(function(r){return r[2]===key});
        if(old)return old[3]===b.topic?{ok:true,item:view(old,false)}:fail('changed');
        if(!rate('help',30,60)||!rate('helpday',500,86400))return fail('rate');
        var related=String(b.related||'');
        if(related&&/^[a-f0-9]{32}$/.test(related)){
          var k='k'+digest(related),item=rs.find(function(r){return r[2]===k&&r[9]});
          if(item){var now=Date.now(),id='H'+Utilities.getUuid().replace(/-/g,'').slice(0,12).toUpperCase();
            var row=[now,id,key,'sim','received',now,'','','','','','',item[1],''];
            sh.appendRow(row);SpreadsheetApp.flush();return {ok:true,item:view(row,false)}}
        }
        return add(sh,b.topic,'received');
      });
    }
    var ph=clean(b.ph,12),price=Number(b.price),base=String(b.base64||'');
    var a={ph:ph,price:price,name:clean(b.name,60),contact:clean(b.contact,12),addr:clean(b.addr,300),line:clean(b.line,40)};
    if(!/^0[0-9]{9}$/.test(ph)||!Number.isSafeInteger(price)||price<MIN_AMOUNT||price>MAX_AMOUNT||!a.name||!/^0[0-9]{8,9}$/.test(a.contact)||base.length<1000||base.length>6000000)return fail();
    function check(rs){
      var seen=rs.find(function(r){return r[2]===key});
      if(seen)return seen[9]==='p'+ph&&seen[10]===price?{ok:true,item:view(seen,false)}:fail('changed');
      if(rs.some(function(r){return r[9]==='p'+ph}))return fail('taken');
    }
    var staged=locked(function(){
      var found=check(records(book(false)));if(found)return found;
      if(!rate('order',20,60))return fail('rate');
      var cache=CacheService.getScriptCache();
      if(cache.get('pending20'+ph)||cache.get(key))return fail('busy');
      cache.put(key,ph,180);cache.put('pending20'+ph,key,180);return {go:true};
    });
    if(!staged.go)return staged;
    try{
      var stock=JSON.parse(UrlFetchApp.fetch('https://www.palangtuaylek.com/stock.json').getContentText());
      var rows=stock.filter(function(r){return String(r[0]).replace(/\D/g,'')===ph});
      var s=rows[0];
      if(rows.length!==1||+s[1]!==price||+s[4]||/ฝากขาย/.test(s[3])||s[6]==='c')return fail('stock');
      var post=/รายเดือน/.test(s[2]),pick=post&&/true|ทรู/i.test(s[2]);
      if(post&&(!/เดือนละ\s*[\d,]+/.test(s[3])||!/สัญญา\s*\d+\s*เดือน/.test(s[3])||/เริ่มต้น/.test(s[3])))return fail('stock');
      if(pick!==b.pick)return fail('stock');
      if(pick)a.addr='';else if(a.addr.length<15||!/[0-9๐-๙]{5}/.test(a.addr))return fail();
      if(!locked(function(){return book(true)?{ok:true}:fail('store')}).ok)return fail('store');
      // One original verification, with duplicate/account/amount checks. No polling the provider.
      var result=verify(base,price),raw=result&&result.data&&result.data.rawSlip,ref=String(raw&&raw.transRef||'');
      if(!result||!result.success||!raw||result.data.isDuplicate||Number(raw.amount&&raw.amount.amount)!==price||!ref||ref.length>140){
        return fail(result&&result.data&&result.data.isDuplicate?'duplicate':'receipt');
      }
      return locked(function(){
        var sh=book(false),rs=records(sh),again=check(rs);if(again)return again;
        if(rs.some(function(r){return r[12]==='r'+ref}))return fail('duplicate');
        var saved=add(sh,pick?'pickup':'deliver','accepted',a,ref);
        try{sheet(SHEET_NAME,['เวลา','เว็บ','ยอดที่ต้องจ่าย','เลขอ้างอิงสลิป','ยอดในสลิป','ชื่อผู้โอน','ผล']).appendRow([new Date(),'sim20',price,/^[=+@-]/.test(ref)?"'"+ref:ref,price,'','ผ่าน'])}catch(logError){}
        return saved;
      });
    }finally{
      var pending=CacheService.getScriptCache();
      if(pending.get(key)===ph)pending.remove(key);
      if(pending.get('pending20'+ph)===key)pending.remove('pending20'+ph);
    }
  }catch(err){return fail('unavailable')}
}
