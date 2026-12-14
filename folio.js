(() => {
 'use strict';
 const one=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
 const cover=one('.cover'),mast=one('#mast'),work=one('#selected-work'),profile=one('#about'),contact=one('#contact');
 const articles=all('.chapter'),jump=all('[data-chapter]'),images=all('[data-print]');
 const desktop=matchMedia('(min-width:761px)'),narrow=matchMedia('(max-width:680px)'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const motion=one('#motion');let paused=false;const still=()=>paused||reduce.matches;
 const labels=[['Market insight','insight'],['Agent strategy','agent'],['AI creation','music'],['User growth','growth']];
 // The fixed plate changes once as the new heading reaches the reading line. Everything else scrolls natively.
 const canvas=one('#dissolve'),ctx=canvas.getContext('2d');canvas.width=640;canvas.height=480;
 const tile=12,tiles=[];for(let y=0;y<canvas.height;y+=tile)for(let x=0;x<canvas.width;x+=tile){
   const salt=Math.sin(x*1.79+y*9.13)*4194.13;
   const t=.48*x/canvas.width+.30*y/canvas.height+.12*(.5+.5*Math.sin(x*.017+y*.019))+.1*(salt-Math.floor(salt));
   tiles.push([x,y,t]);
 }tiles.sort((a,b)=>a[2]-b[2]);
 let current=-1,frame=0;
 function settle(){cancelAnimationFrame(frame);frame=0;canvas.style.display='none'}
 function select(i){if(i===current)return;const before=current;current=i;
   const previous=images[before],next=images[i];
   const blend=previous&&desktop.matches&&!still()&&next.complete&&next.naturalWidth&&previous.complete&&previous.naturalWidth;
   if(blend){if(!frame)ctx.drawImage(previous,0,0,640,480);cancelAnimationFrame(frame);canvas.style.display='block'}else settle();
   images.forEach((n,j)=>n.classList.toggle('active',j===i));
   one('#plate-en').textContent=labels[i][0];one('#plate-glyph').src='images/mark-'+labels[i][1]+'.svg';one('#plate-number').textContent='0'+(i+1);
   jump.forEach((x,j)=>{if(i===j)x.setAttribute('aria-current','location');else x.removeAttribute('aria-current')});
   if(!blend)return;
   const start=performance.now(),backwards=i<before;let count=0;
   function draw(now){let t=Math.min(1,(now-start)/480);t=t*t*(3-2*t);
    while(count<tiles.length){let [x,y,k]=tiles[backwards?tiles.length-1-count:count];if((backwards?1-k:k)>t+.001)break;
     let w=Math.min(tile,640-x),h=Math.min(tile,480-y);ctx.drawImage(next,x*next.naturalWidth/640,y*next.naturalHeight/480,w*next.naturalWidth/640,h*next.naturalHeight/480,x,y,w,h);count++}
    if(t>=1)settle();else frame=requestAnimationFrame(draw)
   }frame=requestAnimationFrame(draw)
 }
 let pending=false;
 function readPosition(){pending=false;const hh=mast.offsetHeight,reading=hh+Math.min(220,(innerHeight-hh)*.3),cr=cover.getBoundingClientRect(),pr=profile.getBoundingClientRect(),fr=contact.getBoundingClientRect();
   mast.classList.toggle('mast-paper',cr.bottom<hh&&fr.top>hh);mast.classList.toggle('mast-dark',fr.top<=hh);mast.classList.toggle('mast-over',cr.bottom>=hh&&scrollY>30);
   const last=scrollY+innerHeight>=document.documentElement.scrollHeight-4;
   const activeNav=last||fr.top<=reading?'#contact':pr.top<=reading?'#about':work.getBoundingClientRect().top<=reading?'#selected-work':'';
   all('.mast-inner nav a').forEach(a=>{if(a.hash===activeNav)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
   let i=0;articles.forEach((el,j)=>{if(el.getBoundingClientRect().top<=reading)i=j});select(i)
 }
 const thread=one('.filament path');let bend=0,filamentFrame=0,scrollLast=scrollY;
 function relax(){bend*=.845;if(Math.abs(bend)<.075||still()||!desktop.matches){bend=0;thread.setAttribute('d','M0 8H600');filamentFrame=0;return}const mid=(8+bend).toFixed(2);thread.setAttribute('d',`M0 8C140 ${mid} 460 ${mid} 600 8`);filamentFrame=requestAnimationFrame(relax)}
 function onScroll(){const y=scrollY,dy=y-scrollLast;scrollLast=y;if(desktop.matches&&!still()&&dy&&one('.stage').getBoundingClientRect().bottom>0&&work.getBoundingClientRect().top<innerHeight){bend=Math.max(-8,Math.min(8,bend+dy*.17));if(!filamentFrame)filamentFrame=requestAnimationFrame(relax)}if(!pending){pending=true;requestAnimationFrame(readPosition)}}
 addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll,{passive:true});
 all('details').forEach(detail=>detail.addEventListener('toggle',()=>{detail.querySelector('.detail-label').textContent=detail.open?'收起项目笔记':'阅读项目笔记';onScroll()}));
 readPosition();
 const clock=one('#clock'),time=new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});function showTime(){let d=new Date;clock.textContent=time.format(d);clock.dateTime=d.toISOString()}showTime();setInterval(showTime,30000);
 // Only small reflected strokes and a handful of stars move. The traveler, horizon and type stay fixed.
 const film=one('#atmosphere'),ink=film.getContext('2d');let visible=true,raf=0,last=0,elapsed=0,traces=[],W=0,H=0,box={};
 function rand(index){let v=Math.sin(index*357.27+19.1)*43758.5453;return v-Math.floor(v)}
 function measure(){W=cover.clientWidth;H=cover.clientHeight;const mobile=narrow.matches,iw=mobile?336:880,ih=mobile?660:530,scale=Math.max(W/iw,H/ih);const dpr=Math.min(devicePixelRatio||1,1.5);film.width=Math.round(W*dpr);film.height=Math.round(H*dpr);ink.setTransform(dpr,0,0,dpr,0,0);box={iw,ih,scale,left:(W-iw*scale)*(mobile?.54:.64),top:(H-ih*scale)*(mobile?.52:.54),sx:iw*(mobile?.688:.715),horizon:ih*(mobile?.594:.604)};}
 function dot(x,y,r,a,c='#ffd898'){if(a<=.01)return;ink.fillStyle=c;ink.globalAlpha=Math.min(1,a);ink.fillRect(Math.round(x),Math.round(y),r,r)}
 function paint(now){if(!visible||document.hidden||still()){raf=0;return}if(!last||now-last>=42){const dt=last?Math.min(80,now-last):40;elapsed+=dt/1000;last=now;ink.clearRect(0,0,W,H);
   const {scale,left,top,sx,horizon,iw,ih}=box;
   for(let i=0;i<51;i++){const t=rand(i+11),a=.24*Math.pow(Math.max(0,Math.sin(elapsed*(.65+rand(i)) + i*4.1)),3),u=sx+(rand(i+70)-.5)*(12+70*t),v=horizon+5+t*(ih*.12);if(u>iw*.75||u<iw*.44)continue;ink.globalAlpha=a;ink.fillStyle=i%3?'#ffdc85':'#fff2b5';ink.fillRect(Math.round(left+u*scale),Math.round(top+v*scale),Math.round((1+t*3.4)*scale),Math.max(1,scale*.8))}
   for(let i=0;i<24;i++){let a=.65*Math.pow(Math.max(0,Math.sin(elapsed*(.53+rand(i)*.5)+i*3.45)),9);dot(left+iw*rand(i+352)*scale,top+ih*rand(i+890)*.29*scale,Math.max(1,scale),a,'#ffedcb')}
   traces=traces.filter(t=>now-t.t<900);for(const pt of traces){const age=(now-pt.t)/900;for(let j=0;j<6;j++){let a=(1-age)**2*rand(pt.s+j)*.78;dot(pt.x+(rand(pt.s+j+11)-.5)*(48+age*14),pt.y+(rand(pt.s+j+27)-.5)*46-age*7,j%4===0?3:2,a,'#ffe1a5')}}ink.globalAlpha=1
  }raf=requestAnimationFrame(paint)}
 function wake(){if(visible&&!still()&&!document.hidden&&!raf){last=0;raf=requestAnimationFrame(paint)}}
 function syncMotion(){motion.setAttribute('aria-pressed',String(paused));motion.setAttribute('aria-label',paused?'继续画面动效':'暂停画面动效');one('#motion-text').textContent=paused?'继续动效':'暂停动效';if(still()){cancelAnimationFrame(raf);raf=0;traces=[];settle();ink.clearRect(0,0,W,H)}else wake()}
 motion.addEventListener('click',()=>{paused=!paused;syncMotion()});reduce.addEventListener('change',syncMotion);document.addEventListener('visibilitychange',wake);let nextTrail=0,serial=0;
 function mark(e){if(still()||e.target.closest('a,button'))return;let t=performance.now();if(nextTrail>t)return;nextTrail=t+38;const r=cover.getBoundingClientRect();traces.push({x:e.clientX-r.left,y:e.clientY-r.top,t,s:++serial*8});if(traces.length>14)traces.shift();wake()}
 cover.addEventListener('pointermove',mark,{passive:true});cover.addEventListener('pointerdown',mark,{passive:true});
 new ResizeObserver(()=>{measure();wake()}).observe(cover);new IntersectionObserver(([e])=>{visible=e.isIntersecting;wake()}).observe(cover);measure();wake();
 const copy=one('#copy-email'),status=one('#copy-status');let reset;
 copy.addEventListener('click',async()=>{const s=one('.email').textContent.trim();let msg;try{await navigator.clipboard.writeText(s);msg='邮箱已复制'}catch{const r=document.createRange();r.selectNodeContents(one('.email'));getSelection().removeAllRanges();getSelection().addRange(r);msg='已选中邮箱，可手动复制'}copy.querySelector('span').textContent=msg;status.textContent=msg;clearTimeout(reset);reset=setTimeout(()=>{copy.querySelector('span').textContent='复制邮箱';status.textContent=''},2600)});
})();
