'use strict'
window.world=(()=>{
 const map=$('map'),W=600,H=338
 let g=map.getContext('2d',{alpha:false})
 const scenes=['studio','ruang','kedai'].map(key=>{let im=new Image();im.src=key+'.webp';return im}),icons={}
 let floor=1,bg=scenes[1],staffKey='',transitTimer,passed=false
 const location=()=>floor
 for(let k in sprites){let im=new Image();im.src=pixel(k);icons[k]=im}
 const {box,tile,shadow}=art
 const {wood,plant,coffee,book,sofa,chair,desk,study,divider,rug,edge}=decor
 decor.use(g)
 let vw=0,vh=0,sc=1,base=1,zoom=1,cx=300,cy=169,follow=true,last=0,t=0
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 const pos=(x,y)=>({x,y})
 const stopAt=[pos(229,235),pos(302,237),pos(373,238)]
 let obstacles=[],corners=[],links=[],seats=[],idlePoints=[]
 function configure(i){
  floor=i;bg=scenes[i]
  const places=layouts[i]
  seats=places.map(([x,y,kind])=>[x-(kind==='pc'?12:8),y-(kind==='lounge'?37:27)])
  obstacles=places.map(([x,y,type])=>[x-43,y-(type==='lounge'?51:44),x+43,y+3])
  obstacles.push([20,141,50,181],[551,143,582,180],[23,199,55,234],[546,196,578,234],[285,122,315,136])
  idlePoints=[[297,256,'wave'],[145,246,'read'],[192,232,'wave'],[50,265,'read'],[442,246,'drink'],[546,258,'drink'],[398,229,'drink'],[108,142,'read'],[472,142,'wave'],[318,153,'read']]
  graph()
 }
 const walkable=(x,y)=>x>=20&&x<=580&&y>=137&&y<=271&&!obstacles.some(([u,v,w,h])=>x>=u&&x<=w&&y>=v&&y<=h)
 function clear(a,b){
  let n=Math.ceil(distance(a,b)/2.5)
  for(let i=1;i<=n;i++)if(!walkable(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false
  return true
 }
 // Visible corner graph with collision padding. Long routes keep the corridor free.
 function graph(){
  corners=[pos(298,235),pos(170,232),pos(435,232),pos(300,143),pos(459,242),pos(121,248)]
  for(const [x,y,r,b] of obstacles)for(const p of [pos(x-4,y-4),pos(x-4,b+4),pos(r+4,y-4),pos(r+4,b+4)])if(walkable(p.x,p.y))corners.push(p)
  corners=corners.filter(q=>walkable(q.x,q.y))
  links=corners.map(a=>corners.map((b,i)=>[i,clear(a,b)?distance(a,b):Infinity]).filter(v=>isFinite(v[1])&&v[1]>0))
 }
 function nearest(x,y){
  x=clamp(x,20,580);y=clamp(y,138,270)
  if(walkable(x,y))return pos(x,y)
  for(let d=3;d<90;d+=3)for(let i=0;i<16;i++){
   let a=i*Math.PI/8,q=pos(x+d*Math.sin(a),y+d*Math.cos(a))
   if(walkable(q.x,q.y))return q
  }
  return stopAt[1]
 }
 function path(a,b){
  if(clear(a,b))return [b]
  const prev=[],seen=new Set(),d=corners.map(q=>clear(a,q)?distance(a,q):Infinity)
  let end=-1,best=Infinity
  for(let j=0;j<corners.length;j++){
   let n=-1,v=best
   for(let i=0;i<d.length;i++)if(!seen.has(i)&&d[i]<v){v=d[i];n=i}
   if(n<0)break
   seen.add(n)
   const goal=v+distance(corners[n],b)
   if(goal<best&&clear(corners[n],b)){best=goal;end=n}
   for(const [i,w] of links[n])if(v+w<d[i]){d[i]=v+w;prev[i]=n}
  }
  if(end<0)return []
  const steps=[b]
  while(end!==undefined){steps.unshift(corners[end]);end=prev[end]}
  return steps
 }
 function actor(id,x,y,face='down'){
  return {id,x,y,face,sit:false,phase:0,walking:false,act:'',path:[],wait:0,hold:0,carry:false,cb:null}
 }
 const player=actor(0,300,238),oyen=actor(-1,347,251,'left')
 let people=[]
 function seated(a,n,wait){
  a.x=seats[n][0];a.y=seats[n][1];a.sit=true;a.seat=n;a.face='down'
  const kind=layouts[floor][n][2]
  a.act=kind==='lounge'||kind==='pastry'?'drink':kind==='pc'?'work':'read'
  a.wait=wait;a.walking=false;a.path=[]
 }
 const names=namesTeam
 function refreshTeam(){
  const staff=crew(floor),id=floor+'-'+staff.join('-')
  if(id===staffKey)return
  staffKey=id
  people=[player,...staff.map((person,j)=>{
   const a=actor(person,[104,408,482,146,195,550][j],239+j*4,'left')
   a.assigned=[1,0,2,3,1,2][j]
   if(j===0||j===2||j===3)seated(a,a.assigned,4+j*2)
   else a.path=path(a,pos(272+j*12,245))
   return a
  })]
  $('locationName').textContent='Lift · '+(3-floor)+' · '+areas[floor].title
  $('map').setAttribute('aria-label',areas[floor].title+' · '+staff.length+' staf. Ketuk lantai untuk berjalan.')
 }
 const actors=()=>people
 configure(1);refreshTeam()
 oyen.path=[pos(272,258)]
 let particles=[],targets=[],keys=new Set(),down=null,cursor=null,movingTo='',startTime=Date.now(),hasMoved=false,auto=false,autoTimer=0,autoWas=2,patrolStops=0,activeNpc=null
 function pause(){
  keys.clear();down=null;cancelWalk()
 }
 function cancelWalk(){
  player.cb=null;player.path=[];player.walking=false;player.act='';cursor=null;movingTo=''
  if(activeNpc)activeNpc.hold=0
  activeNpc=null
 }
 function sparkle(x,y,key='star',n=5){
  for(let i=0;i<n;i++)particles.push({x,y,key,life:0,dx:(Math.random()-.5)*42,dy:-26-Math.random()*22,delay:i*.056})
 }
 function hearts(){sparkle(player.x,player.y-53,'heart')}
 function profit(){
  if(rate(floor)>0)sparkle(300,169,'coin',3)
 }
 function engage(a){
  cancelWalk();hasMoved=true;follow=true;autoTimer=t
  if(a==='cat')sparkle(oyen.x,oyen.y-20,'heart')
  route(a)
 }
 function go(q,cb=null,label='',npc=null){
  cancelWalk();const point=nearest(q.x,q.y)
  let way=path(player,point)
  if(!way.length){toast('Pilih jalur yang lebih dekat.');return}
  player.path=way;player.cb=cb;movingTo=label;hasMoved=true;follow=true;cursor=point;autoTimer=t
  if(npc){activeNpc=npc;npc.hold=7}
  if(distance(point,player)<3)arrival(player)
 }
 function stopAuto(){if(auto)toggleAuto()}
 function travel(i){
  const changed=floor!==i||window.tower?.visible()
  if(changed){
   pause();particles=[];configure(i);refreshTeam()
   Object.assign(player,actor(0,300,144));Object.assign(oyen,actor(-1,339,250,'left'))
   follow=true;zoom=1;autoTimer=t
   clearTimeout(transitTimer)
   $('liftFloor').textContent='Lt. '+(3-i)+' · '+areas[i].title
   $('passage').hidden=false;passed=true
   transitTimer=setTimeout(()=>{$('passage').hidden=true;passed=false},610)
  }
  window.tower?.enter()
  if(changed){resize();drawWorld()}
 }
 function visit(i,cb=null){travel(i);go(stopAt[i],cb,areas[i].title)}
 function inspect(i,j){
  stopAuto();travel(i)
  const n=layouts[i].findIndex(u=>u[2]==='pc'),at=layouts[i][n]
  const x=j===2?52:j===4?160:at[0]
  go(pos(x,241),()=>sparkle(x,j===2?190:163,'star',10),'Perabot')
 }
 function assignment(i,index,cb){
  stopAuto();travel(i)
  const spot=layouts[i][index]
  go(pos(spot[0],spot[1]+21),cb,areas[i].title)
 }
 function approach(npc,action){
  let q=npc.sit?pos(npc.x,layouts[floor][npc.seat][1]+18):nearest(npc.x+(player.x>npc.x?24:-24),npc.y+2)
  go(q,()=>engage(action),names[npc.id]||'Oyen',npc)
 }
 function activate(a){
  if(modal.open)return false
  if(a==='view'){window.tower?.toggle();return true}
  if(a==='express'){window.tower?.dispatch();return true}
  if(window.tower?.visible()){
   if(a==='errand')window.tower.enter()
   else return false
  }
  if(a==='zoomin'||a==='zoomout'){zoomBy(a==='zoomin'?1.2:1/1.2);return true}
  if(a==='focus'){follow=true;zoom=1;resize();hasMoved=true;return true}
  if(a==='auto'){toggleAuto();return true}
  if(a==='errand'){doErrand();return true}
  if(['study','work','rest','home','talk'].includes(a)){
   if(a==='home'){go(pos(300,270),()=>engage('home'),'Pulang');return true}
   if(a==='talk'){
    const friend=people[1]
    if(friend)approach(friend,'talk');else visit(1,()=>engage('talk'))
    return true
   }
   const i=['study','work','rest'].indexOf(a)
   visit(i,()=>engage(a));return true
  }
  return false
 }
 function arrival(a){
  a.walking=false
  if(a===player){
   let callback=a.cb
   a.cb=null;cursor=null;movingTo='';a.face='down';autoTimer=t
   if(activeNpc)activeNpc.hold=0
   activeNpc=null
   if(callback)callback()
  }else if(a===oyen){a.wait=1.4+Math.random()*3}
  else{
   a.carry=false
   if(a.goalSeat!==undefined){
    let q=seats[a.goalSeat]
    a.transition={x:a.x,y:a.y,to:pos(q[0],q[1]),start:t,seat:a.goalSeat}
    a.face='down'
   }else{
    a.face='down';a.wait=2.5+Math.random()*3;a.act=a.nextAct||'wave'
   }
  }
 }
 function plan(a){
  if(a===oyen){
   let q=pick([pos(498,260),pos(110,250),pos(246,227),pos(392,247),pos(275,260),pos(444,220)])
   a.path=path(a,q);a.wait=.3;return
  }
  let seat=a.assigned
  let was=a.sit
  if(was){
   const out=nearest(seats[a.seat][0],obstacles[a.seat][1]-5)
   a.transition={x:a.x,y:a.y,to:out,start:t};a.face='up';a.sit=false;a.seat=undefined
   a.act='';a.path=[];a.wait=.1;return
  }
  a.act=''
  if(!was&&!actors().some(b=>b.sit&&b.seat===seat||b.goalSeat===seat)&&Math.random()<.75){
   a.goalSeat=seat
   const p=seats[seat];a.path=path(a,nearest(p[0],obstacles[seat][1]-5));if(!a.path.length)a.goalSeat=undefined
  }else{
   const options=idlePoints.filter(p=>Math.abs(p[0]-a.x)>40&&!actors().some(b=>b!==a&&Math.hypot(p[0]-b.x,p[1]-b.y)<31))
   const [x,y,act]=pick(options.length?options:idlePoints)
   a.nextAct=act;a.path=path(a,nearest(x,y));a.carry=a.id%2===0
  }
  a.wait=.5
 }
 function face(a,dx,dy,len){
  if(!len)return
  a.face=Math.abs(dx)>.65*Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down')
  a.phase+=len*.24;a.walking=true
 }
 function step(a,dt){
  if(a.hold>0){a.hold-=dt;a.walking=false;return}
  if(a.transition){
   const f=clamp((t-a.transition.start)/.38,0,1),p=a.transition
   a.x=p.x+(p.to.x-p.x)*f;a.y=p.y+(p.to.y-p.y)*f
   a.walking=true;a.phase+=dt*14
   if(f===1){a.transition=null;if(p.seat!==undefined)seated(a,p.seat,6+Math.random()*7);a.goalSeat=undefined}
   return
  }
  let q=a.path[0]
  if(!q){
   a.walking=false
   if(a!==player&&(a.wait-=dt)<=0)plan(a)
   return
  }
  const dx=q.x-a.x,dy=q.y-a.y,d=Math.hypot(dx,dy),speed=a===player?(movingTo?168:128):a===oyen?43:31+3*(a.id%4)
  const m=Math.min(dt*speed,d)
  if(d>0){a.x+=m*dx/d;a.y+=m*dy/d;face(a,dx,dy,m)}
  if(d<=m+.01){
   a.x=q.x;a.y=q.y;a.path.shift()
   if(!a.path.length)arrival(a)
  }
 }
 function direct(dt){
  let dx=+(keys.has('d')||keys.has('arrowright'))-+(keys.has('a')||keys.has('arrowleft')),dy=+(keys.has('s')||keys.has('arrowdown'))-+(keys.has('w')||keys.has('arrowup'))
  if(!dx&&!dy)return false
  cancelWalk();follow=true;hasMoved=true;autoTimer=t
  const speed=115*dt/Math.hypot(dx,dy),x=player.x+speed*dx,y=player.y+speed*dy
  if(walkable(x,player.y))player.x=x
  if(walkable(player.x,y))player.y=y
  face(player,dx,dy,speed);return true
 }
 function finishStop(z){
  player.act=['read','work','drink'][z]
  if(!auto)return
  autoWas=z;patrolStops++
  if(patrolStops===3){
   const amount=3+s.rank
   patrolStops=0;s.xp+=amount;commit();sparkle(player.x,player.y-53,'star',5)
   toast('Patroli selesai! +'+amount+' XP')
  }
  $('auto').textContent=patrolStops?patrolStops+'/3':'Auto'
 }
 function toggleAuto(){
  if(!auto&&office().phase){toast('Antar titipan dulu untuk memulai patroli.');return}
  auto=!auto;cancelWalk();autoTimer=t-3;hasMoved=true
  $('auto').textContent=auto&&patrolStops?patrolStops+'/3':'Auto'
  $('auto').classList.toggle('selected',auto);$('auto').setAttribute('aria-pressed',auto)
  toast(auto?'Patroli aktif! Kunjungi 3 area untuk bonus XP.':'Patroli berhenti.')
 }
 function placeCamera(){
  const half=vw/(2*sc),hi=vh/(2*sc)
  cx=half>=W/2?W/2:clamp(cx,half,W-half)
  cy=hi>=H/2?H/2:clamp(cy,hi,H-hi)
 }
 function resize(){
  const size=map.getBoundingClientRect();vw=size.width;vh=size.height
  if(!vw||!vh)return
  let dpr=Math.min(1.5,devicePixelRatio||1)
  delete map.dataset.drawn;map.width=Math.round(vw*dpr);map.height=Math.round(vh*dpr);g.imageSmoothingEnabled=false
  base=vh/H
  if(vw/vh<.73)base=Math.max(vh/416,Math.min(vh/338,vw/207))
  if(vw/vh>1.76)base=Math.min(vw/W,vh/310)
  sc=base*zoom
  if(follow){cx=player.x;cy=clamp(player.y-38,162,203)}
  placeCamera()
 }
 function zoomBy(f){
  zoom=clamp(zoom*f,Math.min(1,Math.max(vw/W/base,vh/520/base)),1.72)
  sc=base*zoom;placeCamera()
 }
 function screenPoint(e){
  const r=map.getBoundingClientRect()
  return pos((e.clientX-r.left-vw/2)/sc+cx,(e.clientY-r.top-vh/2)/sc+cy)
 }
 const hit=(x,y,w,h,a)=>targets.push({x:x-w/2,y:y-h/2,w,h,a})
 function hitTest(p){
  return targets.findLast(z=>p.x>=z.x&&p.y>=z.y&&p.x<=z.x+z.w&&p.y<=z.y+z.h)?.a
 }
 function tap(e){
  let p=screenPoint(e),a=hitTest(p);hasMoved=true
  if(!started){started=true;audioSync()}
  if(typeof a==='function'){blip();a();return}
  if(a){fire(a);return}
  if(p.x<0||p.x>W)return
  if(p.y<131){if(Math.abs(p.x-300)<32)fire('lift');else fire('area'+floor);return}
  go(p)
 }
 map.addEventListener('pointerdown',e=>{
  if(e.button!==0||modal.open)return
  down={x:e.clientX,y:e.clientY,cx,cy,id:e.pointerId,pan:false}
  map.setPointerCapture(e.pointerId)
 })
 map.addEventListener('pointermove',e=>{
  if(!down){map.style.cursor=hitTest(screenPoint(e))?'pointer':'crosshair';return}
  if(down.id!==e.pointerId)return
  const dx=e.clientX-down.x,dy=e.clientY-down.y
  if(down.pan||Math.hypot(dx,dy)>8){
   follow=false;down.pan=true;hasMoved=true;cx=down.cx-dx/sc;cy=down.cy-dy/sc;placeCamera();map.style.cursor='grabbing'
  }
 })
 map.addEventListener('pointerup',e=>{
  if(!down||down.id!==e.pointerId)return
  const click=!down.pan;down=null;map.style.cursor='crosshair';if(click)tap(e)
 })
 map.addEventListener('pointercancel',()=>{down=null})
 map.addEventListener('wheel',e=>{e.preventDefault();zoomBy(e.deltaY>0?.91:1.1)},{passive:false})
 document.addEventListener('keydown',e=>{
  if(modal.open||e.ctrlKey||e.metaKey||e.altKey)return
  let key=e.key.toLowerCase()
  if(key==='v'&&!e.repeat){e.preventDefault();fire('view');return}
  if(key==='r'&&!e.repeat){fire('focus');return}
  if(window.tower?.visible()&&['a','s','w','d','arrowleft','arrowright','arrowup','arrowdown','e'].includes(key))window.tower.enter()
  if(['a','s','w','d','arrowleft','arrowright','arrowdown','arrowup'].includes(key)){e.preventDefault();keys.add(key)}
  if(key==='e'&&!e.repeat){
   let closest=actors().slice(1).concat(oyen).sort((a,b)=>distance(a,player)-distance(b,player))[0]
   if(distance(player,closest)<40)approach(closest,closest===oyen?'cat':closest.id===1?'rani':closest.id===2?'bima':'talk')
   else if(distance(player,pos(300,145))<25)fire('lift');else fire(['study','work','rest'][floor])
  }
 })
 document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
 window.addEventListener('blur',()=>{keys.clear();down=null})
 window.addEventListener('resize',resize)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){tickOffice();last=0}})
 function image(key,x,y,size){
  const im=icons[key]
  if(!im?.naturalWidth)return
  const scl=size/Math.max(im.width,im.height),w=Math.round(im.width*scl),h=Math.round(im.height*scl)
  g.drawImage(im,Math.round(x-w/2),Math.round(y-h/2),w,h)
 }
 function bubble(x,y,key,a,size=14,shade='#fff8dc'){
  y=Math.round(y+Math.sin(t*3+x)*1.5);x=Math.round(x)
  let r=Math.round(size/2)+4
  for(let k=0;k<4;k++)box(x-4+k,y+r-1+k,8-k*2,1,'#261b3b')
  tile(x-r-1,y-r,2*r+2,2*r,shade,'#281c39',3)
  box(x-r+2,y-r+1,2*r-4,1,'#ffffff')
  box(x-r+2,y+r-3,2*r-4,2,'#cc916e69')
  box(x-2,y+r-1,4,1,shade);box(x-1,y+r,2,1,shade)
  if(key==='dots'){for(let j=-1;j<=1;j++)box(x+j*5-1,y-2+Math.round(Math.sin(t*5+j)),3,3,'#4a3351')}
  else image(key,x,y-1,size)
  hit(x,y,size+16,size+15,a)
 }
 const actorSheet=new Map(),decorationCache=new Map()
 function character(a,isHero,isCat){
  const sz=isHero?1.46:isCat?1.14:1.2
  const state=[a.id,a.act,a.carry,a.face,a.sit,a.walking?Math.round(Math.sin(a.phase)*5):'idle',s.rank>=4,
   (t+a.id*1.27)%4<.14,Math.sin(t*2.45+a.id*4)>.4,a.act==='work'?Math.round(Math.sin(t*14)):0,isCat?Math.round(2*Math.sin(t*4)):0].join(':')
  if(!actorSheet.has(state)){
   let sheet=document.createElement('canvas');sheet.width=40;sheet.height=44
   const local=sheet.getContext('2d')
   art.use(local)
   let unit={...a,x:20,y:40}
   if(isCat)art.cat(unit,t)
   else art.person(unit,t,s.rank,1)
   art.use(g)
   if(actorSheet.size>460)actorSheet.clear()
   actorSheet.set(state,sheet)
  }
  g.drawImage(actorSheet.get(state),Math.round(a.x-20*sz),Math.round(a.y-40*sz),Math.round(40*sz),Math.round(44*sz))
 }
 let signature=''
 function cached(key,fn){
  if(!decorationCache.has(key)){
   const plane=document.createElement('canvas');plane.width=1200;plane.height=676
   const stage=g
   g=plane.getContext('2d');g.scale(2,2)
   decor.use(g);fn();g=stage;decor.use(g)
   decorationCache.set(key,plane)
  }
  g.drawImage(decorationCache.get(key),0,0,600,338)
 }
 function drawWorld(){
  decor.use(g)
  g.setTransform(map.width/vw,0,0,map.height/vh,0,0)
  box(0,0,vw,vh,'#87d5eb')
  g.translate(Math.round(vw/2-sc*cx),Math.round(vh/2-sc*cy));g.scale(sc,sc)
  let l=office().level,vip=s.rank>=4,q=actors(),list=[]
  let sig=floor+'-'+l.join('')+office().items.join('')+office().furn.join('')+vip
  if(sig!==signature){decorationCache.clear();signature=sig}
  const layer=(y,fn)=>list.push({y,fn})
  targets=[]
  if(bg.naturalWidth){
   const cut=Math.round(bg.height*(floor===1?.451:.563))
   g.drawImage(bg,0,0,bg.width,cut,0,0,600,130)
   g.drawImage(bg,0,cut,bg.width,bg.height-cut,0,130,600,208)
   if(vh/sc>H||vw/sc>W){
    box(0,-125,600,125,'#ffe1b5')
    for(let j=-116;j<0;j+=16){
     box(0,j,600,2,'#daa07d');box(0,j+2,600,2,'#fff3c7')
    }
    box(0,-5,600,5,'#71414d')
    g.drawImage(bg,0,bg.height-73,bg.width,73,0,338,600,125)
    if(vw/sc>W)for(let k=1;k<=2;k++){
     for(let j=0;j<17;j++){
      let x=k===1?-j*40-40:600+j*40
      if(j>=vw/sc/80)break
      tile(x,0,40,400,'#6f4a50','#4a3450');tile(x+3,5,34,380,'#a06356','#e59865')
      for(let h=0;h<5;h++)tile(x+6,18+h*71,28,60,'#75434c','#573447')
     }

    }
   }
  }else box(0,0,W,H,'#f3b969')
  const lv=l[floor],pc=itemLevel(floor,0),table=itemLevel(floor,1),pot=itemLevel(floor,2),mat=itemLevel(floor,3)
  const plan=layouts[floor]
  cached(1,()=>{
   for(let [j,[x,y,kind]] of plan.entries()){
    fixtures.carpet(g,x-49,y-50,98,64,floor,mat)
    if(kind!=='lounge')chair(seats[j][0],seats[j][1]+10,['#9954bb','#2167a4','#cf6444'][floor],['#f7b4ff','#94e4ff','#ffb27a'][floor])
    else sofa(x,y-21,lv)
   }
   for(let x of [32,568])fixtures.botany(g,x,171,pot,2)
   tile(278,56,44,78,'#567598');tile(281,59,38,72,'#3d425f')
   for(let x of [283,301]){
    tile(x,73,17,57,'#80b7cb');box(x+1,74,15,9,'#b1e0ea');box(x+2,86,2,36,'#a4d4df')
    for(let j=0;j<9;j++)box(x+2+j,96-j,3,3,'#c9f6ff')
   }
   tile(291,61,18,10,'#253450')
   tile(274,128,52,5,'#ddd9bf')
   for(let i=0;i<3;i++)box(294+i*4,64,3,4,i===2-floor?'#ffde4c':'#728c97')
   tile(324,96,6,12,'#8290a9');box(326,98,2,2,'#6fff8a');box(326,103,2,2,'#ffd54d')
  })
  hit(300,97,53,85,'lift')
  for(const [j,[x,y,kind]] of plan.entries()){
   layer(y-2,()=>{
    if(kind==='pc')fixtures.workbench(g,x,y,t,pc,table,q.some(a=>a.sit&&a.seat===j))
    else if(kind==='books'){
     study(x,y,t,lv)
     if(table) {box(x-37,y-18,74,2,['','#ffbd52','#b74d38','#75efff','#ae6ae4','#ffec86'][table]);box(x-37,y-16,74,1,'#542740')}
    }else if(kind==='canvas'){
     fixtures.table(g,x,y,table)
     tile(x+3,y-59,36,37,'#df9652');tile(x+6,y-56,30,31,'#fcedbd')
     for(let k=0;k<11;k++)box(x+8+k,y-33-k,22-2*k,1,'#489392')
     tile(x+22,y-52,9,8,'#ffc439','#d87141',2)
     for(let k=0;k<4;k++)tile(x-33+k*7,y-28,6,8,['#ef5c6a','#ffbd52','#519be8','#66d49f'][k])
    }else if(kind==='lounge'){
     wood(x-32,y-15,64,20,['#bc5949','#d67647','#9b4628','#4f9bb1','#623959','#deb83d'][table])
     coffee(x-17,y-6,t);coffee(x+6,y-6,t,'#e1fd89')
    }else{
     fixtures.table(g,x,y,table)
     tile(x,y-50,35,30,'#9fe1f8')
     for(let row=0;row<2;row++)for(let col=0;col<3;col++){
      tile(x+3+col*10,y-46+row*13,9,8,row?'#ffa96b':'#f28d90','#924350',2)
      box(x+4+col*10,y-45+row*13,6,2,'#fff0a5')
     }
     coffee(x-21,y-23,t)
    }
   })
   hit(x,y-18,82,46,kind==='pc'?'preview'+floor+'0':kind==='books'?'study':kind==='lounge'?'rest':'field'+floor)
  }
  if(office().furn[floor])layer(189,()=>window.tower?.appliance(g,floor,160,187,office().furn[floor],t))
  for(let x of [33,565])layer(231,()=>fixtures.botany(g,x,232,pot,1.92))
  layer(292,()=>cached(4,()=>{
   for(let x of [0,451])edge(x,298,149)
   if(floor===0){edge(160,307,90);edge(354,307,90)}
   if(floor===2){sofa(218,316,lv);sofa(389,316,lv)}
   for(let i=0;i<3;i++)box(277+i*2,279+i*3,47-i*4,2,'#ffffffaa')
   for(let x of [258,344])fixtures.botany(g,x,311,pot,1.45)
  }))
  hit(300,285,60,20,'home')
  for(let a of q.concat(oyen)){
   layer(a.y,()=>{
    const isCat=a===oyen,isHero=a===player
    if(!isHero&&Math.abs(player.x-a.x)<20&&Math.abs(a.y-player.y)<27)g.globalAlpha=.5
    if(isHero){
     a.carry=!!office().phase
     tile(Math.round(a.x)-16,Math.round(a.y)-4,32,8,'#fff485a8','#bf7327',3)
    }
    character(a,isHero,isCat);g.globalAlpha=1
    hit(a.x,a.y-(isCat?7:20),isCat?32:27,isCat?22:41,()=>{
     if(isHero)engage(ready()?'career':'work')
     else approach(a,isCat?'cat':a.id===1?'rani':a.id===2?'bima':'talk')
    })
   })
  }
  if(cursor)layer(100,()=>{
   const x=cursor.x,y=cursor.y
   for(let z=0;z<10;z++){
    let r=6+Math.sin(t*8)*2
    box(x+Math.cos(z*.63)*r,y+Math.sin(z*.63)*r*.6,2,2,'#fffbe3')
   }
  })
  list.sort((a,b)=>a.y-b.y).forEach(o=>o.fn())
  if(s.hour>=14)box(0,0,W,H,s.hour>=18?'#4a398652':s.hour>=16?'#f8733431':'#ffaf2516')
  // Floating signs correspond to interactive people and areas.
  const heroX=player.x,heroY=player.y-62
  for(let a of q.slice(1,3)){
   let y=a.y-(a.sit?49:56)
   if(Math.abs(heroX-a.x)<32&&Math.abs(heroY-y)<47)continue
   const friend=a.id===1?'rani':a.id===2?'bima':'talk'
   bubble(a.x,y,friend==='bima'&&!s.daily.bima?'mark':'dots',()=>approach(a,friend),12)
  }
  if(!s.daily.cat&&distance(player,oyen)>38&&Math.sin(t*.78)>.35)image('heart',oyen.x,oyen.y-23+Math.sin(t*3)*2,9)
  const b=office()
  const point=plan.map(p=>p[0])
  for(let j of [0,3]){
   const x=point[j],y=plan[j][1]-102
   if(Math.abs(x-heroX)<23&&Math.abs(y-heroY)<30)continue
   const id=fieldIds[floor][j?1:0]
   bubble(x,y,(s.daily.fieldMask||0)&(1<<id)?'tick':fields[id].icon,'brief'+id,15,'#ffe57e')
  }
  if(!b.phase)bubble(300,43,'building','lift',14,'#e3ffff')
  else bubble(300,59,'flag','errand',17,'#ffef96')
  image(s.rank===7?'crown':ready()?'cup':'pointer',heroX,heroY+Math.sin(t*4)*2,ready()||s.rank===7?20:17)
  g.save()
  for(let k=0;k<28;k++){
   const v=(t*.11+k*.173)%1
   g.globalAlpha=.55*Math.sin(v*Math.PI)
   box(50+(k*173)%506+v*18,110+((k*49)%210)-v*60,1.6,1.6,'#fffdd2')
  }
  g.restore()
  for(let p of particles){
   let v=p.life-p.delay
   if(v<0||v>1)continue
   g.globalAlpha=clamp((1-v)*3,0,1)
   image(p.key,p.x+p.dx*v,p.y+p.dy*v-12*Math.sin(v*Math.PI),10)
  }
  g.globalAlpha=1
  g.resetTransform()
 }
 function frame(now){
  if($('game').classList.contains('skyline')){last=0;requestAnimationFrame(frame);return}
  if(last&&now-last<20){requestAnimationFrame(frame);return}
  let dt=Math.min(.34,(now-(last||now))/1000);last=now;t+=dt
  refreshTeam()
  if(!modal.open&&!passed){
   if(!direct(Math.min(.06,dt)))step(player,dt)
   if(auto&&!player.walking&&!office().phase&&!down&&t-autoTimer>2.5&&!modal.open){
    let z=(autoWas+1)%3;visit(z,()=>finishStop(z))
   }
   for(let a of actors().slice(1).concat(oyen))step(a,dt)
  }
  if(follow){
   const inertia=1-Math.exp(-dt*12)
   cx+=(player.x-cx)*inertia;cy+=(player.y-37-cy)*inertia
   placeCamera()
  }
  if(particles.length){for(let p of particles)p.life+=dt;particles=particles.filter(p=>p.life-p.delay<1)}
  if(!modal.open||!map.dataset.drawn){
   drawWorld()
   if(!map.dataset.drawn)map.dataset.drawn='y'
  }
  const status=$('welcome')
  let text=movingTo?'Menuju '+movingTo:office().phase?errandText():!hasMoved&&Date.now()-startTime<6000?'Ketuk lantai untuk berjalan':''
  if($('tutorial').textContent!==text)$('tutorial').textContent=text
  if(status.hidden!==(!text||modal.open))status.hidden=!text||modal.open
  requestAnimationFrame(frame)
 }
 resize();tickOffice();setInterval(tickOffice,450);requestAnimationFrame(frame)
 return {activate,hearts,visit,profit,pause,stopAuto,inspect,assignment,location,awaken(){refreshTeam();follow=true;hasMoved=false;startTime=Date.now();resize();drawWorld()}}
})()
