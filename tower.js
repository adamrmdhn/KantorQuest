'use strict'
/* Menara Oyen. The exterior and the walkable interior share a single ledger. */
window.tower=(()=>{
 const view=$('city'),g=view.getContext('2d',{alpha:false}),game=$('game')
 const sky=new Image();sky.src='kota.webp'
 const {box,tile,shadow,sprite}=art
 const {plant,chair,wood,book,coffee,sofa,desk,study,rug}=decor
 const ink='#2c2242',white='#fff9e6',gold='#ffce4c'
 const pts=[0,1,2],pitch=88,ground=3*pitch
 const colors=[
  ['#e4cffb','#f7edff','#8269bc','#9b82d5','#b49beb','#f195b1','#d0ab91','#fbd9bd','#fff0d1'],
  ['#a3e2dd','#d5f5e9','#327581','#61b7b6','#7dcec3','#39a88c','#b98255','#f9c788','#ffdda1'],
  ['#ffbc82','#ffe7a5','#aa5154','#d77560','#f99667','#ee654e','#ac6752','#f2b670','#fbd28f']
 ]
 const visible=()=>game.classList.contains('skyline')
 const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
 const imgs={}
 for(let k of ['coin','heart','star','coffee','book','parcel','bag','clip','pointer','tick','cup','crown','oyen']){
  const im=new Image();im.src=pixel(k);imgs[k]=im
 }
 function img(k,x,y,d){
  const im=imgs[k];if(!im?.naturalWidth)return
  const w=Math.round(d*im.width/Math.max(im.height,im.width)),h=Math.round(d*im.height/Math.max(im.height,im.width))
  g.drawImage(im,Math.round(x-w/2),Math.round(y-h/2),w,h)
 }
 let w,h,x0,y0,sc,K,street,portrait,ratio,t=0,last=0,paintKey='',labelKey='',layer=null
 const floors=pts.map(i=>{
  const b=document.createElement('button');b.className='level';b.setAttribute('data-a','area'+i)
  $('floors').append(b);return b
 })
 function resize(){
  if(!visible())return
  w=game.clientWidth;h=game.clientHeight;portrait=w/h<.8
  ratio=Math.min(devicePixelRatio||1,2)
  view.width=Math.round(w*ratio);view.height=Math.round(h*ratio);g.imageSmoothingEnabled=false
  const rect=id=>$(id).getBoundingClientRect()
  const top=Math.ceil(Math.max(rect('ledger').bottom,rect('profile').bottom,rect('funds').bottom,...(portrait?[rect('preferences').bottom,rect('side').bottom]:[])))
  const bottom=Math.floor(rect(portrait?'skyControls':'actions').top)
  const available=bottom-top,half=portrait?w/2-6:Math.min(w/2-rect('side').right-13,rect('skyControls').left-w/2-13)
  sc=Math.min(available/(ground+(portrait?43:27)),half/96)
  sc=Math.max(.48,sc)
  K=Math.floor(clamp(half/sc,96,238))
  x0=Math.round(w/2);y0=Math.round(top+(available-sc*ground)*.51)
  street=y0+sc*ground
  const cap=clamp(sc*8.5,portrait?12:11,24)
  floors.forEach((b,i)=>{
   Object.assign(b.style,{left:(x0-(K-4)*sc)+'px',top:(y0+sc*(pitch*i+1))+'px',width:2*(K-4)*sc+'px',height:sc*(pitch-5)+'px'})
   b.style.setProperty('--caption',cap+'px');b.style.setProperty('--inset',Math.round(sc*3)+'px')
  })
  paintKey='';labelKey=''
 }
 function labels(){
  const b=office(),key=b.items.join('')+b.level.join('')+':'+b.tenant.join('')+':'+b.furn.join('')
  if(key===labelKey)return
  labelKey=key
  floors.forEach((el,i)=>{
   const lv=b.level[i],name=areas[i].title,v=rate(i)
   const indicate=v?'+'+rupiah(v):lv?'Pilih mitra':'Buka '+rupiah(areas[i].price)
   el.innerHTML='<span>'+icon(areas[i].icon)+name+(lv?' · '+crew(i).length+' staf':'')+'</span><span class="status '+(v?'active':'')+'">'+(v?icon('coin'):'')+indicate+'</span>'
   el.setAttribute('aria-label',name+' · '+(lv?'Level '+lv+' · ':'')+indicate+(v?' per 15 detik':''))
  })
 }
 function enter(){
  if(!visible())return
  game.classList.remove('skyline');world.awaken()
 }
 function show(){
  if(visible())return
  world.stopAuto();world.pause()
  game.classList.add('skyline');resize();labels();paint()
 }
 function toggle(){if(visible())enter();else show()}
 function reveal(i){show();labels();scatter(i,'star',12)}
 function profit(){for(let i of pts)if(rate(i))scatter(i,'coin',5)}
 const drops=[]
 function scatter(i,key,n){
  for(let j=0;j<n;j++)drops.push({key,x:(Math.random()-.5)*(K*1.48),y:i*pitch+66,life:-j*.072,dx:Math.random()*20-10})
 }
 // Oyen roams the building, collects each parcel and delivers it in view.
 let lift=1.62,catX=0,phase='idle',rest=0,target=0,source=0,destination=0,carry='',job=null,readyAt=0,owner=office()
 let display=''
 function courierUI(){
  let wait=Math.max(0,Math.ceil(readyAt-t)),busy=!!job
  const p=office().trips%3
  let a=busy?(carry?'Antar':'Ambil'):wait?wait+' dtk':'Kirim',b=busy?'Lt. '+(3-(carry?destination:source)):'Oyen '+p+'/3'
  if(display===a+b)return
  display=a+b;$('sendLabel').textContent=a;$('orderLabel').textContent=b
  $('courier').disabled=busy||wait>0
  $('courier').title=busy?job[0]:wait?'Oyen sedang istirahat':'Kirim Oyen · '+requests[(office().trips+2)%requests.length][0]
 }
 function dispatch(){
  if(job||readyAt>t)return
  job=requests[(office().trips+2)%requests.length]
  source=job[1];destination=job[2];target=source
  rest=0;phase='pickup';carry=''
  toast('Oyen · '+job[0]);courierUI()
 }
 function arrive(){
  const b=office()
  b.trips++
  const pay=6+s.rank*2+b.furn[source]+b.furn[destination],xp=5+s.rank
  s.cash+=pay;s.xp+=xp
  const bonus=b.trips%3===0
  if(bonus)s.rel++
  commit();scatter(destination,'coin',5);scatter(destination,bonus?'heart':'star',4)
  if(!modal.open){blip(1);toast('Oyen tiba! +'+rupiah(pay)+' · +'+xp+' XP'+(bonus?' · +1 relasi':''))}
  else if(page==='office')officeMenu()
  job=null;carry='';phase='back';readyAt=t+9;rest=.55
 }
 function toward(v,goal,d){return v<goal?Math.min(goal,v+d):Math.max(goal,v-d)}
 function updateLift(dt){
  const b=office()
  if(owner!==b){
   job=null;owner=b;readyAt=0;rest=0;carry='';phase='idle';target=1;catX=0
  }
  if(rest>0){rest-=dt;return}
  if(phase==='back'||phase==='return'){
   catX=toward(catX,0,dt*76)
   if(!catX){target=job?destination:(target+1)%3;phase=job?'delivery':'idle';rest=.25}
   return
  }
  if(phase==='fetch'||phase==='handoff'){
   const endpoint=(phase==='fetch'?-1:1)*Math.min(K*.59,77)
   catX=toward(catX,endpoint,dt*76)
   if(catX===endpoint){
    if(phase==='fetch'){carry=job[4];phase='return';rest=.36;scatter(source,'heart',2)}
    else arrive()
   }
   return
  }
  lift=toward(lift,target,dt*(job?1.32:.71))
  if(lift===target){
   if(phase==='pickup'){phase='fetch';rest=.18}
   else if(phase==='delivery'){phase='handoff';rest=.18}
   else{target=(target+1)%3;rest=1.5}
  }
 }
 function win(x,y,width,height){
  tile(x,y,width,height,'#56749a','#544770',2)
  box(x+2,y+2,width-4,height-4,s.hour>=16?'#fdad9f':'#8bdefd')
  box(x+2,y+height*.52,width-4,height*.4,s.hour>=16?'#ffe8a9':'#c0f5ff')
  for(let k=0;k<width-7;k+=8){
   let dy=3+Math.abs((k*7+x)%9)
   box(x+2+k,y+height-3-dy,6,dy,'#7eb6df');box(x+3+k,y+height-1-dy,2,1,'#d8ffff')
  }
  for(let j=0;j<Math.min(15,width-14);j++){
   box(x+5+j,y+height-6-j,3,2,'#e2faff');box(x+11+j,y+height-5-j,1,2,'#e2faff')
  }
  for(let i=17;i<width-6;i+=19){box(x+i,y+1,2,height-2,'#6278a2');box(x+i+2,y+2,1,height-3,'#fffcea')}
  box(x+1,y+9,width-2,1,'#6296bd')
  tile(x-2,y+height-2,width+4,4,'#fff5cd','#82556a')
 }
 function shelves(x,y,width,i){
  const a=['#5a435d','#376982','#8f4355'][i]
  tile(x,y,width,34,a,ink,2)
  for(let row=0;row<3;row++){
   let top=y+11*row+2
   for(let j=2;j<width-5;j+=4){
    let idx=Math.abs(j*3+row*8+i)%7,ht=idx%3+5
    const tone=['#ffbd43','#fff6ae','#f06564','#9675ed','#4ebdbc','#89db84','#f498af'][idx]
    box(x+j,top+7-ht,3,ht,tone);box(x+j,top+9-ht,2,1,white)
   }
   box(x+1,top+7,width-2,2,'#ed9a58');box(x+1,top+7,width-2,1,'#ffdf8a')
  }
  tile(x-1,y-2,width+2,5,'#ffcb92')
 }
 function chalk(x,y,width){
  tile(x,y,width,28,'#ffc785',ink,2);tile(x+2,y+2,width-4,24,'#2a5260','#a44e39')
  for(let j=0;j<4;j++){
   box(x+5,y+6+j*5,width-15-j%3*3,1,j%2?white:'#ffdd7f')
   box(x+width-8,y+6+j*5,3,1,'#abea9c')
  }
 }
 function backgroundRoom(i){
  const [base,light,dark,mid,bright,accent,line,floor,lite]=colors[i]
  box(-K,0,K*2,pitch,ink)
  for(let dir of [-1,1]){
   const x=dir<0?-K+4:20,wide=K-24
   box(x,0,wide,56,base);box(x,0,wide,8,mid)
   for(let j=0;j<wide;j+=10){
    box(x+j,9,2,37,light);box(x+j+1,8,1,3,bright)
   }
   for(let j=0;j<3;j++){
    let y=29+j*6
    for(let k=0;k<wide-12;k+=17)box(x+k+(j%2)*3,y,10,3,light)
   }
   box(x,45,wide,10,dark);box(x,46,wide,2,light);box(x,48,wide,5,mid)
   box(x,55,wide,30,line)
   for(let r=0;r<4;r++){
    const y=55+r*7;box(x,y,wide,6,floor);box(x,y,wide,1,lite)
    for(let k=0;k<wide-4;k+=29){let p=x+k+(r%2)*13;if(p<x+wide)box(p,y,1,6,line);if(p+10<x+wide)box(p+4,y+4,6,1,lite)}
   }
   const wp=Math.min(wide-19,wide>120?wide-72:wide-18)
   win(x+(dir>0&&wide>120?wide-wp-9:9),13,wp,32)
   if(wide>120){
    const rackX=x+(dir===1?7:wide-50)
    if(i===2&&dir===1)chalk(rackX,18,40)
    else shelves(rackX,20,38,i)
    if(dir===-1&&i===1)plant(rackX+10,19,.73)
   }
   if(i===2){
    for(let j=0;j<wide-6;j+=8){
     const c=j%16===0?'#eb6055':'#fff1ca'
     box(x+j,3,8,9,c);box(x+j+1,12,6,2,c);box(x+j+1,13,6,1,j%16?'#e5b17c':'#bc4052')
    }
   }
   const lamp=x+Math.floor(dir===1?wide*.21:wide*.75)
   box(lamp,0,1,12,ink);tile(lamp-3,11,7,4,accent);tile(lamp-6,14,13,4,gold)
   box(lamp-5,16,11,1,white);box(lamp-2,18,5,2,'#fff9a9')
   tile(x,83,wide,5,dark,ink,0);box(x,83,wide,1,white)
   box(x,84,wide,1,bright)
  }
  for(let x of [-K+1,K-4]){box(x,0,3,86,dark);box(x+1,0,1,84,light)}
  const w=K-24
  fixtures.carpet(null,-K+9,52,w-10,22,i,itemLevel(i,3))
  fixtures.carpet(null,25,53,w-10,21,(i+1)%3,itemLevel(i,3))
  for(let x of [-K+14,K-14])fixtures.botany(null,x,61,itemLevel(i,2),1.32)
  if(w>124)for(let x of [-31,31])plant(x,57,1.38,i===0)
 }
 function foundation(){
  if(!visible())return
  const key=office().items.join()+K+':'+office().level.join()+':'+office().furn.join()+':'+(s.hour>=16)
  if(paintKey===key)return
  paintKey=key
  layer=document.createElement('canvas');layer.width=(K*2+20)*2;layer.height=(ground+40)*2
  const a=layer.getContext('2d');a.scale(2,2);a.translate(K+10,36);decor.use(a)
  tile(-K-2,-5,K*2+4,ground+7,'#4e4466',ink)
  for(let i of pts){
   a.save();a.translate(0,pitch*i);backgroundRoom(i);a.restore()
  }
  tile(-20,-8,40,ground+9,'#383554',ink)
  for(let x of [-19,15]){box(x,-7,4,ground+6,'#65638b');box(x+1,-6,2,ground+3,'#a59dc1')}
  for(let x of [-12,-2,3,11])box(x,-4,1,ground,'#8788b4')
  for(let n=0;n<11;n++){let y=n*24;box(-14,y,29,2,'#5d5577');box(-14,y+2,29,1,'#24243e')}
  for(let i of pts){
   let y=pitch*i
   tile(-11,y+6,22,14,'#26243e','#9a96ae')
   const dots=[['111','001','111','001','111'],['111','001','111','100','111'],['010','110','010','010','111']][i]
   for(let r=0;r<5;r++)for(let col=0;col<3;col++)if(dots[r][col]==='1')box(-3+col*2,y+8+r*2,2,2,'#ffe972')
   tile(-17,y+81,34,5,'#807da8')
   for(let j=-13;j<12;j+=7)box(j,y+82,3,2,'#ffc456')
  }
  for(let side of [-1,1]){
   const dx=side<0?-K:20
   tile(dx,-10,K-20,11,'#9d6c53');box(dx+1,-9,K-22,5,'#efac6e')
   for(let j=dx+2;j<dx+K-26;j+=12)box(j,-8,7,2,'#ffd59c')
   for(let j=dx+8;j<dx+K-23;j+=23){
    if(Math.abs(j)>K*.66||Math.abs(j)<K*.33)plant(j,-9,.75+(Math.abs(j)%5)*.09,Math.abs(j)%3===0)
   }
  }
  tile(-K-6,-6,K*2+12,7,'#5486ab',ink,1);box(-K-4,-5,K*2+8,2,white)
  tile(-22,-13,44,13,'#38638a',ink,2);box(-20,-11,40,3,'#a5dff3')
  for(let j=-15;j<16;j+=4)box(j,-7,2,4,'#254264')
  tile(-K-6,ground-2,K*2+12,6,'#345579');box(-K-4,ground-1,K*2+8,2,'#a3d0ea')
  decor.use(g)
 }
 const cast=new Map()
 function worker(id,x,y,sz,direction='down',act='',moving=false,sitting=false,parcel=false){
  const phase=t*10.5+id*2.2,blink=(t+id*1.27)%4<.14
  const key=[id,direction,act,sitting,parcel,moving?Math.round(5*Math.sin(phase)):'idle',s.rank>=4,blink,Math.sin(t*2.45+id*4)>.4,act==='work'?Math.round(Math.sin(t*14)):0].join(':')
  let sheet=cast.get(key)
  if(!sheet){
   if(cast.size>420)cast.clear()
   sheet=document.createElement('canvas');sheet.width=38;sheet.height=42
   const c=sheet.getContext('2d')
   art.use(c)
   art.person({id,x:19,y:40,sit:sitting,walking:moving,phase,face:direction,act,carry:parcel},t,s.rank)
   art.use(g)
   cast.set(key,sheet)
  }
  g.drawImage(sheet,Math.round(x-19*sz),Math.round(y-40*sz),Math.round(38*sz),Math.round(42*sz))
 }
 function miniScene(x,y,scale,fn){
  g.save();g.translate(Math.round(x),Math.round(y));g.scale(scale,scale);fn();g.restore()
 }
 function furniturePiece(i,x,y,lv,context=g){
  if(!lv)return
  context.save();context.translate(x,y);context.scale(.85,.85);{
   shadow(0,0,41,5)
   if(i===0){
    for(let j=0;j<8;j++){box(j-15,-j*4-5,4,6,'#874549');box(11-j,-j*4-5,4,6,'#794650')}
    tile(-2,-44,5,41,'#f1a962');tile(-19,-37,38,27,'#9c5351')
    box(-17,-35,34,23,lv===1?'#f9edc7':'#96e7f9')
    box(-14,-14,27,1,'#7d859f')
    for(let f=0;f<10;f++){
     box(-13+f,-16-f,21-f*2,1,lv===1?'#8392a3':'#3ca080')
     box(4-f,-17-f,2,1,lv===1?'#8392a3':'#78db9d')
    }
    tile(7,-33,7,7,lv===1?'#eecf9d':'#ffe35b','#d58f5b',2)
    tile(-21,-12,42,5,'#ed9855')
    if(lv>=3){tile(-22,-40,43,3,gold);tile(-22,-40,3,30,gold);tile(19,-40,3,30,gold);tile(-3,-46,7,6,gold)}
   }else{
    wood(-19,-22,38,22,'#d07957')
    if(i===1){
     tile(-11,-44,22,17,white);for(let j=0;j<3;j++)box(-8,-41+3*j,13,1,'#5f89af')
     tile(-17,-36,34,18,lv===1?'#ccdbed':lv===2?'#7dabe2':'#8373d7',ink,2)
     box(-13,-28,26,5,ink);box(8,-32,4,2,t%1<.5?'#6be3b0':'#fff2b0')
     const d=(t*(.4+lv*.26))%1
     box(-10,-26,20,4+d*7,white)
     for(let j=0;j<4*d;j++)box(-7,-25+2*j,13,1,'#94aabd')
     if(lv>=2)book(-24,-18,'#6e7bd9',6,14)
    }else{
     tile(-16,-43,30,25,lv===1?'#cd5d56':lv===2?'#58b8ab':'#e9a640',ink,3)
     tile(-13,-34,24,14,'#5b3e49')
     tile(-10,-40,8,5,white);box(1,-39,8,2,t%1<.5?gold:'#8bffd7')
     box(-1,-34,3,4,ink);coffee(-5,-20,t)
     if(lv>1){tile(-12,-51,14,9,'#ad6747');box(-11,-49,12,1,'#ffca74');coffee(10,-18,t,'#f2e474')}
    }
   }
  }context.restore()
 }
 function pastry(x,y,l){
  wood(x-39,y-26,78,27,'#c1574b','#683f50','#fda461')
  for(let j=-34;j<34;j+=10)box(x+j,y-11,5,10,'#e98455')
  tile(x+2,y-44,34,24,'#82cadb',ink,2)
  box(x+4,y-42,30,19,'#a6e8f0')
  for(let j=0;j<2;j++){
   box(x+3,y-32+j*10,32,2,'#48637c')
   for(let n=0;n<3;n++){
    let bx=x+5+n*10,by=y-38+j*10
    tile(bx,by,8,6,j?'#ffca56':'#efa8af','#a75c44',2)
    box(bx+2,by+1,4,1,white)
   }
  }
  coffee(x-30,y-20,t);if(l)coffee(x-12,y-20,t,'#fff465')
 }
 function stations(i){
  const b=office(),lv=b.level[i],f=b.furn[i],wide=K-24
  let left=-20-wide*.48,right=-left,d=Math.min(.98,(wide-5)/84),busy=b.tenant[i]>0
  if(wide>125)left-=4
  if(wide>152&&lv>=2)left=-20-wide*.735
  const displayStaff=(x,id,act,job)=>{
   miniScene(x,70,Math.min(.9,d),()=>{
    if(i!==2)chair(-10,-19,i?'#4384b6':'#9e5de2','#ffe8c6')
    if(id)worker(id,-10,-24,.94,'down',act,false,true)
    if(job==='desk')fixtures.workbench(g,0,0,t,itemLevel(i,0),itemLevel(i,1),!!id)
    else if(job==='books')study(0,0,t,lv)
    else pastry(0,0,lv)
   })
  }
  const staff=crew(i)
  displayStaff(left,staff[0],['read','work','drink'][i],['books','desk','cafe'][i])
  if(wide>152&&lv>=2)displayStaff(-20-wide*.25,staff[i===1?3:2],'work','desk')
  if(i===1){
   displayStaff(right+(wide>125&&f?14:0),staff[2],'work','desk')
  }else{
   miniScene(right+(wide>125&&f?13:0),65,d,()=>{
    if(i===0){
     wood(-35,-25,70,25,'#9b74b7','#744a93','#fbc299')
     for(let k=0;k<6;k++)book(-30+k%2,-20-k*4,['#f9885b','#42a790','#7c80df'][k%3],4,17)
     tile(-7,-40,31,19,'#faedba')
     for(let k=0;k<5;k++)tile(-4+(k%3)*9,-37+Math.floor(k/3)*7,7,6,['#f38f95','#fbbb48','#85cf8e'][k%3],'#774f74')
     plant(27,-20,.83)
    }else{
     sofa(1,-8,lv)
     if(busy&&staff[3])worker(staff[3],-2,-23,.95,'down','drink',false,true)
     wood(-19,-12,38,19,'#d45c4e');coffee(-11,-5,t);coffee(2,-5,t,'#fff484')
    }
   })
  }
  if(i!==1&&itemLevel(i,0)>0&&wide<=152)miniScene(right,69,.68,()=>fixtures.workbench(g,0,0,t,itemLevel(i,0),itemLevel(i,1),false))
  if(f)furniturePiece(i,wide>125?47:K-25,73,f)
  if(lv>=3&&wide>=108){
   miniScene(-K+21,68,.88,()=>{
    tile(-10,-27,20,27,'#e29d63');tile(-10,-27,20,5,'#ffdea6')
    for(let j=0;j<2;j++)tile(-8,-19+9*j,16,8,'#eb834c')
    img('cup',0,-37,20)
   })
  }
  if(lv>=4)for(let j of [-1,1])img('star',j*(K-10),27,11)
  if(lv===5)img('crown',K-28,33,17)
 }
 function pedestrians(i){
  const b=office(),lv=b.level[i],staff=crew(i)
  const walking=staff.filter((id,k)=>k!==0&&!(i===1&&k===2)&&!(i===2&&b.tenant[i]&&k===3)&&!(K-24>152&&lv>=2&&k===(i===1?3:2)))
  if(i===1)walking.unshift(0)
  const count=walking.length
  for(let j=0;j<count;j++){
   const id=walking[j]
   const limit=K-23,cycle=limit*2/(35+(j?1:3)+i*2),idle=1.8
   const run=(t+(cycle+idle)*(i*.44+j*2/count+.25))%(2*(cycle+idle))
   const back=run>=cycle+idle,part=run%(cycle+idle),travel=part<cycle
   const x=Math.round((back?-1:1)*limit*(2*Math.min(1,part/cycle)-1)),y=80-j%2*4
   if(Math.abs(x)<21&&Math.abs(lift-i)<.4)g.globalAlpha=.74
   worker(id,x,y,id?.9:1.03,travel?(back?'left':'right'):'down',travel?'':['read','wave','drink'][i],travel,false,travel&&id&&(j+i)%2===0)
   if(!id)img(s.rank===7?'crown':'pointer',x,y-42+Math.sin(t*4),13)
   if(!travel&&id&&b.tenant[i])img('heart',x,y-40+Math.sin(t*4),10)
   g.globalAlpha=1
  }
 }
 function elevator(){
  const y=Math.round(pitch*lift)+80,x=Math.round(catX)
  tile(-16,y-47,32,48,'#428eb1',ink,2)
  tile(-14,y-44,28,41,'#92e9f5','#dafcff')
  box(-11,y-42,22,37,'#63bbd0');box(-10,y-41,20,34,'#a1e6ed')
  box(-2,y-41,2,34,'#5b9fb4')
  for(let k=0;k<11;k++){box(-9+k,y-20-k,3,3,'#d7ffff');box(-3+k,y-19-k,1,2,white)}
  box(-14,y-4,28,3,'#4181a3')
  tile(-16,y-49,32,7,'#ffc434');box(-14,y-48,28,2,white)
  tile(-17,y-3,34,5,'#db852f');box(-15,y-2,30,2,'#fff6a2')
  const left=phase==='fetch'||phase==='back'
  g.save();g.translate(x,y-4);g.scale(.95,.95)
  art.cat({x:0,y:0,walking:Math.abs(catX)>0&&rest<=0,phase:t*13,face:left?'left':'right'},t)
  g.restore()
  if(carry)img(carry,x-3,y-23,13)
  else if(job||rest>.5)img(job?'parcel':'heart',x,y-29+Math.sin(t*4),10)
 }
 function taxi(dx,dy,reverse,color){
  g.save();g.translate(Math.round(dx),Math.round(dy));if(reverse)g.scale(-1,1)
  shadow(0,2,65,3)
  tile(-27,-14,56,14,color,ink,3);tile(-20,-25,38,13,color,ink,3)
  box(-18,-13,35,3,color)
  for(let x of [-17,1]){tile(x,-23,15,10,'#5fc0e2');box(x+2,-22,11,2,'#d8fdff');box(x+5,-20,3,2,white);box(x+3,-18,3,2,white)}
  box(-25,-10,51,2,'#fff6bf');box(-25,-6,52,4,'#a34856a1')
  tile(22,-11,6,5,white);tile(-27,-11,5,5,'#e34953')
  for(let x of [-17,18]){
   tile(x-5,-6,11,11,ink,ink,3);tile(x-3,-4,7,7,'#97aed0',ink,2)
   box(x+Math.round(1.5*Math.sin(t*18)),-2+Math.round(Math.cos(t*18)),2,2,white)
  }
  g.restore()
 }
 function city(){
  const sw=w/sc,perSide=sw/2,skyHeight=street/sc,dx=-x0/sc,dy=-y0/sc
  box(dx-1,dy-1,sw+3,h/sc+3,'#65d9fc')
  if(sky.naturalWidth){
   const dw=Math.max(sw+1,skyHeight*1.22),dh=Math.max(skyHeight,dw*.47)
   g.drawImage(sky,Math.round(-dw/2),Math.floor(ground-dh),Math.ceil(dw)+1,Math.ceil(dh)+1)
  }
  if(s.hour>=14)box(dx-1,dy-1,sw+3,h/sc+3,s.hour>=18?'#40276385':s.hour>=16?'#fc763957':'#ffe4792d')
  for(let j=0;j<4;j++){
   let x=((t*16+j*13)%(sw+65))-perSide-25,y=dy+skyHeight*.16+j%3*4+Math.sin(t*2+j)*2
   let wing=Math.round(Math.sin(t*6+j)*2)
   box(x-1,y,3,2,'#4e6384')
   for(let f of [-1,1])for(let k=0;k<4;k++)box(x+f*(k+1),y-1+Math.round(wing*k/3),1,1,'#394867')
  }
  box(dx-1,ground,sw+3,h/sc+1,'#617a9c')
  box(dx-1,ground,sw+3,12,'#f3ddb4');box(dx-1,ground+6,sw+3,1,'#d5ae95')
  box(dx-1,ground+10,sw+3,2,'#604966');box(dx-1,ground+13,sw+3,2,'#3e4d76')
  for(let j=-Math.ceil(sw/2/25);j<=sw/2/25;j++){
   box(j*25,ground+1,1,10,'#d5ae95');box(j*25+2,ground+34,15,2,'#f9e3b5')
  }
  taxi((t*60+15)%(sw+85)-perSide-42,ground+27,false,'#ffbd39')
  taxi(perSide+42-(t*84+42)%(sw+85),ground+46,true,'#54cbd7')
  if(sw>480)taxi((t*60+sw*.56)%(sw+85)-perSide-42,ground+27,false,'#fb8378')
 }
 function rooftop(){
  const center=Math.round(K*.49)
  tile(-center-14,-23,28,16,'#98bbcc','#494260')
  box(-center-12,-22,24,3,'#e7f4ef')
  tile(-center-11,-19,11,11,'#54789c','#46405a',2)
  for(let k=0;k<4;k++){
   const angle=t*4+k*1.57
   box(-center-7+Math.cos(angle)*3,-15+Math.sin(angle)*3,2,2,'#cbf4fe')
   box(-center+3,-19+k*3,8,1,'#56708d')
  }
  if(K>157){
   tile(center-16,-24,33,16,'#3565a3','#302a44')
   for(let j=0;j<5;j++)for(let i=0;i<2;i++){
    box(center-14+j*6,-22+i*7,5,5,'#5ea3df')
    box(center-14+j*6,-22+i*7,5,1,'#c3f6ff')
   }
  }
  const pole=center-(K>157?25:9)
  tile(pole,-33,3,26,'#e7ecdc','#4f3759')
  tile(pole-1,-35,5,5,'#ffd55f','#76445a')
  for(let j=0;j<18;j++){
   const dy=Math.round(Math.sin(t*4-j*.4)*(j/12))
   box(pole+3+j,-31+dy,1,6,'#e94446')
   box(pole+3+j,-25+dy,1,5,'#fffef5')
   box(pole+3+j,-20+dy,1,1,'#b3cae7')
  }
 }
 function paint(){
  decor.use(g);foundation()
  g.setTransform(sc*ratio,0,0,sc*ratio,x0*ratio,y0*ratio)
  city()
  g.drawImage(layer,-K-10,-36,K*2+20,ground+40)
  rooftop()
  for(let i of pts){
   g.save();g.translate(0,i*pitch)
   stations(i);pedestrians(i)
   g.restore()
  }
  elevator()
  
  for(let j=drops.length-1;j>=0;j--){
   const p=drops[j],q=p.life
   if(q>=1.26){drops.splice(j,1);continue}
   if(q<0)continue
   g.globalAlpha=Math.min(1,(1.26-q)*3)
   img(p.key,p.x+q*p.dx,p.y-24*q-14*Math.sin(q*2.5),12)
  }
  g.globalAlpha=1
 }
 function frame(now){
  requestAnimationFrame(frame)
  if(last&&now-last<24)return
  const dt=Math.min((now-(last||now))/1000,1)
  last=now
  for(let rest=dt;rest>0;rest-=.10){const tick=Math.min(.10,rest);t+=tick;updateLift(tick)}
  courierUI()
  for(let p of drops)p.life+=dt
  if(visible()){
   labels()
   if(!modal.open||!paintKey)paint()
  }else if(drops.length)drops.length=0
 }
 window.addEventListener('resize',resize)
 document.addEventListener('visibilitychange',()=>{last=0})
 document.fonts.ready.then(resize)
 resize();labels();courierUI();requestAnimationFrame(frame)
 return {visible,toggle,enter,dispatch,reveal,profit,appliance:(context,i,x,y,l)=>furniturePiece(i,x,y,l,context)}
})()
