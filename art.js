/* Small hand-inked sprites. Coordinates are in scene pixels. */
const art=(()=>{
 const ink='#282039',skin='#ffc587',dark='#db7f63',white='#fffcdf'
 let c
 function use(g){c=g;c.imageSmoothingEnabled=false}
 function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function tile(x,y,w,h,color,outline=ink,r=1){
  x=Math.round(x);y=Math.round(y)
  if(r){
   box(x+r,y,w-2*r,h,outline);box(x,y+r,w,h-2*r,outline)
   if(r>=2)box(x+1,y+1,w-2,h-2,outline)
  }
  else box(x,y,w,h,outline)
  if(h>2&&w>2){
   if(r<2)box(x+1,y+1,w-2,h-2,color)
   else{box(x+1,y+r,w-2,h-2*r,color);box(x+r,y+1,w-2*r,h-2,color)}
  }
 }
 function shadow(x,y,w,h=4){box(x-w/2,y-h/2,w,h,'#7b372f43');box(x-w/2+3,y-h/2-1,w-6,1,'#7b372f43');box(x-w/2+3,y+h/2,w-6,1,'#7b372f43')}
 function sprite(rows,ox,oy,map){
  for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
   const px=map[rows[j][i]]
   if(px)box(ox+i,oy+j,1,1,px)
  }
 }
 const shag=[
  '...............##....',
  '.......####.###h#....',
  '.....##hhhh#hhhm###..',
  '...##mmhhhhhhmmhhhh#.',
  '..#hmmlmmhhmmmhhmmm#.',
  '..#mllmhhhhhmhhmmhmh#',
  '.#hmmhhhhhhhhhmmhhh#.',
  '.#hmhhhhhmmh##hhhhh#.',
  '#hmhhhhhmhh#dd##hhhh#',
  '.#hhhmhh###dsddd#hhh#',
  '.#hhhh##ddsssssss#h#.',
  '.#hhh#dsssssssssssh#.',
  '..#hh#ssssssssssss#..',
  '...##.............#..'
 ]
 const bangs=[
  '......########.......',
  '....##mmhhhhhh##.....',
  '...#mmllmmhhhhmm#....',
  '..#mlmmmhhhhhhhlm#...',
  '.#mlmmhhhhmhhhmmmh#..',
  '.#mmhhhhhmmhhhhhmm#..',
  '#hmhhhhhhh#hhhhhhhm#.',
  '#hhhhhhhh#d#hhmmhhh#.',
  '#hhhmhhh#dsd##hhhmh#.',
  '#hhmhh##dsssdd###hh#.',
  '#hmhh#dsssssssssd#hh#',
  '.#hhh#sssssssssss#hh#',
  '.#hh#sssssssssssss#h#',
  '.###..............##.'
 ]
 const fade=[
  '.......########......',
  '....###mmhhhhhm##....',
  '...#mllmmmmhhhhmm#...',
  '..#mlmmmmhhhhhhhmm#..',
  '..#mmhhhhhhhhhhhmh#..',
  '.#mmhhmmmmhhhhhhhhh#.',
  '.#hhhmmh########hhh#.',
  '.#hhhhh#dddddddd##h#.',
  '.#hhhh#dsssssssssd##.',
  '.#hhh#dsssssssssss#..',
  '.#hhh#ssssssssssss#..',
  '.#hhh#ssssssssssss#..',
  '..#hh#ssssssssssss#..'
 ]
 const looks=[
 ['#26233f','#41456b','#69759a','#fcfcff','#a4c4eb','#347bee',0],
 ['#753643','#a74846','#e07e57','#ff938b','#d55265','#fff4b5',1],
 ['#31263c','#504161','#6b6484','#4dd6c3','#278490','#1f5285',2],
 ['#472239','#88405b','#d16977','#ffcc54','#f18447','#ba4953',3],
 ['#363250','#59548d','#8c7fa5','#a692f3','#725bcd','#e95e83',2],
 ['#9b4c2d','#d37336','#ffb641','#89cbff','#4179ba','#fff5e9',0],
 ['#40243c','#713b45','#a95951','#a7eb91','#42b68c','#df4b55',1],
 ['#412b38','#70363b','#ac5642','#f66885','#c7465b','#ffb759',3],
 ['#3c3860','#655486','#9687b6','#ffda54','#e79140','#654694',2],
 ['#764632','#a8683c','#d79461','#87ccf3','#4d99c6','#3a629f',0]
 ]
 function person(a,t,rank,scale=1){
  const id=a.id, walking=a.walking, back=a.face==='up',side=a.face==='right'||a.face==='left'
  let [hair,mid,light,shirt,shade,tie,style]=looks[id%looks.length]
  if(!id&&rank>=4){shirt='#384483';shade='#202758';tie='#ffce38'}
  const sk=[3,6,9].includes(id)?'#d89062':skin,sd=sk===skin?dark:'#a25040'
  const x=Math.round(a.x),y=Math.round(a.y),f=a.face==='left'?-1:1,step=walking?Math.sin(a.phase):0
  shadow(x,y,23*scale,4)
  c.save();c.translate(x,y);c.scale(f*scale,scale)
  const sit=a.sit,hop=sit?4:walking?-Math.round(Math.abs(step)*1.6):Math.sin(t*2.45+id*4)>.4?-1:0
  if(!sit){
   for(const i of [-1,1]){
    let foot=i*3+Math.round((side?3:1)*step*i),lift=Math.round(Math.max(0,-i*step)*3)
    tile(foot-2,-8+hop,5,8-hop-lift,'#394b7a')
    box(foot-2,-3-lift,5,2,'#51475c');box(foot-2,-1-lift,6,1,ink)
    box(foot+2,-2-lift,2,1,ink)
   }
  }
  c.translate(0,hop)
  if(style===1){
   let dy=Math.round(step*1.5)
   sprite(['...####..','..#mmmh#.','.#mlmmmh#','#hmhhhh#.', '#hmhhhh#.', '#mhhhh#..','#mhhhh#..','.#hhh#...','.#hh#....','..##.....'],-14,-27+dy,{'#':ink,m:mid,l:light,h:hair})
  }
  if(style===3)tile(-11,-27,20,14,hair,ink,3)
  tile(-6,-19,13,13,shirt,ink,2)
  box(-5,-9,11,2,shade);box(-5,-17,2,8,shade)
  if(!back){
   let dx=side?2:0
   box(dx-2,-17,5,2,sk);box(dx-1,-15,3,2,tie);box(dx,-13,2,5,tie)
   if(id===0){box(-3+dx,-14,1,3,'#478af1');box(-2+dx,-11,2,1,'#478af1');tile(-3+dx,-10,4,4,'#9dffff')}
   else box(-2,-11,2,1,white)
  }
  for(let i of [-1,1]){
   if(side&&i===1)continue
   let ax=i===-1?-8:5
   let swing=Math.round(3*step*i)
   let ay=a.act==='work'?-15+Math.round(Math.sin(t*14)):a.act==='wave'&&i===1?-22+Math.round(Math.sin(t*9)):-12+Math.abs(Math.round(step))
   tile(ax,-16,4,6,shade);box(ax+1,-15,2,3,shirt)
   tile(ax+(side?swing+2:0),ay,4,5,sk);box(ax+1+(side?swing+2:0),ay+3,2,1,sd)
  }
  c.save()
  if(!walking&&a.act==='work')c.translate(0,Math.round(.5*Math.sin(t*6+.3)+.1))
  box(-8,-29,18,12,ink);box(-7,-18,16,2,ink)
  box(-6,-16,14,1,ink);box(-4,-15,10,1,ink)
  box(-7,-28,16,11,sk);box(-6,-18,14,1,sk);box(-5,-17,12,1,sk)
  box(-4,-16,10,1,sd)
  box(-7,-19,1,2,sd);box(8,-19,1,2,sd)
  box(-6,-17,1,1,sd);box(7,-17,1,1,sd)
  if(!back){
   c.save()
   if(side)c.translate(0,0)
   sprite(style===0?shag:style===2?fade:bangs,-11,-35,{'#':ink,m:mid,l:light,h:hair,d:sd,s:sk})
   tile(-10,-23,5,5,sk);box(-7,-22,3,3,sk);box(-9,-21,2,2,sd)
   if(style===1){tile(-10,-32,4,5,'#ff8f9a');box(-9,-31,2,1,'#ffe7be')}
   if(style===3)tile(-8,-30,4,3,'#ffc943')
   const blink=((t+id*1.27)%4<.14),eyes=side?[-1,6]:[-4,4]
   for(const ex of eyes){
    if(style===2){
     tile(ex-2,-24,6,6,sk);box(ex-1,-23,2,1,'#ffe5b8')
     if(ex<0)box(ex+3,-22,4,1,ink)
    }
    box(ex,-22+(blink?2:0),2,blink?1:3,ink)
    if(!blink)box(ex,-22,1,1,'#544565')
    box(ex+(ex<0?-2:1),-19,2,1,'#f07b6a')
   }
   box(side?3:0,-18,2,1,'#96384a')
   if(a.act==='wave'||!id){box(side?3:0,-18,3,1,'#842142');box(side?3:0,-17,2,1,'#f15b62')}
   c.restore()
  }else {
   tile(-10,-34,20,20,hair,ink,3)
   sprite(style===0?shag:style===2?fade:bangs,-11,-35,{'#':ink,m:mid,l:light,h:hair,d:hair,s:hair})
   box(-9,-24,18,5,hair)
   box(-8,-29,5,2,mid);box(-6,-30,4,1,light);box(3,-31,3,2,mid)
   box(-8,-19,16,2,hair);box(-7,-17,13,1,mid)
  }
  c.restore()
  if(a.act==='work'){
   const d=Math.round(Math.sin(t*14))
   tile(-6,-10+d,4,4,sk);tile(3,-10-d,4,4,sk)
  }
  if(a.act==='drink'){
   tile(2,-15,7,6,white);box(3,-14,5,1,'#8d4827');tile(8,-14,3,4,white)
   box(2,-11,5,2,sk)
  }
  if(a.carry||a.act==='read'){
   tile(-3,-15,11,8,a.act==='read'?'#4f8aaa':'#ffc248')
   box(-2,-14,9,1,white);box(0,-12,4,1,white);box(-4,-10,3,2,sk)
  }
  c.restore()
 }
 function cat(a,t){
  c.save();c.translate(Math.round(a.x),Math.round(a.y));c.scale(a.face==='left'?-1:1,1)
  const w=a.walking,v=Math.round(1.9*Math.sin(t*4)),foot=w?Math.round(2*Math.sin(a.phase)):0
  shadow(0,0,25)
  tile(-11,-10,17,8,'#ff993d',ink,2);box(-9,-8,3,3,'#da5a21');box(-4,-9,2,4,'#d76128')
  if(w){tile(-8+foot,-4,5,4,white);tile(2-foot,-4,5,4,white)}
  else{tile(-10,-5,7,4,white);tile(2,-4,8,4,white)}
  tile(-14,-12+v,5,8-v,'#ff9c35');tile(-17,-14+v,6,5,'#ffac40');box(-16,-13+v,2,3,white)
  sprite(['.#.........#.','#o#.......#o#','#op#######po#','#ooOroOroOoo#','#oroooooooor#','#ooooooooooo#','#oomooooomoo#','#oomowwwomoo#','#pwwwrrwwwp#.', '.#wwwmwwww#..','..########...'],0,-15-(w?1:0),{'#':ink,o:'#ffa434',O:'#ffcc63',r:'#d55025',p:'#f79387',w:white,m:ink})
  c.restore()
 }
 return {use,person,cat,box,tile,shadow,sprite}
})()
/* Furniture can be redrawn at different upgrade levels. */
const decor=(()=>{
 const {box,tile,shadow,sprite}=art,ink='#29223a',white='#fff9e2',cream='#ffdda6'
 const gold='#ffbd31'
 let g
 function use(ctx){g=ctx;art.use(ctx)}
 function wood(x,y,w,h,face,leg,top){
  let rim=face||'#ce7743',feet=leg||'#714153'
  box(x+2,y+h-3,w+2,5,'#83363842')
  for(let dx of [3,w-10]){tile(x+dx,y+8,7,h-8,feet);box(x+dx+1,y+10,2,h-12,rim)}
  tile(x+4,y+7,w-8,h-12,rim);box(x+6,y+12,w-12,2,feet)
  box(x+9,y+16,w/3,1,'#ffe5ad42')
  tile(x,y,w,14,rim,ink,2)
  box(x+1,y+2,w-2,8,top||'#ffc376')
  box(x+2,y+1,w-4,1,white);box(x+2,y+9,w-4,2,cream)
  box(x+2,y+12,w-4,1,feet)
 }
 function plant(x,y,size=1,flower=0){
  const stage=g
  if(!plants[+!!flower]){
   const pad=document.createElement('canvas');pad.width=22;pad.height=27
   const cv=pad.getContext('2d');cv.translate(11,25);use(cv)
   plants[+!!flower]=pad
   paintPlant(flower)
   use(stage)
  }
  const ratio=size
  stage.drawImage(plants[+!!flower],Math.round(x-11*ratio),Math.round(y-25*ratio),Math.round(22*ratio),Math.round(27*ratio))
 }
 const plants=[]
 function paintPlant(flower){
  g.save()
  shadow(0,0,16,3)
  tile(-6,-9,12,9,'#de8664');box(-5,-7,8,6,cream);box(-4,-6,3,5,white)
  tile(-7,-11,14,4,'#fffbe4');box(-5,-10,10,1,'#6c3930')
  sprite(['.......##........','......#gl#.......','..##..#mlg#.###..','.#ll#.#mgl##lll#.','#lggl##dgmgllgg#.', '.#dggg#dggggmd#..','..##dmgmgmd##.##.','.###ggmgmg##lllg#','#lllgmdgggllggg#.', '#gdgggdggdggmd#..','.#mdggdgdgmd##...','..#ddgmddgd#.....','...##ddgd##......','.....####........'],-8,-23,{'#':'#244040',d:'#216849',m:'#328653',g:'#78be33',l:'#b8ed58'})
  if(flower)for(const [u,v] of [[0,-20],[-5,-16],[4,-14]]){tile(u-2,v-2,5,5,'#ff6c75','#ac3e5d');box(u,v,1,1,'#fff373')}
  g.restore()
 }
 function coffee(x,y,t,col=white){
  tile(x,y-8,8,8,col);box(x+1,y-7,5,2,'#8d483c');box(x+1,y-2,5,1,'#eda575');tile(x+7,y-7,4,5,cream);box(x+7,y-6,1,3,col)
  for(let j=0;j<3;j++){let f=(t*.85+j*.33)%1;g.globalAlpha=(1-f)*.9;box(x+1+j*2+Math.round(Math.sin(f*8)),y-12-f*12,1,4,white)}
  g.globalAlpha=1
 }
 function book(x,y,co,h=3,w=15){
  box(x,y-h,w,h,ink);box(x+1,y-h+1,w-2,h-2,co);box(x+4,y-h+1,w-6,1,white)
 }
 function sofa(x,y,l){
  const a=l>1?'#8471cb':'#db5955',b=l>1?'#b39afa':'#ff9074',d=l>1?'#613f88':'#a53d4a'
  shadow(x,y,72)
  for(let dx of [-30,25])tile(x+dx,y-6,5,7,'#78494a')
  tile(x-36,y-35,72,31,d,ink,4)
  for(let dx of [-31,0]){
   tile(x+dx,y-34,32,22,a,d,2);box(x+dx+2,y-32,28,14,b);box(x+dx+3,y-33,26,1,cream)
  }
  tile(x-33,y-16,66,13,a)
  for(let dx of [-30,0]){tile(x+dx,y-16,31,11,d);box(x+dx+1,y-15,29,6,b);box(x+dx+1,y-9,29,1,'#ffd6b7')}
  for(let dx of [-37,28]){tile(x+dx,y-24,10,22,a,ink,2);box(x+dx+1,y-22,8,10,b);box(x+dx+2,y-23,6,1,cream)}
  if(l>0){tile(x+10,y-29,14,13,'#ffd45c','#9d5135',2);box(x+13,y-27,8,2,white)}
  if(l>=3)plant(x-47,y+2,1.3,1)
 }
 function chair(x,y,col,highlight){
  shadow(x,y+1,21,3)
  box(x-2,y-12,4,11,ink);box(x-9,y-3,18,2,ink)
  tile(x-10,y-3,4,4,'#637499');tile(x+6,y-3,4,4,'#637499')
  tile(x-13,y-37,26,27,col,ink,3);box(x-11,y-35,22,2,highlight);box(x-11,y-33,3,16,highlight)
  tile(x-13,y-15,27,6,col);box(x-11,y-14,22,1,highlight)
 }
 function desk(x,y,t,l,flip,vip,occupied){
  g.save();g.translate(x,y);if(flip)g.scale(-1,1)
  const color=vip?'#a8493e':l>=2?'#509ab6':'#dc8049'
  wood(-39,-29,78,29,color,vip?'#6e3348':l>=2?'#335995':'#8a4b42',vip?'#f49659':l>=2?'#e0f8fa':'#ffcc85')
  tile(13,-16,21,14,color)
  for(let j=0;j<2;j++){tile(14,-15+6*j,19,6,vip?'#f08652':'#ffce85','#994d40');box(21,-13+6*j,6,1,ink)}
  if(vip)box(-33,-12,44,1,'#ffda62')
  tile(-9,-25,17,5,'#48648e');for(let i=-8;i<7;i+=3)box(i,-24,2,1,white)
  const w=l>=3?32:26,h=l>=3?22:19
  tile(5,-26,16,4,'#7283ad');tile(10,-33,6,9,'#61749e')
  tile(13-w/2,-27-h,w,h,'#949cc3',ink,2)
  tile(14-w/2,-26-h,w-2,h-2,occupied?'#243b72':'#45659c')
  box(15-w/2,-25-h,w-4,2,'#8cd6fe')
  for(let k=0;k<4;k++){
   const y=-h-21+k*3,dx=15-w/2
   box(dx,y,2,1,['#ffd441','#f88970','#64d9ae','#f5d080'][k])
   box(dx+4,y,Math.floor(4+Math.sin(t*2+k*3)*3+3),1,k%2?'#a6f8ff':'#88b1fa')
  }
  box(19,-32,4,2,Math.sin(t*5)>0?'#97e47b':'#57dbe9')
  if(l>=1)plant(-31,-24,.73,l>=4)
  else{book(-35,-22,'#5f8bde',4);book(-34,-26,'#ed6356',4)}
  if(l>=2)coffee(28,-23,t,'#ffc536')
  if(l>=4){tile(-22,-35,7,11,gold);box(-20,-33,3,6,white)}
  g.restore()
 }
 function study(x,y,t,l){
  wood(x-40,y-28,80,29,'#c87546','#704249','#ffc376')
  for(let j=0;j<4+l;j++)book(x+18+j%2,y-21-4*j,['#ff5749','#55bd97','#fdae55','#558bdf'][j%4],4)
  for(let j=-1;j<1;j++){
   tile(x+12*j-4,y-32,13,10,white,'#704555')
   box(x+12*j-2,y-30,8,1,'#b88879');box(x+12*j-2,y-28,6,1,'#b88879');box(x+12*j-2,y-26,7,1,'#b88879')
  }
  tile(x-36,y-25,13,4,'#795453');tile(x-31,y-43,3,19,'#ffa024')
  tile(x-36,y-47,14,9,l>1?'#ec7465':'#26b09d',ink,3);tile(x-38,y-41,18,5,'#fff692');box(x-33,y-46,6,1,white)
  if(l>0){book(x-14,y-2,'#be5268',6,24);book(x-16,y-8,'#6094df',5,24)}
  if(l>2)plant(x+42,y,1.15,1)
 }
 function divider(x,y,l){
  tile(x-4,y-81,9,79,'#6d5b74');box(x-2,y-80,3,76,'#a99293')
  tile(x-5,y-99,11,48,'#718caa');box(x-3,y-96,6,43,'#89cbd6')
  for(let i=0;i<3;i++){box(x-2,y-91+i*11,5,3,'#c9f8f4');box(x-1,y-94+i*11,5,2,'#dbffff')}
  tile(x-7,y-104,15,8,'#eac488');box(x-5,y-103,10,2,white)
  for(let i=0;i<2;i++){
   tile(x-7,y-66+i*28,15,36,'#7498ab')
   box(x-5,y-63+i*28,11,29,'#a1e1e1');box(x-4,y-59+i*28,3,19,'#d3fff4')
   tile(x-7,y-40+i*28,15,10,'#d89660')
   box(x-6,y-39+i*28,13,3,'#ffd99c')
  }
  plant(x,y+5,1.55,l>=2)
 }
 function rug(x,y,w,h,k,level){
  const colors=[['#995c57','#f0866c','#ffc084'],['#4c7782','#70cdcc','#c2f3da'],['#977151','#ffbd52','#ffe997']][k]
  tile(x,y,w,h,colors[1],colors[0],3)
  tile(x+3,y+3,w-6,h-6,colors[1],colors[2],2)
  for(let j=x+8;j<x+w-5;j+=7){box(j,y+h-7,4,1,colors[2]);box(j,y+6,4,1,colors[2])}
  if(level>0)for(let j=x+8;j<x+w-5;j+=10)box(j,y+h-2,4,2,white)
 }
 function edge(x,y,w){
  tile(x,y,w,37,'#bc704c')
  box(x+2,y+3,w-4,14,'#874244')
  for(let i=3;i<w-4;i+=6)box(x+i,y+4,4,11,[gold,'#438b9e','#71dfcb','#ce5671','#7981bd'][i%5])
  tile(x-1,y-5,w+2,9,'#e29962');box(x+1,y-4,w-2,4,cream)
  for(let i=12,n=0;i<w-8;i+=38,n++){
   if(n%3===1){book(x+i-8,y-3,'#ffc750',5,19);book(x+i-7,y-8,'#438bac',6,18);book(x+i-6,y-14,'#d94962',4,19)}
   else plant(x+i,y,1.2+(i%4)*.15,n%3===0)
  }
  box(x+2,y+21,w-4,2,'#8c5246')
  for(let j=4;j<w-10;j+=24){tile(x+j,y+23,21,12,'#e79f67','#95594a');box(x+j+5,y+25,10,2,cream)}
 }
 return {use,wood,plant,coffee,book,sofa,chair,desk,study,divider,rug,edge}
})()
