/* SHEMLUM · Capítulo VII / 28 de diciembre de 2026. Sin módulos ni peticiones de red, también para file://. */
(() => {
  'use strict';
  const root=document.getElementById('chapter7');
  if(!root) return;
  const $=s=>root.querySelector(s);
  const assets='assets/chapter7/';
  const photo=$('#v7Backdrop'), picture=$('.v7-picture'), canvas=$('#v7Fx');
  const ctx=canvas.getContext('2d'), pine=new Image();
  const sound=$('#v7Sound'), motion=$('#v7Motion'), train=$('#v7Train'), wind=$('#v7Wind'), horn=$('#v7Horn');
  const dlg=$('#v7Dialog'), contents=$('#v7Contents'), points=$('#v7Points');
  const mobile=matchMedia('(max-aspect-ratio:1/1)');
  const launcher=document.getElementById('openChapterSeven');
  const library=!!launcher;
  const iconArrow='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
  // Postales de viaje, de junio a diciembre.
  const cards=[
    ['Junio','Un mes contigo','Qué rápido se nos fue el primer mes. Y yo ya quería que llegara el siguiente.'],
    ['Julio','Océano','Si un día nos perdemos, que sea buscando dónde ver el mar juntos.'],
    ['Agosto','Vintage','Hay fotos que me gustan porque hasta me acuerdo de qué nos estábamos riendo.'],
    ['Septiembre','Arte','Yo iba a ver los cuadros y terminé viéndote a ti.'],
    ['Octubre','Entre dos mundos','De todos los fantasmitas del mundo, me quedo con el mío.'],
    ['Noviembre','Las horas desaparecidas','Sigo sin resolver por qué se me va tan rápido el tiempo contigo.'],
    ['Diciembre','Siete meses','Te guardé el asiento de la ventana. Sé que desde ahí se ve más bonito.']
  ];
  const covers=Array.from({length:7},(_,i)=>'assets/home-covers/chapter'+(i+1)+'-cover.webp');
  let view='cover',active=false,paused=matchMedia('(prefers-reduced-motion:reduce)').matches,
    audible=false,mutedByChoice=false,stamped=false,busy=false,card=0,synth=null;
  let w=0,h=0,left=0,top=0,isPortrait=false,anim=0,time=0,last=0,distance=0,from=null;
  let stampTask,returnTask,trackFade;
  const roll=(element,title)=>{element.setAttribute('aria-label',title);element.title=title};
  function chime(notes,duration=.75){
    if(view==='room'||!audible||!synth||synth.state!=='running') return;
    notes.forEach((hz,i)=>{
      for(const overtone of [1,2.004,4.1]){
        const note=synth.createOscillator(), volume=synth.createGain();
        note.frequency.value=hz*overtone;
        const now=synth.currentTime+i*.145;
        volume.gain.setValueAtTime(.0001,now);
        volume.gain.exponentialRampToValueAtTime(.052/Math.pow(overtone,1.65),now+.012);
        volume.gain.exponentialRampToValueAtTime(.0001,now+duration*1.9/overtone);
        note.connect(volume).connect(synth.destination);note.start(now);note.stop(now+duration*2);
      }
    });
  }
  function stampNoise(){
    if(!synth||!audible)return;
    const o=synth.createOscillator(),g=synth.createGain(),now=synth.currentTime;
    o.type='triangle';o.frequency.setValueAtTime(250,now);o.frequency.exponentialRampToValueAtTime(45,now+.08);
    g.gain.setValueAtTime(.29,now);g.gain.exponentialRampToValueAtTime(.001,now+.13);
    o.connect(g).connect(synth.destination);o.start();o.stop(now+.14);
  }
  const file=path=>typeof bundle==='undefined'?path:bundle[path];
  const logs=$('#v7Logs'),lockSound=$('#v7Click'),room=$('#v7Room'),scene=$('#v7RoomScene'),pan=$('#v7Pan');
  const fireCanvas=$('#v7Firelight'),fc=fireCanvas.getContext('2d');
  // Foto, encuadre de la miniatura, descripción y frase del reverso.
  const album=[
    ['foto-01.jpg','50% 54%','Selfie de los dos en el sillón','Tú tan sensual y yo tan sexual, jajaja.'],
    ['foto-02.jpg','50% 17%','Los dos con mascarillas junto al árbol','El peor día con el amor de mi vida.'],
    ['foto-03.jpg','50% 42%','Nuestra selfie de noche con flash','LOS MARIHUANOS MÁS BONITOS DE TODO EL MUNDO, JAJAJA.'],
    ['foto-04.jpg','50% 38%','Un abrazo en la cancha','Las maripositas que sentía ese día las sigo sintiendo cada día.'],
    ['foto-05.jpg','50% 68%','Un beso entre las luces','Este beso me gustó, ¿me das otro?'],
    ['foto-06.jpg','50% 97%','Lupita de cerquita','Me encanta verte de cerquita…'],
    ['foto-07.jpg','30% 50%','Samuel todavía más cerca','Aunque creo que yo sí me pasé, JAJAJA.']
  ].map(([name,focus,alt,caption])=>({src:assets+'album/'+name,focus,alt,caption}));
  const files={},ready=im=>im&&im.complete&&im.naturalWidth;
  function preload(name){
    if(!files[name]){
      const im=files[name]=new Image();
      im.onload=()=>{if(active)draw()};
      im.src=file(assets+name+'.webp');
    }
    return files[name];
  }
  let running=0,hasKey=false,unlocked=false,angle=0,roomWidth=0,roomHeight=0,heat=0,swap=false;
  let fireRamp=0,trip=0,tipTask;
  const later=(fn,ms)=>{const id=trip;return setTimeout(()=>{if(active&&trip===id)fn()},paused?24:ms)};
  const here=()=>['arrival','door'].includes(view);
  function play(a,vol,restart=false){
    if(!active||!audible||document.hidden)return;
    a.volume=vol;if(restart)a.currentTime=0;
    a.play().catch(err=>{
      if(err.name==='NotAllowedError'&&active&&audible&&a.loop&&a.paused){
        setAudio(false);roll(sound,'Toca para activar el sonido');
      }
    });
  }
  function stopTracks(){cancelAnimationFrame(fireRamp);[train,wind,horn,logs,lockSound].forEach(a=>a.pause())}
  function background(){
    const track=view==='room'||root.classList.contains('v7-open')?logs:here()||view==='cover'?wind:train;
    for(const a of [logs,train,wind])if(a!==track)a.pause();
    if(track===logs){
      lockSound.pause();
      if(synth){synth.close().catch(()=>{});synth=null}
    }
    if(track!==train&&view!=='cover')horn.pause();
    if(track!==logs){
      cancelAnimationFrame(fireRamp);
    }
    play(track,track===logs?.65:here()?.31:!stamped?.09:view==='glass'?.62:.44)
  }
  // Prepara los sonidos en el primer toque para que el cambio de escena
  // pueda iniciar otro ambiente en navegadores con reproducción restringida.
  const primed=new Set();
  function primeTracks(){
    for(const a of [train,wind,horn,logs,lockSound]){
      if(primed.has(a)||!a.paused)continue;
      primed.add(a);
      const muted=a.muted;
      a.muted=true;
      const pending=a.play();
      a.pause();
      a.muted=muted;
      if(pending)pending.catch(e=>{if(e.name!=='AbortError')primed.delete(a)});
    }
  }
  function setAudio(enabled){
    audible=enabled;roll(sound,enabled?'Silenciar':'Activar sonido');sound.setAttribute('aria-pressed',String(enabled));
    $('#v7Waves').setAttribute('d',enabled?'M16 8q4 4 0 8M19 5q7 7 0 14':'m16 10 5 5m0-5-5 5');
    if(!enabled){stopTracks();if(synth){synth.close().catch(()=>{});synth=null}return}
    primeTracks();
    if(view==='room'){background();return}
    try{const AudioEngine=window.AudioContext||window.webkitAudioContext;
      if(!synth&&AudioEngine)synth=new AudioEngine();
      synth?.resume().catch(()=>{});
    }catch{}
    background();
  }
  sound.onclick=()=>{mutedByChoice=audible;setAudio(!audible)};
  const layouts={
    wide:{W:1672,H:941,glass:'M741 236 Q741 114 844 92 L1450 -2 H1674 V586 L790 547 Q738 545 740 474Z',
      steam:[1465,607],lamp:[606,246],boxes:{memories:[1110,810],key:[811,764],cup:[1460,689],glass:[1125,289]},
      tree:[731,1672,586],station:[648,-12,1139,581]},
    tall:{W:941,H:1672,glass:'M221 469 Q219 282 362 249 L944 132 V928 L310 877 Q216 869 220 753Z',
      steam:[773,994],lamp:[48,470],boxes:{memories:[551,1270],key:[270,1241],cup:[779,1065],glass:[534,571]},
      tree:[210,941,928],station:[43,332,1025,577]}
  };
  let L=layouts.wide,mask,stationPlate,treeSprite;
  const rand=(lo,hi)=>lo+(hi-lo)*Math.random();
  const flakes=Array.from({length:194},()=>[Math.random(),Math.random(),rand(.15,1),rand(0,Math.PI*2)]);
  // Franjas continuas de pinos con claros, sin generar objetos durante el recorrido.
  let forest=[],skyline;
  function makeForest(){
    forest=[0,1,2].map(i=>{
      const tile=document.createElement('canvas'),c=tile.getContext('2d');
      const W=tile.width=[2544,2936,3880][i],H=tile.height=[191,323,654][i];
      const drawPine=(x,ht,base)=>{
        const width=rand(.49,.79)*ht,flip=Math.random()<.5?-1:1;
        for(const xx of [x,x-W,x+W]){
          if(xx+width/2<0||xx-width/2>W)continue;
          c.save();c.translate(xx,base);c.scale(flip,1);
          c.rotate(rand(-.028,.028));c.drawImage(treeSprite,-width/2,-ht,width,ht);c.restore()
        }
      };
      if(i===0){
        for(let k=0;k<3;k++){
          c.globalAlpha=.76+k*.12;
          for(let x=0;x<W;x+=rand(11,26)){
            const ridge=.7+.24*Math.cos(8*Math.PI*x/W)+.14*Math.sin(26*Math.PI*x/W);
            drawPine(x,(72+rand(22,91))*ridge+k*10,H+rand(8,25)+k*5)
          }
        }
      }else{
        for(let x=85;x<W-170;x+=i===1?rand(188,623):rand(869,2180)){
          const n=i===1?rand(3,11):rand(.1,2.3);
          for(let k=0;k<n;k++)drawPine(x+rand(-142,153),H*rand(.47,1.09),H+rand(.15,.29)*H);
        }
      }
      return {tile,speed:[104,315,865][i]}
    });
  }
  function mountains(){
    if(!ready(files.sierra))return;
    if(!skyline){
      skyline=document.createElement('canvas');
      const c=skyline.getContext('2d'),im=files.sierra;
      const blend=269,sw=skyline.width=im.width-blend,sh=skyline.height=im.height;
      c.drawImage(im,0,0);
      const g=c.createLinearGradient(0,0,blend,0);
      g.addColorStop(0,'transparent');g.addColorStop(1,'black');
      c.globalCompositeOperation='destination-in';c.fillStyle=g;c.fillRect(0,0,sw,sh);
      c.globalCompositeOperation='destination-over';c.drawImage(im,-sw,0)
    }
    const [start,end,bottom]=L.tree;
    const height=isPortrait?786:592,width=height*skyline.width/skyline.height;
    const offset=(distance*25+width*.88)%width;
    for(let x=start+offset-width;x<end;x+=width){
      ctx.drawImage(skyline,x,bottom-height+3,width+.7,height)
    }
  }
  pine.onload=()=>{
    treeSprite=document.createElement('canvas');treeSprite.width=300;treeSprite.height=440;
    treeSprite.getContext('2d').drawImage(pine,0,0,300,440);makeForest();
    draw()
  };
  photo.onload=()=>draw();
  function layout(){
    if(!active)return;
    isPortrait=mobile.matches;L=isPortrait?layouts.tall:layouts.wide;
    mask=new Path2D(L.glass);stationPlate=null;
    const ww=root.clientWidth,hh=root.clientHeight;
    if(!ww||!hh)return;
    if(view==='room'||view==='door')sizeRoom();
    if(view==='room'){firelight();return}
    if(here()){
      w=Math.max(ww,hh*1.7768);h=w/1.7768;
    }else if(isPortrait){
      w=Math.max(ww,hh*.525);h=Math.max(hh,Math.min(hh*1.12,ww/.563));
    }else{
      w=Math.max(ww,hh*1.24);h=Math.max(hh,ww*.442);
    }
    w*=1.022;h*=1.022;
    left=(ww-w)*(view==='door'?.545:here()?.5:isPortrait?.49:.54);
    top=(hh-h)*(here()?.48:isPortrait?.43:.84);
    if(view==='door'){
      left=Math.min(0,Math.max(ww-w,ww*.665-w*.639));
      Object.assign($('#v7Lock').style,{left:(left+w*.639)+'px',top:(top+h*.639)+'px'});
    }
    Object.assign(picture.style,{width:w+'px',height:h+'px',left:left+'px',top:top+'px'});
    const name=view==='door'?'puerta':here()?'destino':isPortrait?'vagon-vertical':'vagon';
    if(photo.dataset.name!==name){photo.dataset.name=name;photo.src=file(assets+name+'.webp')}
    const dpr=Math.min(1.6,devicePixelRatio||1,1830/Math.max(w,h));
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    for(const b of points.children){
      const [x,y]=L.boxes[b.dataset.action];
      b.style.left=Math.min(ww-53,Math.max(52,left+w*x/L.W))+'px';
      b.style.top=Math.min(hh-36,top+h*y/L.H)+'px';
    }
    draw();
  }
  function halo(c,x,y,r,rgb,a){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+',0)');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  const glow=(...args)=>halo(ctx,...args);
  function snow(outside){
    const x0=outside?0:L.tree[0],areaW=outside?1672:L.W-x0,areaH=outside?941:L.tree[2]+26;
    ctx.lineCap='round';ctx.strokeStyle='#e7f4ff';
    for(const [u,v,z,r] of flakes){
      const t=time*(.33+z*z),size=outside?2.6:2.1;
      const x=x0+(u*areaW+t*24+(outside?0:distance*240*z)+areaW+11*Math.sin(t+r))%areaW;
      const y=(v*areaH+t*(outside?60:73))%areaH;
      ctx.globalAlpha=(.12+z*.63)*(.81+.19*Math.sin(t*2+r));
      ctx.lineWidth=.6+z*z*size;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+z*z*(outside?.55:1+4*running),y+z*1.8);ctx.stroke();
    }
    ctx.globalAlpha=1;
  }
  // Un borde difuminado permite que el andén salga por el mismo cristal sin un corte de escena.
  function station(){
    if(!ready(files.estacion))return;
    const [x,y,sw,sh]=L.station;
    if(!stationPlate){
      stationPlate=document.createElement('canvas');stationPlate.width=sw;stationPlate.height=sh+30;
      const c=stationPlate.getContext('2d');
      c.drawImage(files.estacion,0,0,sw,sh+30);
      c.globalCompositeOperation='destination-in';
      const g=c.createLinearGradient(0,0,110,0);
      g.addColorStop(0,'transparent');g.addColorStop(1,'black');c.fillStyle=g;c.fillRect(0,0,sw,sh+30);
      if(isPortrait){
        const j=c.createLinearGradient(0,0,0,95);j.addColorStop(0,'transparent');j.addColorStop(1,'black');c.fillStyle=j;c.fillRect(0,0,sw,sh+30)
      }
    }
    ctx.drawImage(stationPlate,x+distance*540,y);
  }
  function landscape(){
    ctx.save();ctx.clip(mask);
    const [x0,end,bottom]=L.tree;
    ctx.fillStyle='#092043';ctx.fillRect(x0,0,end-x0,bottom+5);
    mountains();
    if(distance>0)for(const {tile,speed} of forest){
      let x=x0+(distance*speed)%tile.width-tile.width;
      for(;x<end;x+=tile.width)ctx.drawImage(tile,x,bottom-tile.height+3);
    }
    if(distance<2.12)station();
    snow(false);
    const reflection=ctx.createLinearGradient(x0,0,end,0);
    reflection.addColorStop(0,'#0911265e');reflection.addColorStop(.12,'#f0c99914');
    reflection.addColorStop(.27,'#301e370a');reflection.addColorStop(1,'#08152d33');
    ctx.fillStyle=reflection;ctx.fillRect(x0,0,end-x0,bottom+5);
    glow(x0+60,isPortrait?420:180,92,'255,174,72',.17);
    ctx.restore()
  }
  function draw(){
    if(!active||!w)return;
    if(view==='room'){firelight();return}
    const out=here();
    ctx.setTransform(canvas.width/(out?1672:L.W),0,0,canvas.height/(out?941:L.H),0,0);
    ctx.clearRect(0,0,out?1672:L.W,out?941:L.H);
    if(out){
      picture.style.transform='';
      if(view==='door'){
        for(const x of [308,1365])glow(x,302,173,'255,172,66',.14+.04*Math.sin(time*5+x));
        glow(1069,600,55,'255,196,83',.24+.14*Math.sin(3*time));return;
      }
      snow(true);glow(960,568,95,'255,129,30',.18+.05*Math.sin(6*time)+.035*Math.sin(13*time));
      for(let i=0;i<13;i++){const u=(i/13+time*.15)%1;glow(942+u*u*70,205-154*u,10+45*u,'198,203,231',.07*(1-u))}
      return
    }
    landscape();
    const [cx,cy]=L.steam;
    ctx.save();ctx.globalCompositeOperation='screen';
    for(let i=0;i<23;i++){
      const u=(time*.28+i/23)%1;
      glow(cx+17*Math.sin(time*2.4-u*6+i*.23)+u*24,cy-178*u,8+u*27,'236,230,220',.1*Math.sin(Math.PI*u));
    }
    const [lx,ly]=L.lamp;
    glow(lx,ly,188,'255,155,58',.11+.025*Math.sin(time*4)+.01*Math.sin(time*12));
    ctx.restore();
    picture.style.transform='translate3d('+(.88*running*Math.sin(time*4.3))+'px,'+(running*(1.2*Math.sin(time*5.45)+.54*Math.sin(time*10.9)))+'px,0)';
  }
  function tick(now){
    if(!active||paused||document.hidden){anim=0;return}
    if(now-last>=(dlg.open?(dlg.classList.contains('v7-reading')?200:110):view==='room'?39:30)){
      const dt=Math.min(.28,(now-last)/1000);
      time+=dt;last=now;
      if(stamped&&view!=='cover'&&!here()&&view!=='room'){
        running=Math.min(1,running+dt*.44);distance+=dt*running;
      }
      draw();
    }
    anim=requestAnimationFrame(tick)
  }
  function playback(){
    cancelAnimationFrame(anim);root.classList.toggle('v7-static',paused);
    motion.innerHTML='<svg viewBox="0 0 24 24"><path d="'+(paused?'M7 5l12 7-12 7z':'M8 5v14M16 5v14')+'" stroke-width="2"/></svg>';
    roll(motion,paused?'Reanudar movimiento':'Pausar movimiento');
    if(paused){if(stamped&&distance<2.2){distance=3;running=1}draw()}
    if(!paused&&active&&!document.hidden){last=performance.now();anim=requestAnimationFrame(tick)}
  }
  motion.onclick=()=>{paused=!paused;playback()};
  function show(next){
    const prev=view;
    view=next;root.dataset.view=next;
    for(const [id,state] of [['Intro','cover'],['Explore','ride'],['Return','glass'],['Arrival','arrival'],['Door','door'],['Room','room']])$('#v7'+id).hidden=view!==state;
    if(paused&&stamped&&distance<2.2){distance=3;running=1}
    if(next==='cover'||here()||next==='room'||!['cover','glass','ride'].includes(prev))layout();
    else draw();
    if(active)background();
  }
  // La miniatura y la foto completa comparten el mismo archivo.
  function decorate(){
    if($('#v7Album').children.length)return;
    const pos=[[.213,.14,-7],[.151,.238,9],[.25,.265,-5],[.11,.356,-9],[.209,.375,6],[.155,.49,-6],[.265,.477,8]];
    album.forEach(({src,focus,alt},i)=>{
      const b=document.createElement('button'),img=new Image(),[x,y,r]=pos[i];
      b.type='button';b.className='v7-print';roll(b,'Ampliar foto '+(i+1)+' de 7. '+alt);
      b.style.cssText='left:'+x*100+'%;top:'+y*100+'%;--r:'+r+'deg';
      img.alt='';img.style.objectPosition=focus;img.draggable=false;img.src=file(src);b.appendChild(img);
      b.onclick=()=>{if(unlocked&&!busy&&!swap){card=i;albumCard()}};
      b.onfocus=()=>{if(angle!==0&&view==='room'&&!pan.hidden)look(0)};
      $('#v7Album').appendChild(b);
    })
  }
  function sizeRoom(){
    const ww=root.clientWidth,hh=root.clientHeight;
    roomHeight=Math.max(hh,ww/2.05);roomWidth=Math.max(ww,roomHeight*1.7768);
    const narrow=ww/roomWidth<.89;
    pan.hidden=!narrow;
    scene.style.width=roomWidth+'px';scene.style.height=roomHeight+'px';
    scene.style.top=(hh-roomHeight)*.65+'px';
    fireCanvas.width=1450;fireCanvas.height=816;
    look(angle);
  }
  function look(index){
    angle=Math.min(2,Math.max(0,index));
    const margin=root.clientWidth-roomWidth;
    const goal=root.clientWidth/2-roomWidth*[.185,.495,.761][angle];
    const offset=pan.hidden?margin/2:Math.min(0,Math.max(margin,goal));
    scene.style.transform='translate3d('+offset+'px,0,0)';
    Array.from(pan.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(angle===i)));
    if(!pan.hidden){
      for(const [node,k] of [[$('#v7Note'),1],[$('#v7Fire'),2],...Array.from($('#v7Album').children,b=>[b,0])])node.tabIndex=k===angle?0:-1;
    }else for(const b of scene.querySelectorAll('button'))b.tabIndex=0;
  }
  function tip(msg,delay=3000){
    const t=$('#v7Tip');t.textContent=msg;t.hidden=false;
    clearTimeout(tipTask);tipTask=setTimeout(()=>t.hidden=true,delay)
  }
  Array.from(pan.children).forEach((b,i)=>b.onclick=()=>{if(!busy){look(i);$('#v7Tip').hidden=true}});
  let finger;
  scene.addEventListener('touchstart',e=>{finger=e.touches.length===1?e.touches[0]:null;swap=false},{passive:true});
  scene.addEventListener('touchend',e=>{
    if(!finger||pan.hidden||busy)return;
    const dx=e.changedTouches[0].clientX-finger.clientX;
    const dy=e.changedTouches[0].clientY-finger.clientY;
    if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.4){
      swap=true;look(angle+(dx<0?1:-1));$('#v7Tip').hidden=true;
      setTimeout(()=>swap=false,350)
    }finger=null
  },{passive:true});
  function firelight(){
    fc.setTransform(fireCanvas.width/1672,0,0,fireCanvas.height/941,0,0);fc.clearRect(0,0,1672,941);
    const a=.5+.19*Math.sin(time*6.4)+.12*Math.sin(time*14.3)+.07*Math.sin(time*27);
    const energy=Math.max(0,heat-time)/4;
    fc.globalCompositeOperation='screen';
    const shine=(x,y,r,opacity,rgb='255,147,42')=>halo(fc,x,y,r,rgb,opacity);
    shine(1260,515,260,.28*a+energy*.27);shine(1264,510,104,.28*a+.2*energy);
    shine(403,745,124,.38-.16*a);shine(842,789,105,.12+.065*Math.sin(time*3));
    for(let i=0;i<12;i++){
      const u=(i*.327+time*(.84+.18*Math.sin(i)))%1;
      shine(1194+i*12+13*Math.sin(time*8+i),542-u*(82+28*energy),11+17*(1-u),(.54+energy*.45)*Math.sin(u*Math.PI),'255,181,38')
    }
    for(let i=0;i<37;i++){
      const u=(i*.7937+time*(.29+.16*Math.sin(i)))%1;
      shine(1195+((i*23)%130)+Math.sin(i+u*5)*9,552-u*138,2.1+energy*3.8,.96*(1-u),'255,200,84')
    }
    for(const [i,[x,y]] of [[314,72],[401,143],[366,193],[338,260],[215,215],[225,344],[152,384],[303,443],[422,370],[479,423],[335,341],[104,520],[282,523],[178,466],[250,146],[446,261]].entries()){
      const z=.5+.5*Math.cos(time*2+i*16.41);shine(x,y,13+17*z,.54*z);shine(x,y,4+z*4,.95*z,'255,243,171')
    }
    fc.save();fc.beginPath();fc.moveTo(535,245);fc.lineTo(750,-5);fc.lineTo(997,269);fc.lineTo(997,410);fc.lineTo(560,404);fc.closePath();fc.clip();
    fc.fillStyle='#dceaff88';
    for(const [u,v,z] of flakes.slice(0,71))fc.fillRect(532+(u*470+time*12*z)%470,(v*420+time*(14+29*z))%420,1+z,1.6+z);
    fc.restore();
  }
  function albumCard(){
    const item=album[card];
    open('Fotos de nuestro árbol','<article class="v7-post v7-photo" aria-live="polite"><img alt=""><p></p></article>'+arrows());
    const img=$('.v7-photo img');
    img.alt=item.alt;
    $('.v7-photo p').textContent=item.caption;
    img.onload=()=>{img.parentElement.style.maxWidth='max(250px, calc('+(img.naturalWidth/img.naturalHeight*63)+'vh + 28px))'};
    img.src=file(item.src);
  }
  const arrows=()=>'<div class="v7-postnav"><button type="button" class="v7-icon" style="rotate:180deg" data-do="prev" aria-label="Anterior">'+iconArrow+'</button><span>'+(card+1)+' de 7</span><button type="button" class="v7-icon" aria-label="Siguiente" data-do="next">'+iconArrow+'</button></div>';
  function arrival(){
    if(view!=='ride'||!stamped||busy)return;
    close();hasKey=true;busy=true;
    preload('puerta');preload('destino');preload('sala');
    root.classList.add('v7-trip');play(horn,.105,true);
    clearInterval(trackFade);
    trackFade=setInterval(()=>{train.volume=Math.max(0,train.volume-.014)},65);
    later(()=>{$('#v7Fade').classList.add('v7-dark');$('#v7Station').hidden=false},1320);
    later(()=>{
      clearInterval(trackFade);train.pause();horn.pause();root.classList.remove('v7-trip');
      show('arrival');chime([293.66,440,587.33,659.25],1.6)
    },2420);
    later(()=>{$('#v7Station').hidden=true;$('#v7Fade').classList.remove('v7-dark');busy=false},3440);
  }
  function approach(){
    if(busy||view!=='arrival'||!hasKey)return;
    busy=true;root.classList.add('v7-walk');
    $('#v7Interior').src=file(assets+'sala.webp');
    $('#v7Leaf img').src=file(assets+'puerta.webp');
    decorate();
    later(()=>$('#v7Fade').classList.add('v7-dark'),1040);
    later(()=>{
      show('door');root.classList.remove('v7-walk');
      $('#v7Fade').classList.remove('v7-dark');busy=false;
    },1840)
  }
  // Al cruzar el umbral el viento se va apagando y entra el fuego.
  function enterRoomAudio(){
    if(!audible||document.hidden)return;
    if(paused){wind.pause();play(logs,.65);return}
    const start=performance.now(),level=wind.volume;
    play(logs,.04);
    const blend=now=>{
      if(!active||!audible||document.hidden||!root.classList.contains('v7-open'))return;
      const u=Math.min(1,Math.max(0,(now-start)/1650));
      wind.volume=level*Math.cos(u*Math.PI/2);
      logs.volume=.04+.61*Math.sin(u*Math.PI/2);
      if(u<1)fireRamp=requestAnimationFrame(blend);
      else wind.pause()
    };
    fireRamp=requestAnimationFrame(blend);
  }
  function enter(){
    if(!hasKey||busy||view!=='door')return;
    busy=true;angle=0;swap=false;root.classList.add('v7-keying');play(lockSound,.67,true);
    room.hidden=false;room.setAttribute('aria-hidden','true');room.setAttribute('inert','');sizeRoom();firelight();
    for(const b of room.querySelectorAll('button'))b.disabled=true;
    later(()=>{root.classList.add('v7-open');enterRoomAudio()},1120);
    later(()=>{
      unlocked=true;
      room.removeAttribute('aria-hidden');room.removeAttribute('inert');
      for(const b of room.querySelectorAll('button'))b.disabled=false;
      show('room');root.classList.remove('v7-open','v7-keying');
      busy=false;chime([392,523.25,659.25,784],1.25);
      tip(pan.hidden?'Toca las fotos del árbol o el sobre de la mesa.':'Toca las fotos y desliza para explorar.',4400);
    },3100)
  }
  $('#v7Walk').onclick=approach;$('#v7Unlock').onclick=enter;$('#v7Lock').onclick=enter;
  $('#v7Fire').onclick=()=>{
    if(!unlocked||busy||swap)return;
    heat=time+4;
    firelight();tip('Quédate otro ratito conmigo.',2700)
  };
  function close(){
    if(dlg.open)dlg.close();
    if(from&&from.isConnected)from.focus({preventScroll:true});
  }
  function open(title,html){
    if(!dlg.open)from=document.activeElement;
    dlg.classList.toggle('v7-reading',html.includes('v7-letter'));dlg.setAttribute('aria-label',title);contents.innerHTML=html;
    if(!dlg.open)dlg.showModal();
    dlg.scrollTop=0;
  }
  const paper=(inside)=>'<div class="v7-paper"><div class="v7-frame">'+inside+'</div></div>';
  const button=(action,label)=>'<button type="button" class="v7-gold" data-do="'+action+'">'+label+'</button>';
  function billet(){
    if(stamped)return;
    if(!mutedByChoice&&!audible)setAudio(true);
    chime([392,523.25,659.25]);
    open('Boleto de Lupita','<div class="v7-paper v7-ticket"><div class="v7-frame"><div class="v7-mark">Shemlum · Primera clase</div><h3>El expreso de los recuerdos</h3><img src="'+file(assets+'grabado.webp')+'" alt=""><div class="v7-sign">Lupita</div><div class="v7-fare"><div><b>Fecha</b>28 dic 2026</div><div><b>Vagón</b>VII</div><div><b>Asiento</b>Ventana</div></div><div class="v7-seal" aria-hidden="true">SHEMLUM<br>✦ VII ✦<br>ABORDÓ</div></div></div>'+button('stamp','Sellar mi boleto'));
  }
  function validate(){
    if(stamped||view!=='cover')return;
    stamped=true;$('.v7-ticket').classList.add('stamped');
    const btn=$('[data-do="stamp"]');btn.textContent='¡Buen viaje!';btn.disabled=true;
    stampNoise();play(horn,.2,true);preload('destino');
    stampTask=setTimeout(()=>{show('ride');if(dlg.open&&$('.v7-ticket'))close();if(!dlg.open)$('[data-action="memories"]').focus({preventScroll:true,focusVisible:false})},paused?200:1170);
  }
  function postcard(){
    const [month,name,text]=cards[card];
    open('Postales de viaje','<article class="v7-post" aria-live="polite"><img src="'+file(covers[card])+'" alt=""><div class="v7-mark" style="margin-top:12px">'+month+' · 2026</div><h3>'+name+'</h3><p>'+text+'</p></article>'+arrows());
  }
  function turn(d){card=(card+d+7)%7;if(view==='room')albumCard();else{postcard();chime([293.66,329.63,392,440,493.88,587.33,659.25].slice(card,card+1))}$('[data-do="'+(d>0?'next':'prev')+'"]').focus({preventScroll:true})}
  function action(type){
    if(busy)return;
    switch(type){
      case 'stamp':validate();break;
      case 'memories':postcard();chime([392,493.88]);break;
      case 'next':turn(1);break;
      case 'prev':turn(-1);break;
      case 'key':
        chime([740,988],1);
        open('La llave del listón rojo',paper('<div class="v7-still"></div><h3>La llave del listón rojo</h3><p>Guárdala bien, Chiqui. ¿Ves esas luces entre los pinos? Ahí nos vamos a bajar. Tú abres la puerta.</p>')+button('arrive','Tomar la llave y bajar'));break;
      case 'cup':
        chime([329.63,392,493.88]);
        open('Un chocolate para dos',paper('<div class="v7-still cocoa"></div><h3>Un chocolate para dos</h3><p>Pedí uno para compartir. Aunque, conociéndome, seguro te voy a preguntar como siete veces si todavía quieres otro traguito.</p>')+button('close','Seguir el viaje'));break;
      case 'glass':show('glass');play(horn,.16,true);$('#v7Return').focus({preventScroll:true,focusVisible:false});break;
      case 'arrive':arrival();break;
      case 'note':
        if(view!=='room'||!unlocked||swap)return;
        open('Una carta para Lupita',`<article class="v7-paper v7-letter"><div class="v7-frame"><div class="v7-mark">28 de diciembre de 2026</div><h3>Mi Lupita,</h3>
<p>Ya te lo había dicho, pero no sé si alcancé a explicarte lo bonito que se sintió pasar Navidad contigo. Fui a conocer a tu familia, o bueno, a la mayoría, creo yo, JAJAJA. Y lo que más me gustó de esa noche fue que yo también me sentí en familia.</p>
<p>Todavía me da mucha felicidad decir que pasé Navidad con mi novia. Y ahora resulta que también voy a empezar el año con ella. Puf, si supieras la emoción que me da pensar que, cuando termine la cuenta regresiva, voy a poder voltear a verte y darte tu abrazo de Año Nuevo.</p>
<p>Nunca había tenido tantas ganas de que llegara el 31.</p>
<p>¿Te acuerdas de cuando te dije que para mí es como si fueras mi primera novia? Es que contigo me han pasado tantas cosas por primera vez que hasta unas fechas que llevo toda la vida festejando se sienten nuevas para mí.</p>
<p>Este mes no tuvimos tantas citas y, aun así, aquí estoy viendo las fotos del arbolito y pensando en todo lo que hicimos.</p>
<p>Por ejemplo, ¿en qué momento pasé de sentirme Tony Montana en los quince, con mi Elvira a un lado, a estar sentado a tu lado con una diadema y una mascarilla en la cara? JAJAJAJA.</p>
<p>De verdad, Chiqui, ve nuestra foto de ese día. Se me nota a kilómetros lo feliz que estaba con mi mascarilla. Y lo peor es que, si me dijeras que mañana vamos a hacer exactamente lo mismo, ahí me tendrías otra vez. Me encanta estar contigo, hasta cuando me toca hacer cosas que según yo jamás iba a hacer.</p>
<p>Gracias por acompañarme a otra carrera, mi amor. Esta vez fueron diez kilómetros y, aunque ya me habías acompañado antes, todavía me cuesta explicarte lo que siento al saber que estás ahí, echándome porras. Ojalá algún día puedas verte como te veo yo cuando me estás apoyando. Entenderías por qué me hace tan feliz que seas tú.</p>
<p>También tuvimos uno que otro sustillo y nuestra primera discusión. Me dio mucho gusto que pudiéramos hablar de lo que pasó y resolverlo. Yo sé que todavía tengo cosas que aprender y cada día intento hacerlo un poquito mejor que ayer. Quiero que, cuando tú me necesites, sientas esa misma tranquilidad que me da a mí saber que cuento contigo.</p>
<p>Y sí, para mí todo esto sigue siendo un cuento de hadas. Uno en el que, de siete fotos que podía escoger para nuestro primer arbolito, dos tenían que ser de nuestras narices. JAJAJA.</p>
<p>El mes pasado hasta nos pusimos a investigar a dónde se iban las horas, ¿te acuerdas? Pues creo que ya entendí qué me pasa.</p>
<p>Ya ni siquiera son las horas, los días o los meses, Lupita. Siento que el tiempo en general se me hace poquito para todo lo que quiero vivir contigo. Y luego me pongo a pensar en qué haría si pudiera verte todos los días y se me vienen a la mente cosas tan sencillas como acostarme a tu lado y platicarte cómo me fue.</p>
<p class="v7-wish">Me encantaría que una Navidad, cuando ya sea tarde, en lugar de decirte «ya me tengo que ir», te pueda preguntar «amor, ¿ya apagaste las luces del arbolito?».</p>
<p>Feliz cumplemes, mi preciosa Chiqui. Gracias por estos siete meses y por hacerme sentir en casa en nuestra primera Navidad juntos.</p>
<p>Te amo con todo mi corazón, mi bombo hermoso.</p>
<footer>Con muchísimo amor,<div class="v7-sign">Tu bombo negrito favorito <span aria-hidden="true">♥</span></div></footer></div></article>`+'<div class="v7-letter-nav">'+button('close','Volver a la cabaña')+button('replay','Volver al tren')+'</div>');break;
      case 'close':close();break;
      case 'replay':close();hasKey=unlocked=false;card=0;show('ride');if(audible)setAudio(true);break;
    }
  }
  $('#v7Start').onclick=billet;
  $('#v7Note').onclick=()=>action('note');
  points.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(b)action(b.dataset.action)});
  contents.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b)action(b.dataset.do)});
  $('#v7Return').onclick=()=>show('ride');
  $('.v7-close').onclick=close;
  dlg.addEventListener('click',e=>{if(e.target===dlg)close()});
  dlg.addEventListener('cancel',e=>{e.preventDefault();close()});
  dlg.addEventListener('close',()=>{if(!dlg.open)contents.textContent=''});
  let touchX=null,touchY=0;
  dlg.addEventListener('touchstart',e=>{
    touchX=e.touches.length===1 ? e.touches[0].clientX : null;
    touchY=e.touches[0].clientY
  },{passive:true});
  dlg.addEventListener('touchend',e=>{
    if(touchX===null)return;
    const point=e.changedTouches[0],dx=point.clientX-touchX,dy=point.clientY-touchY;
    touchX=null;
    if($('.v7-post')&&Math.abs(dx)>52&&Math.abs(dx)>Math.abs(dy)*1.4)turn(dx<0?1:-1)
  },{passive:true});
  document.addEventListener('keydown',e=>{
    if(!active)return;
    if(dlg.open){if($('.v7-post')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1)}return}
    if(busy)return;
    if(view==='room'&&!pan.hidden&&['ArrowRight','ArrowLeft'].includes(e.key))look(angle+(e.key==='ArrowLeft'?-1:1));
    if(e.key==='Escape'&&view==='door')show('arrival');
    else if(e.key==='Escape'&&(view==='glass'||view==='arrival'))show('ride');
  });
  function start(){
    if(active)return;
    clearTimeout(returnTask);active=true;busy=false;stamped=false;card=0;distance=0;time=0;
    trip++;hasKey=unlocked=false;running=heat=angle=0;swap=false;
    preload('estacion');preload('sierra');preload('grabado');
    if(!pine.getAttribute('src'))pine.src=file(assets+'abeto.webp');
    show('cover');playback();root.style.opacity='';
  }
  function stop(){
    if(!active)return;
    active=false;trip++;cancelAnimationFrame(fireRamp);clearTimeout(tipTask);$('#v7Tip').hidden=true;
    $('#v7Station').hidden=true;root.classList.remove('v7-trip','v7-walk','v7-open','v7-keying');
    clearInterval(trackFade);clearTimeout(stampTask);clearTimeout(returnTask);
    busy=false;$('#v7Fade').classList.remove('v7-dark');cancelAnimationFrame(anim);close();setAudio(false);
    picture.style.transform='none';mutedByChoice=false;
  }
  if(library){
    launcher.onclick=()=>goToScreen(screens.home,root);
    new MutationObserver(list=>{if(list.some(m=>m.oldValue.split(' ').includes('active')!==root.classList.contains('active')))root.classList.contains('active')?start():stop()}).observe(root,{attributes:true,attributeOldValue:true,attributeFilter:['class']});
    $('#v7Home').onclick=()=>{if(transitionInProgress)return;stop();goToScreen(root,screens.home);returnTask=setTimeout(()=>launcher.focus({preventScroll:true}),705)};
    if(location.hash==='#vii'){screens.cover.classList.remove('active');root.classList.add('active');start()}
  }else{
    $('#v7Home').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/></svg><span>SHEMLUM</span>';
    roll($('#v7Home'),'Reiniciar el viaje');
    $('#v7Home').onclick=()=>{stop();start()};
    start();
  }
  window.addEventListener('resize',layout);
  document.addEventListener('visibilitychange',()=>{
    if(!active)return;
    if(document.hidden){stopTracks();synth?.suspend().catch(()=>{})}
    else if(audible){synth?.resume().catch(()=>{});background()}
    playback();
  });
  window.addEventListener('pagehide',stopTracks);
  window.addEventListener('pageshow',e=>{
    if(!e.persisted||!active||document.hidden)return;
    layout();playback();
    if(audible)background()
  });
})();
