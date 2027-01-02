/* Palm creases. Landmark coordinates define a search area only.
   Nothing in a returned trace is drawn from the search area's centreline. */
(function (root) {
  'use strict';
  const hypot=Math.hypot, abs=Math.abs, min=Math.min, max=Math.max;
  const clamp=(a,l,h)=>min(h,max(l,a));
  function frame(lm,W,H,side) {
    if(!Array.isArray(lm) || lm.length!==21 || lm.some(p=>!Number.isFinite(p?.x)||!Number.isFinite(p?.y)))return {error:'hand'};
    const p=lm.map(a=>[a.x*W,a.y*H]);
    const [X,Y]=p[5], ux=p[17][0]-X,uy=p[17][1]-Y;
    const vx=p[0][0]-X-.45*ux,vy=p[0][1]-Y-.45*uy;
    const det=ux*vy-uy*vx, width=hypot(ux,uy), height=hypot(vx,vy);
    if(width<105 || height<128)return {error:'near'};
    if(abs(det)<.72*width*height || width/height<.42 || width/height>1.17)return {error:'angle'};
    const pts=p.map(([x,y])=>[((x-X)*vy-(y-Y)*vx)/det,((y-Y)*ux-(x-X)*uy)/det]);
    // MediaPipe uses mirrored handedness. This test is invariant under a horizontal flip.
    if(side?.score>.85 && (side.categoryName==='Left')!==(det>0))return {error:'back'};
    if([8,12,16,20].filter(i=>pts[i][1]<-.35&&pts[i][1]<pts[i-2][1]-.1).length<3 || pts[4][0]>-.12)return {error:'open'};
    if([0,5,9,13,17].some(i=>lm[i].x<.015||lm[i].x>.985||lm[i].y<.015||lm[i].y>.985))return {error:'crop'};
    return {width,height,at:(u,v)=>[X+u*ux+v*vx,Y+u*uy+v*vy]};
  }
  // Estimate brightness, local contrast and the noise floor inside the palm only.
  function prepare(data,W,H,F){
    const pixels=new Float32Array(W*H);
    for(let p=0;p<pixels.length;p++){
      const j=4*p;
      pixels[p]=.28*data[j]+.58*data[j+1]+.14*data[j+2];
    }
    const sample=(x,y)=>{
      if(x<1||y<1||x>=W-2||y>=H-2)return NaN;
      const i=x|0, j=y|0, a=x-i,b=y-j,k=j*W+i;
      return (1-b)*((1-a)*pixels[k]+a*pixels[k+1])+b*((1-a)*pixels[k+W]+a*pixels[k+W+1]);
    };
    const light=[],noise=[],valleys=[];
    const d=max(3,Math.round(min(F.height,F.width)*.022));
    for(let i=0;i<38;i++)for(let j=0;j<42;j++){
      const [x,y]=F.at(.07+i*.022,.1+j*.017),k=Math.round(y)*W+Math.round(x);
      if(x<2||y<2||x>=W-2||y>=H-2)continue;
      light.push(pixels[k]);
      noise.push(abs(pixels[k]-.25*(pixels[k-1]+pixels[k+1]+pixels[k-W]+pixels[k+W])));
      // A smoothed, grainy photo can look quiet at one pixel but contain many
      // false valleys as wide as a crease. Measure those at two nearby scales.
      if(x>d+3&&y>d+3&&x<W-d-4&&y<H-d-4){
        const valley=step=>min(pixels[k-step],pixels[k+step])-pixels[k];
        valleys.push(max(valley(d),valley(d+2),valley(d*W),valley((d+2)*W)));
      }
    }
    light.sort((a,b)=>a-b);noise.sort((a,b)=>a-b);
    const q=a=>light[Math.floor(a*(light.length-1))];
    if(light.length<950)return {error:'crop'};
    if(q(.55)<33||q(.45)>247||q(.22)>239||q(.77)<46)return {error:'light'};
    const n=noise[noise.length>>1];
    valleys.sort((a,b)=>a-b);
    const texture=valleys[Math.floor(.9*valleys.length)]||0;
    // Subtract pixel noise already handled by the three-sample ridge filter.
    const pixelFloor=1.22*n;
    // Very smooth images have little independent noise to subtract.
    const threshold=max(2.8,.014*q(.5),pixelFloor,n<1?texture:texture-pixelFloor);
    const quality={
      lighting:q(.8)-q(.2)>q(.5)*.36?'uneven':'even',
      texture:n>=6||threshold>=8?'grainy':'smooth'
    };
    return {sample,threshold,noise:n,quality};
  }
  // Canonical coordinates run from index to little finger, then from knuckles to wrist.
  // Search different parts of the palm and allow curves and broken segments.
  function trace(id,F,img) {
    const vertical=id===0;
    const x0=[.216,-.085,.105][id],x1=[.915,1.035,1.095][id];
    const N=[68,84,75][id], dy=vertical ? 0.008:.0055;
    const dx=(x1-x0)/(N-1);
    const lo=vertical?-.235:-.06, M=vertical?112:144;
    const coord=(x,y)=>vertical?F.at(y,x):F.at(x,y);
    const K=4,S=2*K+1,L=M*S;
    const prev=new Float32Array(L), next=new Float32Array(L), path=new Int8Array(N*L);
    const evidence=new Float32Array(N*L);
    const cross=vertical?F.width:F.height;
    const stride=clamp(2.6/cross,.011,.027);
    const stripes=new Float32Array(M*3);
    const sample=img.sample, threshold=img.threshold;
    const gain=1/(threshold*3.8);
    for(let i=0;i<N;i++){
      const t=i/(N-1),x=x0+i*dx;
      // Soft anatomical priors, evaluated only when ranking alternative paths.
      const center=vertical ? 0.00+.39*Math.sin(t*2.35):id===1 ? 0.19+.17*t+.125*t*t:.05+.094*Math.sin(t*2.5)+.022*t;
      const spread=vertical ? 0.244+.08*t:id===1 ? 0.128+.098*t:.105+.016*t;
      const slope0=vertical ? 0.39*2.35*Math.cos(t*2.35):id===1 ? 0.17+.25*t:.235*Math.cos(t*2.5)+.022;
      const sl=slope0/(N-1)/dy;
      for(let j=0;j<M;j++){
        for(let h=-1;h<=1;h++){
          let [X,Y]=coord(x+h*dx,lo+j*dy);
          stripes[(h+1)*M+j]=sample(X,Y);
        }
      }
      next.fill(-1e7);
      for(let j=0;j<M;j++){
        const y=lo+j*dy, delta=(y-center)/spread;
        if(abs(delta)>1.58||j<11||j>=M-11)continue;
        if(id===2 && y>.305 || id===1 && y<.088+.096*t)continue;
        for(let s=-K;s<=K;s++){
          const idx=j*S+s+K;
          const a=j-s, b=M+j, c=2*M+j+s;
          const avg=d=>(stripes[a+d]+2*stripes[b+d]+stripes[c+d])*.25;
          const mid=avg(0);
          let best=0;
          if(mid>16&&mid<248&&mid<=min(avg(-1),avg(1))+max(1,img.noise*.5)){
            for(const offset of [1,1.75,2.55]){
              const d=clamp(Math.round(stride*offset/dy),2,7);
              const left=avg(-d)-mid,right=avg(d)-mid;
              // Shadows and the edges of fingers usually have contrast on just one side.
              if(left>threshold*.6&&right>threshold*.6){
                const val=(.72*min(left,right)+.28*max(left,right))/(1+.16*(offset-1));
                if(val>best && min(left,right)>.18*max(left,right))best=val;
              }
            }
          }
          const ridge=clamp((best-threshold*.68)*gain,0,1);
          evidence[i*L+idx]=best;
          const value=1.75*ridge-.26*delta*delta-.035*(s-sl)*(s-sl);
          if(!i){next[idx]=value;continue}
          const q=(j-s)*S+K;
          let v=-1e8,back=0;
          for(let z=max(-K,s-3);z<=min(K,s+3);z++){
            const u=prev[q+z]-.13*(z-s)*(z-s);
            if(u>v){v=u;back=z}
          }
          next[idx]=v+value;path[i*L+idx]=back;
        }
      }
      prev.set(next);
    }
    let idx=0;for(let j=1;j<L;j++)if(prev[j]>prev[idx])idx=j;
    const arr=[];
    for(let i=N-1;i>=0;i--){
      const j=(idx/S)|0,s=idx%S-K,x=x0+i*dx,y=lo+j*dy;
      const val=evidence[i*L+idx];
      if(val>threshold*1.03)arr[i]={point:coord(x,y),strength:val/threshold,i,u:vertical?y:x,v:vertical?x:y};
      idx=(j-s)*S+K+path[i*L+idx];
    }
    // Discard isolated hits. Gaps stay gaps on the displayed image.
    const runs=[];let run=[];
    for(let i=0;i<=N;i++){
      if(arr[i])run.push(arr[i]);
      else {if(run.length>=3)runs.push(run);run=[]}
    }
    return {id,runs,N};
  }
  const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
  function assess({id,runs,N}){
    const all=runs.flat(),ratio=all.length/N;
    if(ratio<.31 || !runs.some(a=>a.length>=7))return null;
    const A=all[0],B=all[all.length-1],span=(B.i-A.i+1)/N;
    const strength=all.reduce((a,p)=>a+min(p.strength,4),0)/all.length;
    if(span<.46 || strength<1.42)return null;
    // A collection of short, scattered marks cannot support a curve reading.
    const longest=max(...runs.map(r=>r.length));
    if(longest<N*.18 && ratio<.6)return null;
    if(id===0&&(!all.some(p=>p.v<.56)||!all.some(p=>p.v>.55)))return null;
    if(id===1&&(!all.some(p=>p.u<.44)||!all.some(p=>p.u>.52)))return null;
    if(id===2&&(!all.some(p=>p.u>.66)||!all.some(p=>p.u<.59)))return null;
    const [x,y]=A.point,dx=B.point[0]-x,dy=B.point[1]-y,dd=dx*dx+dy*dy;
    const deviations=all.map(({point:p})=>abs((p[0]-x)*dy-(p[1]-y)*dx)/dd).sort((a,b)=>a-b);
    // Describes the sampled trace only. Neither value is a prediction confidence.
    const coverage=ratio>=.78&&longest>=N*.65?'continuous':ratio>=.5?'partial':'limited';
    const evidence=strength>=2.5?'clear':'soft';
    return {id,ratio,span,coverage,evidence,sections:runs.length,
      curve:deviations[Math.floor(all.length*.8)],runs:runs.map(r=>r.map(o=>o.point))};
  }
  function find(data,W,H,lm,side){
    if(!Number.isInteger(W)||!Number.isInteger(H)||W<=0||H<=0||data?.length!==W*H*4)return {error:'file'};
    const F=frame(lm,W,H,side);
    if(F.error)return F;
    const im=prepare(data,W,H,F);if(im.error)return im;
    const traces=[0,1,2].map(id=>trace(id,F,im));
    // Do not report one actual fold as two different readings.
    const heads=traces[1].runs.flat(), hearts=traces[2].runs.flat();
    if(heads.length&&hearts.length){
      const overlap=heads.filter(a=>hearts.some(b=>dist(a.point,b.point)<F.width*.045));
      if(overlap.length>min(heads.length,hearts.length)*.23){
        const shared=overlap.reduce((a,p)=>a+p.v,0)/overlap.length;
        const keep=shared<.226?2:1,other=3-keep,used=traces[keep].runs.flat();
        const filtered=[];
        for (const original of traces[other].runs) {
          let part=[];
          for (const pt of original) {
            if (used.some(p=>dist(pt.point,p.point)<F.width*.05)) {
              if(part.length>=3)filtered.push(part);
              part=[];
            } else part.push(pt);
          }
          if(part.length>=3)filtered.push(part);
        }
        traces[other].runs=filtered;
      }
    }
    const lines=traces.map(assess).filter(Boolean);
    return {lines,error:lines.length?'':'faint',width:F.width,quality:im.quality};
  }
  root.palmCreases={find};
})(typeof module==='object'?module.exports:window);
