'use strict';
// Numerical fixtures for a palm-crease detector. No photos, network, DOM or packages.
// Coordinates in the design space: index MCP=(0,0), pinky MCP=(1,0), wrist=(.45,1).
// const {fixture,cases}=require('./fixtures.cjs');
// const {data,width,height,landmarks,truth}=fixture({angle:27,mirror:true});
// for(const t of cases()) console.log(t.name,t.expect);
// truth.life/head/heart are densely sampled centerlines in PIXELS.
// landmarks are 21 MediaPipe-style normalized {x,y,z} points. They are
// supplied ground truth, not a claim that any hand model accepts synthetic images.
const joints=[
  [.45,1],
  [.012,.78],[-.33,.56],[-.55,.36],[-.736,.20],
  [0,0],[-.071,-.356],[-.113,-.565],[-.146,-.733],
  [.337,-.049],[.314,-.438],[.303,-.679],[.288,-.881],
  [.69,-.025],[.737,-.379],[.779,-.598],[.812,-.747],
  [1,0],[1.094,-.245],[1.153,-.412],[1.201,-.54]
];
const names=['life','head','heart'];
const base={
  life:[[-.098,.194],[.378,.294],[.55,.61],[.247,.918]],
  head:[[-.102,.197],[.254,.33],[.52,.268],[1.009,.526]],
  heart:[[.145,.027],[.352,.188],[.703,.228],[1.102,.116]]
};
const alt={
  life:[[-.117,.173],[.197,.312],[.421,.635],[.304,.876]],
  head:[[-.071,.263],[.279,.316],[.69,.35],[1.076,.403]],
  heart:[[.081,.138],[.41,.141],[.69,.174],[1.094,.149]]
};
const curved={
  life:[[-.108,.23],[.321,.239],[.69,.609],[.183,.904]],
  head:[[-.089,.203],[.446,.283],[.772,.214],[1.032,.604]],
  heart:[[.138,.008],[.356,.232],[.715,.294],[1.09,.111]]
};
const tones={light:[232,186,151],medium:[192,137,103],dark:[110,75,60],deep:[79,54,43]};
const recipes={
  regular:{expect:'all'},
  mirror:{mirror:true,expect:'all'},
  clockwise:{angle:31,expect:'all'},
  sideways:{angle:-90,mirror:true,expect:'all'},
  inverted:{angle:175,expect:'all'},
  light:{skin:'light',angle:-24,mirror:true,expect:'all'},
  dark:{skin:'dark',angle:20,mirror:true,expect:'all'},
  deep:{skin:'deep',angle:-12,expect:'all'},
  straight:{shape:'straight',expect:'all'},
  curved:{shape:'curved',expect:'all'},
  smaller:{width:330,height:390,noise:2,expect:'all'},
  shaded:{mirror:true,skin:'dark',shadow:.40,expect:'check'},
  grain:{noise:9,angle:21,expect:'check'},
  faint:{strength:.41,expect:'check'},
  gap:{gaps:true,expect:'check'},
  missingHeart:{omit:['heart'],expect:'partial'},
  missingHead:{omit:['head'],expect:'partial'},
  missingLife:{omit:['life'],expect:'partial'},
  blankPalm:{blank:true,expect:'none'},
  shadowOnly:{blank:true,shadow:.72,expect:'none'},
  noiseOnly:{blank:true,noise:17,expect:'none'},
  defocused:{blur:12,noise:0,expect:'none'},
  poorLight:{exposure:.13,noise:2,expect:'none'},
  glare:{exposure:4,skin:'light',expect:'none'},
  noHand:{noHand:true,noise:4,expect:'none'}
};
function cubic(p,t){
  let s=1-t;
  return [0,1].map(k=>p[0][k]*s**3+3*p[1][k]*s*s*t+3*p[2][k]*s*t*t+p[3][k]*t**3);
}
function randomFactory(seed){
  let z=seed>>>0;
  return ()=>{z=(Math.imul(z,1664525)+1013904223)>>>0;return z/4294967296;};
}
function box(a,w,h,r) {
  const tmp=new Float32Array(a.length),n=2*r+1;
  for(let y=0;y<h;y++){
    let p=y*w,sum=0;
    for(let i=-r;i<=r;i++)sum+=a[p+Math.max(i,0)];
    for(let x=0;x<w;x++){
      tmp[p+x]=sum/n;
      sum+=a[p+Math.min(x+r+1,w-1)]-a[p+Math.max(x-r,0)];
    }
  }
  for(let x=0;x<w;x++){
    let sum=0;
    for(let i=-r;i<=r;i++)sum+=tmp[Math.max(i,0)*w+x];
    for(let y=0;y<h;y++){
      a[y*w+x]=sum/n;
      sum+=tmp[Math.min(y+r+1,h-1)*w+x]-tmp[Math.max(y-r,0)*w+x];
    }
  }
}
function fixture(options={}){
  const raw=typeof options==='string'?{name:options}:options;
  const name=raw.name||'regular';
  if(!recipes[name])throw new Error('Unknown fixture '+name);
  const opt={...recipes[name],...raw};
  const {width:W=512,height:H=600,angle=0,mirror=false,skin='medium',noise=2.2,
    blank=false,noHand=false,shadow=0,blur=0,gaps=false,seed=8497,omit=[],
    shape='regular',exposure=1,strength=1,grooveWidth=1,aspect=1.30,
    scale=1,offsetX=0,offsetY=0}=opt;
  const rnd=randomFactory(seed),cos=Math.cos(angle*Math.PI/180),sin=Math.sin(angle*Math.PI/180);
  const palette=Array.isArray(skin)?skin:tones[skin];
  const coords=opt.paths||({straight:alt,curved,regular:base})[shape];
  const side=mirror?-1:1;
  function rot([u,v]){
    const r=u*side,d=(v+.091*u)*aspect;
    return [r*cos-d*sin,r*sin+d*cos];
  }
  // Slight inclination of the MCP line. Wrist height is measured perpendicular to it.
  const bounds=joints.concat([[-.18,.35],[1.14,.47],[.11,1.055],[.785,1.055]]).map(rot);
  const range=[0,1].map(i=>[Math.min(...bounds.map(p=>p[i]))-.18,Math.max(...bounds.map(p=>p[i]))+.18]);
  const m=scale*Math.min(W/(range[0][1]-range[0][0]),H/(range[1][1]-range[1][0]));
  const center=range.map(([a,b])=>(a+b)*.5);
  const cx=W*(.5+offsetX)-center[0]*m,cy=H*(.5+offsetY)-center[1]*m;
  function project(p){const z=rot(p);return [cx+m*z[0],cy+m*z[1]]}
  const landmarks=noHand?[]:joints.map(p=>{const [x,y]=project(p);return{x:x/W,y:y/H,z:0}});
  const rgb=new Uint8ClampedArray(W*H*4);
  const hand=new Uint8Array(W*H),depth=new Float32Array(W*H);
  // A soft skin field on a silhouette made of rounded strokes.
  function stroke(a,b,r0,r1,plot){
    const [x1,y1]=project(a),[x2,y2]=project(b),dx=x2-x1,dy=y2-y1;
    const rad=Math.max(r0,r1)*m+1;
    const sx=Math.max(0,Math.floor(Math.min(x1,x2)-rad)),ex=Math.min(W-1,Math.ceil(Math.max(x1,x2)+rad));
    const sy=Math.max(0,Math.floor(Math.min(y1,y2)-rad)),ey=Math.min(H-1,Math.ceil(Math.max(y1,y2)+rad));
    for(let y=sy;y<=ey;y++)for(let x=sx;x<=ex;x++){
      const t=Math.min(1,Math.max(0,((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy||1)));
      const s=(x-x1-t*dx)**2+(y-y1-t*dy)**2;
      if(s<=(m*(r0+t*(r1-r0)))**2)plot(y*W+x,s,t);
    }
  }
  if(!noHand){
    const mark=i=>hand[i]=1;
    stroke([.455,.304],[.493,.568],.694,.596,mark);
    stroke([.456,.503],[.45,1.41],.569,.298,mark);
    stroke([.17,.507],[.235,.679],.441,.337,mark);
    stroke([-.008,.115],[1,.135],.18,.171,mark);
    for(const [first,w] of [[1,.16],[5,.131],[9,.137],[13,.13],[17,.107]]){
      const radii=[1.17,1,.879,.774];
      for(let k=0;k<3;k++)stroke(joints[first+k],joints[first+k+1],w*radii[k],w*radii[k+1],mark);
    }
  }
  const truth={life:[],head:[],heart:[]},runs={life:[],head:[],heart:[]};
  for(const [n,label] of names.entries()){
    if(blank||noHand||omit.includes(label))continue;
    let prev=null,segment=[];
    const count=Math.round(m*1.3);
    for(let i=0;i<=count;i++){
      const t=i/count;
      if(gaps&&((t>.32&&t<.41)||(t>.69&&t<.74))){
        prev=null;if(segment.length){runs[label].push(segment);segment=[]}continue;
      }
      const pos=cubic(coords[label],t);
      const pt=project(pos);truth[label].push(pt);segment.push(pt);
      if(prev){
        const sigma=Math.max(.72,m*(n===2?.0054:.0067))*grooveWidth;
        const taper=.47+.53*Math.sin(t*Math.PI)**.36;
        const d=taper*(.9+.1*Math.cos(29*t+n));
        stroke(prev,pos,sigma*3.25/m,sigma*3.25/m,(k,s)=>{
          depth[k]=Math.max(depth[k],d*Math.exp(-s/(2*sigma*sigma)));
        });
      }
      prev=pos;
    }
    if(segment.length)runs[label].push(segment);
  }
  const channels=[0,1,2].map(()=>new Float32Array(W*H));
  for(let y=0,k=0;y<H;y++)for(let x=0;x<W;x++,k++){
    const u=side*((x-cx)*cos+(y-cy)*sin)/m,v=((y-cy)*cos-(x-cx)*sin)/(m*aspect)-.091*u;
    const shade=1-shadow/(1+Math.exp(51*(v-.46+.21*(u-.45))));
    const contour=.945+.069*Math.cos(5*u-1.4)*Math.cos(v*4-.7)+.039*Math.sin(6*v-2*u);
    const light=shade*exposure*contour;
    const grain=(rnd()+rnd()+rnd()+rnd()-2)*1.732*noise;
    const color=hand[k]?palette:[52,66,78];
    for(let c=0;c<3;c++){
      const groove=depth[k]*strength*(14+.227*color[c]);
      channels[c][k]=hand[k]?(color[c]-groove)*light+grain:color[c]+grain*.45;
    }
  }
  for(let c=0;c<3;c++){
    const a=channels[c];
    if(blur>0)for(let i=0;i<3;i++)box(a,W,H,Math.max(1,Math.min(Math.min(W,H)-1,Math.round(blur))));
    for(let k=0;k<W*H;k++){rgb[4*k+c]=a[k];rgb[4*k+3]=255}
  }
  return {name,expect:opt.expect,options:opt,data:rgb,pixels:rgb,width:W,height:H,W,H,
    landmarks,truth,runs,project,hand,palmWidth:m};
}
function* cases(overrides={}){for(const name of Object.keys(recipes))yield fixture({name,...overrides})}
module.exports={fixture,cases,recipes};
if(require.main===module){
  const assert=require('node:assert/strict');
  for(const t of cases()){
    assert.equal(t.data.length,t.width*t.height*4);
    assert.equal(t.landmarks.length,t.name==='noHand'?0:21);
    for(const p of t.landmarks) assert.ok(p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1);
    for(const points of Object.values(t.truth)){
      for(const [x,y] of points) assert.ok(t.hand[Math.round(y)*t.width+Math.round(x)],t.name+' route outside hand');
    }
    console.log(t.name,t.expect,Math.round(t.palmWidth),Object.values(t.truth).map(xs=>xs.length).join(','));
  }
}
