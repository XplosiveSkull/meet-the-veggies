'use strict';

// Transparent drawing layer over the printed picture. The automatic lens
// follows landmarks in the watercolour. A pointer can take over at any time.
function studyArt(canvas,reduced,replay,pointers){
  const grow=growingPlate(canvas,pointers);
  const g=canvas.getContext('2d'),tau=Math.PI*2;
  const {cos,sin,min,max}=Math;
  const clamp=x=>max(0,min(1,x));
  function ease(t,a,d){const u=clamp((t-a)/d);return u*u*(3-2*u)}
  // Relative positions inside a vegetable's own picture. Start outside and
  // trace the feature named on the page. The five peas each get a stop.
  const tracks=[
    [[.33,.49],[.74,.65],[.56,.78]],[[.37,.26],[.47,.55],[.62,.77]],
    [[.56,.79],[.51,.48],[.7,.3]],[[.71,.26],[.46,.53],[.27,.72]],
    [[.24,.68],[.77,.67],[.51,.79]],[[.61,.27],[.44,.57],[.31,.68]],
    [[.41,.33],[.66,.6],[.34,.79]],[[.43,.31],[.67,.57],[.68,.73]],
    [[.72,.36],[.72,.65],[.36,.72],[.28,.43]],[[.28,.37],[.71,.72],[.45,.58]],
    [[.17,.76],[.3,.65],[.44,.54],[.56,.43],[.695,.315]],[[.3,.64],[.52,.36],[.69,.46],[.83,.78]],
    [[.3,.56],[.62,.62],[.46,.74]],[[.26,.54],[.56,.5],[.8,.56]],
    [[.36,.6],[.56,.44],[.5,.7]],[[.42,.34],[.58,.5],[.5,.26]],
    [[.34,.5],[.62,.58],[.48,.68]],[[.46,.68],[.56,.5],[.5,.3]],
    [[.5,.3],[.52,.55],[.5,.72]],[[.46,.3],[.56,.55],[.5,.72]],
    [[.42,.52],[.6,.5],[.52,.68]],[[.46,.32],[.54,.5],[.5,.7]],
    [[.44,.5],[.58,.56],[.5,.7]],[[.4,.54],[.56,.5],[.52,.68]],
    [[.34,.35],[.51,.52],[.73,.55]],[[.34,.34],[.51,.54],[.72,.6]],
    [[.38,.38],[.6,.5],[.68,.63]],[[.35,.36],[.52,.53],[.69,.57]]
  ];
  let sheet,topic=-1,index=-1,manual=null,timer,active=false,clock=null;
  let W=0,H=0;
  function resize(){
    if(canvas.hidden)return;
    const dpr=min(3,max(1.8,devicePixelRatio));
    const w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr);
    if(w===W&&h===H)return;
    W=canvas.width=w;H=canvas.height=h;
    if(W&&clock)draw(...clock);
  }
  new ResizeObserver(resize).observe(canvas);
  function page(next,id){
    clearTimeout(timer);manual=clock=null;
    topic=next;index=id;
    g.clearRect(0,0,W,H);active=false;
    canvas.hidden=topic!==0&&topic!==1&&topic!==4;
    canvas.style.opacity=pointers.style.opacity='';
    canvas.toggleAttribute('data-zoom',topic===1);
    canvas.tabIndex=canvas.hidden?-1:0;
    if(canvas.hidden)return;
    canvas.setAttribute('role','button');
    canvas.title=topic===0?(reduced.matches?say().growNext:say().growAgain):topic===1?say().zoom:say().cookPlay;
    canvas.setAttribute('aria-label',vegName(id)+'. '+canvas.title);
    resize();
    if(topic===0)draw(0,id,reduced.matches?growTime.length:0);
  }
  function point(e){
    if(topic!==1||canvas.hidden)return;
    clearTimeout(timer);
    const r=canvas.getBoundingClientRect();
    manual=[clamp((e.clientX-r.left)/r.width),clamp((e.clientY-r.top)/r.height)];
    if(clock)draw(...clock);
  }
  function leave(){
    clearTimeout(timer);manual=null;
    if(clock)draw(...clock);
  }
  canvas.addEventListener('pointermove',e=>{if(e.pointerType!=='touch'||e.buttons)point(e)});
  canvas.addEventListener('pointerdown',point);
  canvas.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')leave()});
  canvas.addEventListener('pointercancel',leave);
  canvas.addEventListener('pointerup',e=>{
    if(e.pointerType==='touch'&&manual)timer=setTimeout(leave,1450);
  });
  canvas.addEventListener('click',e=>{if(topic===0||topic===4||!e.detail)replay()});
  canvas.addEventListener('keydown',e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)replay()}
    if(e.key==='Escape')leave();
  });
  function circle(x,y,r,fill,edge,width){
    g.beginPath();g.arc(x,y,r,0,tau);
    if(fill){g.fillStyle=fill;g.fill()}
    if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke()}
  }
  function lens(t){
    if(!sheet?.naturalWidth&&index<veggieArt.PRINTED)return;
    // The first friends come from the printed 4 × 3 sheet; the later ones are
    // sampled from the plate painted for them, whole rather than cell by cell.
    const own=index>=veggieArt.PRINTED;
    const source=own?veggieArt.plate(index,'inside'):sheet;
    const track=tracks[index],part=clamp(index===10?(t-1.29)/2.05:(t-.53)/2.88)*(track.length-1);
    const step=min(track.length-2,Math.floor(part)),u=ease(part-step,.19,.67);
    const [x,y]=manual||track[step].map((v,j)=>v+(track[step+1][j]-v)*u);
    const amount=manual?1:ease(t,.27,.43)*(1-ease(t,3.64,.41));
    if(!amount)return;
    const unit=min(W,H),r=unit*.202,zoom=manual?2.3:2.05+.17*sin(t*3);
    const X=max(r*1.17,min(W-r*1.17,x*W)),Y=max(r*1.17,min(H-r*1.17,y*H));
    const cols=own?1:4,rows=own?1:3;
    const sw=source.naturalWidth||source.width,sh=source.naturalHeight||source.height;
    const cellW=sw/cols,cellH=sh/rows;
    // Anchor the sample to this cell, including when the user points
    // right at its edge. Adjacent veggies cannot enter the lens.
    const sx=max(r/zoom,min(W-r/zoom,x*W)),sy=max(r/zoom,min(H-r/zoom,y*H));
    const frame='#673719';
    g.save();g.translate(X,Y);g.scale(amount,amount);
    g.save();
    // Keep the grip inside the picture and above the text.
    const handle=manual?(X>W*.55?-1:1):index===11?-1:1;
    const angle=handle*(.80+.42*ease(Y/H,.41,.37));
    const reach=min(r*1.88,((handle>0?W-X:X)-.2*r)/Math.abs(sin(angle)),(H-Y-r*.2)/cos(angle));
    g.rotate(-angle);g.scale(r/70,r/70);
    const end=reach*70/r;
    g.lineCap='round';
    g.shadowColor='#68380f61';g.shadowBlur=unit*.018;g.shadowOffsetY=unit*.011;
    for(const [color,w] of [[frame,23],['#ba6d2f',18],['#e99f54',9]]){
      g.strokeStyle=color;g.lineWidth=w;
      g.beginPath();g.moveTo(0,66);g.lineTo(0,end);g.stroke();
      g.shadowColor='transparent';
    }
    g.fillStyle='#efaa2b';g.fillRect(-12,68,24,11);
    g.lineWidth=2.4;g.strokeStyle=frame;g.strokeRect(-12,68,24,11);g.restore();
    g.shadowColor='#713e1f55';g.shadowBlur=.04*unit;g.shadowOffsetY=.02*unit;
    const brass=g.createLinearGradient(-r,-r,r,r);
    ['#a86015','#ffdc6e','#da811a','#ffec99','#a85d1b'].forEach((v,i)=>brass.addColorStop(i/4,v));
    circle(0,0,r,brass,frame,r*.035);
    g.shadowColor='transparent';g.shadowBlur=g.shadowOffsetY=0;
    circle(0,0,r*.9,'#fffde9','#95531e',r*.026);
    g.save();g.clip();
    g.drawImage(source,index%cols*cellW,Math.floor(index/cols)%rows*cellH,cellW,cellH,-sx*zoom,-sy*zoom,W*zoom,H*zoom);
    const sheen=g.createRadialGradient(-r*.16,-r*.12,r*.53,0,0,r);
    sheen.addColorStop(0,'#fffffd00');sheen.addColorStop(1,'#34656b4a');
    circle(0,0,r,sheen);g.restore();
    g.lineCap='round';g.strokeStyle='#fffef4d9';g.lineWidth=r*.067;
    for(const [a,b] of [[3.52,4.11],[4.25,4.38],[.64,.88]]){
      g.beginPath();g.arc(0,0,r*.8,a,b);g.stroke();
    }
    g.restore();
  }
  // After the brass lens moves away, trace the feature on the original
  // painting. These landmarks use the entire 4 × 3 sheet's cell proportions.
  // The name of each traced feature comes from the open language.
  const anchors=[
    [57,119,45,30],[54,87,54,28],[119,106,59,182],[142,121,64,29],
    [175,139,173,35],[97,107,44,44],[124,137,45,173],[96,94,44,49],
    [0,0,57,27],[105,119,48,33],[0,0,0,0],[156,184,191,65],
    [96,132,56,172],[86,106,58,176],[104,124,62,168],[116,108,60,176],
    [100,126,56,178],[104,144,60,174],[116,104,62,176],[112,118,60,176],
    [100,126,56,178],[104,144,60,174],[116,104,62,176],[112,118,60,176],
    [100,122,56,174],[116,106,62,174],[88,122,57,174],[100,114,60,174]
  ];
  function finding(t){
    if(manual||t<3.88||t>=5.96)return;
    const [word,x,y,tx,ty]=[say().findings[index],...anchors[index]];
    const k=ease(t,3.88,.45),fade=1-ease(t,5.44,.49);
    g.save();g.scale(W/235,H/209);g.lineCap=g.lineJoin='round';
    g.globalAlpha=fade;
    const ink='#58391e',paper='#fffaf0';
    function tag(label,X,Y,s){
      if(!s)return;
      g.save();g.translate(X,Y);g.rotate(-.088);g.scale(s,s);
      g.font='19px Patrick, "Thambi Text", sans-serif';g.textAlign='center';
      g.strokeStyle=paper;g.lineWidth=5;g.strokeText(label,0,0,109);
      g.fillStyle=ink;g.fillText(label,0,0,109);g.restore();
    }
    if(index===10||index===8){
      const pea=index===10;
      const points=pea?tracks[10]:[[.32,.59],[.72,.57]];
      points.forEach(([a,b],j)=>{
        const u=ease(t,3.94+j*.146,.28),X=235*a,Y=209*b;
        if(!u)return;
        const r=(pea?13:19)*u;
        circle(X,Y,r,'#fff9cce8',ink,1.38);
        tag(j+1,X,Y+6*u,u);
      });
      if(!pea)tag(word,tx,ty,k);
    }else{
      const a=x<tx?1:-1;
      const endX=tx-12*a,endY=ty+(ty>y?-19:5);
      g.beginPath();g.moveTo(x,y);
      g.quadraticCurveTo(x+46*a,y,endX,endY);
      g.setLineDash([200*k,220]);
      g.strokeStyle=paper;g.lineWidth=3.8;g.stroke();
      g.strokeStyle=ink;g.lineWidth=1.45;g.stroke();g.setLineDash([]);
      circle(x,y,3.6*k,ink,paper,1.35);
      tag(word,tx,ty,ease(t,4.06,.27));
    }
    g.restore();
  }
  function serve(t){
    const fade=ease(t,2.23,.66)*(1-ease(t,4.43,.63));
    if(fade<.003)return;
    g.save();g.scale(W/400,H/355);g.lineJoin=g.lineCap='round';
    if(index!==1&&index!==6){
      for(let j=0;j<3;j++){
        const u=(t*.69+j/3)%1;
        g.save();
        g.translate(123+81*j+8*sin(j+t*5),138-71*u+6*sin(j*2));
        g.rotate(.13*sin(t*3+j));g.globalAlpha=fade*sin(u*Math.PI);
        const curl=new Path2D('M0 0C-24 -22 27 -24 5 -55');
        for(const [w,col] of [[11,'#945d2b46'],[6,'#fffdf3']]){
          g.strokeStyle=col;g.lineWidth=w;g.stroke(curl);
        }
        g.restore();
      }
    }else{
      for(let j=0;j<6;j++){
        const u=ease(t,2.32+.11*j,.76);
        g.save();g.translate(56+j*54+17*sin(5*u+j),13+u*(131+41*sin(j)));
        g.rotate(j*1.7+u*5);g.globalAlpha=fade*u;
        const herb=new Path2D('M0 1Q-22 -1 -19 -14Q-5 -17 0 1M1 1Q1 -15 17 -16Q21 -1 1 1');
        g.fillStyle='#91b744';g.fill(herb);g.strokeStyle='#355d24';g.lineWidth=1.72;g.stroke(herb);g.restore();
      }
    }
    for(let j=0;j<4;j++){
      const u=clamp((t-3.33-j*.16)/.88),k=sin(Math.PI*u);
      if(k<.005)continue;
      g.save();g.translate([60,331,286,93][j],112+37*sin(2*j)-33*u);
      g.scale(k,k);g.rotate(.14*u);
      const star=new Path2D('M0 -21Q2 -2 15 0Q2 2 0 21Q-3 2 -15 0Q-2 -3 0 -21Z');
      g.fillStyle='#ffdc4c';g.strokeStyle='#ab551d';g.lineWidth=1.8;g.fill(star);g.stroke(star);g.restore();
    }
    g.restore();
  }
  function draw(act,i,t){
    if(canvas.hidden||i!==index)return;
    clock=[act,i,t];
    if(topic===0){
      const age=act===0?t:growTime.length;
      if(age<growTime.length||canvas.style.opacity!=='0'||pointers.style.opacity!=='1')grow(i,age);
      return;
    }
    if(active){g.clearRect(0,0,W,H);active=false}
    if(!W||!H)return;
    if(topic===1&&(manual||act===1&&t<5.96)){
      lens(t);finding(t);active=true;
    }else if(topic===4&&act===4&&t<5.1){
      serve(t);active=true;
    }
  }
  return {page,draw,load(img){sheet=img;img.addEventListener('load',()=>{if(clock)draw(...clock)})}};
}
