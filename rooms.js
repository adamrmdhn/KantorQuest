'use strict'
const teams=[[3,6,8,10,13],[1,2,5,11,14,16],[4,7,9,12,15]]
const namesTeam='Kamu Rani Bima Dini Nara Andi Fira Sita Gita Rio Tara Dimas Bayu Ari Lisa Mila Dika'.split(' ')
const crew=(i,l=office().level[i])=>l?teams[i].slice(0,l+(i===1?2:1)):[]
const teamSize=()=>areas.reduce((n,a,i)=>n+crew(i).length,0)
const layouts=[
 [[88,198,'books'],[229,212,'canvas'],[368,184,'pc'],[502,211,'books']],
 [[106,191,'pc'],[233,211,'pc'],[376,211,'pc'],[495,191,'pc']],
 [[92,206,'pc'],[214,186,'pastry'],[372,209,'lounge'],[514,188,'lounge']]
]
const itemTypes=[
 ['PC','monitor',['PC ringkas','Layar HD','PC kreator','Monitor ganda','Stasiun RGB'],[18,48,120,285,620]],
 ['Meja','table',['Kayu pinus','Jati berlapis','Meja modern','Meja eksekutif','Marmer emas'],[15,42,100,235,525]],
 ['Tanaman','sprout',['Monstera','Taman bunga','Palem mewah'],[11,55,140]],
 ['Karpet','mat',['Tenun kotak','Motif bintang','Permadani istana'],[12,60,155]]
]
const itemLevel=(i,j)=>office().items[i*4+j]
const itemRevenue=i=>office().items.slice(i*4,i*4+4).reduce((a,b)=>a+b,0)
const activeRoom=()=>typeof window!=='undefined'&&window.world?world.location():1
function elevator(){
 const here=typeof tower!=='undefined'&&tower.visible()?-1:activeRoom()
 dialog('lift','Lift kantor','building','<p>Semua lantai bisa dikunjungi. Buka usaha untuk merekrut tim dan memasang perabot.</p>'+areas.map((a,i)=>row(a.icon,'Lt. '+(3-i)+' · '+a.title,office().level[i]?crew(i).length+' staf · '+a.stations[office().level[i]-1]:'Kunjungan gratis · Belum ada staf','visit'+i,here===i?'Di sini':'Masuk',here===i?'ok':'',here===i)).join('')+buttons(btn('Kelola kantor','office','green'),btn('Kembali','close','')),'blue')
}
function shopLink(){return row('table','Perabot & hiasan','Pasang PC, meja, tanaman dan karpet.','store'+activeRoom(),'Lihat','tint')}
const itemTitle=(i,j)=>j===0?['PC desain','PC kantor','PC kasir'][i]:itemTypes[j][0]
function storeRoom(i){
 const a=areas[i],b=office()
 const tabs=buttons(...areas.map((u,k)=>btn(['Studio','Kantor','Kedai'][k],'store'+k,i===k?a.color:'')))
 const options=itemTypes.map(([title,ic,names,costs],j)=>{
  const l=itemLevel(i,j),max=l>=names.length
  return row(ic,itemTitle(i,j)+' · '+l+'/'+names.length,(l?names[l-1]:'Belum dibeli')+(max?' · Kualitas tertinggi':''),'preview'+i+j,max?'Lihat':rupiah(costs[l]),max?'ok':'')
 }).join('')
 const lv=b.furn[i],special=row(a.icon,furniture[i][0]+' · '+lv+'/3',lv===3?'Kualitas tertinggi':furniture[i][lv]+' · +Rp1.000 per 15 detik dengan mitra','equip'+i,lv===3?'Maks.':rupiah(furnPrice(i)),lv===3?'ok':'',lv===3)
 dialog('store'+i,'Perabot & hiasan','table',info()+tabs+(b.level[i]?'<p>'+a.title+' · '+crew(i).length+' staf. Setiap peningkatan menambah Rp1.000 per 15 detik saat ada mitra.</p>'+options+special:'<div class="box"><h3>'+a.title+'</h3><p>Buka usaha agar dua karyawan bergabung dan kamu bisa belanja perabot.</p>'+buttons(btn('Buka · '+rupiah(a.price),'build'+i,'green'))+'</div>')+buttons(btn('Jelajahi','visit'+i,a.color),btn('Kelola','area'+i,'')),'orange')
}
function previewItem(i,j){
 if(!office().level[i])return storeRoom(i)
 const [_,ic,names,prices]=itemTypes[j],l=itemLevel(i,j),max=l>=names.length
 const pane=(v,id,txt)=>'<div class="box"><strong>'+txt+'</strong><canvas width="240" height="160" id="'+id+'"></canvas><span>'+(v?names[v-1]:'Bawaan')+'</span></div>'
 dialog('preview',itemTitle(i,j),ic,info()+'<p>'+areas[i].title+' · Level '+l+' dari '+names.length+'</p><div class="showcase">'+pane(l,'beforeItem','Sekarang')+(!max?pane(l+1,'afterItem','Level '+(l+1)):'')+'</div>'+(max?'<p class="notice">Kualitas tertinggi sudah terpasang.</p>':'<p>+5 XP dan tambahan Rp1.000 per 15 detik jika ada mitra. Berlaku untuk seluruh '+areas[i].title+'.</p>')+buttons(btn('Kembali','store'+i,''),max?btn('Lihat ruangan','visit'+i,'blue'):btn((l?'Upgrade ':'Beli ')+rupiah(prices[l]),'install'+i+j,'green')),'blue')
 for(let k=0;k<=(max?0:1);k++){
  const c=$(k?'afterItem':'beforeItem').getContext('2d')
  c.scale(2,2);decor.use(c)
  const q=l+k
  if(j<2)fixtures.workbench(c,60,71,0,j===0?q:itemLevel(i,0),j===1?q:itemLevel(i,1),false)
  else if(j===2)fixtures.botany(c,60,72,q,2.15)
  else fixtures.carpet(c,7,14,106,54,i,q)
 }
}
function installItem(i,j){
 settleOffice()
 const l=itemLevel(i,j),cost=itemTypes[j][3][l]
 if(!office().level[i]||!cost||block(0,0,cost))return
 s.cash-=cost;s.xp+=5;office().items[i*4+j]++;count('shop');commit();close();blip(1)
 if(typeof window!=='undefined'&&window.world)world.inspect(i,j)
 toast(itemTitle(i,j)+' Lv.'+(l+1)+' terpasang! +5 XP')
}
function roomAction(a){
 if(a==='lift'){elevator();return true}
 const m=a.match(/^(store|preview|install)([012])([0-3])?$/)
 if(!m)return false
 const i=+m[2],j=+m[3]
 if(m[1]==='store')storeRoom(i)
 else if(m[1]==='preview')previewItem(i,j)
 else installItem(i,j)
 return true
}
const fixtures=(()=>{
 const {box,tile}=art,ink='#292039',ivory='#fff6e0'
 const woods=[
 ['#ac6b52','#633e4b','#e9b37d'],['#d87a3d','#864636','#ffcf78'],['#964535','#573446','#d98049'],
 ['#4793b0','#354583','#bff1fa'],['#543972','#28213f','#aa88ce'],['#df9a39','#7e4c47','#fffde8']]
 function table(g,x,y,l){
  const [front,legs,top]=woods[l]
  decor.wood(x-39,y-29,78,29,front,legs,top)
  if(l>0)for(let sign of l>=3?[-1,1]:[1]){
   const left=x+(sign<0?-35:14)
   tile(left,y-16,21,15,front)
   for(let j=0;j<2;j++){tile(left+1,y-15+6*j,19,6,l>=4?legs:top,ink);box(left+8,y-13+j*6,6,1,l>=4?'#ffca54':legs)}
  }
  if(l>=3)box(x-37,y-17,74,1,l===3?'#81f7ff':'#ffe279')
  if(l>=4){tile(x-13,y-16,26,11,front);box(x-11,y-14,22,1,'#ffd553');box(x-4,y-10,8,2,'#fff0a4')}
  if(l===5)for(let dx of [-39,34]){tile(x+dx,y-28,6,27,'#ecad32');box(x+dx+2,y-27,2,23,ivory)}
 }
 function workbench(g,x,y,t,pc,l,occupied){
  table(g,x,y,l)
  if(!pc){
   tile(x+1,y-42,26,17,'#7284ad',ink,2);box(x+3,y-40,22,13,'#344977')
   for(let n=0;n<3;n++)box(x+5,y-38+3*n,15-3*n,1,n===0?'#4ce3e9':ivory)
   tile(x-2,y-26,30,5,'#c7cada');decor.book(x-30,y-20,'#c95354',5,16)
   return
  }
  const ds=pc>=4?[3,22]:[13],width=[0,21,29,36,21,23][pc],h=[0,18,20,24,21,24][pc]
  for(let n=0;n<ds.length;n++){
   const center=x+ds[n],u=center-Math.floor(width/2),v=y-h-28
   tile(center-6,y-26,13,4,'#7683a3');tile(center-2,y-32,5,8,'#6585a2')
   tile(u,v,width,h,['','#e2ceae','#2e3854','#7c5d94','#26708b','#e15498'][pc],ink,2)
   box(u+2,v+2,width-4,h-5,pc>2?'#272654':'#204372')
   box(u+2,v+2,width-4,2,['','#64bddd','#76edc6','#ffb4e3','#8bdeee','#d580fc'][pc])
   for(let k=0;k<4;k++){
    if(n||pc===3){const a=4+Math.round(Math.sin(t*3+k*2)*3);box(u+4+k*3,v+h-4-a,2,a,['#ffb859','#73dfc7','#8eb2ff','#f587b1'][k])}
    else{box(u+4,v+5+k*2,2,1,'#ffcd3a');box(u+7,v+5+k*2,Math.round(6+Math.sin(t*3+k)*3),1,k%2?'#f88aa4':'#71eedd')}
   }
   box(center-1,v+h-2,3,1,occupied?'#9eed66':'#d4cdd3')
  }
  tile(x-15,y-25,20,5,'#43506d')
  for(let k=0;k<6;k++)box(x-13+k*3,y-24,2,2,pc===5?['#fbb9e8','#6bf1ff','#ffd358'][k%3]:ivory)
  if(pc>=3){
   tile(x-35,y-45,13,24,'#303149',ink,2)
   for(let k=0;k<2;k++){tile(x-33,y-43+k*9,9,9,['#83f4eb','#ffc569','#ff6aa0'][pc===5?(k+Math.floor(t*3))%3:0],'#141a32',3);box(x-30,y-40+k*9,3,3,ink)}
  }else decor.plant(x-29,y-22,.8,pc===2)
  if(pc===5)for(let k=0;k<9;k++)box(x-36+k*8,y-19,8,2,['#73f0ff','#f788e3','#ca9cff'][(k+Math.floor(t*3))%3])
 }
 function botany(g,x,y,l,z=1.6){
  decor.plant(x,y,z*[.59,1,1,1.15][l],l>=2)
  if(l>=2)for(let k of [-1,1])decor.plant(x+k*z*7,y+2,z*.55,true)
  if(l===3){tile(x-z*10,y-8,z*20,10,'#e29439',ink,2);box(x-z*10+2,y-6,z*20-4,2,'#ffdf67');for(let n=-1;n<=1;n++)box(x+z*n*5-1,y-3,3,3,'#fdf5c2')}
 }
 function carpet(g,x,y,w,h,i,l){
  if(!l){decor.rug(x,y,w,h,i,0);return}
  const cols=[[],['#286576','#4eafbd','#a1f6e4'],['#63447e','#a175db','#ffe3ff'],['#812c51','#bc3d61','#ffdb63']][l]
  tile(x,y,w,h,cols[0],ink,3);tile(x+3,y+3,w-6,h-6,cols[1],cols[2],2)
  for(let k=8;k<w-7;k+=9){
   for(let yy of [y-1,y+h-1])box(x+k,yy,4,2,ivory)
   for(let yy of [y+7,y+h-8]){box(x+k-1,yy,5,1,cols[2]);if(l>=2)box(x+k+1,yy-2,1,5,cols[2])}
  }
  for(let k=15;k<w-8;k+=23){const yy=y+h/2;for(let d=-5;d<=5;d++)box(x+k-5+Math.abs(d),yy+d,11-2*Math.abs(d),1,l===3?cols[2]:cols[0]);box(x+k-1,yy-1,3,3,cols[1])}
 }
 return {table,workbench,carpet,botany}
})()
