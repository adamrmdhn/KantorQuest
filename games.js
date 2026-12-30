'use strict'
const workEnergy=()=>Math.max(14,20-Math.floor(s.skill/4))
function payout(type=0,score=1){
 let multi=type===1?1:type===2?.72:.28
 let quality=type===1?.3+.7*score:1
 let double=type===1&&s.daily.double?2:1
 let streak=type===1&&score===1?Math.min(5,s.streak)*.05:0
 let xp=Math.round((32+4*s.rank)*(1+.08*s.gear[0]+Math.min(s.skill,50)*.01+s.perks[0]*.1+s.legacy*.1+streak)*multi*quality*double)
 let cash=Math.round((18+12*s.rank)*(1+Math.min(50,s.rel)*.015+s.branches*.1+streak)*multi*quality*double)
 if(type===2&&s.rank>=6){cash*=2;xp*=2}
 return {xp,cash}
}
const projects=['Tender nasional','Pameran inovasi','Pitch investor','Peluncuran aplikasi','Rapat pemegang saham','Ekspansi Asia','Audit tahunan','Festival karier','Kantor cabang Bali','Konferensi tim']
function project(){
 if(s.rank<1)return null
 const total=Math.min(6,3+(s.daily.startRank||1))
 const first=(s.day*5+1)%total,second=(first+1+s.day%(total-1))%total
 const pair=[first,second],ok=pair.map(i=>s.daily['proj'+i]===1)
 return {pair,ok,amount:26+7*(s.daily.startRank||1),name:projects[(s.day-1)%projects.length]}
}
function projectPanel(){
 const p=project()
 if(!p)return
 const {pair,ok,amount,name}=p
 let html='<div class="box tint stack"><h3>'+name+'</h3><p>Selesaikan dua tantangan dengan nilai minimal 60% sebelum pulang. Bonus otomatis +'+amount+' XP dan +1 relasi.</p></div>'
 html+=pair.map((i,n)=>row(ok[n]?'tick':jobs[i][0],jobs[i][1],jobs[i][2]+cost(2,workEnergy()),'task'+i,ok[n]?'Beres':'Main',ok[n]?'ok':'',ok[n])).join('')
 dialog('project','Proyek harian','cup',info()+html+buttons(btn('Semua tugas','work','blue')),'yellow')
}
function projectCard(){
 const p=project()
 if(!p)return ''
 return row(p.ok.every(Boolean)?'tick':'cup',p.name,p.ok.every(Boolean)?'Proyek selesai. Bonus sudah masuk.':'Proyek harian · Bonus +'+p.amount+' XP dan +1 relasi.','project',p.ok.filter(Boolean).length+'/2',p.ok.every(Boolean)?'ok':'tint')
}
function work(all=false){
 if(block(1))return
 let max=payout(1),q=payout(),d=payout(2)
 const n=Math.min(6,3+s.rank),list=all?Array.from({length:n},(_,i)=>i):s.orders
 let offerings=list.map(i=>row(jobs[i][0],jobs[i][1],jobs[i][2]+cost(2,workEnergy(),'≤ '+max.xp+' XP'),'task'+i,'Main')).join('')
 const teamLimit=s.rank>=5?2:1
 const delegated=s.rank>=3?row('chat','Delegasi ke tim','Langsung selesai.'+cost(1,5,'+'+d.xp+' XP'),'delegate',(s.daily.delegate||0)+'/'+teamLimit,'green',(s.daily.delegate||0)>=teamLimit):''
 dialog('work','Kerja','bag',info()+'<p>'+(s.daily.double?'<b class="good">Proyek Bima 2× aktif!</b> ':'')+'Nilai sempurna memberi '+max.xp+' XP dan '+rupiah(max.cash)+'.'+(s.streak?' Kombo '+s.streak+'×!':'')+'</p>'+fieldCard()+projectCard()+offerings+row('bolt','Tugas rutin','Langsung selesai.'+cost(1,8,'+'+q.xp+' XP'),'routine','Cepat','tint')+delegated+(n>3?buttons(btn(all?'Pilihan hari ini':'Semua tantangan',all?'work':'all','blue')):'')+(s.rank<3?'<p class="sub">Tantangan baru terbuka saat menjadi '+next()+'.</p>':''))
}
function instant(team){
 if(team&&(s.rank<3||(s.daily.delegate||0)>=(s.rank>=5?2:1)))return
 if(block(1,team?5:8))return
 if(team)count('delegate')
 count('work');s.worked++
 const msg=advance(1,team?5:8,payout(team?2:0))
 result(team?'Tim sukses!':'Tugas beres!',team?'chat':'bag',team?'Tim menyelesaikan pekerjaan sesuai target.':pick(['Kamu mengarsipkan dokumen yang sejak Senin memenuhi meja.','Inbox akhirnya bersih. Setidaknya untuk lima menit ke depan.','Undangan rapat sudah terkirim. Kali ini lengkap dengan tautannya.','Kamu merapikan catatan biaya makan tim. Semua kuitansi ketemu!','Kamu membalas pesan “Pagi” yang masuk sejak kemarin.']),msg,'Kerja lagi','work')
}
let run=null
const rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1))
function start(i){
 if(i>Math.min(5,2+s.rank)||block(2,workEnergy()))return
 const diff=Math.min(3,Math.floor((s.rank+s.types[i]/4)/2))
 run={i,diff,total:[4+diff,6+diff,3,4+diff,3,3+diff][i],step:0,score:0,busy:false,errors:0,energy:workEnergy()}
 if(i===1)return orderGame()
 if(i===3)return memoryGame()
 renderRound()
}
function finish(){
 const g=run;run=null
 const ratio=Math.max(0,Math.min(1,g.score/g.total)),perfect=ratio===1,rewards=payout(1,ratio)
 s.worked++;s.types[g.i]++;count('work')
 if(!s.daily['type'+g.i])count('variety')
 count('type'+g.i)
 if(perfect){s.perfect++;s.streak++;count('perfect');s.best=Math.max(s.streak,s.best)}
 else s.streak=0
 let projectBonus=''
 const p=project()
 if(p&&ratio>=.6&&p.pair.includes(g.i)&&!s.daily['proj'+g.i]){
  s.daily['proj'+g.i]=1
  if(project().ok.every(Boolean)){
   rewards.xp+=p.amount;rewards.rel=1
   projectBonus=' Proyek '+p.name+' selesai! Bonus sudah dihitung.'
  }else projectBonus=' Proyek '+p.name+' sudah separuh jalan.'
 }
 let extra=s.daily.double?' Bonus Bima 2× sudah masuk.':''
 s.daily.double=0
 if(s.rank>0){
  const unused=shuffle(jobs.map((_,i)=>i).slice(0,3+s.rank).filter(i=>!s.orders.includes(i)&&i!==g.i))
  const idx=s.orders.indexOf(g.i)
  if(idx!==-1&&unused.length)s.orders[idx]=unused[0]
 }
 const summary=advance(2,g.energy,rewards)
 const praise=['Invoice lolos pengecekan.','Semua berkas sudah tersusun rapi.','Presentasimu memukau tim!','Tak satu pun arahan terlewat.','Anggaran sesuai sampai rupiah terakhir.','Semua salah ketik ketemu!']
 const msg='Skor '+g.score+'/'+g.total+'. '+(perfect?praise[g.i]+' Kombo '+s.streak+'×.':ratio>.5?'Bagus! Tinggal sedikit lagi menuju nilai sempurna.':'Masih perlu latihan. Kamu tetap mendapat sebagian hadiah.')+extra+projectBonus
 result(perfect?'Sempurna!':'Tugas selesai',perfect?'star':jobs[g.i][0],msg,summary,'Kerja lagi','work',perfect)
}
const meter=()=>'<div id="round" class="split"><span class="caption">Langkah '+(run.step+1)+'/'+run.total+'</span>'+chip('star','Skor '+run.score)+'</div>'
const feedback='<div class="hint center" id="hint" role="status"></div>'
function hint(text,good=true){
 let tag=$('hint');tag.innerText=text;tag.style.color=good?'#176f50':'#af3140'
 if(!good)blip(-1)
}
function mini(body,id='round',extra=''){
 const [ic,name,desc]=jobs[run.i]
 dialog(id,name,ic,meter()+'<p>'+desc+'</p>'+body+feedback,'blue',false,'miniGame '+extra)
}
function nextRound(correct,correction=''){
 const g=run
 if(g.busy)return
 g.busy=true
 if(correct)g.score++
 g.step++
 hint(correct?pick(['Tepat!','Benar!','Mantap!']):'Ups! '+correction,correct)
 const timer=setTimeout(()=>{
  g.busy=false
  if(g.step>=g.total)return finish()
  renderRound()
 },correct?410:1050)
 cleanup=()=>clearTimeout(timer)
}
function renderRound(){
 const g=run
 switch(g.i){
  case 0:{
   const a=rand(100,999),b=rand(100,999),same=Math.random()<.5
   const code=String(a)+'-'+String(b).slice(0,2+Math.min(1,g.diff))
   const j=pick([0,1,2,4,5]),other=same?code:code.slice(0,j)+((Number(code[j])+rand(1,9))%10)+code.slice(j+1)
   g.answer=+same
   mini('<div class="playfield"><div class="line"><p>Pesanan</p><span class="nf">'+code+'</span></div><div class="line"><p>Invoice</p><span class="nf">'+other+'</span></div></div>'+buttons(btn('Berbeda','answer0','orange'),btn('Sama','answer1','green')))
   break
  }
  case 2:return timingGame()
  case 4:{
   const v=rand(6,16+g.diff*10)*5,w=rand(4,14+g.diff*10)*5,total=rand(6,25+g.diff*10)*5
   const options=shuffle([total,total+pick([5,10,20]),total-pick([5,10,15])])
   g.answer=options.indexOf(total);g.correct=total
   mini('<div class="playfield"><div class="caption">Dalam ribuan rupiah</div><span class="nf">'+(v+w+total)+' − '+v+' − '+w+' = ?</span></div>'+buttons(...options.map((x,k)=>btn(x,'answer'+k,'green'))))
   break
  }
  case 5:{
   const n=g.diff>1?9:6,val=String(rand(100,999)),i=rand(0,2),b=val.substring(0,i)+((Number(val[i])+1)%10)+val.substring(i+1)
   g.answer=rand(0,n-1)
   mini('<div class="grid">'+Array.from({length:n},(_,j)=>btn(g.answer===j?b:val,'answer'+j,'')).join('')+'</div>')
  }
 }
}
function answer(n){
 const g=run
 if(!g||g.busy||page!=='round')return
 let msg=g.i===0?g.answer?'Kodenya sama.':'Ada angka yang berbeda.':g.i===4?'Sisanya '+g.correct+' ribu.':'Perhatikan angka yang ditandai.'
 if(g.i===5)inner.querySelectorAll('.grid .cta')[g.answer].classList.add('green')
 nextRound(g.answer===n,msg)
}
function orderGame(){
 const g=run
 const values=shuffle(Array.from({length:90},(_,i)=>10+i)).slice(0,g.total)
 g.order=[...values].sort((a,b)=>a-b)
 mini('<div class="grid">'+values.map(n=>btn(n,'num'+n,'')).join('')+'</div>','order')
}
function orderClick(n){
 let g=run
 if(page!=='order'||g.busy)return
 const tile=inner.querySelector('[data-a="num'+n+'"]')
 if(n!==g.order[g.step]){
  if(!g.missed){g.missed=true;g.errors++}
  hint('Belum urut. Pilih angka terkecil yang tersisa.',false)
  return
 }
 tile.classList.add('done');tile.disabled=true
 if(!g.missed)g.score++
 g.missed=false;g.step++
 if(g.step===g.total)return finish()
 $('round').outerHTML=meter();hint('Benar! Lanjutkan.')
}
function timingGame(){
 const g=run
 g.width=30-3*g.diff-3*g.step;g.left=rand(10,90-g.width)
 mini('<div class="playfield"><div class="slider"><div class="zone" style="width:'+g.width+'%;left:'+g.left+'%"></div><div id="pin"></div></div><span class="caption center">Ketuk tombol atau tekan spasi</span></div>'+buttons(btn('Hentikan','pin','green')),'timing')
 const start=performance.now()
 function frame(t){
  const speed=1250-g.step*100-g.diff*115
  g.pos=100*(1-Math.abs(((Math.max(0,t-start)/speed)%2)-1))
  $('pin').style.left=g.pos+'%'
  g.raf=requestAnimationFrame(frame)
 }
 frame(start);cleanup=()=>cancelAnimationFrame(g.raf)
}
function pin(){
 const g=run;if(page!=='timing'||g.busy)return
 cancelAnimationFrame(g.raf)
 nextRound(g.pos>=g.left&&g.pos<=g.left+g.width,'Di luar zona hijau.')
}
function memoryGame(){
 const g=run
 g.seq=Array.from({length:g.total},()=>rand(0,3))
 mini('<div class="grid two">'+['star','book','heart','coffee'].map((key,n)=>btn(icon(key)+' '+(n+1),'memo'+n,['yellow','blue','green','purple'][n])).join('')+'</div>'+buttons(btn('Putar urutan','listen','')),'memory')
 g.busy=true
 hint('Tekan Putar urutan untuk mulai.')
}
function listen(){
 if(page!=='memory'||run.showing)return
 const g=run,tiles=inner.querySelectorAll('.grid .cta'),b=inner.querySelector('[data-a="listen"]')
 b.disabled=true;g.showing=true;g.busy=true;g.step=0;g.score=0;$('round').outerHTML=meter()
 hint('Perhatikan dan ingat urutannya.')
 let pos=0,timer
 const show=()=>{
  if(pos===g.seq.length){g.showing=false;g.busy=false;b.disabled=false;b.innerText='Ulangi';hint('Giliranmu! Ketuk sesuai urutan.');return}
  const tile=tiles[g.seq[pos++]]
  tile.classList.add('lit');blip()
  timer=setTimeout(()=>{tile.classList.remove('lit');timer=setTimeout(show,180)},510-g.diff*40)
 }
 timer=setTimeout(show,300)
 cleanup=()=>clearTimeout(timer)
}
function memo(n){
 const g=run
 if(page!=='memory'||g.busy)return
 let correct=g.seq[g.step]
 if(n===correct)g.score++
 hint(n===correct?'Tepat!':'Seharusnya '+(correct+1)+'. Lanjutkan.',n===correct)
 g.step++
 if(g.step===g.total)return finish()
 $('round').outerHTML=meter()
}
function gameAction(a){
 if(a==='project')projectPanel()
 else if(a==='routine')instant(false)
 else if(a==='delegate')instant(true)
 else if(a==='all')work(true)
 else if(a==='listen')listen()
 else if(a==='pin')pin()
 else{
  let m=a.match(/^(task|num|answer|memo)([0-9]+)$/)
  if(!m)return false
  ;({task:start,num:orderClick,answer,memo})[m[1]](+m[2])
 }
 return true
}
