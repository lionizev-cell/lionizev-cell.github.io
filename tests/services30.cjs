// Static links, search, device hints, clean links and one-time handoff. Only synthetic data.
'use strict'
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=path=>fs.readFileSync(path,'utf8');
const [app,chart,book,wall,discover]=['palangtuaylek','duang','ebook','wallpaper','discover'].map(n=>read(n+'.html'));
for(const page of [app,chart,book,wall,discover,read('my-purchases.html'),read('index.html')]){
 for(const [,attrs,body] of page.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
  if(!/\bsrc=|application\/ld\+json|text\/plain/.test(attrs))new vm.Script(body)
 }
}
for(const file of ['purchases30.js','plk-assistant.js'])new vm.Script(read(file));
function part(s,a,b){let start=s.indexOf(a),stop=s.indexOf(b,start+1);assert(start>=0&&stop>start,a);return s.slice(start,stop)}
const origin='https://www.palangtuaylek.com',base=origin+'/palangtuaylek.html';
let store={};
const ctx={URL,URLSearchParams,Date,location:new URL(base),sessionStorage:{setItem(k,v){store[k]=v},getItem(k){return store[k]},removeItem(k){delete store[k]}},history:{replaceState(a,b,path){ctx.location=new URL(path,ctx.location)}}};ctx.top=ctx.window={};
vm.createContext(ctx);
const run=s=>vm.runInContext(s,ctx);
run(part(app,'function pdfLink(kind)','function pdfKeyOf(k)'));
for(const k of ['phone','house','shop','name','rk','plate','bank','baby','love','idcard']){
 assert.equal(ctx.pdfLink(k),base+(k==='phone'?'#return-report':'?m='+k))
}
assert.equal(ctx.pdfLink('constructor'),base);
assert(!wall.includes("const token = ()"),'no transfer of wallpaper profile');
const controls=read('plk-campaign.js');
new vm.Script(controls);
for(const book of [true,false]){
 const newLink=vm.runInNewContext(part(controls,'const pdfPage=',"document.addEventListener('click'")+';cleanLink()', {URL,book,location:{href:base+'?ep=private&ec=private'}});
 assert.equal(newLink,origin+(book?'/ebook.html#resume':'/duang.html'));
}
assert(controls.includes("e.preventDefault();e.stopImmediatePropagation()"));
assert(controls.includes("window.PLKPAY?.ready"));
assert(chart.includes('src="/plk-campaign.js')&&book.includes('src="/plk-campaign.js'));
run(part(app,'function carry30','</script>'));
const dest=ctx.carry30('duang.html',{d:'1999-01-02',t:'18:10',n:'unused',u:'ignored',bank:'ignored'});
assert.equal(dest,'duang.html?from=chart');
ctx.location=new URL(dest,base);
const q=ctx.receive30(new URLSearchParams(ctx.location.search));assert.equal(q.toString(),'from=chart&d=1999-01-02&t=18%3A10');assert(!Object.keys(store).length);assert.equal(ctx.location.search,'');
ctx.location=new URL(base+'?r=name&u=example&bank=example&phone=example&fname=example');
run(part(app,'const takeLegacy30','</script>'));
assert.equal(ctx.location.search,'');assert(!run('takeLegacy30("form").has("u")'));
assert.equal(run('takeLegacy30("report").get("r")'),'name');assert(!run('takeLegacy30("report").has("u")'));
const hub=read('purchases30.js');
const cat=run(part(hub,'const app=','const id=k')+';pages');
const all=new Set(cat.map(x=>x[0]));
assert.equal(all.size,17);
for(const [k,,,desc,links] of cat){
  assert(desc&&links.length,k);
  for(const [,url] of links){
   if(url.startsWith('#')){assert(all.has(url.slice(1)));continue}
   if(url.startsWith("https:"))continue;
   assert(fs.existsSync(url.split(/[?#]/)[0]),url);
  }
}
const found=vm.runInNewContext(part(hub,'function hints()','const make=')+';Array.from(hints())',{window:{sessionStorage:{getItem(){return null}},localStorage:{getItem(k){return k==='plk_rc'?JSON.stringify({'u|0000000000|demo':'demo','u|pair:demo':'demo','u|1990-1-1-nt-test|job':'demo','o|demo':'demo'}):null}}}});
assert.deepEqual([...found].sort(),['career','pair','phone']);
const el={tools:{},guides:{},search:{value:'',addEventListener(){}},shortcut:{},match:{}};
for(const id of ['tools','guides']){
 const section=part(discover,'<section id="'+id+'"','</section>');
 const b=el[id],list=[];
 const append=a=>{list.splice(list.indexOf(a),1);list.push(a)};
 for(const [,attrs,title,small] of section.matchAll(/<a class="tile"([^>]*)><span><b>(.*?)<\/b><small>(.*?)<\/small>/g)){
   list.push({parentNode:{append},href:attrs.match(/href="([^"]+)"/)[1],dataset:{alias:attrs.match(/data-alias="([^"]+)"/)?.[1]},querySelector(){return {textContent:title}},textContent:title+small})
 }
 b.querySelectorAll=()=>list;
}
const search=part(discover,' const get=id=>document.getElementById(id),q=', '})();\n</script>');
const filter=vm.runInNewContext(search+';filter',{document:{getElementById:id=>el[id]}});
const cases={'ทะเบียน':'sv-plate','56':'lek-56','บ้านเลขที่':'sv-house','ตั้งชื่อลูก':'sv-baby','ฤกษ์':'sv-rk','อีบุ๊ก':'ebook','ดวงคู่':'sv-love','เลขบัญชี':'sv-bank','๕๖':'lek-56','อีบุ๊ค':'ebook','E-BOOK':'ebook'};
for(const [word,path] of Object.entries(cases)){
 el.search.value=word;filter();
 const link=el.shortcut.hidden?el.tools.querySelectorAll().find(a=>!a.hidden):el.shortcut;
 assert.equal(link?.href,path+'.html',word)
}
console.log('Services passed: syntax, clean links, legacy bookmarks, 17 categories and '+Object.keys(cases).length+' search cases')

