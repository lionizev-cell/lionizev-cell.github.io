/* A labelled local illustration. Never used as a substitute when detection fails. */
(function(){
  'use strict';
  window.PalmIllustration=function(canvas){
    const ctx=canvas.getContext('2d');
    canvas.width=720;canvas.height=780;
    ctx.save();
    const light=ctx.createRadialGradient(370,400,10,370,400,440);
    light.addColorStop(0,'#40301d');light.addColorStop(1,'#110f0d');
    ctx.fillStyle=light;ctx.fillRect(0,0,720,780);
    ctx.translate(0,-8);ctx.scale(4,4);
    ctx.lineCap=ctx.lineJoin='round';
    ctx.setLineDash([.45,2.6]);ctx.strokeStyle='#a77d44';ctx.lineWidth=.5;
    ctx.beginPath();ctx.arc(90,100,83,0,Math.PI*2);ctx.stroke();
    ctx.setLineDash([]);
    const palm=new Path2D('M49 184C46 152 30 144 12 109C8 95 21 87 43 118L34 48C32 31 48 31 51 46L62 89L58 24C57 10 75 9 77 23L82 83L86 20C87 6 105 8 105 21L102 85L114 37C117 24 134 29 131 44L122 100L140 72C148 59 161 68 156 80L139 122Q133 155 116 169L114 184');
    const shade=ctx.createLinearGradient(53,47,89,184);
    shade.addColorStop(0,'#765233');shade.addColorStop(1,'#38261c');
    ctx.fillStyle=shade;ctx.fill(palm);
    ctx.lineWidth=1.1;ctx.strokeStyle='#ffdc9f';ctx.stroke(palm);
    ctx.lineWidth=.65;ctx.strokeStyle='#ca9760';
    ctx.stroke(new Path2D('M39 59Q44 61 50 58M44 79L55 77M62 43Q69 45 75 42M64 63L78 62M88 41Q94 44 102 42M87 64L100 63M113 56L126 59M109 77L121 80M132 90L142 96M22 111L29 106M54 173Q84 177 110 172M57 178Q82 181 108 178M55 139Q58 147 64 151M120 141L114 148'));
    const traces=[
      [[50,111],[79,114],[93,144],[72,165]],
      [[54,108],[71,118],[99,117],[120,138]],
      [[67,95],[84,109],[107,116],[130,105]]
    ];
    const lines=traces.map((points,id)=>{
      const run=Array.from({length:68},(_,i)=>{
        const t=i/67,a=1-t;
        return [0,1].map(k=>4*(a*a*a*points[0][k]+3*a*a*t*points[1][k]+3*a*t*t*points[2][k]+t*t*t*points[3][k])-(k?8:0));
      });
      const [x,y]=run[0],dx=run[67][0]-x,dy=run[67][1]-y;
      const bend=run.map(([u,v])=>Math.abs((u-x)*dy-(v-y)*dx)/(dx*dx+dy*dy)).sort((a,b)=>a-b);
      ctx.beginPath();ctx.moveTo(...points[0]);ctx.bezierCurveTo(...points.slice(1).flat());
      ctx.strokeStyle='#2c170f';ctx.lineWidth=1.15;ctx.stroke();
      return {id,runs:[run],curve:bend[Math.floor(run.length*.8)],ratio:1};
    });
    ctx.restore();
    return {width:340,lines};
  };
})();
