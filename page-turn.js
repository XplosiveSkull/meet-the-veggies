'use strict';

// One continuous crease per page. The book, navigation and tab art stay
// in place. Only the printed areas participate in the fold.
function pageBinding(stage,compact,reduced,rustle,bookmark){
  const left=stage.querySelector('#portrait'),right=stage.querySelector('#lesson');
  const {sin,cos,atan,PI,min,max}=Math;
  const clamp=x=>max(0,min(1,x));
  const ease=x=>x*x*(3-2*x);
  let active=null;
  function layer(parent,name){
    const el=document.createElement('div');
    el.className=name;
    parent.append(el);
    return el;
  }
  const binding=layer(stage,'binding');
  binding.inert=true;
  binding.setAttribute('aria-hidden','true');

  // Set up reusable print surfaces once. Copy only the changing ink before
  // turning, including the current animation frame, never the controls.
  function paper(page,back=false){
    const wrap=layer(binding,back?'turn-back':'turn-old');
    const card=layer(wrap,'turn-card '+(page===left?'turn-left':'turn-right'));
    const copy=page.cloneNode(true);
    copy.querySelectorAll('button,#tabs,defs').forEach(el=>el.remove());
    copy.removeAttribute('id');
    copy.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
    card.append(copy);
    const src=page.querySelector('canvas'),ink=copy.querySelector('canvas');
    const ctx=ink.getContext('2d');
    const title=page.querySelector('h2'),header=copy.querySelector('h2');
    const bee=page.querySelector('.bee');
    const tint=layer(card,'turn-tint');
    function capture(){
      header.replaceChildren(...Array.from(title.children,n=>n.cloneNode(true)));
      header.style.cssText=title.style.cssText;
      if(bee){
        copy.querySelector('.bee').style.transform=getComputedStyle(bee).transform;
        copy.querySelector('.shade').style.cssText=page.querySelector('.shade').style.cssText;
      }else{
        const story=copy.querySelector('.story'),text=page.querySelector('.story');
        story.textContent=text.textContent;
        story.style.cssText=text.style.cssText;
        copy.querySelector('.painting').style.cssText=page.querySelector('.painting').style.cssText;
        const pointers=page.querySelector('.pointers').cloneNode(true);
        pointers.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
        pointers.removeAttribute('id');
        copy.querySelector('.pointers').replaceWith(pointers);
      }
      ink.hidden=src.hidden;
      ink.style.cssText=src.style.cssText;
      if(!src.hidden&&src.width&&src.height){
        if(ink.width!==src.width)ink.width=src.width;
        if(ink.height!==src.height)ink.height=src.height;
        ctx.globalCompositeOperation='copy';
        ctx.drawImage(src,0,0);
      }
    }
    return {wrap,card,capture,tint};
  }
  const old=[paper(left),paper(right)];
  const backs=[paper(left,true),paper(right,true)];
  const shadow=layer(binding,'turn-shadow');
  const lips=[layer(binding,'turn-lip'),layer(binding,'turn-lip')];
  const rings=layer(binding,'turn-spine');
  const poly=points=>'polygon('+points.map(([x,y])=>x+'px '+y+'px').join(',')+')';
  const edge=(x1,x2,top,bottom,far)=>poly([[far,top],[x1,top],[x2,bottom],[far,bottom]]);
  // A CSS gradient is measured along the normal to the crease from the
  // nearest corner of its containing rectangle, even on a sloping fold.
  function stop(rect,dir,angle,x,y){
    const c=cos(angle),s=sin(angle);
    return (rect.width*c+rect.height*Math.abs(s))/2+
      dir*((x-rect.width/2)*c+(y-rect.height/2)*s);
  }
  function spread(dir,update){
    const rect=stage.getBoundingClientRect(),w=rect.width,h=rect.height;
    const spine=.473*w,y=.08*h,base=.883*h,mid=(y+base)/2;
    const leftSize=spine-.0965*w,rightSize=.8325*w-spine;
    const width=dir>0?rightSize:leftSize,endWidth=dir>0?leftSize:rightSize;
    const source=dir>0?1:0;
    const front=old[source],under=old[1-source],back=backs[1-source];
    old.forEach(p=>p.capture());
    under.wrap.style.clipPath='none';
    under.tint.style.opacity='0';
    backs.forEach(p=>{p.wrap.hidden=p!==back});
    update();
    back.capture();

    function draw(t){
      const f=.16*t+.84*ease(t),lift=sin(PI*f);
      // Reflect the underside around the diagonal crease. Both page faces
      // share that line, including when the reader reverses direction.
      const d=(1-f)*width;
      const slope=.18*lift*width/(base-y);
      const corner=slope*(base-y)/2;
      const angle=dir*atan(slope),a=cos(2*angle),b=sin(2*angle);
      const x=spine+dir*d;
      const top=x+dir*corner,bottom=x-dir*corner;
      front.wrap.style.clipPath=edge(top,bottom,y,base,spine);
      const scale=width/endWidth;
      back.wrap.style.clipPath=edge(spine-dir*(d+corner)/scale,spine-dir*(d-corner)/scale,
        y,base,spine-dir*endWidth);
      // The source for the reverse side is already upright and readable.
      const tx=x+a*dir*d,ty=mid+b*dir*d;
      back.wrap.style.transform='matrix('+[a*scale,b*scale,-b,a,
        tx-a*scale*spine+b*mid,ty-b*scale*spine-a*mid]+')';
      const degrees=dir>0?90:270;
      const stripe=stop(rect,dir,angle,x,mid);
      const free=stop(rect,dir,2*angle,tx,ty)-width;
      const cast=width*(.028+.11*lift);
      shadow.style.background='linear-gradient('+(degrees+2*angle*180/PI)+'deg,transparent '+(free-cast)+'px,#44220c70 '+free+'px,transparent '+(free+cast)+'px),'+
        'linear-gradient('+(degrees+angle*180/PI)+'deg,transparent '+(stripe-cast)+'px,#59300e77 '+stripe+'px,transparent '+(stripe+cast)+'px)';
      shadow.style.opacity=lift;
      front.tint.style.opacity=.06*lift;
      const foldAt=stop(rect,dir,-angle,spine-dir*d/scale,mid);
      const glow=degrees-angle*180/PI;
      back.tint.style.background='linear-gradient('+glow+'deg,transparent '+(foldAt-width*.32)+'px,#fffce784 '+(foldAt-width*.13)+'px,#79513175 '+foldAt+'px)';
      back.tint.style.opacity=lift;
      // The moving leaf passes over the rings and slips under them as
      // it settles. Never punch holes in the illustration in mid-air.
      rings.style.opacity=ease(clamp((f-.82)/.18));
    }
    return {draw,refresh:back.capture};
  }
  function stacked(dir,update){
    // A shallow roll peels the top page away. Keep both printed sides
    // flat and fully legible. The top and bottom travel on the same clock.
    const rect=stage.getBoundingClientRect();
    const pages=[left,right].map((page,j)=>{
      const box=page.getBoundingClientRect();
      const top=box.top-rect.top,h=box.height,w=box.width;
      const [l,r,y,base]=j===0?[.039,.864,.015,.942]:[.057,.767,.032,.936];
      const leftX=w*l,rightX=w*r,width=rightX-leftX;
      const near=dir>0?leftX:rightX,far=dir>0?rightX:leftX;
      const first=top+y*h,last=top+base*h;
      const print=old[j],lip=lips[j];
      print.capture();
      print.wrap.style.inset=top+'px 0 auto';
      print.wrap.style.height=h+'px';
      return f=>{
        const lift=sin(PI*f);
        const tip=lift*width*.115;
        const x=far-dir*width*f;
        const start=x+dir*tip,finish=x-dir*tip;
        print.wrap.style.clipPath=edge(start,finish,y*h,base*h,near);
        print.tint.style.opacity=.077*lift;
        // The rolled edge and cast shadow use one continuous gradient.
        // Its corners lie on the exact same line as the page clipping edge.
        const span=width*lift*.17;
        lip.style.clipPath=poly([[leftX,first],[rightX,first],[rightX,last],[leftX,last]]);
        const a=atan(2*tip/(last-first))*dir;
        const at=stop(rect,dir,a,x,(first+last)/2);
        const stops=[[ -1.68,'transparent'],[-1.02,'#6537176b'],[-1,'#c39461'],[-.97,'#fff1cf'],
          [-.68,'#fff9e8'],[-.35,'#f9e8c8'],[-.06,'#c2986a'],[0,'#875830'],[.025,'#5735188a'],[.76,'transparent']];
        lip.style.background='linear-gradient('+((dir>0?90:270)+a*180/PI)+'deg,'+
          stops.map(([p,color])=>color+' '+(at+p*span)+'px').join(',')+')';
        lip.style.opacity=min(1,8*lift);
      };
    });
    update();
    return {draw(t){const f=.18*t+.82*ease(t);pages.forEach(draw=>draw(f))}};
  }

  function finish(reveal=true){
    if(!active)return;
    const turn=active;
    active=null;
    cancelAnimationFrame(turn.raf);
    turn.stop?.();
    binding.classList.remove('turning');
    if(turn.queued){
      turn.queued.update();
      if(reveal)turn.queued.done();
    }else if(turn.speed<0){
      turn.undo.update();
      if(reveal)(turn.resume||turn.undo.done)();
    }else if(reveal)turn.done();
  }
  function frame(now){
    const page=active;
    const dt=page.last===undefined?0:min(48,max(0,now-page.last));
    page.last=now;
    page.t=clamp(page.t+page.speed*dt/page.duration);
    if(page.t===(page.speed>0?1:0)){
      const next=page.queued;
      page.queued=null;
      finish(!next);
      if(next)begin(next,page.speed<0?page.from:page.to);
      return;
    }
    page.draw(page.t);
    page.raf=requestAnimationFrame(frame);
  }
  function begin(request,from){
    const {dir,update,done,to}=request;
    const resume=bookmark();
    const {draw,refresh}=(compact.matches?stacked:spread)(dir,update);
    const duration=compact.matches?670:870;
    draw(0);
    binding.classList.add('turning');
    active={from,to,dir,done,draw,refresh,duration,resume,t:0,speed:1,
      stop:rustle(duration),raf:requestAnimationFrame(frame)};
  }
  function turn(dir,update,done,from,to){
    if(!dir||document.hidden||reduced.matches){
      finish(false);update();done();return;
    }
    const request={dir,update,done,to};
    if(!active){begin(request,from);return}
    // During a reversal the live page stays underneath the same print.
    // Restore the previous lesson only when the fold has travelled home.
    const page=active;
    if(to===page.from||to===page.to){
      const sign=to===page.from?-1:1;
      page.queued=null;
      if(sign<0)page.undo=request;
      if(sign!==Math.sign(page.speed)){
        page.stop?.();
        page.stop=rustle(page.duration*(sign<0?page.t:1-page.t));
      }
      page.speed=sign;
    }else if(page.speed>0&&dir===page.dir&&page.t<.14){
      // Coalesce early taps while the original page still covers the ink.
      update();
      page.refresh?.();
      page.to=to;page.done=done;page.queued=null;
    }else{
      page.queued=request;
      page.speed=Math.sign(page.speed)*1.8;
    }
  }
  function resized(){
    finish();
    old.forEach(p=>{p.wrap.style.cssText=''});
  }
  window.addEventListener('resize',resized);
  compact.addEventListener('change',resized);
  reduced.addEventListener('change',()=>finish());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finish()});
  return {turn,finish,get target(){return active?.queued?.to??(active?.speed<0?active.from:active?.to)}};
}
