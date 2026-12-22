'use strict';

// Small botanical demonstrations and recipes, in the sketch's own ink.
function sketchDetails(c,pen){
  const {at,stroke,paint,grad,ellipse,wash,clamp,ease,mix,hold,arch,settle,twinkle,sparkle,rise}=pen;
  const {sin,cos,PI}=Math,tau=2*PI;
  const brown='#673c24',leaf='#345d28',gold='#ffb82a',ivory='#fffadb';
  function arc(x,y,r,a,b,color,w){
    const p=new Path2D();p.arc(x,y,r,a,b);stroke(p,color,w);
  }
  function fade(alpha,draw){
    if(alpha<=.002)return;
    c.save();c.globalAlpha*=clamp(alpha);draw();c.restore();
  }
  function pop(t,start,d=.34){
    return ease(t,start,d)+.15*settle(t,start+d,18);
  }
  function pea(x,y,r){
    ellipse(x,y,r,r*.98,grad(x-3,y-r,x+3,y+r,'#dbef64','#8ec12e','#539333'),leaf,1.25);
    ellipse(x-r*.32,y-r*.44,r*.36,r*.14,ivory,null,0,-.48);
  }
  function kernel(x,y,s,a){
    at(x,y,a,s,s,()=>{
      wash('M-6 6Q-12 -4 -7 -9Q-2 -13 7 -9Q12 -6 6 6Q0 12 -6 6Z',grad(-4,-9,3,8,'#fff683','#ffcb21','#ed8a18'),'#aa661d',1.3,()=>{
        stroke('M-5 -6Q-2 -9 3 -7',ivory,2);
        stroke('M-4 3L-1 6M0 3L2 5','#cf771a',.8);
      });
    });
  }
  function seed(x,y,s,a){
    at(x,y,a,s,s,()=>{
      paint('M0 -6C10 8 -10 8 0 -6Z',grad(-2,-2,2,5,ivory,'#ffd366'),'#9f612a',1.15);
      stroke('M-1 0L-1 2','#fffef1',1.4);
    });
  }

  // All reveals are painted in character coordinates, underneath the eyes,
  // mouth and gestures. The printed watercolour stays visible alongside them.
  function sunshine(q,t,k){
    const glow=hold(t,.6,.59,4.64,.64);
    q.wave+=.43*k*sin(t*8);
    q.arms+=.64*glow;
    q.insideBody=()=>at(96,128,-.1,k,k,()=>{
      ellipse(0,0,44,42,grad(-18,-47,16,38,'#ffdf59','#ff9b1c','#f07414'),'#a94813',1.42);
      for(let j=0;j<32;j++){
        const angle=j*tau/32+.11*sin(t*2),d=j%2?3:6;
        at(0,0,angle,1,1,()=>stroke('M0 -40v'+d,j%2?'#ce6017':'#ffed86',1.2));
      }
      for(let j=0;j<14;j++){
        const a=t*.56+j*tau/14;
        const tip=29+(7+3*sin(t*5+j))*glow;
        at(0,0,a,1,.96,()=>paint('M-5 -24L-1 -'+tip+'L5 -24Z','#ffe964','#db7518',1.05));
      }
      const r=28+1.2*sin(t*5);
      ellipse(0,0,r,r*.94,grad(2,-28,-3,28,'#fff68e','#ffda45','#ffbe29'),'#e58719',1.32);
      arc(0,0,22,-2.33,-1.7,ivory,2.6);
      for(let j=0;j<7;j++){
        const a=j*tau/7;
        sparkle(48*cos(a),47*sin(a),(3+2*sin(t*5+j*2))*glow,ivory);
      }
    });
  }
  function openCoat(q,t,k){
    // The hands pull apart with the two edges of the scarlet coat.
    const tug=hold(t,.18,.28,.52,.49);
    q.poseLayer=l=>{if(l.kind==='leafR')l.angle+=.14*k};
    q.peek=tug;q.spread=k;
    q.insideBody=()=>{
      at(112,173,-.11,k,1,()=>{
        ellipse(0,0,58,46,grad(-13,-38,15,48,'#fff1d2','#ffffef','#efd9bc'),'#aa3045',1.65);
        for(let j=0;j<35;j++){
          const a=j*2.4;
          ellipse(52*cos(a),40*sin(a),1.2+j%4,.74,j%3?'#e7c295':'#fffef6',null,0,a);
        }
        arc(2,-3,38,.87,1.86,'#fff',2.9);
      });
      for(const s of [-1,1])at(113+s*51*k,179,s*(.13*k+.058*sin(t*6)),s*(1-.28*k),k,()=>{
        wash('M-15 40C-3 19 5 -12 -19 -52Q26 -37 25 0Q21 31 -15 40Z',
          grad(-12,-37,19,26,'#ff906a','#f4384e','#bc1744'),'#832439',1.54,()=>{
            stroke('M-9 -44Q12 -14 -7 30','#ffaea0',2.66);
            stroke('M-7 -44Q15 -11 -5 32M11 16L9 22M15 13L13 19','#a21b41',1.1);
          });
      });
      twinkle(135,202,t-1.27);twinkle(89,140,t-2.88);
    };
  }
  function tinyTree(q,t,k){
    q.scale-=.07*k;
    q.arms+=.88*k;
    q.flight=arch(t,1.58,.71)+arch(t,3.38,.72);
    q.dy=-3*k;
    q.poseLayer=l=>{
      if(l.kind==='leafL'||l.kind==='leafR'){
        const s=l.kind==='leafL'?-1:1;
        l.dx+=10*s*k;l.dy-=7*k;l.angle+=.1*s*k;
      }
    };
    // Draw the cut stalk from the base upwards and fork at every joint.
    q.costume=()=>fade(k,()=>{
      const branches=[[100,149,100,106,17,0],[100,126,53,94,12,.22],
        [53,94,39,67,8,.46],[53,94,71,62,8,.54],[100,116,144,89,12,.37],
        [144,89,160,74,7,.61],[144,89,136,60,8,.69],[100,106,95,55,10,.48],
        [96,75,115,50,6,.84],[97,82,80,53,6,.76]];
      for(const [x,y,u,v,w,delay] of branches){
        const portion=hold(t,.34+delay,.51,4.91-delay*.5,.54);
        if(!portion)continue;
        const tipX=mix(x,u,portion),tipY=mix(y,v,portion);
        const line='M'+x+' '+y+'Q'+mix(x,tipX,.27)+' '+mix(y,tipY,.71)+' '+tipX+' '+tipY;
        stroke(line,'#376932',w+2);stroke(line,'#aada54',w);stroke(line,'#f7f1a0',w*.37);
        if(w<=8){
          const flick=arch(t,1.03+delay*1.68,.6);
          ellipse(tipX,tipY,4.5+3*flick,5+3*flick,'#c2ea5e',leaf,1.15);
          sparkle(tipX+3,tipY-8,5*flick);
        }
      }
    });
  }
  function sweetHeart(q,t,k){
    const beat=arch(t,1.24,.36)+arch(t,1.72,.4)+arch(t,3,.36)+arch(t,3.47,.4);
    q.stretch+=.047*beat;q.arms+=.7*k;
    q.poseLayer=l=>{if(l.kind==='armL')l.angle+=.56*k+.17*beat};
    q.insideBody=()=>{
      at(99,160,-.35,k,k*.9,()=>{
        wash('M-43 -5C-36 -62 -5 -75 26 -59C46 -48 47 -21 45 6C44 48 21 70 -13 66Q-56 61 -43 -5Z',
          grad(6,-66,2,63,'#ffce68','#ffa627','#eb701a'),'#a9422d',1.72,()=>{
            for(let j=0;j<24;j++){
              const x=39*cos(j*2.39),y=59*sin(j*2.39);
              ellipse(x,y,4,1.27,j%2?'#ffe589':'#da6724',null,0,-.94);
            }
          });
      });
      const size=k*(1+.18*beat);
      at(106,179,-.08,size,size,()=>{
        wash('M0 24C-58 -9 -14 -37 0 -14C14 -38 56 -11 0 24Z',grad(0,-19,1,20,'#ffef80','#ffbd29','#ff9524'),'#cc5818',1.43,()=>{
          stroke('M-19 -9Q-16 -17 -10 -15',ivory,2.86);
        });
        if(beat>0)for(let j=0;j<7;j++){
          const a=j*tau/7;
          sparkle(34*cos(a),29*sin(a),beat*4.5,ivory);
        }
      });
    };
  }
  function hoops(q,t,k){
    const rhythm=sin(t*6.15);
    q.shift+=10*k*rhythm;q.tilt-=.12*rhythm*k;
    q.arms+=.44*k;
    // A cut leek unwinds around the waist. Draw the far halves first.
    q.insideBody=()=>{
      for(let j=0;j<4;j++){
        const u=hold(t,.35+j*.26,.51,4.3+j*.16,.58);
        if(!u)continue;
        const x=87+6*sin(t*6+j*.35),y=209-j*7+4*cos(t*6+j*.65);
        const r=25+(27-7*j)*u;
        at(x,y,.22*cos(t*6+j*.31),u,u*.47,()=>{
          for(const [color,width] of [[leaf,11],[['#75b544','#b4d34d','#d9e66b','#fff6b0'][j],7]]){
            arc(0,0,r,-PI*.19,1.19*PI,color,width);
            if(j<3)arc(0,0,r,1.16*PI,1.29*PI,color,width);
          }
          arc(0,0,r,.45,1.36,ivory,2.8);
          sparkle(r*cos(t*6+j*.32),r*sin(t*6+j*.32),5,ivory);
        });
      }
    };
  }
  function seedHeart(q,t,k){
    q.wave+=.5*k*sin(t*5);q.dy-=5*k;
    q.insideBody=()=>{
      at(101,158,.16,k,k,()=>{
        wash('M-52 5C-42 -28 -25 -28 -20 -52Q-9 -84 25 -72C45 -62 35 -46 50 -6C79 59 -31 81 -52 44Q-59 28 -52 5Z',
          grad(3,-57,-14,54,'#bfd177','#ffefac','#fff3ce','#dcc47b'),'#593467',1.7,()=>{
            stroke('M-43 4Q-54 21 -43 40M38 -11Q51 8 46 25','#fffde0',3.1);
          });
      });
      // Pips roll out of two clusters and trace the lobes of a heart.
      for(let j=0;j<20;j++){
        const a=tau*j/20,s=j<10?1:-1;
        const u=hold(t,.77+.069*j,.82,4.01+.025*j,.54);
        const x=mix(94+s*11+6*cos(j*2.1),101+46*sin(a)**3,u);
        const y=mix(183+8*sin(j*2.1),150-2.78*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)),u);
        seed(x,y,k*(.74+.17*u+.12*sin(t*5+j)),a+u*PI);
      }
    };
  }
  function leafFans(q,t,k){
    q.clap=.9*k;q.tilt+=.1*sin(4*t)*k;
    q.insideBody=()=>{
      for(let j=2;j>=0;j--)for(const s of [-1,1]){
        const u=hold(t,.37+(2-j)*.41,.7,4.16+j*.23,.65);
        const a=.14+.28*j+.06*sin(t*4+j);
        at(101,220,s*a*u,s*u,u*(1+j*.06),()=>{
          wash('M-6 1Q-5 -44 14 -110C42 -79 54 -21 -6 1Z',
            grad(18,-108,6,-5,'#88bf45','#edf19b','#fff8d4'),leaf,1.66,()=>{
              stroke('M3 -8Q25 -48 16 -96M10 -13Q30 -39 22 -80','#83a052',1.22);
              stroke('M15 -18Q30 -32 29 -56','#fffef6',2);
            });
        });
      }
      ellipse(100,208,28*k,16*k,grad(102,191,97,221,'#ffffe6','#d2dfa1'),leaf,1.2);
    };
  }
  function concertina(q,t,k){
    // Keep the cap pink as the lower slices spring apart and nest again.
    const pump=(.53+.47*sin(t*5.6))*k;
    q.stretch+=.1*pump-.037*k;q.wave+=.46*k*sin(t*5.6);q.scale-=.05*k;
    q.insideBody=()=>at(101,176,.034,k,k,()=>{
      ellipse(-2,-1,60,42,grad(1,-43,3,41,'#ed829d','#ffdaca','#fffde6','#fffdf0'),'#b94d66',1.45);
      for(let j=0;j<3;j++){
        const width=39+j*8;
        at(-1,33-j*(6+4*pump),.052*sin(5.6*t+j),1,1,()=>{
          ellipse(0,5,width,12,'#efb3b2','#994452',1.35);
          ellipse(0,0,width,12,grad(3,-15,0,12,'#ffe7c5','#fffef6'),'#c26575',1.33);
          ellipse(0,0,width*.79,8,null,'#ebcf9e',1.1);
          stroke('M-32 -2L-22 1M26 -2L32 0','#f2d9b3',1.1);
        });
      }
    });
  }
  function chambers(q,t,k){
    // The two chambers open in the same order as the magnifier visits them.
    const swing=k*sin(4.8*t);
    q.tilt+=.085*swing;q.arms-=.55*k;
    q.dx=3.4*swing;q.dy=-5*k;
    q.insideBody=()=>at(100,150,-.04,k,k,()=>{
      wash('M0 -55C-30 -69 -67 -43 -62 3Q-53 60 0 57C39 64 69 34 62 -8Q57 -64 0 -55Z',
        grad(-18,-52,6,62,'#ffb45b','#ff8450','#ff7241'),'#a5261d',1.54,()=>{
          for(const side of [-1,1]){
            const u=hold(t,side===1?.89:.55,.53,4.37,.5);
            at(5*side,0,0,side*u,u,()=>{
              wash('M2 -41C24 -65 61 -29 51 12Q42 49 7 46C-2 38 2 22 15 17Q48 11 38 -11C31 -25 0 -24 2 -41Z',
                grad(21,-32,37,39,'#f34e1d','#cc2920','#ff4e1d'),'#a33217',1.32,()=>{
                  stroke('M11 -37Q30 -43 41 -23M15 38Q31 37 43 19','#ffad35',4.1);
                });
              for(let j=0;j<10;j++){
                const a=-1.33+j*.304;
                const s=pop(t,.93+j*.12+(side===1?.36:0),.26);
                seed(45*cos(a)+1.4*sin(t*4+j),36*sin(a),s*.91,a+1.42);
              }
            });
          }
        });
    });
  }
  function onionRings(q,t,k){
    q.poseLayer=l=>{if(l.kind==='shade')l.angle+=.36*k};
    q.insideBody=()=>at(100,167,-.04,k,k,()=>{
      for(const s of [-1,1])at(s*47,11,-s*(.32+.1*sin(t*4)),s,1,()=>{
        wash('M-10 40Q22 13 4 -58Q42 -41 27 6Q20 32 -10 40Z',
          grad(2,-51,17,31,'#fbe094','#d68839','#aa592d'),'#783f22',1.5,()=>{
            stroke('M10 -49Q36 -7 3 27M14 -44Q43 -11 9 22','#ffe397',1.45);
          });
      });
      for(let j=0;j<5;j++){
        const r=61-j*8.5;
        const u=hold(t,.32+j*.27,.56,4.86-j*.15,.49);
        const bounce=u*(1+.044*settle(t,.88+j*.27)+.019*sin(5*t+j));
        at(0,0,.1*sin(t*2+j),bounce,bounce,()=>{
          ellipse(0,0,r,r*.9,grad(-18,-r,14,r,'#fff6b1','#fffde2','#efda8d'),'#ad7133',1.25);
          arc(0,-1,r*.78,-2.54,-1.71,'#fffefa',2.04);
          if(j<4)sparkle((r-3)*cos(t*2+j),(r-3)*.9*sin(t*2+j),3.55,ivory);
        });
      }
    });
  }
  function countPeas(q,t,k){
    // Make space within the actual pod. The original three faces scoot
    // along the seam, then two more roll into the empty spots.
    q.scale-=.075*k;q.tilt+=.09*k*sin(t*3.8);
    const slots=[[80,79],[102,106],[112,138],[100,170],[71,194]];
    const beat=j=>arch(t,1.14+j*.54,.46);
    const size=j=>.63+.12*beat(j);
    q.poseLayer=l=>{
      if(l.kind==='podTop'){l.dy-=17*k;l.dx-=7*k;l.angle-=.21*k}
      if(!l.pea)return;
      const j=Number(l.kind.at(-1))*2;
      const [x,y]=slots[j],bounce=beat(j);
      l.dx+=k*(x-l.px)-8*bounce;l.dy+=k*(y-l.py+18)-5*bounce;
      l.angle+=.24*bounce;
      l.zoom=mix(1,size(j),k);
      l.expression={eye:bounce>.3?'happy':'small',mouth:bounce>.25?'laugh':j===2?'cat':'smile'};
    };
    q.insideBody=()=>{
      for(const j of [1,3]){
        const bounce=beat(j),r=25*size(j)*hold(t,j===1?.72:1.04,.38,4.68,.36);
        const [x,y]=slots[j];
        if(r<.5)continue;
        at(x-9*bounce,y-4*bounce,-.16,r/17,r/17,()=>{
          pea(0,0,17);
          if(bounce>.3)stroke('M-10 -2Q-7 -7 -4 -2M4 -2Q7 -7 10 -2',leaf,2);
          else for(const s of [-1,1])ellipse(s*6,-3,1.93,2.7,leaf);
          stroke('M-3 2Q0 6 3 2',leaf,1.97);
        });
      }
    };
    q.costume=()=>{
      slots.forEach(([x,y],j)=>{
        const u=hold(t,1.14+j*.54,.27,4.48+.08*j,.38);
        if(u<=.01)return;
        at(x-35-7*beat(j),y,-.12,u,u,()=>{
          ellipse(0,0,12,12,'#ffdf6e','#865023',1.22);
          c.font='19px Chewy, Itim, sans-serif';c.textAlign='center';
          c.fillStyle='#533520';c.fillText(j+1,0,6);
        });
      });
    };
  }
  function cornRows(q,t,k){
    q.openHusk=k;
    q.wave+=.54*k*sin(7*t);
    q.insideBody=()=>{
      for(let col=-2;col<=2;col++){
        const delay=1.19+(col+2)*.32;
        for(let row=0;row<4;row++){
          const pop=arch(t,delay+row*.093,.48)+arch(t,3.26-col*.15+row*.12,.53);
          const u=hold(t,delay-.5+.07*row,.31,4.46+.1*row,.46);
          if(!u)continue;
          kernel(99+col*17,198-15.6*row+col*col*.57-8*pop,u*(.84+.23*pop),col*.047+.14*pop);
        }
      }
    };
  }
  // A cut face for the later friends, drawn from the same cutaway palette and
  // shape as the painted plates, so the page and its painting agree.
  function cutFace(q,t,k,o){
    q.arms+=.3*k;
    q.stretch-=.018*k;
    q.insideBody=()=>at(100,170,-.03,k,k,()=>{
      ellipse(0,0,60,54,grad(-26,-48,24,48,...o.skin),o.edge,1.75);
      if(o.rings){
        for(let j=0;j<o.rings;j++){
          ellipse(0,0,48-j*8.6,43-j*7.6,null,o.ringColor,1.4);
        }
      }else{
        ellipse(0,0,46,40,grad(-18,-34,18,34,...o.core),null);
        for(let j=0;j<o.seeds;j++){
          const a=j*tau/o.seeds,r=o.seedR||22;
          const u=pop(t,.9+j*.06,.3);
          seed(cos(a)*r,sin(a)*r*.86,u*.95,a+1.15);
        }
      }
      if(o.florets){
        for(const [fx,fy,fr] of [[-16,-14,17],[14,-16,16],[0,10,17],[20,6,13],[-20,8,14]]){
          ellipse(fx,fy,fr,fr*.9,grad(fx-6,fy-fr,fx+5,fy+fr,o.core[0],o.core[1]),o.edge,1.2);
        }
      }
      if(o.band){
        for(let j=0;j<3;j++){
          const u=pop(t,1.24+j*.22,.4);
          if(!u)continue;
          ellipse(-22+j*22,-30+sin(j*2)*6,12*u,7*u,o.band[0],o.band[1],1,j*.24);
        }
      }
      arc(0,0,44,-2.42,-1.72,ivory,2.4);
    });
  }
  function potatoCutPage(q,t,k){
    cutFace(q,t,k,{skin:['#fdf6e0','#efe0bd','#b08049'],edge:'#6b4a24',rings:5,ringColor:'#d3b98a'});
  }
  function cucumberCutPage(q,t,k){
    cutFace(q,t,k,{skin:['#f6fce0','#dceba6','#6f9c34'],edge:'#2f5719',core:['#f4fcd8','#c6dd8a'],seedR:20,seeds:6,band:['#fffef0','#a8bf63']});
  }
  function cabbageCutPage(q,t,k){
    cutFace(q,t,k,{skin:['#fdfee6','#e6efb6','#8fb843'],edge:'#3a5e1e',rings:5,ringColor:'#b1c97f'});
  }
  function cauliflowerCutPage(q,t,k){
    cutFace(q,t,k,{skin:['#fffefa','#f3e9cd','#bda76c'],edge:'#8a7238',florets:true,core:['#fffdf2','#e2d1a8'],band:['#cfe08c','#5f8b34']});
  }
  function pumpkinCut(q,t,k){
    cutFace(q,t,k,{skin:['#ffd88a','#f0a13a','#b55310'],edge:'#7a3c10',rings:4,ringColor:'#c9772a'});
  }
  function beetrootCut(q,t,k){
    cutFace(q,t,k,{skin:['#f2a7bc','#c44361','#5b1730'],edge:'#481027',rings:5,ringColor:'#8c2140'});
  }
  function okraCut(q,t,k){
    q.arms+=.26*k;
    q.insideBody=()=>at(100,170,0,k,k,()=>{
      const star=new Path2D();
      for(let j=0;j<10;j++){
        const a=j*tau/10-.3,r=j%2?30:44;
        const px=cos(a)*r,py=sin(a)*r*.96;
        j?star.lineTo(px,py):star.moveTo(px,py);
      }
      star.closePath();
      paint(star,grad(-26,-30,24,30,'#f4fad6','#d8e8a2','#a9c463'),'#2c5219',1.8);
      for(let j=0;j<10;j++){
        const a=j*tau/10,d=11+(j%2)*9;
        const u=pop(t,.98+j*.06,.3);
        ellipse(cos(a)*d,sin(a)*d*.9,4*u,4.6*u,'#fdfef0','#6f8f35',.95,a);
      }
      ellipse(0,0,5.4,4.8,'#f6fbe0','#6f8f35',1);
    });
  }
  function gourdCut(q,t,k){
    cutFace(q,t,k,{skin:['#fdfef4','#e2ecbe','#8aa866'],edge:'#476b38',rings:3,ringColor:'#a9c083',band:['#fdfef0','#a58b52']});
  }
  function spinachCutPage(q,t,k){
    cutFace(q,t,k,{skin:['#e8f3b6','#b4d873','#4d7f2b'],edge:'#2f5719',rings:4,ringColor:'#86ad48'});
  }
  function drumstickCutPage(q,t,k){
    cutFace(q,t,k,{skin:['#f3f9d9','#cfe18f','#6f9c3d'],edge:'#3f6a23',core:['#fbfde8','#e3ecb7'],seedR:16,seeds:3,band:['#f2f6d8','#a9a06a']});
  }
  function chilliCutPage(q,t,k){
    cutFace(q,t,k,{skin:['#e2f5a0','#a1cf53','#3f7a24'],edge:'#2c5717',core:['#f8fddc','#d6e8a4'],seedR:14,seeds:5,band:['#fffcd8','#cfd08a']});
  }
  function bitterGourdCutPage(q,t,k){
    cutFace(q,t,k,{skin:['#e9f4b8','#b2d373','#4b7f2c'],edge:'#2f5719',core:['#f7fce4','#d3e6a0'],seedR:18,seeds:6,band:['#f6f8e0','#a9a970']});
  }
  const reveals=[sunshine,openCoat,tinyTree,sweetHeart,hoops,seedHeart,
    leafFans,concertina,chambers,onionRings,countPeas,cornRows,
    potatoCutPage,cucumberCutPage,cabbageCutPage,cauliflowerCutPage,
    pumpkinCut,beetrootCut,okraCut,gourdCut,
    spinachCutPage,drumstickCutPage,chilliCutPage,bitterGourdCutPage];
  function inside(q,t,i){
    const k=hold(t,.28,.73,4.77,.73);
    const surprise=arch(t,.61,.71),nod=arch(t,3.13,.53);
    const sway=k*sin(3.9*t+.58*i);
    q.shift=3*sway;q.tilt=.052*sway;
    q.scale-=.026*k;
    q.frond=.13*settle(t,1.04)+.064*sway;
    q.stretch=-.082*arch(t,.05,.41)+.038*surprise-.025*nod;
    q.arms=.18*k;q.wave=.16*sway;q.kick=.14*sway;
    q.dy=2.3*k;q.dx=2*sway;
    q.face={eye:t<.39?'squeeze':surprise>.2?'startled':nod>.35?'happy':t>4.98?'wink':'round',
      mouth:surprise>.23?'oh':t<.5?'little':t<2.62?'smile':'laugh',raise:2*surprise};
    if(k>.001)reveals[i](q,t,k);
    rise(q,t,5.36,i===2?8:14);
    q.front=()=>{
      twinkle(-76,-95,t-.87);twinkle(78,-159,t-1.04);
      twinkle(68,-79,t-4.85);
    };
  }
  // Local anchors keep the hat brim on the head and clear of the eyes.
  const cooks=[
    [110,91,.19,1.06],[111,127,.16,1.13],[76,64,-.18,1.13],
    [88,102,-.19,1.09],[93,116,-.18,1.02],[114,95,.12,1.14],
    [101,116,-.13,1.08],[108,114,.12,1.08],[86,97,-.22,1.16],
    [96,108,-.2,1.15],[86,69,-.16,1.08],[102,75,.15,1.13],
    [101,118,-.1,1.08],[101,82,.06,1.1],[100,104,-.06,1.12],[101,102,.04,1.12],
    [101,86,-.04,1.1],[101,86,-.03,1.08],[101,62,.02,1.08],[101,66,.03,1.09],
    [101,80,-.02,1.06],[101,70,.02,1.1],[101,86,-.03,1.04],[101,82,.03,1.08]
  ];
  function chefHat(i,t,wobble=0){
    const [x,y,a,scale]=cooks[i],s=ease(t,.02,.42)*(1+.069*settle(t,.44))*scale;
    if(s<.02)return;
    const toss=arch(t,.94,.73),bounce=settle(t,1.67);
    const edge='#754532',height=Math.min(36,y-39);
    at(x+7*toss,y-height*toss+3*bounce,a-.34*toss+.11*bounce+wobble,
       s*(1+.05*bounce),s*(1-.087*bounce),()=>{
      wash('M-26 -10L-28 -26C-58 -32 -46 -66 -24 -59C-17 -80 17 -78 23 -60C46 -65 55 -34 29 -26L26 -10Z',
        grad(-14,-65,3,-14,'#fffefa','#fff8df','#e8cca4'),edge,2,()=>{
          stroke('M-25 -54Q-26 -47 -22 -43M20 -55Q16 -52 17 -44M-29 -27Q-34 -34 -32 -36M28 -26Q31 -27 33 -35','#b9865f',1.3);
          stroke('M-16 -30L-11 -14M-7 -35L-4 -16M9 -31L6 -14M18 -28L14 -17','#bd966a',1.5);
          stroke('M-35 -38Q-38 -49 -29 -51M-13 -60Q-8 -69 4 -67','#fff',3.8);
        });
      wash('M-28 -16Q-4 -21 28 -17L27 1Q1 5 -27 1Z',grad(-17,-15,12,5,'#fffdf2','#f8dfb4'),edge,2,()=>{
        stroke('M-28 -4Q-7 0 29 -4','#d16a3d',2.2);
        stroke('M-23 -12Q-7 -14 16 -12','#fff',2.5);
      });
    });
  }
  // Toss the toque, catch it on the head, then blow a chef's kiss.
  // It stays on during narration, the solo and the continuous dance.
  function cook(q,t,i){
    const k=q.weight,side=i%2?-1:1;
    const toss=arch(t,.94,.73),catchHat=settle(t,1.67),proud=hold(t,1.79,.38,2.26,.46);
    const kiss=hold(t,2.38,.37,3.01,.26);
    const skip=rise(q,t,3.62,i===2||i===7?12:19);
    q.scale-=.105*k;
    q.shift=-7*kiss+side*6*k*sin(4*t);
    q.dx=3.6*kiss+1.75*sin(t*4);q.dy=-3.8*toss+1.4*catchHat;
    q.tilt+=side*(.094*sin(4*t)*k-.17*proud)+.126*kiss;
    q.frond+=.18*catchHat-.19*toss+.1*proud;
    q.stretch+=.043*toss-.087*catchHat-.059*kiss;
    q.arms+=.46*proud-.23*kiss+.25*toss;
    q.wave+=.39*k*sin(9*t);q.clap=.42*kiss;
    q.face={eye:kiss>.38?'rest':toss>.34?'startled':proud>.4?'leftWink':t>3.05?'happy':'round',
      mouth:kiss>.32?'kiss':toss>.3?'oh':t>3?'laugh':'smile',raise:2*toss,track:true};
    q.costume=()=>chefHat(i,t,-.08*q.tilt+.06*skip);
    q.front=mouth=>{
      if(!mouth)return;
      const point=c.getTransform().inverse().multiply(mouth);
      for(let j=0;j<3;j++){
        const u=clamp((t-2.78-j*.155)/1.13);
        if(!u||u===1)continue;
        const r=hold(u,0,.21,.65,.35)*(j===1?1.32:.86);
        const x=mix(point.e+10,64+j*16,1-(1-u)**2);
        const y=mix(point.f,point.f-90+j*19,u)-12*sin(PI*u);
        at(x,y,.28*sin(u*5+j),r,r,()=>{
          wash('M0 11C-29 -8 -8 -20 0 -8C11 -20 26 -5 0 11Z',
            grad(-6,-11,4,11,'#ff9852','#ef4841','#bf2334'),'#8b302b',1.33,()=>{
              stroke('M-10 -4Q-10 -8 -6 -8','#ffefb3',2.2);
            });
        });
      }
      twinkle(-84,-143,t-1.47);twinkle(74,-163,t-1.68);
      twinkle(80,-155,t-3.82);twinkle(-64,-69,t-3.92);
    };
  }
  function score(topic,i){
    if(topic===4)return [[.4,72],[.94,76],[1.24,81],[1.67,76],[2.89,79],[3.06,81],[3.25,84],[3.7,88]];
    if(i===10)return [72,74,76,79,84].map((pitch,j)=>[1.14+j*.54,pitch]);
    if(i===9||i===4||i===11)return [69,72,76,79,81].map((pitch,j)=>[1.35+j*.32,pitch]);
    return [[.38,76],[1.17,79],[1.98,84],[3.36,81],[4.89,76]];
  }
  return {inside,cook,score,chefHat};
}
