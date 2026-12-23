(function(){
'use strict';
// Tiny ReLU classifier. Three cross sections at offsets -3,0,3 px with eleven luminance samples each.
// Trained offline on synthetic ridges, highlights, steps, noise and dark grooves, never visitor images.
const [w,b,v,c]=[[[0.02066, 0.18743, 0.34702, 0.17378, -0.33554, -0.69328, -0.30775, 0.3173, 0.30889, 0.19362, -0.06993, 0.02698, 0.10831, 0.4799, 0.48081, -0.16369, -0.42417, -0.09624, 0.56948, 0.43992, 0.30244, -0.01749, -0.05709, 0.18885, 0.44636, 0.10652, -0.48414, -0.50534, -0.394, 0.26857, 0.33985, 0.05996, 0.05953], [0.1842, 0.09208, -0.17028, -0.22071, 0.16696, 0.43357, 0.39873, 0.18875, -0.15319, -0.2363, -0.23062, 0.14296, 0.05408, -0.23956, -0.46712, -0.16281, 0.1779, 0.12231, -0.09669, -0.29544, -0.40347, -0.25858, 0.16094, 0.08352, -0.25923, -0.15091, 0.17345, 0.44898, 0.43032, 0.21849, -0.18883, -0.2725, -0.2407], [0.27519, 0.35732, 0.15, 0.11673, 0.35303, 0.37573, 0.07477, -0.36953, -0.44064, -0.24703, 0.18631, 0.2469, 0.27199, 0.01412, -0.19099, -0.07266, 0.01799, -0.33303, -0.5772, -0.62758, -0.38029, 0.16646, 0.33655, 0.3031, 0.128, 0.14612, 0.33109, 0.35958, 0.11506, -0.31154, -0.45634, -0.28911, 0.2085], [-0.43016, -0.22548, -0.06636, 0.23816, 0.59248, 0.73132, 0.45277, 0.12449, -0.13285, -0.19327, -0.2669, -0.49809, -0.32246, -0.08272, -0.0878, -0.00454, 0.1003, -0.01367, -0.24853, -0.25846, -0.3286, -0.26096, -0.35661, -0.21035, -0.05897, 0.32332, 0.62445, 0.74647, 0.45072, 0.13917, -0.19497, -0.25901, -0.21984], [-0.15636, -0.13808, -0.10339, 0.03798, 0.29674, 0.38849, 0.32803, 0.18529, 0.00228, -0.12132, -0.224, -0.19994, -0.15559, -0.10591, -0.14398, -0.02535, 0.09356, 0.06247, -0.01523, -0.05219, -0.16658, -0.23506, -0.12962, -0.12672, -0.09578, 0.09065, 0.25657, 0.37796, 0.29459, 0.15021, -0.05922, -0.1587, -0.21687], [-0.10098, -0.29281, -0.40844, -0.12916, 0.33519, 0.52198, 0.32999, 0.14574, 0.04461, 0.1629, 0.10007, -0.16795, -0.33736, -0.41305, -0.39536, -0.08317, 0.15743, 0.01499, -0.10414, -0.10737, 0.01978, 0.0689, -0.08035, -0.28334, -0.36475, -0.10574, 0.32581, 0.51348, 0.35929, 0.07772, -0.02787, 0.10136, 0.08799], [0.01666, -0.12587, -0.24326, -0.11554, 0.1813, 0.41992, 0.20408, 0.05716, 0.07267, 0.22921, 0.2485, -0.0244, -0.24892, -0.27796, -0.33716, -0.20417, -0.09509, -0.11363, -0.1783, -0.03974, 0.12921, 0.20214, -0.0029, -0.13359, -0.27857, -0.11288, 0.18553, 0.28554, 0.19676, -0.02679, -0.00706, 0.12334, 0.15616], [-0.0, 0.0, -0.0, 0.0, 0.0, 0.0, -0.0, 0.0, 0.0, -0.0, -0.0, -0.0, -0.0, -0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, -0.0, 0.0, 0.0, 0.0, 0.0, 0.0, -0.0, 0.0, 0.0, -0.0, -0.0, -0.0, 0.0], [0.04717, -0.20377, -0.30633, -0.25285, -0.07433, 0.13322, 0.03828, 0.03286, 0.10843, 0.26624, 0.2521, -0.01366, -0.26091, -0.29334, -0.2722, -0.06478, 0.09476, 0.07463, 0.00613, 0.13966, 0.29298, 0.32478, 0.02639, -0.15329, -0.31558, -0.26747, -0.04894, 0.00963, 0.0407, 0.0114, 0.09885, 0.25819, 0.19072], [-0.05478, 0.0774, 0.24383, 0.13918, -0.34029, -0.58473, -0.24774, 0.22068, 0.32001, 0.1165, -0.15037, -0.07829, 0.13413, 0.31917, 0.36582, -0.10639, -0.48537, -0.06714, 0.39227, 0.43853, 0.22615, -0.12368, -0.05446, 0.06861, 0.32045, 0.10169, -0.36255, -0.54029, -0.30014, 0.17009, 0.29543, 0.07412, -0.11552]], [0.81237, 0.9772, 0.09466, 1.25526, 0.71576, 1.29195, 0.46866, -0.33436, -0.81076, 1.00555], [1.62964, -1.4549, -1.61922, -2.03404, -1.05286, -1.49513, -1.15834, 0.00366, -1.18578, 1.25718], [0.02464]];
function score(a){
 const mean=a.reduce((x,y)=>x+y,0)/33;
 let value=c[0];
 for(let i=0;i<10;i++){
  let z=b[i]; for(let j=0;j<33;j++) z+=w[i][j]*(a[j]-mean)/28;
  value+=Math.max(0,z)*v[i];
 }
 return 1/(1+Math.exp(-value));
}
function scan(pixels,W,H,p){
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const chord=dist(p[0],p[2]),span=dist(p[0],p[1])+dist(p[1],p[2]);
 if(chord<Math.min(W,H)*.11||chord<48||span>chord*1.85||Math.min(dist(p[0],p[1]),dist(p[1],p[2]))<span*.18) return null;
 const at=t=>[0,1].map(i=>(1-t)*(1-2*t)*p[0][i]+4*t*(1-t)*p[1][i]+t*(2*t-1)*p[2][i]);
 const n=Math.min(128,Math.ceil(span/3)),r=Math.max(5,Math.round(Math.min(W,H)*.023)),arr=[];
 const lum=(x,y)=>{const i=(Math.round(y)*W+Math.round(x))*4;return .299*pixels[i]+.587*pixels[i+1]+.114*pixels[i+2]};
 for(let step=0;step<=n;step++){
  const t=step/n,[x,y]=at(t),d=at(t+.002),a=Math.atan2(d[1]-y,d[0]-x),ux=Math.cos(a),uy=Math.sin(a);
  let best=null,max=.58;
  for(let j=-r;j<=r;j++){
   const X=x-j*uy,Y=y+j*ux;
   if(X<9||Y<9||X>=W-9||Y>=H-9)continue;
   const q=[];
   for(const k of [-3,0,3])for(let g=-5;g<=5;g++)q.push(lum(X+k*ux-g*uy,Y+k*uy+g*ux));
   const center=(q[5]+q[16]+q[27])/3;
   const valley=Math.min((q[1]+q[12]+q[23])/3,(q[9]+q[20]+q[31])/3)-center;
   if(valley<6||center<21||center>245)continue;
   let pr=score(q); if(pr<.71)continue;
   const value=pr-.25*Math.abs(j)/r+.12*Math.min(1,valley/38);
   if(value>max){max=value;best=[X,Y];}
  }
  arr.push(best);
 }
 // Keep contiguous runs supported by actual contrast, never draw across gaps.
 let runs=[],row=[];
 for(const pt of arr){
  if(!pt||(row.length&&dist(pt,row[row.length-1])>span/n*2.6+3)){
   if(row.length>=3)runs.push(row);row=[];
  }
  if(pt)row.push(pt);
 }
 if(row.length>=3)runs.push(row);
 const all=runs.flat(),ratio=all.length/arr.length;
 if(ratio<.5 || !runs.some(l=>l.length>=n*.17))return null;
 const A=all[0],B=all[all.length-1],length=dist(A,B);
 if(length<.61*chord)return null;
 let dev=all.map(([x,y])=>Math.abs((x-A[0])*(B[1]-A[1])-(y-A[1])*(B[0]-A[0]))/(length*length)).sort((x,y)=>x-y);
 let curve=dev[Math.floor(dev.length*.80)];
 return {runs,curve,ratio};
}
const el=id=>document.getElementById(id), cv=el('photo'),ctx=cv.getContext('2d',{willReadFrequently:true});
const labels=['ชีวิต','สมอง','หัวใจ'],colors=['#ff483f','#1788ff','#ff4fa4'];
const tips=['เริ่มระหว่างนิ้วโป้งกับนิ้วชี้ ผ่านโคนนิ้วโป้ง แล้วลงทางข้อมือ','เริ่มข้างนิ้วชี้ เลือกรอยพับเส้นกลางที่พาดผ่านฝ่ามือไปทางนิ้วก้อย','เริ่มใต้โคนนิ้วก้อย ไล่รอยพับบนสุดไปทางนิ้วชี้'];
const meanings=[
 [['ชอบจัดเวลาและสภาพแวดล้อมให้เป็นแบบที่คุ้นเคย','ลองกันเวลาช่วงที่มีสมาธิไว้ทำงานสำคัญหนึ่งอย่างก่อนรับนัดเพิ่ม'],['ชอบเปลี่ยนบรรยากาศและได้แรงกระตุ้นจากการพบคน','ลองนัดคุยกับคนที่ทำงานต่างสายเพื่อหาแนวทางใหม่ แล้วเผื่อเวลากลับมาทำงานของตัวเอง']],
 [['มักเริ่มด้วยข้อมูลและลำดับขั้นตอน','ถ้ากำลังเลือกงานสองอย่าง ลองเขียนสิ่งที่แต่ละงานต้องใช้กับสิ่งที่จะได้เป็นสองช่อง'],['มักคิดจากภาพรวมและจินตนาการ เชื่อมโยงสิ่งต่าง ๆ ได้หลายทาง','ลองร่างไอเดียที่คิดไว้เป็นภาพ แล้วเลือกทำตัวอย่างเล็ก ๆ ก่อนลงแรงทั้งงาน']],
 [['มักแสดงความใส่ใจผ่านการทำให้มากกว่าการพูด','ลองบอกเหตุผลสั้น ๆ ว่าที่ช่วยเรื่องนี้เพราะเป็นห่วงอะไร อีกฝ่ายจะได้ไม่ต้องเดา'],['มักแสดงความรู้สึกออกมาตรง ๆ และใส่ใจบรรยากาศที่คุยกัน','ก่อนรับปากเพราะเกรงใจ ลองถามให้ชัดว่าเขาอยากให้ช่วยหาทางออกหรือแค่อยากให้รับฟัง']]
];
let raw=null,pts=[],cur=0,result=null,rev=0,answers={},pending='';
function paint(){
 if(!raw)return;
 ctx.putImageData(raw,0,0);
 ctx.lineCap='round';ctx.lineJoin='round';
 const k=Math.max(1,cv.width/390);
 if(result)for(let run of result.runs){
  ctx.beginPath();run.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.strokeStyle='#25170c99';ctx.lineWidth=4*k;ctx.stroke();ctx.strokeStyle=colors[cur];ctx.lineWidth=2.3*k;ctx.stroke();
 }
 for(let [x,y] of pts){ctx.beginPath();ctx.arc(x,y,4*k,0,2*Math.PI);ctx.fillStyle=colors[cur];ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=1.3*k;ctx.stroke();}
 el('point').textContent=['1 / 3 แตะจุดเริ่มเส้น','2 / 3 แตะช่วงกลางเส้น','3 / 3 แตะปลายเส้น','เทียบเส้นสีกับรอยพับบนรูป'][pts.length];
}
function reset(){pts=[];result=null;el('hint').textContent=tips[cur];el('found').textContent='';el('confirm').disabled=true;paint()}
function clearAll(){
 rev++;raw=null;pts=[];result=null;answers={};cv.width=cv.height=1;
 if(pending)URL.revokeObjectURL(pending);pending='';
 el('work').hidden=true;el('state').textContent='';el('reading').replaceChildren();el('disk').value=el('cam').value='';
}
function quality(){
 raw=ctx.getImageData(0,0,cv.width,cv.height);
 let sum=0,n=0,fine=0;
 for(let y=4;y<cv.height-4;y+=4)for(let x=4;x<cv.width-4;x+=4){
  const i=(y*cv.width+x)*4+1,j=raw.data[i];sum+=j;n++;fine+=Math.abs(j-raw.data[i+4])+Math.abs(j-raw.data[i+4*cv.width]);
 }
 return sum/n>32&&sum/n<238&&fine/n>2.3;
}
function load(file){
 clearAll();if(!file)return;
 if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>12*1024*1024){el('state').textContent='กรุณาเลือกรูป JPG, PNG หรือ WebP ขนาดไม่เกิน 12 MB';return}
 const token=rev,url=pending=URL.createObjectURL(file);let im=new Image();
 el('state').textContent='กำลังดูความชัดของภาพ';
 im.onload=()=>{
  if(token!==rev)return;
  try{
   const W=im.naturalWidth,H=im.naturalHeight,scale=Math.min(1,960/Math.max(W,H));
   if(Math.min(W,H)<280||W*H>55000000||Math.min(W,H)*scale<240)throw Error();
   cv.width=Math.round(W*scale);cv.height=Math.round(H*scale);ctx.drawImage(im,0,0,cv.width,cv.height);
   if(!quality())throw Error();
   el('state').textContent='รูปพร้อมแล้ว เลือกเส้นที่อยากอ่านได้เลย';el('work').hidden=false;reset();el('work').scrollIntoView({block:'start'});
  }catch(_){clearAll();el('state').textContent='รูปเล็กเกินไปหรือรอยพับยังไม่ชัด ลองถ่ายใกล้ขึ้นในแสงที่สม่ำเสมอ'}
  finally{URL.revokeObjectURL(url);pending=''}
 };
 im.onerror=()=>{if(token===rev){clearAll();el('state').textContent='อ่านไฟล์นี้ไม่ได้ กรุณาเลือกรูปใหม่'}};
 im.src=url;
}
cv.onclick=e=>{
 if(!raw||pts.length>=3)return;
 let r=cv.getBoundingClientRect();pts.push([(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]);
 if(pts.length===3){
  result=scan(raw.data,cv.width,cv.height,pts);el('confirm').disabled=!result;
  el('found').textContent=result?'แสดงเฉพาะช่วงที่เห็นรอยพับ ตรวจว่าแนวสีตรงกับเส้นที่เลือกก่อนกดยืนยัน':'ยังตามรอยได้ไม่พอ ลองเลือกจุดใหม่ให้ตรงกลางรอยพับ หรือถ่ายรูปใหม่';
 }paint();
};
el('confirm').onclick=()=>{
 if(!result)return;
 const arc=result.curve>=.085,[opinion,task]=meanings[cur][+arc];
 answers[cur]='<article class="sheet"><h2>เส้น'+labels[cur]+' · มือ'+el('side').value+'</h2><p><strong>ในภาพ</strong> ช่วงที่เลือกมีแนว'+(arc?'โค้ง':'ค่อนข้างตรง')+' '+(result.ratio>.82?'เห็นแนวรอยพับได้เกือบตลอดช่วง':'เห็นแนวรอยพับชัดเพียงบางช่วง')+'</p><p><strong>คำอ่านตามตำรา</strong> '+opinion+'</p><p><strong>ลองทำวันนี้</strong> '+task+'</p></article>';
 el('reading').innerHTML=answers[cur]+Object.keys(answers).filter(k=>+k!==cur).map(k=>answers[k]).join('');el('reading').scrollIntoView({block:'start'});
};
el('rotate').onclick=()=>{
 if(!raw)return;
 const tmp=document.createElement('canvas');tmp.width=cv.width;tmp.height=cv.height;tmp.getContext('2d').putImageData(raw,0,0);
 cv.width=tmp.height;cv.height=tmp.width;ctx.save();ctx.translate(cv.width,0);ctx.rotate(Math.PI/2);ctx.drawImage(tmp,0,0);ctx.restore();
 raw=ctx.getImageData(0,0,cv.width,cv.height);reset();
};
el('side').onchange=()=>{answers={};el('reading').replaceChildren();reset()};
el('take').onclick=()=>el('cam').click();el('pick').onclick=()=>el('disk').click();
for(const id of ['cam','disk'])el(id).onchange=e=>load(e.target.files[0]);
el('clear').onclick=()=>{clearAll();el('state').textContent='ลบรูปและคำอ่านแล้ว';el('take').focus()};
el('reset').onclick=()=>{delete answers[cur];el('reading').innerHTML=Object.values(answers).join('');reset()};
const buttons=el('lines').querySelectorAll('button');for(let btn of buttons)btn.onclick=()=>{cur=+btn.dataset.i;buttons.forEach(t=>t.setAttribute('aria-pressed',String(t===btn)));reset()};
el('invite').onclick=()=>window.PLKShare.invite('palm');
window.addEventListener('pagehide',clearAll);
})();
