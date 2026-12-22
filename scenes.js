'use strict';
// All cues use the same ground line (y = 0), in the actor's drawing units.
// Each one choreographs the body, props and notes on the same clock.
function sketchScenes(c,pen){
  const {at,stroke,paint,grad,ellipse,wash,clamp,ease,mix,hold,arch,settle}=pen;
  const {sin,cos,PI}=Math,turn=2*PI;
  const ink='#54321e',green='#36592b',cream='#fff8d9',gold='#ffc333';
  const none=()=>{};
  const details=sketchDetails(c,{...pen,twinkle,sparkle,rise});
  const duration=topic=>topic===0?3.14:topic===1?6.2:topic===4?5.1:3.35;
  function frame(topic,t,i){
    const q={
      weight:hold(t,0,.26,duration(topic)-.49,.46),scale:1,face:{eye:'round',mouth:'smile'},
      shift:0,lift:0,tilt:0,kick:0,stretch:0,wave:0,clap:0,frond:0,arms:0,
      dx:0,dy:0,behind:none,front:none
    };
    [grow,details.inside,help,taste,details.cook][topic](q,t,i);
    return q;
  }
  function sparkle(x,y,r,fill=gold){
    if(r<.2)return;
    at(x,y,.1,r/9,r/9,()=>{
      paint('M0 -11Q1 -2 8 0Q1 1 0 11Q-2 2 -8 0Q-1 -2 0 -11Z',fill,'#85511b',1.15);
      stroke('M-2 0L0 -3',cream,1.5);
    });
  }
  function twinkle(x,y,t){
    for(let j=0;j<3;j++){
      const r=arch(t,.14*j,.74);
      sparkle(x+18*cos(j*2)*r,y+20*sin(j*2)*r-12*t,(8-j)*r);
    }
  }
  function dotLeaf(x,y,s,a){
    at(x,y,a,s,s,()=>{
      wash('M0 0Q-22 -9 -9 -31Q10 -18 0 0Z',grad(-4,-30,0,0,'#d3dd45','#75a534'),green,1.4,()=>{
        stroke('M0 -1Q-7 -14 -8 -24M-4 -9L-10 -12M-6 -15L-3 -20',green,1);
      });
    });
  }
  function rise(q,t,atTime,height){
    const air=arch(t,atTime,.55),land=settle(t,atTime+.56);
    q.lift+=height*air;
    q.stretch+=.034*air-.074*arch(t,atTime-.2,.22)-.065*land;
    q.frond+=.19*land-.13*air;
    q.kick+=.67*air;q.arms+=.42*air;
    q.wave+=.35*air;
    return air;
  }
  function mound(k,t,roots){
    at(0,1,0,k,k,()=>{
      wash('M-77 0Q-71 -6 -65 -4Q-57 -15 -46 -9Q-37 -14 -29 -10Q-16 -5 1 -7Q20 -4 35 -9Q47 -18 55 -9Q64 -10 68 -4Q76 -4 77 2Q64 7 43 7Q35 12 27 9Q-4 13 -23 8Q-42 11 -51 6Q-65 8 -77 0Z',grad(0,-10,3,9,'#9b572f','#c18243','#e6aa60'),'#754627',1.1,()=>{
        for(let j=0;j<37;j++){
          const x=66*sin(j*81),y=6*cos(j*33);
          ellipse(x,y,1+j%4,.6+j%2,j%2?'#67391680':'#ffd37f99',null,0,x);
        }
      });
      for(const s of [-1,1]){
        dotLeaf(52*s,-6,.45*s,.86*s+.08*sin(8*t));
        dotLeaf(52*s,-5,-s*.5,-.22*s);
      }
    });
    if(roots)for(let j=0;j<14;j++){
      const u=clamp((t-.81-(j%4)*.06)/(.66+.12*(j%3)));
      if(u===0||u===1)continue;
      const s=j%2?1:-1;
      ellipse(s*(19+7*(j%6)+48*u),-4-(40+5*j)*4*u*(1-u),1+j%4,1+j%3,'#ce8c51','#84512c',.82,u*8+j);
    }
  }
  // The lesson page shows germination. Here we meet the fully drawn
  // character in its garden, with its own leaves, arms and feet in motion.
  function grow(q,t,i){
    const root=[0,1,3,7,9,12,17].includes(i),hanging=[5,8,10,19,23,24,25,27].includes(i);
    const greet=hold(t,1.3,.52,2.42,.49);
    q.frond=.095*greet*sin(t*7);
    q.wave=.39*greet*sin((t-1.35)*10);
    q.arms=.32*greet;q.clap=.41*greet;
    q.face={eye:t<.96?'squeeze':t<1.52?'startled':t<2.2?'happy':'wink',
      mouth:t<.96?'little':t<1.52?'oh':'laugh'};
    if(hanging){
      // Keep the stem attached while the fruit swings. Let it fall with
      // increasing speed and take the weight on bent knees at touchdown.
      const hang=1-ease(t,.83,.56),drop=ease(t,.78,.54);
      const sway=sin(4.6*t-.74)*(1-drop),spring=settle(t,1.32,15);
      q.tilt=.19*sway-.04*greet;q.shift=17*sway;
      q.scale=1-.23*(1-drop);
      q.lift=(i===10?66:61)*(1-drop**2)+11*Math.max(0,spring);
      q.stretch=.045*arch(t,.93,.39)-.1*spring;
      q.kick=.32*arch(t,.8,.56);q.frond+=.21*spring;
      q.face.eye=t<.87?'round':t<1.31?'startled':t<1.55?'squeeze':'happy';
      q.dy=-2*hang;
      if(hang>0){
        let stem;
        q.reach=project=>{stem=project(...(i===10?[70,66]:i===5?[114,68]:[98,89]))};
        q.behind=()=>at(0,-237*(1-hang),0,hang,hang,()=>{
          const x=i===10?-29:i===5?21:3;
          const end=mix(x,stem[0],hang),tip=stem[1];
          const d='M-97 -226Q-70 -254 '+x+' -240T100 -238 M'+x+' -240Q'+(end-12)+' -222 '+end+' '+tip;
          stroke(d,green,7);stroke(d,'#98b83e',3.5);
          for(const s of [-1,1]){
            dotLeaf(67*s,-239,1.22*s,2.16*s+sway*.12);
            dotLeaf(49*s,-240,-s,2.98*s);
          }
          stroke('M49 -240C39 -216 83 -202 85 -223C86 -236 63 -237 71 -222',green,2.3);
        });
      }
      q.front=()=>twinkle(63,-179,t-1.36);
      return;
    }
    const emerge=ease(t,0,root?1.18:1.32),buried=1-emerge;
    const depth=[167,147,166,142,148,0,127,165,0,145,0,158,
      150,140,140,145,0,160,140,0,150,146,140,0,0,0,112,0][i];
    const shake=sin(t*11)*buried,leave=1-ease(t,1.62,.74);
    q.clip=true;
    q.lift=-depth*buried;
    q.tilt=.11*shake+.044*greet;
    q.frond+=-.19*shake;q.stretch=.033*buried;
    if(root){
      rise(q,t,1.07,i===0?13:22);
      q.behind=()=>ellipse(0,0,66*leave,9*leave,'#734228');
      q.front=()=>mound(leave,t,true);
    }else{
      // Fold the surrounding leaves outwards from their base as the
      // crown, bulb or ear comes into view.
      const open=ease(t,.22,1.25);
      rise(q,t,1.26,11);
      q.front=()=>{
        for(const s of [-1,1])at(s*6,1,s*(.12+.69*open),s*leave,leave,()=>{
          const slim=i===11||i===4;
          const d=slim?'M-4 0Q-19 -52 32 -134Q54 -28 -4 0Z':'M-4 0Q-38 -74 56 -91Q76 -19 -4 0Z';
          wash(d,grad(22,-96,0,2,'#d0df55','#86b937','#448336'),green,1.76,()=>{
            stroke(slim?'M-2 -2Q16 -40 31 -122M4 -7Q29 -60 31 -94':'M-2 -4Q17 -47 52 -86M8 -26L4 -50M19 -43L42 -52',green,1.3);
            stroke('M5 -8Q28 -24 37 -40','#d6ec76',2);
          });
        });
      };
    }
  }
  // Miniature botanical studies. The same piece can be magnified, tasted
  // or tossed into the bowl. Each has its own peel, rings, pips or florets.
  function slice(i,x,y,r,angle=0){
    if(r<=.05)return;
    if(i>=12){
      at(x,y,angle,r/34,r/34,()=>veggieArt.cut(c,i,1));
      return;
    }
    at(x,y,angle,r/29,r/29,()=>{
      function disk(rad,top,bottom,edge,w=1.65){
        return ellipse(0,0,rad,rad*.96,grad(-7,-25,6,25,top,bottom),edge,w);
      }
      function radial(n,fn){
        for(let j=0;j<n;j++)at(0,0,turn*j/n,1,1,()=>fn(j));
      }
      switch(i){
        case 0:
          disk(28,'#ffbd35','#fd7819','#9c4214',2);
          radial(23,j=>{
            stroke('M0 -25L1 -'+(12+5*sin(j*6.8)),j%2?'#ffe26c':'#d06519',1.2);
          });
          disk(12,'#ffeb70','#ffb831','#e07416');
          disk(7,'#ffbd28','#ffcc44','#ffef90',1);
          break;
        case 1:case 7:
          disk(28,'#fffef5','#fee8c6',i===1?'#c62442':'#d6728a',3.6);
          radial(15,()=>stroke('M-1 -24Q0 -16 2 -15','#efbcac',1));
          disk(12,cream,'#fff4d5','#f2ddbd',1);
          break;
        case 2:
          wash('M-9 27L-8 8L-24 -8L-18 -12L-4 -3L-5 -19H4L6 -4L21 -13L25 -5L10 6L8 27Z',
            grad(0,-7,0,25,'#9ec846','#e9f4ad'),green,1.9,()=>{
              stroke('M-4 23L-3 7L-18 -6M3 21L4 4L17 -7','#83a133',1);
            });
          for(const [u,v] of [[-18,-10],[18,-11],[-10,-18],[6,-20],[0,-10]]){
            ellipse(u,v,10,9,grad(u-6,v-6,u+6,v+6,'#a4d451','#367433'),green,1.65);
            for(let j=0;j<10;j++)ellipse(u+7*cos(j*8),v+5*sin(j*5),1.55,1.2,'#c3ed58',green,.4);
          }
          return;
        case 3:
          disk(27,'#ffd456','#ff9326','#a93c36',5);
          radial(14,()=>stroke('M2 -23L3 -19','#ffe29d',1.4));
          break;
        case 4:case 9:
          for(let j=0;j<6;j++)disk(28-j*4.7,cream,i===4?'#cde46e':'#f7dfb8',i===4?'#78983c':j?'#ca9864':'#8f4c1a',j?1.3:2.5);
          break;
        case 5:
          disk(27,'#fffde2','#f8df94','#63375f',5.5);
          for(const s of [-1,1])for(let j=0;j<9;j++){
            ellipse(s*(10+4*sin(j*.72)),j*3.4-13,1.45,2,'#e8bc6d','#ac7734',.8,s*.64);
          }
          break;
        case 6:
          for(let j=0;j<4;j++)at(0,6*j,0,1-j*.21,1-j*.21,()=>{
            paint('M-22 -23Q-8 -12 0 -12Q15 -13 21 -24Q43 18 0 27Q-39 24 -22 -23Z',grad(2,-18,0,26,'#c9dd71','#ffffdc'),'#7a9e41',2);
            stroke('M-17 -19L-14 -10M15 -18L12 -9','#a2b650',1.7);
          });
          return;
        case 8:
          disk(28,'#ffad51','#f45432','#a73520',2.8);
          radial(3,()=>{
            paint('M-16 -15Q0 -31 17 -16Q9 0 1 -4Q-8 0 -16 -15Z','#d83d29','#ffca69',1.65);
            for(let j=0;j<5;j++)ellipse(j*5-10,-13-3*sin(j*.78),1.5,2.6,'#ffe792','#b84a12',.8,j*.36-.8);
          });
          break;
        case 10:
          for(const [u,v] of [[-13,11],[12,12],[0,-12]]){
            ellipse(u,v,15,15,grad(u-10,v-12,u+5,v+9,'#dafa61','#58a234'),green,1.7);
            ellipse(u-5,v-6,4,2,'#f1ffa1',null,0,-.43);
          }
          return;
        case 11:
          disk(18,'#fffad0','#ffd560','#ba7b33');
          radial(10,()=>{
            wash('M-5 -14Q-12 -27 -4 -30Q5 -33 8 -27L5 -14Z',grad(2,-28,0,-16,'#fff56b','#ffa51e'),'#ba7615',1.7,()=>{
              stroke('M-4 -26Q0 -30 4 -27',cream,1.65);
            });
          });
          return;
        case 12:
          disk(27,'#ffd88a','#df7c16','#9c4214',3.4);
          radial(9,()=>stroke('M0 -22Q2 -16 4 -14','#fff0c2',1.3));
          disk(15,'#fff3cf','#f0cf92','#b98a3e',1.2);
          for(let j=0;j<6;j++)ellipse(-12+j*5,-4+sin(j*1.7)*6,2.8,4.6,'#fffdf0','#a9762e',.8,j*.3);
          return;
        case 13:
          disk(28,'#cfe08a','#8fbb3d','#2c5219',4);
          radial(8,()=>stroke('M-1 -24L1 -20','#4d7a2a',1.1));
          disk(22,'#f4fad6','#d8e8a2','#6f8f35',1.5);
          for(let j=0;j<10;j++){
            const a=j*2*PI/10;
            ellipse(cos(a)*10,sin(a)*10,2.5,3.4,'#fffef0','#a8bf63',.8,a);
          }
          return;
        case 14:
          for(let j=0;j<4;j++)disk(28-j*5,cream,'#f4fad6','#9fb87c',j?1.4:2.4);
          disk(9,'#fdfef4','#a58b52',1.1);
          for(let j=0;j<8;j++){
            const a=j*2*PI/8;
            ellipse(cos(a)*16,sin(a)*15,4,5.4,'#fffdf0','#a58b52',.9,a+.4);
          }
          return;
        case 16:
          disk(28,'#ffd88a','#df7c16','#8a4a12',3.4);
          radial(10,()=>stroke('M0 -26Q2 -18 4 -16','#c9772a',1.2));
          disk(17,'#fff0c2','#f0cf92','#b98a3e',1.3);
          for(let j=0;j<7;j++)ellipse(-14+j*5,-4+sin(j*1.7)*7,3.4,5.6,'#fffdf0','#a9762e',.9,.3+j*.2);
          return;
        case 17:
          disk(30,'#c44361','#7d1c39','#481027',3.2);
          disk(24,null,null,'#8c2140',1.9);
          disk(17,null,null,'#e07a93',1.5);
          disk(10,null,null,'#fbe6ec',1.2);
          disk(4,'#fdf2f5','#c44361',1);
          return;
        case 18: {
          const star=new Path2D();
          for(let j=0;j<10;j++){
            const a=j*2*PI/10-.3,r=j%2?16:30;
            const px=cos(a)*r,py=sin(a)*r*.96;
            j?star.lineTo(px,py):star.moveTo(px,py);
          }
          star.closePath();
          paint(star,grad(-18,-20,16,20,'#f4fad6','#d8e8a2','#a9c463'),'#2c5219',1.8);
          for(let j=0;j<8;j++){
            const a=j*2*PI/8,d=8+(j%2)*7;
            ellipse(cos(a)*d,sin(a)*d*.9,3,3.4,'#fdfef0','#6f8f35',.9,a);
          }
          ellipse(0,0,3.6,3.2,'#f6fbe0','#6f8f35',.9);
          return;
        }
        case 20:
          disk(26,'#d9ea9c','#7fae47','#2c571a',3);
          radial(8,()=>stroke('M0 -21Q1 -14 2 -12','#3f6a23',1.2));
          disk(17,'#f2f9d4','#c2dd8b','#5f8f3a',1.4);
          for(let j=0;j<6;j++){
            const a=j*2*PI/6;
            ellipse(cos(a)*8,sin(a)*8,2.6,3.4,'#eef8cf','#5f8f3a',.8,a);
          }
          return;
        case 21:
          disk(26,'#d6e88f','#6f9c35','#2b4f14',3.2);
          radial(9,()=>stroke('M0 -22Q2 -16 3 -14','#ffefb8',1.2));
          disk(18,'#f6fce0','#d6e7a0','#5f8a34',1.3);
          for(let j=0;j<4;j++)ellipse(-9+j*6,-3+sin(j*1.7)*4,2.4,3.8,'#fffef0','#a8bf63',.8,j*.4);
          return;
        case 22:
          disk(24,'#cfe98f','#58a02a','#1f4710',3.2);
          disk(16,'#f1fbd2','#cfe98f',1.3);
          for(let j=0;j<6;j++){
            const a=j*2*PI/6;
            ellipse(cos(a)*8,sin(a)*7.2,2.2,3,'#eef6cc','#6a9638',.8,a);
          }
          disk(3.6,'#f4fad9','#6a9638',.9);
          return;
        case 23:
          disk(28,'#e4f1aa','#8fbb4d','#2b4d16',3.4);
          for(let j=0;j<8;j++){
            const a=j*2*PI/8;
            ellipse(cos(a)*20,sin(a)*19,4.6,4,'#d3e79c','#4d7e2c',1,a);
          }
          disk(18,'#f7fce4','#d3e6a0','#5f8a3a',1.3);
          for(let j=0;j<6;j++){
            const a=j*2*PI/6;
            ellipse(cos(a)*8,sin(a)*7.4,2.8,3.4,'#eef8cf','#6d9a3d',.85,a);
          }
          return;
        case 19:
          disk(30,'#fdfef4','#9fb87c','#476b38',2.8);
          disk(24,null,null,'#c6d8a4',1.4);
          for(let j=0;j<9;j++){
            const a=j*2*PI/9,d=12+(j%2)*5;
            ellipse(cos(a)*d,sin(a)*d*.9,3.2,4.6,'#fffdf0','#a58b52',.9,a+.4);
          }
          disk(6,'#f6fbe4','#9fb87c',1);
          return;
      }
      stroke('M-22 -9Q-17 -20 -7 -23M-3 -24L1 -24','#fffbd898',2);
    });
  }
  function help(q,t,i){
    [night,mend,shield,skip,tummy,strong][library[i].help](q,t,i);
  }
  function night(q,t){
    const k=q.weight,u=ease(t,.24,2.58);
    const x=-85+175*u,y=-110-20*sin(8*t)+59*sin(PI*u);
    q.tilt=k*(u-.5)*.42;q.shift=k*7*sin(t*3);q.scale-=.12*k;
    q.dx=x*.066;q.dy=(y+101)*.087;
    q.wave=k*.23*sin(t*12);q.arms=k*.28*cos(5*t);q.kick=k*.34;
    q.face={eye:t>2.63?'leftWink':'startled',mouth:t>2.2?'laugh':'oh',brows:true,raise:1+k*2};
    q.behind=()=>{
      at(0,-125,0,k,k,()=>{
        const g=c.createRadialGradient(0,0,56,0,0,121);
        g.addColorStop(0,'#294565f5');g.addColorStop(.66,'#426199ad');g.addColorStop(1,'#5c7cb000');
        ellipse(0,0,122,122,g);
        paint('M-67 -84Q-73 -59 -45 -62Q-55 -46 -71 -56Q-89 -71 -67 -84Z','#ffe575','#925b20',1.45);
        for(let j=0;j<23;j++)sparkle(96*sin(j*2.21),80*cos(j*5),2.5+1.6*sin(t*5+j),cream);
      });
    };
    q.front=()=>{
      at(x,y,.23*sin(t*10),k,k,()=>{
        const light=c.createRadialGradient(0,0,3,0,0,31);
        light.addColorStop(0,'#fff990');light.addColorStop(1,'#ffe32c00');
        ellipse(0,0,31,31,light);
        ellipse(0,0,8,6,'#fbff69',ink,1.3);
        ellipse(3,-6,6,3,'#594331',ink);
        ellipse(6,-9,4,4,ink);
        ellipse(7,-10,1.3,1.3,cream);
        for(const s of [-1,1])ellipse(s*7,-11,8,3.4,'#f5ffefdb',ink,1,s*(.77+.4*sin(t*34)));
        stroke('M-4 0L-3 -2M0 -3L1 -3','#fff',1.9);
      });
      for(let j=0;j<3;j++)sparkle(x-14-j*7,y+10*sin(t*6-j),k*(4-j),cream);
    };
  }
  function mend(q,t){
    const k=q.weight,done=ease(t,1.32,.29);
    q.shift=-16*k;q.tilt=k*(.115-.18*arch(t,1.3,.53));
    q.scale-=.09*k;q.dx=4;q.dy=2;
    q.arms=k*.28;q.wave=done*k*.46*sin(t*16);
    q.face=done>.4?{eye:'happy',mouth:'laugh'}:{eye:'round',mouth:'oh',brows:'curious'};
    rise(q,t,1.78,13);
    q.front=()=>{
      const p=hold(t,.18,.53,2.63,.42),b=hold(t,.61,.74,2.63,.42);
      at(64,-87+5*sin(6*t),.09,k,k,()=>{
        for(const s of [-1,1]){
          const h=s<0?p:b;
          at(32*s*(1-h),-17*(1-h),s*.76,h,h,()=>{
            wash('M-40 0Q-40 -13 -29 -13H28Q41 -13 41 0Q41 13 30 13H-30Q-40 12 -40 0Z',grad(-4,-11,3,14,'#ffe5ae','#efa462'),'#87512c',1.8,()=>{
              for(const a of [-1,1])for(let j=0;j<3;j++)for(let n=-1;n<=1;n++)ellipse((18+6*j)*a,n*5,1.1,1.1,'#b9773f');
              paint('M-13 -10L13 -10L13 10H-13Z','#fff3d4','#bd6e3e',1.1);
            });
          });
        }
        at(0,0,.01,done*(1+.21*sin(12*t)),done*(1+.21*sin(12*t)),()=>{
          paint('M0 12C-27 -6 -9 -18 0 -8C8 -18 28 -7 0 12Z','#ed5449','#9c3726',1.6);
          stroke('M-10 -5Q-9 -8 -6 -8','#ffccaa',2);
        });
      });
      twinkle(88,-135,t-1.4);
    };
  }
  function shield(q,t){
    const k=q.weight,hit=arch(t,.85,.28)+arch(t,1.8,.28);
    q.tilt=k*(.085-.26*hit);q.frond=.25*hit;q.shift=-24*k;
    q.scale-=.09*k;q.dx=4;q.dy=-2;q.arms=.48*k;q.wave=-.3*k;
    q.stretch=-.066*hit;
    q.face={eye:hit>.42?'squeeze':'round',mouth:t>2.24?'laugh':'smirk',brows:true};
    q.front=()=>{
      at(54-7*hit,-68+3*sin(t*5),-.08+.21*hit,k,k,()=>{
        wash('M0 -41Q18 -30 35 -29C36 4 28 22 0 40Q-37 20 -35 -29Q-14 -31 0 -41Z',grad(-20,-15,26,30,'#fff398','#fec238','#b17526'),ink,2,()=>{
          paint('M0 -34Q14 -25 29 -24Q29 14 0 32Q-29 13 -29 -24Q-12 -26 0 -34Z',grad(-19,-24,18,9,'#acd354','#308257'),green,1.5);
          paint('M0 -23L6 -9L21 -8L10 3L13 18L0 10L-13 17L-11 3L-21 -8L-6 -10Z','#ffdc46','#704616',1.5);
          stroke('M-30 -26Q-14 -28 0 -36M-30 -20L-29 -12',cream,1.45);
        });
      });
      for(let j=0;j<2;j++){
        const u=(t-.17-j*.95)/1.44;
        if(u<0||u>1)continue;
        const x=87+28*Math.abs(u*2-1),y=-72-13*j-66*Math.abs(u*2-1);
        const s=hold(u,0,.22,.73,.24)*.91;
        at(x,y,-.12+8*Math.max(0,u-.5),s,s,()=>{
          for(let n=0;n<8;n++)at(0,0,n*PI/4,1,1,()=>{
            stroke('M0 -8L0 -14','#355566',2);
            ellipse(0,-14,2,2,'#65b6c7','#355566',1);
          });
          ellipse(0,0,11,11,'#6fb4c4','#355566',1.65);
          stroke('M-5 -3L-3 -1M4 -3L2 -1M-3 5Q0 1 3 5','#213d4b',1.85);
        });
      }
      twinkle(84,-88,t-.94);twinkle(77,-108,t-1.88);
    };
  }
  function skip(q,t,i){
    q.rope=true;
    const k=q.weight,phase=(t-.28)*turn/.75;
    const airborne=Math.max(0,-cos(phase))*k;
    q.scale-=.19*k;q.lift=39*airborne;q.tilt=.1*k*sin(phase*.5);
    q.kick=.73*airborne;q.stretch=.06*airborne-.073*arch((t+.29)%.75,0,.26)*k;
    q.wave=.25*k*sin(phase);q.arms=.53*k*cos(phase);q.frond=.17*k*sin(phase-1.3);
    q.face={eye:airborne>.3?'happy':'round',mouth:'laugh'};
    const hands=[-1,1].map(s=>[s*71*k,-(93+q.lift+5*sin(phase))*k]);
    q.reach=project=>{
      c.save();c.globalAlpha=k;
      for(const j of [0,1]){
        const s=j*2-1;
        const [x,y]=project(s<0?60:140,i===3?153:164);
        const [X,Y]=hands[j];
        const curve=new Path2D();
        curve.moveTo(x,y);
        curve.quadraticCurveTo(X+3*s,Y+26,X,Y);
        stroke(curve,i===3?'#802439':green,14);
        stroke(curve,i===3?'#e95b4d':'#86b63a',11);
      }
      c.restore();
    };
    // Switch depth when the rope passes overhead and again underfoot.
    function rope(){
      const [x,y]=hands[0],end=(-110-124*cos(phase))*k;
      const p=new Path2D();
      p.moveTo(x,y);p.bezierCurveTo(-131*k,y+(end-y)*1.34,131*k,y+(end-y)*1.34,-x,y);
      stroke(p,'#7f341f',3*k+.01);stroke(p,'#ffaf47',1.35*k+.01);
    }
    if(sin(phase)<0)q.behind=rope;
    q.front=()=>{
      if(sin(phase)>=0)rope();
      for(const [x,y] of hands)at(x,y,0,x<0?-k:k,k,()=>{
        stroke('M-8 2L10 -1',ink,9);stroke('M-8 2L10 -1','#ca442f',6);
        ellipse(0,0,6,7,i===3?'#f67f58':'#97c43b',ink,1.2);
        stroke('M-4 -2L-1 -2M-4 1L-2 1',ink,.83);
      });
    };
  }
  function tummy(q,t){
    const k=q.weight,u=ease(t,.22,2.7),a=u*turn*1.7;
    q.tilt=.16*k*sin(a);q.stretch=.042*k*cos(a);q.frond=-.13*k*sin(a-1);
    q.arms=-.47*k;q.wave=.21*sin(a)*k;q.clap=.43*k;
    q.shift=-6*k;q.dx=4*cos(a);q.dy=3;q.scale-=.07*k;
    q.face={eye:t>2.03?'happy':'round',mouth:t>2.03?'laugh':'little'};
    q.front=()=>{
      at(34,-45,.02,k,k,()=>{
        const p=new Path2D();
        function point(u){return [45*sin(u*turn),-64+67*u+8*sin(PI*u)]}
        p.moveTo(...point(0));
        for(let j=1;j<=65;j++)p.lineTo(...point(j/65));
        c.setLineDash([3.5,5]);stroke(p,cream,4.4);stroke(p,green,1.8);c.setLineDash([]);
        const [x,y]=point(u);
        ellipse(x,y,12,12,'#fffde3',green,1.3);
        dotLeaf(x-2,y+9,.56,.79);
        dotLeaf(x-1,y+8,-.48,-.44);
        twinkle(x,y,t-2.35);
      });
    };
  }
  function strong(q,t){
    const k=q.weight,h=hold(t,.46,.41,1.16,.45)+hold(t,1.72,.42,2.54,.45);
    q.scale-=.14*k;q.stretch=k*(.03*h-.069*(1-h));
    q.arms=-1.03*k+1.35*h;q.frond=.14*k*sin(t*9);
    q.face=h>.6?{eye:'happy',mouth:'laugh'}:{eye:'squeeze',mouth:'little'};
    // Draw each weight in its own wrist's coordinate system.
    q.grip=l=>{
      if(l.kind!=='armL'&&l.kind!=='armR')return;
      const left=l.kind==='armL',s=left?-1:1;
      at(left?33:169,left?153:125,s*(.31-.67*h)-l.angle,s*k,k,()=>{
        stroke('M-22 0H23',ink,9);stroke('M-22 0H23','#e7cd8d',5);
        for(const d of [-1,1]){
          ellipse(17*d,0,8,17,'#376f78','#203c44',1.6);
          ellipse(23*d,0,6,12,'#71a6ac','#203c44',1.4);
          stroke('M'+(23*d-2)+' -6v4',cream,1.3);
        }
        ellipse(0,0,7.3,8.8,'#89c145',green,1.25);
        stroke('M-3 -6V-2M1 -7V-2',green,1);
      });
    };
    q.front=()=>{
      for(const s of [-1,1]){
        twinkle(s*73,-142,t-.76);twinkle(s*73,-142,t-2.05);
      }
    };
  }
  function taste(q,t,i){
    const k=q.weight,open=hold(t,.47,.46,1.05,.23),chew=hold(t,1.17,.1,1.87,.25);
    const crunch=[0,1,2,6,7,18,22].includes(i);
    const yum=say().yum[i];
    // Leave room for Fennel’s wide plumes when the head tips for a bite.
    q.scale-=(i===6?.13:.09)*k;q.shift=(i===8||i===6?-2:-14)*k;q.dx=4;q.dy=3;
    q.tilt=k*(-.11+.23*open)+.056*sin(t*17)*chew;
    q.stretch=.028*open+.045*sin(t*20)*chew;
    q.arms=-.2*k+.38*chew;q.wave=.32*k*cos(t*8);q.clap=.31*chew;
    q.frond=.12*chew*sin(t*20-1.08);
    q.face={eye:chew>.15?crunch?'squeeze':'rest':t>2?'happy':'round',
      mouth:open>.12?'yawn':chew>.17?sin(t*21)>0?'kiss':'little':t>2?'laugh':'smile',
      gape:open,raise:2*open,nibble:t<1.96};
    rise(q,t,2.08,crunch?17:9);
    q.front=mouth=>{
      if(mouth){
        // Use the actual transformed mouth position, including the middle
        // pea's small independent wobble. Keep the spoon full-size.
        const point=c.getTransform().inverse().multiply(mouth);
        const progress=ease(t,.37,.71),out=ease(t,1.15,.63);
        const s=hold(t,.025,.37,1.29,.46);
        const x=mix(67,point.e+1,progress)+66*out;
        const y=mix(-56,point.f+14,progress)+25*out+5*arch(t,.34,.6);
        at(x,y,.14-.18*progress+.25*out,s,s,()=>{
          paint('M5 -1Q21 -5 49 3Q58 9 49 13Q23 3 5 4Z',grad(0,-1,0,10,'#ffe099','#ab6128'),ink,1.38);
          paint('M-14 -3Q-11 12 6 6L17 -1Q5 -7 -14 -3Z','#b46831',ink,1.52);
          ellipse(0,-2,15,3.3,'#eeb961',ink,1.05);
          const bite=1-ease(t,.88,.27);
          slice(i,0,-4-9*bite,12.5*bite,-.24+t*.42);
          stroke('M-10 0Q-6 4 1 3M21 2L36 5','#ffe394',1.55);
        });
      }
      const size=hold(t,1.13,.24,2.49,.45)*(1+.19*settle(t,1.32));
      at(62,-130-12*ease(t,1.12,1.16),-.19,size,size,()=>{
        c.font='22px Chewy, Thambi, sans-serif';c.textAlign='center';
        c.lineWidth=5;c.strokeStyle='#fffae5';c.fillStyle=library[i].accent;
        c.strokeText(yum,0,0,95);c.fillText(yum,0,0,95);
        stroke('M-28 9Q-1 3 26 7','#e79314',2.4);
      });
      twinkle(75,-102,t-1.1);twinkle(-80,-152,t-1.91);
    };
  }

  // Quiet musical accents stay on the scene clock through pauses and
  // tab changes. A new action discards the old score immediately.
  function sounds(topic,i){
    if(topic===1||topic===4)return details.score(topic,i);
    if(topic===2)return [
      [[.55,79],[1.48,83],[2.36,88]],
      [[.71,72],[1.32,76],[1.77,79]],
      [[.89,67],[1.83,72]],
      [[.65,72],[1.4,76],[2.15,79],[2.9,84]],
      [[.62,69],[1.42,72],[2.38,76]],
      [[.86,67],[2.12,72]]
    ][library[i].help];
    return [
      [[.32,64],[1.12,72],[1.52,76]],
      [],
      [],
      [[1.1,67],[1.29,72],[2.09,79]],
      [],
      []
    ][topic];
  }
  return {frame,sounds,duration,chefHat:details.chefHat};
}
