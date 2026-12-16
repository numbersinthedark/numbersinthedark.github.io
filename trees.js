(()=>{
const c=document.querySelector('canvas'),ctx=c.getContext('2d'),rand=Math.random,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
let W,H,L,nodes,active,kids,phase,time,wait,rate=1,paused=matchMedia('(prefers-reduced-motion: reduce)').matches

let walls=[], dirty=true, scale=1, dx=0, dy=0
function pageHeight(){
 return Math.max(innerHeight,Math.ceil(document.querySelector('footer').getBoundingClientRect().bottom+scrollY))
}
function fit(){
 if(!W)return
 const w=document.documentElement.clientWidth,h=pageHeight()
 const d=Math.min(2,devicePixelRatio,6000/h,Math.sqrt(4500000/(w*h)))
 scale=Math.min(1,w/W,h/H);dx=(w-W*scale)/2;dy=0
 if(c.width!==Math.round(w*d))c.width=Math.round(w*d)
 if(c.height!==Math.round(h*d))c.height=Math.round(h*d)
 c.style.width=w+'px';c.style.height=h+'px'
 ctx.setTransform(d*scale,0,0,d*scale,d*dx,0)
 dirty=true
}
function invalidate(){dirty=true}
function measure(){
 const next=[]
 function box(x,y,r,b){y+=scrollY;b+=scrollY;next.push([(x-dx-10)/scale,(y-dy-10)/scale,(r-dx+10)/scale,(b-dy+10)/scale])}
 for(const el of document.querySelectorAll('header svg,h1,header,footer,blockquote,.post,details,hr,main,article')){
 if(!el.getClientRects().length)continue
 const {left:x,top:y,right:r,bottom:b}=el.getBoundingClientRect()
 if(el.matches('svg,h1')){box(x,y,r,b);continue}
 const css=getComputedStyle(el)
 if(+parseFloat(css.borderLeftWidth))box(x,y,x+parseFloat(css.borderLeftWidth),b)
 if(+parseFloat(css.borderRightWidth))box(r-parseFloat(css.borderRightWidth),y,r,b)
 }
 dirty=false
 if(JSON.stringify(next)===JSON.stringify(walls))return
 walls=next
 if(!nodes.length)return
 // A layout change can move an obstacle across an existing branch.
 // First pivot the branch around its fixed parent. Only re-anchor a
 // whole tree if no pivot works or its seed itself is now obstructed.
 for(const tree of trees){
  const group=nodes.filter(b=>b.tree===tree.root)
  for(const joint of group){
   if(!blocked(joint))continue
   if(joint.p&&pivot(joint,group))continue
   if(!relocate(group)){start();return}
   break
  }
 }
 for(const b of nodes){b.ox=b.x;b.oy=b.y}
 asleep=false;quiet=age=0
}
function pivot(joint,group){
 const moved=new Set([joint])
 for(const b of group)if(moved.has(b.p))moved.add(b)
 const original=Array.from(moved,b=>[b,b.x,b.y])
 const p=joint.p
 for(let i=1;i<=90;i++)for(const sign of [1,-1]){
  const turn=sign*i*Math.PI/90,c=Math.cos(turn),s=Math.sin(turn)
  for(const [b,x,y] of original){
   b.x=p.x+(x-p.x)*c-(y-p.y)*s
   b.y=p.y+(x-p.x)*s+(y-p.y)*c
  }
  if(original.every(([b])=>legal(b,nodes))){
   for(const b of moved){b.a+=turn;b.vx=b.vy=0}
   return true
  }
 }
 for(const [b,x,y] of original){b.x=x;b.y=y}
 return false
}
function relocate(group){
 const original=group.map(b=>[b,b.x,b.y]),others=nodes.filter(b=>b.tree!==group[0])
 const root=group[0]
 for(let i=1;i<=400;i++){
  const radius=4*Math.pow(i,.8),theta=i*2.399963229728653
  const x=radius*Math.cos(theta),y=radius*Math.sin(theta)
  for(const [b,u,v] of original){b.x=u+x;b.y=v+y}
  if(root.x<8||root.x>W-8||root.y<8||root.y>H-8||blocked(root))continue
  if(others.some(q=>dist(root,q)<15||(q.p&&gap(root,q)<8)))continue
  if(group.every(b=>!b.p||legal(b,others))){
   for(const b of group)b.vx=b.vy=0
   return true
  }
 }
 return false
}
function blocked(b,rects=walls){
 const a=b.p||b,dx=b.x-a.x,dy=b.y-a.y
 for(const [l,t,r,d] of rects){
 if(Math.max(a.x,b.x)<l||Math.min(a.x,b.x)>r||Math.max(a.y,b.y)<t||Math.min(a.y,b.y)>d)continue
 let lo=0,hi=1
 if(dx){let u=(l-a.x)/dx,v=(r-a.x)/dx;lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v))}
 if(dy){let u=(t-a.y)/dy,v=(d-a.y)/dy;lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v))}
 if(lo<=hi)return true
 }
 return false
}
function start(){
 W=document.documentElement.clientWidth;H=pageHeight();L=Math.min(85,W*.18,H*.22)
 nodes=[];fit();measure();trees=[]; order=[];quiet=age=acc=0; asleep=false;current=null
 for(let i=0;i<3;i++){
 let root,tries=0
 do{tries++;root={x:8+rand()*(W-16),y:8+rand()*(H-16),open:true}}
 while(tries<3000&&(blocked(root)||nodes.some(q=>dist(q,root)<(tries>150?16:Math.min(2.3*L,W*.27,H*.27)))||tries<100&&![0,1,2,3,4,5,6,7].some(i=>legal(point(root,i*Math.PI/4),nodes))))
 if(blocked(root)||nodes.some(q=>dist(q,root)<16)){nodes=[];kids=[];phase='done';return}
 root.tree=root;nodes.push(root);trees.push({root,front:[root]})
 }
 kids=[];phase='rest';time=0;wait=.45
}
let trees,order,current
function point(p,a,r=L){return {p,a,tree:p.tree,x:p.x+r*Math.cos(a),y:p.y+r*Math.sin(a),open:!p.open}}
function gap(q,b){
 let a=b.p,x=b.x-a.x,y=b.y-a.y,t=Math.max(0,Math.min(1,((q.x-a.x)*x+(q.y-a.y)*y)/(x*x+y*y)))
 return Math.hypot(q.x-a.x-t*x,q.y-a.y-t*y)
}
function side(a,b,q){return (b.x-a.x)*(q.y-a.y)-(b.y-a.y)*(q.x-a.x)}
function legal(b,others){
 if(blocked(b)||b.x<8||b.x>W-8||b.y<8||b.y>H-8)return false
 for(let q of others){
 if(q===b||q.p===b)continue
 if(Math.abs(q.x-b.x)>2*L+16||Math.abs(q.y-b.y)>2*L+16)continue
 if(q!==b.p&&(dist(q,b)<15||gap(q,b)<8))return false
 if(!q.p)continue
 if(gap(b,q)<8)return false
 if(side(b.p,b,q)*side(b.p,b,q.p)<0&&side(q.p,q,b)*side(q.p,q,b.p)<0)return false
 }
 return true
}

const LIMIT=8, RADIUS=1.65, DT=1/90
let quiet=0,age=0,asleep=false
function crowded(pool,added){
 const r2=(RADIUS*L)**2
 const near=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2<=r2
 return pool.some(center=>{
 if(!added.some(b=>near(center,b)))return false
 let n=0
 for(const b of pool)if(near(center,b)&&++n>LIMIT)return true
 return false
 })
}
function roll(){
 if(!order.length){
 order=trees.filter(t=>t.front.length)
 for(let i=order.length-1;i>0;i--){
 let j=Math.floor(rand()*(i+1));[order[i],order[j]]=[order[j],order[i]]
 }
 }
 if(!order.length){phase='done';return}
 current=order.pop();active=current.front
 let pool=nodes.slice(),requests=[]
 for(let p of active){let n=Math.floor(rand()*3);while(n--)requests.push({p,key:rand()})}
 for(let {p} of requests.sort((a,b)=>a.key-b.key)){
 let a=rand()*2*Math.PI
 for(let i=0;i<96;i++){
 let b=point(p,a+i*2.399963229728653)
 if(legal(b,pool)){kids.push(b);pool.push(b);break}
 }}
 time=0

 if(kids.length&&crowded(pool,kids)){kids=[];current.front=[];wait=.22;return}
 if(kids.length){nodes.push(...kids);phase='grow';age=quiet=0;asleep=false}
 else{
 if(active[0]!==current.root)current.front=[]
 wait=.22
 }
}

function settle(){
 // Repel all pairs in Cartesian space. Project motion onto rigid links.
 const dt=DT,drag=Math.exp(-(2.65+Math.min(6,Math.max(0,age-2)*2))*dt)
 for(const b of nodes){b.fx=b.fy=0;b.ox=b.x;b.oy=b.y}
 for(let i=0;i<nodes.length;i++){
 const b=nodes[i]
 for(let j=0;j<i;j++){
 const q=nodes[j],x=(b.x-q.x)/L,y=(b.y-q.y)/L,r=.075+x*x+y*y,k=1/(r*r)
 b.fx+=x*k;b.fy+=y*k;q.fx-=x*k;q.fy-=y*k
 }}
 for(const b of nodes)if(b.p){
 // Short-range cushion allows nodes to slide along boundaries.
 const push=d=>3*Math.max(0,1-d/25)**2
 b.fx+=push(b.x-8)-push(W-8-b.x);b.fy+=push(b.y-8)-push(H-8-b.y)
 for(const [l,t,r,d] of walls){
 // Apply a cushion to links as well as their endpoints.
 if(Math.min(b.x,b.p.x)>r+25||Math.max(b.x,b.p.x)<l-25||
    Math.min(b.y,b.p.y)>d+25||Math.max(b.y,b.p.y)<t-25)continue
 for(let i=1;i<=4;i++){
  const u=i/4,px=b.p.x+(b.x-b.p.x)*u,py=b.p.y+(b.y-b.p.y)*u
  const x=px-Math.max(l,Math.min(r,px)),y=py-Math.max(t,Math.min(d,py)),m=Math.hypot(x,y)
  if(!m||m>=25)continue
  const k=push(m)*(i===4?1:.35)/m
  b.fx+=u*x*k;b.fy+=u*y*k
  if(b.p.p){b.p.fx+=(1-u)*x*k;b.p.fy+=(1-u)*y*k}
 }
 }
 }
 for(const b of nodes)if(b.p){
 b.vx=drag*((b.vx||0)+dt*L*22*b.fx);b.vy=drag*((b.vy||0)+dt*L*22*b.fy)
 const scale=dt/Math.sqrt(1+(b.vx*b.vx+b.vy*b.vy)/(230*230))
 b.x+=b.vx*scale;b.y+=b.vy*scale
 }
 for(let pass=0;pass<12;pass++){
 for(let j=trees.length;j<nodes.length;j++){
 let b=nodes[pass%2?nodes.length+trees.length-1-j:j],p=b.p,x=b.x-p.x,y=b.y-p.y
 const k=(1-L/Math.hypot(x,y))*(p.p?.5:1)
 b.x-=k*x;b.y-=k*y
 if(p.p){p.x+=k*x;p.y+=k*y}
 }}
 // Try the coupled step first. Resolve blocked joints independently.
 let ok=true
 for(const b of nodes)if(b.p){
 b.target=Math.atan2(b.y-b.p.y,b.x-b.p.x)
 b.x=b.p.x+L*Math.cos(b.target);b.y=b.p.y+L*Math.sin(b.target)
 }
 for(const b of nodes)if(b.p&&(!legal(b,nodes)||Math.hypot(b.x-b.ox,b.y-b.oy)>3)){ok=false;break}
 if(!ok){
 for(const b of nodes){b.x=b.ox;b.y=b.oy;b.group=b.group||[];b.group.length=0;b.group.push(b)}
 for(let i=nodes.length-1;i>=trees.length;i--){
 let b=nodes[i];b.p.group.push(...b.group)
 let delta=Math.atan2(Math.sin(b.target-b.a),Math.cos(b.target-b.a))
 for(let n=0;n<4&&Math.abs(delta)>1e-6;n++,delta*=.5){
 const a=b.a+delta,x=b.p.x+L*Math.cos(a)-b.x,y=b.p.y+L*Math.sin(a)-b.y
 for(const q of b.group){q.x+=x;q.y+=y}
 if(b.group.every(q=>Math.hypot(q.x-q.ox,q.y-q.oy)<=3&&legal(q,nodes))){b.a=a;break}
 for(const q of b.group){q.x-=x;q.y-=y}
 }
 }
 }
 for(const b of nodes)if(b.p){
 if(ok)b.a=b.target
 b.vx=(b.x-b.ox)/dt;b.vy=(b.y-b.oy)/dt
 }
}

function tick(){
 time+=DT
 if(!asleep){
 age+=DT
 settle()
 // Require every node to stay within a subpixel neighborhood.
 if(!quiet)for(const b of nodes){b.anchorX=b.x;b.anchorY=b.y}
 let slow=true
 for(const b of nodes)if((b.x-b.anchorX)**2+(b.y-b.anchorY)**2>.75**2){slow=false;break}
 quiet=slow?quiet+DT:0
 if(quiet>=.4){
 asleep=true
 for(const b of nodes){b.vx=b.vy=0;b.ox=b.x;b.oy=b.y}
 }
 }
 if(phase==='grow'&&time>=1.25){
 current.front=kids;kids=[];phase='rest';time=0;wait=.12
 }else if(phase==='rest'&&asleep&&time>=wait)roll()
}
function draw(){
 ctx.clearRect(0,0,W,H)
 const u=Math.min(1,time/1.05),g=u*u*(3-2*u),growing=phase==='grow'
 const a=Math.min(1,acc)
 for(let i=0;i<nodes.length;i++){
 const b=nodes[i],kid=growing&&i>=nodes.length-kids.length
 b.X=b.x+(1-a)*((b.ox??b.x)-b.x)
 b.Y=b.y+(1-a)*((b.oy??b.y)-b.y)
 if(kid){b.X=b.p.X+(b.X-b.p.X)*g;b.Y=b.p.Y+(b.Y-b.p.Y)*g}
 if(!b.p)continue
 ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(b.p.X,b.p.Y);ctx.lineTo(b.X,b.Y);ctx.stroke()
 }
 for(let i=0;i<nodes.length;i++){
 const b=nodes[i]
 let s=growing&&i>=nodes.length-kids.length?Math.min(1,Math.max(0,(time-1.05)/.2)):1
 if(!s)continue
 ctx.beginPath();ctx.lineWidth=1.8*s;ctx.arc(b.X,b.Y,(b.open?4.9:4)*s,0,Math.PI*2);ctx.fillStyle=b.open?'white':'black';ctx.fill();if(b.open)ctx.stroke()
 }
 ctx.globalAlpha=1

}
let last=0,acc=0
function frame(t){
 if(dirty)measure()
 if(!paused){
 const begin=performance.now()
 acc+=Math.min(24,t-last)*rate/(1000*DT)
 while(acc>=1){tick();acc--;if(performance.now()-begin>6){acc%=1;break}}
 }
 last=t;draw();requestAnimationFrame(frame)
}
const pauseBtn=document.querySelector('#pause'),speedBtn=document.querySelector('#speed')
function label(){pauseBtn.textContent=paused?'Play':'Pause'}
pauseBtn.onclick=()=>{paused=!paused;label()}
speedBtn.onclick=()=>{rate=rate===1?5:rate===5?20:1;speedBtn.textContent=rate+'×'}
document.querySelector('#reset').onclick=start
window.addEventListener('resize',fit)

document.addEventListener('toggle',invalidate,true)

if(typeof ResizeObserver!=='undefined')new ResizeObserver(fit).observe(document.body)
document.fonts.ready.then(invalidate)
let authorView=location.hash==='#author'
window.addEventListener('hashchange',()=>{
 const next=location.hash==='#author'
 if(document.getElementById('landing')&&next!==authorView)start()
 authorView=next
})
window.addEventListener('pageshow',e=>{if(e.persisted)start()})
function launch(){start(); label(); requestAnimationFrame(frame)}
if(document.readyState==='complete')launch()
else window.addEventListener('load',launch,{once:true})

})()