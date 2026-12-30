'use strict'
const fields=[
 {title:'Listrik padam',icon:'bolt',room:1,story:'Tarik kabel kiri ke soket kanan dengan warna dan huruf yang sama. Bisa juga ketuk kedua ujungnya.',done:'Listrik menyala lagi. File presentasi Bima ternyata masih aman!'},
 {title:'Basmi bug',icon:'bug',room:1,story:'Ketuk serangga yang berpindah di antara folder. Hindari file tim.',done:'Semua bug dibersihkan. Laptop Rani kembali lancar.'},
 {title:'Poster piksel',icon:'mat',room:0,story:'Pilih cat lalu warnai kotak putih sesuai contoh. Hanya bagian yang kosong yang perlu dicat.',done:'Poster baru siap dipajang di lobi.'},
 {title:'Arsip kembar',icon:'clip',room:0,story:'Balik dua kartu bergantian. Temukan semua pasangan gambar sebelum rapat.',done:'Semua ilustrasi sudah punya salinan cadangan.'},
 {title:'Pipa bocor',icon:'pipe',room:2,story:'Ketuk pipa untuk memutarnya. Alirkan air dari kiri atas ke ujung kanan bawah.',done:'Air kembali mengalir ke mesin kopi. Antrean di kedai mulai berkurang.'},
 {title:'Barista kilat',icon:'coffee',room:2,story:'Ketuk bahan sesuai urutan resep dari kiri ke kanan, lalu sajikan. Buat tiga gelas.',done:'Tiga pesanan siap! Tim pagi akhirnya bisa melek.'}
]
const fieldIds=[[2,3],[0,1],[4,5]]
const coverage=(mask=s.daily.fieldMask||0)=>fieldIds.filter(ids=>ids.some(i=>(mask&(1<<i))!==0)).length
function fieldCard(){return row('bolt','Quest ruangan · '+coverage()+'/3 lantai','Sambung kabel, perbaiki pipa, racik kopi dan lainnya.','field','Main','tint')}
function fieldBoard(first){
 const list=first!==undefined?[first,...[1,0,2].filter(i=>i!==first)]:[1,0,2]
 const cards=list.map(room=>{
  const a=areas[room]
  return '<section class="group"><h3>Lt. '+(3-room)+' · '+a.title+'</h3><div>'+fieldIds[room].map(i=>{
   const f=fields[i],done=(s.daily.fieldMask||0)&1<<i
   return '<button class="orderCard '+a.color+'" data-a="brief'+i+'">'+icon(f.icon)+'<strong>'+f.title+'</strong><small>'+(done?'Ulangi · +12 XP':'+'+fieldReward(i).xp+' XP · '+rupiah(fieldReward(i).cash))+'</small></button>'
  }).join('')+'</div></section>'
 }).join('')
 dialog('field','Quest ruangan','bolt',info()+'<div class="box '+(coverage()===3?'ok':'tint')+'"><b>'+coverage()+'/3 lantai · '+(coverage()===3?'Bonus sudah masuk!':'Bonus harian +1 keahlian dan +1 relasi')+'</b>'+bar(coverage(),3)+'<p class="sub">Satu quest tiap lantai. Tiap permainan memakai 1 jam dan 8 energi saat selesai.</p></div>'+cards+buttons(btn('Misi harian','missions',''),btn('Kembali','close','green')),'yellow')
}
function fieldReward(i){
 return (s.daily.fieldMask||0)&(1<<i)?{cash:8+2*s.rank,xp:12}:{cash:20+6*s.rank,xp:23+s.rank*3}
}
function fieldAction(a){
 if(a==='field'){fieldBoard(typeof window!=='undefined'&&window.tower&&!window.tower.visible()?activeRoom():undefined);return true}
 const m=a.match(/^(field|brief)([0-5])$/)
 if(!m)return false
 const i=+m[2]
 if(m[1]==='field'){fieldBoard(i);return true}
 if(block(1,8))return true
 close();world.assignment(fields[i].room,i%2?3:0,()=>playField(i))
 return true
}
function playField(i){
 if(block(1,8))return
 const f=fields[i],times=office().solved[i],diff=Math.min(2,Math.floor((times+s.rank)/3))
 dialog('puzzle',f.title,f.icon,'<div class="questBrief"><p>'+f.story+'</p><div class="split"><b id="pStatus"></b><span>1 jam · 8 energi</span></div></div><div id="playBox"></div><div class="questFoot"><span id="feedback" role="status"></span><button data-a="field">Keluar</button></div>',['yellow','green','purple','blue','blue','orange'][i],false,'fieldGame')
 const root=$('playBox'),status=$('pStatus'),tip=$('feedback')
 let cancelled=false,finished=false,errors=0,timers=new Set()
 const wait=(fn,ms)=>{let h=setTimeout(()=>{timers.delete(h);if(!cancelled)fn()},ms);timers.add(h)}
 cleanup=()=>{cancelled=true;timers.forEach(clearTimeout);timers.clear()}
 const tell=(text,fault=false)=>{
  if(finished)return
  tip.textContent=text;tip.className=fault?'bad':'good'
  if(fault){errors++;blip(-1);root.classList.remove('rattle');void root.offsetWidth;root.classList.add('rattle')}
  else blip(1)
 }
 const win=()=>{
  if(finished||cancelled)return
  finished=true;root.classList.add('won');tip.textContent='Berhasil!';tip.className='good';blip(1)
  const reward=fieldReward(i),prev=coverage(),mask=s.daily.fieldMask||0
  s.daily.fieldMask=mask|(1<<i)
  const all=prev<3&&coverage()===3
  if(all){reward.skill=1;reward.rel=1}
  if(!errors){reward.xp+=5;count('perfect');s.perfect++}
  if(!(mask&(1<<i)))count('variety')
  count('work');s.worked++;office().solved[i]++
  const msg=advance(1,8,reward)
  locked=true
  wait(()=>{result(!errors?'Sempurna!':'Quest selesai!',f.icon,f.done+(!errors?' Bonus 5 XP tanpa kesalahan.':'')+(all?' Tiga lantai beres! Bonus keahlian dan relasi masuk.':''),msg,'Quest lagi','field',true)},820)
 }
 const tools={root,status,tip,diff,tell,wait,win,active:()=>!cancelled&&!finished}
 ;[wirePuzzle,bugPuzzle,paintPuzzle,pairPuzzle,pipePuzzle,brewPuzzle][i](tools)
}
function wirePuzzle({root,status,diff,tell,win,active}){
 const colors=['#ff5564','#4ec9ff','#ffcf39','#5bf2a9','#dba3ff'],names=['merah','biru','kuning','hijau','ungu']
 const n=diff===2?5:4,ids=Array.from({length:n},(_,i)=>i)
 let right=shuffle(ids)
 if(right.some((id,k)=>id===k)){const d=rand(1,n-1);right=ids.slice(d).concat(ids.slice(0,d))}
 const height=n*64,connected=new Set()
 let first=null,held=null
 const letter=id=>'ABCDE'[id]
 const column=(arr,side)=>'<div class="plugCol '+side+'">'+arr.map((id,index)=>'<button class="plug" aria-label="'+(side==='left'?'Kabel ':'Soket ')+names[id]+' '+letter(id)+'" data-side="'+side+'" data-wire="'+id+'" data-index="'+index+'" style="--wire:'+colors[id]+'"><b>'+letter(id)+'</b></button>').join('')+'</div>'
 root.innerHTML='<div class="wirePanel" style="--lines:'+n+'"><svg aria-hidden="true" viewBox="0 0 360 '+height+'" preserveAspectRatio="none"><g id="links"></g><g id="loose"></g></svg>'+column(ids,'left')+column(right,'right')+'</div>'
 const panel=root.firstChild,loose=$('loose'),links=$('links')
 const show=()=>status.textContent=connected.size+' / '+n+' terhubung'
 const center=el=>({x:el.dataset.side==='left'?26:334,y:32+64*Number(el.dataset.index)})
 const curve=(u,v,id,on)=>{
  const span=(v.x-u.x)*.52
  const p='M '+u.x+' '+u.y+' C '+(u.x+span)+' '+(u.y+8)+' '+(v.x-span)+' '+(v.y+8)+' '+v.x+' '+v.y
  return '<g class="'+(on?'current':'')+'" stroke-linecap="round" fill="none"><path d="'+p+'" stroke="#141126" stroke-width="14"/><path d="'+p+'" stroke="'+colors[id]+'" stroke-width="10"/><path d="'+p+'" stroke="#ffffffb0" stroke-width="3" stroke-dasharray="3 18"/></g>'
 }
 const select=el=>{
  if(first)first.classList.remove('chosen')
  first=el;loose.innerHTML=''
  if(!el)return
  el.classList.add('chosen')
  const u=center(el)
  loose.innerHTML=curve(u,{x:u.x+(u.x<180?50:-50),y:u.y+3},el.dataset.wire,false)
  status.textContent='Cari pasangan '+letter(el.dataset.wire)
 }
 const join=(a,b)=>{
  if(!active()||!a||!b||a.disabled||b.disabled)return
  if(a.dataset.side===b.dataset.side){select(b);return}
  const id=a.dataset.wire;select(null)
  if(id!==b.dataset.wire){tell('Warna berbeda. Coba lagi.',true);show();return}
  connected.add(id);a.disabled=b.disabled=true
  const l=a.dataset.side==='left'?a:b,r=l===a?b:a
  links.insertAdjacentHTML('beforeend',curve(center(l),center(r),id,true))
  show();tell(letter(id)+' tersambung!')
  if(connected.size===n)win()
 }
 const touch=el=>{if(!el||el.disabled||!active())return;if(first&&first!==el)join(first,el);else select(el===first?null:el)}
 panel.addEventListener('pointerdown',e=>{
  const el=e.target.closest('.plug')
  if(!active()||held||e.button!==0||!el||el.disabled)return
  e.preventDefault();held={id:e.pointerId,el,x:e.clientX,y:e.clientY,drag:false}
  panel.setPointerCapture(e.pointerId)
 })
 panel.addEventListener('pointermove',e=>{
  if(!held||held.id!==e.pointerId)return
  if(!held.drag&&Math.hypot(e.clientX-held.x,e.clientY-held.y)<6)return
  if(!held.drag){held.drag=true;select(held.el)}
  const rect=panel.getBoundingClientRect()
  loose.innerHTML=curve(center(first),{x:(e.clientX-rect.left)*360/rect.width,y:(e.clientY-rect.top)*height/rect.height},first.dataset.wire,false)
 })
 panel.addEventListener('pointerup',e=>{
  if(!held||e.pointerId!==held.id)return
  const {el,drag}=held;held=null
  if(!drag)return touch(el)
  const target=[...panel.querySelectorAll('.plug')].find(p=>{
   const r=p.getBoundingClientRect()
   return !p.disabled&&p!==el&&e.clientX>=r.left-15&&e.clientX<=r.right+15&&e.clientY>=r.top&&e.clientY<=r.bottom
  })
  if(target)join(el,target);else select(el)
 })
 const cancel=()=>{if(held){held=null;select(null);show()}}
 panel.addEventListener('pointercancel',cancel);panel.addEventListener('lostpointercapture',cancel)
 panel.addEventListener('click',e=>{if(e.detail===0)touch(e.target.closest('.plug'))})
 show()
}
function bugPuzzle({root,status,diff,wait,active,win,tell}){
 const total=6+2*diff
 let caught=0,where=-1,seq=0
 root.innerHTML='<div class="bugs">'+Array.from({length:9},(_,k)=>'<button data-square="'+k+'"></button>').join('')+'</div>'
 const cells=[...root.querySelectorAll('button')]
 const jump=()=>{
  if(!active())return
  let token=++seq
  where=(where+rand(1,8))%9
  cells.forEach((cell,k)=>{
   cell.className=k===where?'infected':''
   cell.innerHTML=icon(k===where?'bug':'folder')
   cell.setAttribute('aria-label',(k===where?'Bug ':'Folder ')+(k+1))
  })
  status.textContent=caught+' / '+total+' bug'
  wait(()=>{if(seq===token)jump()},1800-diff*200)
 }
 cells.forEach((cell,k)=>cell.onclick=()=>{
  if(!active()||where<0)return
  if(k!==where){tell('Jangan hapus folder tim!',true);return}
  caught++;seq++;where=-1;cell.innerHTML=icon('tick');cell.className='caught';tell('Bug tertangkap!')
  status.textContent=caught+' / '+total+' bug'
  if(caught===total)win();else wait(jump,220)
 })
 jump()
}
function paintPuzzle({root,status,diff,tell,active,win}){
 const tones=['#ff606c','#ffca45','#39b88f','#428de3'],names=['Merah','Kuning','Hijau','Biru']
 const pattern=pick(['0110100110010110','0110111111110110','1221133113311221','1230230130120123','1001022002201001','1122133213321122']),mapping=shuffle([0,1,2,3]),target=[...pattern].map(n=>mapping[+n])
 let holes=shuffle(Array.from({length:16},(_,i)=>i)).slice(0,6+diff*2),set=new Set(holes),chosen=target[holes[0]]
 const swatch=id=>'style="--paint:'+tones[id]+'"'
 root.innerHTML='<div class="paintSet"><div class="canvasPair"><div><b>Contoh</b><div class="mosaic">'+target.map(id=>'<i '+swatch(id)+'>'+String(id+1)+'</i>').join('')+'</div></div><div><b>Postermu</b><div class="mosaic">'+target.map((id,k)=>set.has(k)?'<button data-block="'+k+'" aria-label="Kotak '+(k+1)+'"></button>':'<i '+swatch(id)+'>'+(id+1)+'</i>').join('')+'</div></div></div><div class="swatches">'+tones.map((_,id)=>'<button data-tone="'+id+'" aria-label="Cat '+names[id]+'" '+swatch(id)+'>'+(id+1)+'</button>').join('')+'</div></div>'
 const show=()=>{
  status.textContent=holes.length-set.size+' / '+holes.length+' kotak'
  root.querySelectorAll('[data-tone]').forEach(el=>el.classList.toggle('chosen',+el.dataset.tone===chosen))
 }
 root.onclick=e=>{
  const b=e.target.closest('button')
  if(!active()||!b)return
  if(b.dataset.tone!==undefined){chosen=+b.dataset.tone;show();return}
  const k=+b.dataset.block
  if(!set.has(k))return
  if(target[k]!==chosen){tell('Cat belum cocok. Perhatikan angkanya.',true);return}
  set.delete(k);b.style.setProperty('--paint',tones[chosen]);b.textContent=chosen+1;b.disabled=true
  show();tell('Pas!');if(!set.size)win()
 }
 show()
}
function pairPuzzle({root,status,diff,wait,tell,active,win}){
 const n=diff===2?8:6,pairs=shuffle(['heart','bag','oyen','cup','coffee','book','star','bolt']).slice(0,n),cards=shuffle(pairs.concat(pairs))
 let one=-1,busy=false,matched=0
 root.innerHTML='<div class="pairs">'+cards.map((k,j)=>'<button data-card="'+j+'" aria-label="Kartu '+(j+1)+'"><span>?</span>'+icon(k)+'</button>').join('')+'</div>'
 const cells=[...root.querySelectorAll('button')]
 const show=()=>status.textContent=matched+' / '+n+' pasangan'
 cells.forEach((c,j)=>c.onclick=()=>{
  if(!active()||busy||j===one||c.disabled)return
  c.classList.add('up');c.setAttribute('aria-label','Kartu '+(j+1)+' · '+cards[j])
  if(one<0){one=j;return}
  const a=cells[one]
  if(cards[one]===cards[j]){
   a.disabled=c.disabled=true;one=-1;matched++;show();tell('Sepasang!')
   if(matched===n)win()
  }else{
   busy=true;tell('Ingat posisinya.',true)
   wait(()=>{for(let el of [a,c]){el.classList.remove('up');el.setAttribute('aria-label','Kartu '+(+el.dataset.card+1))}busy=false;one=-1},720)
  }
 })
 show()
}
const spin=v=>(v*2&15)|(v>>3)
function pipesReach(tiles){
 const wet=new Set(),queue=[]
 if(tiles[0]&8){queue.push(0);wet.add(0)}
 while(queue.length){
  const from=queue.shift()
  for(let dir=0;dir<4;dir++){
   if(!(tiles[from]&(1<<dir))||dir===1&&from%3===2||dir===3&&from%3===0)continue
   const to=from+[-3,1,3,-1][dir]
   if(tiles[to]&(1<<((dir+2)%4))&&!wet.has(to)){wet.add(to);queue.push(to)}
  }
 }
 return {wet,connected:!!(wet.has(8)&&tiles[8]&2)}
}
function generatePipes(diff){
 const path=pick((diff===2?[]:[[0,1,4,5,8],[0,3,4,7,8],[0,3,6,7,8]]).concat([[0,1,2,5,4,3,6,7,8],[0,3,6,7,4,1,2,5,8],[0,1,4,3,6,7,8],[0,3,4,1,2,5,8]]))
 const solution=Array.from({length:9},()=>pick([3,5,6,9,10,12]))
 path.forEach((tile,j)=>{
  const opening=k=>1<<[-3,1,3,-1].indexOf(k-tile)
  solution[tile]=(j?opening(path[j-1]):8)|(j===path.length-1?2:opening(path[j+1]))
 })
 let tiles=solution.map(val=>{let n=rand(0,3);while(n--)val=spin(val);return val})
 while(pipesReach(tiles).connected)tiles[0]=spin(tiles[0])
 return {tiles,solution,path}
}
function pipePuzzle({root,status,diff,tell,active,win}){
 const {tiles,solution,path}=generatePipes(diff)
 root.innerHTML='<div class="pipeGrid">'+tiles.map((v,i)=>'<button aria-label="Putar pipa '+(i+1)+'"></button>').join('')+'</div><button id="guidePipe" class="assist">Tunjukkan satu putaran</button>'
 const cells=[...root.querySelectorAll('.pipeGrid button')],guidance=$('guidePipe')
 let moves=0
 const render=()=>{
  const {wet,connected}=pipesReach(tiles)
  status.textContent=moves+' putaran'
  cells.forEach((el,i)=>{
   const open=tiles[i]
   const line=[0,1,2,3].map(j=>open&(1<<j)?'<i style="transform:rotate('+90*j+'deg)"></i>':'').join('')
   el.innerHTML=line+'<b></b>';el.className=wet.has(i)?'wet':''
  })
  if(connected){root.classList.add('full');win()}
 }
 cells.forEach((c,i)=>c.onclick=()=>{if(active()){tiles[i]=spin(tiles[i]);moves++;blip();render()}})
 guidance.onclick=()=>{
  if(!active())return
  const idx=path.find(k=>tiles[k]!==solution[k])
  if(idx!==undefined){tell('Putar pipa yang berkedip.',true);cells.forEach((el,i)=>el.classList.toggle('hint',idx===i))}
 }
 render()
}
function brewPuzzle({root,status,diff,tell,active,win}){
 const list=['Kopi','Susu','Cokelat','Gula aren','Es'],colors=['#754133','#fff1d6','#b06237','#e8953c','#9ceafb']
 let served=0,recipe,step
 root.innerHTML='<div class="barista"><div id="orderLine"></div><div class="glass"><div id="layers"></div></div><div id="mix">'+list.map((name,j)=>'<button style="--drink:'+colors[j]+'">'+name+'</button>').join('')+'</div><button id="serveCup" class="panel green cta">Sajikan</button></div>'
 const serve=$('serveCup'),glass=$('layers')
 function update(){
  status.textContent=served+' / 3 gelas'
  $('orderLine').innerHTML=recipe.map((j,k)=>'<span class="'+(k<step?'used':k===step?'next':'')+'">'+(k+1)+'. '+list[j]+'</span>').join('')
  serve.disabled=step!==recipe.length
 }
 const nextOrder=()=>{recipe=shuffle([0,1,2,3,4]).slice(0,3+diff);glass.innerHTML='';step=0;update()}
 root.querySelectorAll('#mix button').forEach((el,j)=>el.onclick=()=>{
  if(!active()||step>=recipe.length)return
  if(j!==recipe[step]){tell('Cek urutan resep dulu.',true);return}
  glass.insertAdjacentHTML('beforeend','<i style="background:'+colors[j]+';height:'+90/recipe.length+'%"></i>')
  step++;tell(step===recipe.length?'Siap disajikan!':'Pas takarannya!');update()
 })
 serve.onclick=()=>{
  if(!active()||step!==recipe.length)return
  served++;tell('Pesanan beres!')
  if(served===3){update();win()}else nextOrder()
 }
 nextOrder()
}
