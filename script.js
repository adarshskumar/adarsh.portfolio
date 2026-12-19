// A lightweight canvas network that responds to the pointer.
const canvas=document.querySelector('#network');
const hero=document.querySelector('.hero');
const ctx=canvas.getContext('2d');
const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
let width=0,height=0,points=[],pointer=null,frame=0,visible=true,last=0;
function resizeNetwork(){
  const rect=hero.getBoundingClientRect();
  width=rect.width;height=rect.height;
  const ratio=Math.min(window.devicePixelRatio||1,2);
  canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
  ctx.setTransform(ratio,0,0,ratio,0,0);
  const count=Math.min(125,Math.max(24,Math.round(width*height/6500)));
  points=Array.from({length:count},()=>({
    x:Math.random()*width,y:Math.random()*height,
    vx:(Math.random()-.5)*.32,vy:(Math.random()-.5)*.32,
    ox:0,oy:0,r:1+Math.random()*1.3
  }));
  drawNetwork(0);
}
function drawNetwork(dt){
  ctx.clearRect(0,0,width,height);
  const range=width<640?105:145;
  for(const p of points){
    p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(p.x<0||p.x>width){p.vx*=-1;p.x=Math.max(0,Math.min(width,p.x))}
    if(p.y<0||p.y>height){p.vy*=-1;p.y=Math.max(0,Math.min(height,p.y))}
    let tx=0,ty=0;
    if(pointer){
      const dx=p.x-pointer.x,dy=p.y-pointer.y,d=Math.hypot(dx,dy);
      if(d>0&&d<150){const force=(1-d/150)*32;tx=dx/d*force;ty=dy/d*force}
    }
    p.ox+=(tx-p.ox)*.09;p.oy+=(ty-p.oy)*.09;
  }
  for(let i=0;i<points.length;i++){
    const a=points[i],ax=a.x+a.ox,ay=a.y+a.oy;
    for(let j=i+1;j<points.length;j++){
      const b=points[j],bx=b.x+b.ox,by=b.y+b.oy,d=Math.hypot(ax-bx,ay-by);
      if(d<range){
        ctx.strokeStyle=`rgba(126,164,255,${(1-d/range)*.42})`;
        ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.stroke();
      }
    }
    if(pointer){
      const d=Math.hypot(ax-pointer.x,ay-pointer.y);
      if(d<range){ctx.strokeStyle=`rgba(150,183,255,${(1-d/range)*.65})`;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(pointer.x,pointer.y);ctx.stroke()}
    }
    ctx.fillStyle='rgba(151,182,255,.78)';ctx.beginPath();ctx.arc(ax,ay,a.r,0,Math.PI*2);ctx.fill();
  }
}
function tick(time){
  frame=0;
  if(!visible||motion.matches)return;
  const dt=last?Math.min((time-last)/16.67,2):1;last=time;
  drawNetwork(dt);frame=requestAnimationFrame(tick);
}
function start(){
  if(!frame&&visible&&!motion.matches){last=0;frame=requestAnimationFrame(tick)}
}
function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0}
hero.addEventListener('pointermove',e=>{
  const rect=hero.getBoundingClientRect();
  pointer={x:e.clientX-rect.left,y:e.clientY-rect.top};
});
hero.addEventListener('pointerleave',()=>{pointer=null});
window.addEventListener('resize',resizeNetwork);
motion.addEventListener('change',()=>{stop();pointer=null;drawNetwork(0);start()});
if('IntersectionObserver' in window){
  new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;
    if(visible)start();else stop();
  }).observe(hero);
}
resizeNetwork();start();
