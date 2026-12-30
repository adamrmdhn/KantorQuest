'use strict';
const $=id=>document.getElementById(id), modal=$('modal'), inner=$('dialogInner')
const days=['Senin','Selasa','Rabu','Kamis','Jumat']
const ranks=['Anak Magang','Staf Junior','Staf Senior','Supervisor','Manajer','Direktur','Wakil CEO','CEO']
const xpGoal=[100,210,330,470,630,800,1000,1500]
const needSkill=[1,2,4,6,9,12,16,0],needFriends=[1,3,6,10,14,19,25,0]
const salary=[60,110,190,300,480,750,1200,2000]
const SAVE='kantorquest-id-v1',pick=arr=>arr[Math.floor(Math.random()*arr.length)]
const shuffle=arr=>{let b=[...arr];for(let i=b.length-1;i>0;i--){let k=Math.floor(Math.random()*(i+1));[b[i],b[k]]=[b[k],b[i]]}return b}
const clock=t=>String(t).padStart(2,'0')+':00',rupiah=k=>'Rp'+(Math.round(k*1000)).toLocaleString('id-ID')
const jobs=[
 ['clip','Cek invoice','Cocokkan kode invoice dengan pesanan.'],
 ['bag','Urutkan berkas','Ketuk nomor berkas dari kecil ke besar.'],
 ['star','Presentasi','Hentikan penunjuk di zona hijau.'],
 ['chat','Ingat arahan','Ulangi urutan ikon yang menyala.'],
 ['coin','Audit anggaran','Hitung sisa anggaran proyek.'],
 ['book','Cari salah ketik','Temukan satu kode yang berbeda.']
]
function fresh(legacy=0,record=null,sound=true){
 return {v:1,legacy,record,sound,rank:0,day:1,hour:8,xp:0,energy:100+legacy*5,cash:50+legacy*50,skill:0,rel:0,gear:[0,0,0,0],perks:[0,0,0],
 streak:0,best:0,worked:0,perfect:0,types:[0,0,0,0,0,0],cats:0,claimed:[],orders:[0,1,2],daily:{startRank:0},done:[],event:0,story:0,branches:0,won:0,boss:0,office:newOffice()}
}
let storage=true
function load(){try{const saved=JSON.parse(localStorage.getItem(SAVE));if(saved?.v===1&&ranks[saved.rank]&&saved.daily&&Number.isFinite(saved.cash))return saved}catch(e){storage=false}return fresh()}
let s=load(),page='',toastTimer,cleanup=null,locked=false
const maxEnergy=()=>100+s.gear[1]*10+s.legacy*5+s.perks[2]*10
const pay=()=>Math.round((salary[s.rank]+s.gear[3]*25)*(1+.1*s.perks[1]))
const goal=()=>xpGoal[s.rank]
const ready=()=>s.xp>=goal()&&s.skill>=needSkill[s.rank]&&s.rel>=needFriends[s.rank]
const next=()=>ranks[s.rank+1]||'Buka cabang'
const remaining=()=>18-s.hour
function save(){try{localStorage.setItem(SAVE,JSON.stringify(s));storage=true}catch(e){storage=false}}
function audioSync(){
 let m=$('music');m.volume=.2
 if(s.sound&&!document.hidden){m.play().catch(()=>{})}else m.pause()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden||started)audioSync()})
let started=false,ctx
function blip(happy=0){
 if(!s.sound)return
 try{
 ctx??=new (window.AudioContext||window.webkitAudioContext)()
 if(ctx.state==='suspended')ctx.resume()
 const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime
 osc.type='triangle';osc.frequency.setValueAtTime(happy<0?220:happy?570:420,t);osc.frequency.exponentialRampToValueAtTime(happy<0?118:happy?1250:680,t+.077)
 gain.gain.setValueAtTime(.065,t);gain.gain.exponentialRampToValueAtTime(.001,t+(happy?.19:.075));osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(t+.2)
 }catch{}
}
function render(){
 const vip=s.rank>=4
 $('room').classList.toggle('vip',vip)
 showLedger()
 $('errandTxt').textContent=office().phase?'Antar':'Titipan'
 $('job').textContent=ranks[s.rank];$('lvl').textContent='Lv.'+(s.rank+1)
 $('xp').innerHTML='<span>XP</span><span>'+s.xp+' / '+goal()+'</span>'
 $('progress').style.width=Math.min(100,s.xp/goal()*100)+'%'
 $('weather').innerHTML=icon(s.hour>=17?'moon':'sun')
 $('day').textContent=days[(s.day-1)%5]+', Hari '+s.day
 $('time').textContent=clock(s.hour)
 $('saldo').textContent=s.cash>=10000?'Rp'+(s.cash/1000).toLocaleString('id-ID',{maximumFractionDigits:1})+' jt':rupiah(s.cash)
 $('charge').style.width=s.energy/maxEnergy()*100+'%'
 $('charge').style.background=s.energy<20?'#ff886e':s.energy<45?'#ffda5f':''
 $('stamina').textContent=s.energy+' / '+maxEnergy()
 $('audio').innerHTML=icon(s.sound?'sound':'mute');$('audio').setAttribute('aria-pressed',s.sound)
 $('room').style.setProperty('--glow',s.hour>=18?'linear-gradient(#7c75b9be,#f5a8854d 65%,#8165bc55)':s.hour>=16?'linear-gradient(#ffaf87aa,#ffbd6633 70%)':s.hour>=14?'#ffe6b337':'transparent')
 $('raise').textContent=ready()?'!':''
 $('notice').textContent=(claimable()||(!s.daily.seen&&!s.worked))?'!':''
 const btn=document.querySelector('#actions [data-a="home"]');btn.classList.toggle('yellow',!remaining());btn.classList.toggle('purple',!!remaining())
}
function commit(){save();render()}
function toast(message){clearTimeout(toastTimer);let el=$('toast');(modal.open?modal:document.body).append(el);el.textContent=message;el.classList.add('show');toastTimer=setTimeout(()=>el.classList.remove('show'),2300)}
function party(){
 blip(1);const box=$('fx');(modal.open?modal:document.body).append(box)
 box.innerHTML=Array.from({length:42},()=>'<i style="left:'+Math.random()*100+'%;background:'+pick(['#46dda6','#ffdb48','#ff7060','#81d5ff','#d2a2ff'])+';animation-delay:'+Math.random()*.5+'s;--dir:'+(Math.random()-.5)*180+'px"></i>').join('')
 setTimeout(()=>box.innerHTML='',2500)
}
function stop(){if(cleanup)cleanup();cleanup=null;locked=false;$('toast').classList.remove('show')}
function close(){stop();page='';if(modal.open)modal.close()}
function dialog(id,title,ic,body,color='yellow',hard=false,extra=''){
 if(typeof window!=='undefined')window.world?.pause()
 stop();page=id;locked=hard
 inner.innerHTML='<div class="head '+color+'">'+icon(ic)+'<h2 id="title">'+title+'</h2>'+(hard?'':'<button class="close" data-a="close" aria-label="Tutup">×</button>')+'</div><div class="content '+extra+'">'+body+'</div>'
 if(!modal.open)modal.showModal()
 inner.querySelector('.content').scrollTop=0
}
modal.addEventListener('cancel',e=>{e.preventDefault();if(!locked)close()})
modal.addEventListener('click',e=>{if(e.target===modal&&!locked)close()})
const btn=(label,a,color='yellow',disabled=false)=>'<button class="panel cta '+color+'" data-a="'+a+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const buttons=(...items)=>'<div class="buttons">'+items.join('')+'</div>'
const row=(ic,title,desc,a,tag='',cls='',off=false)=>'<button class="row '+cls+'" data-a="'+a+'" '+(off?'disabled':'')+'>'+icon(ic)+'<div class="main"><strong>'+title+'</strong>'+(desc?'<div class="sub">'+desc+'</div>':'')+'</div>'+(tag?'<span class="mini">'+tag+'</span>':'')+'</button>'
const bar=(val,total)=>'<div class="meter"><b style="width:'+Math.min(100,100*val/total)+'%"></b></div>'
const chip=(ico,txt)=>'<span class="chip">'+icon(ico)+txt+'</span>'
const line=(a,b)=>'<div class="line"><span>'+a+'</span><strong>'+b+'</strong></div>'
const info=()=>'<div class="chips">'+chip('sun',clock(s.hour))+chip('bolt',s.energy+'/'+maxEnergy())+chip('coin',rupiah(s.cash))+'</div>'
function cost(hours,energy=0,profit=''){
 return '<div class="stat"><span>'+hours+' jam</span>'+(energy?'<span>'+icon('bolt')+(energy>0?'−':'+')+Math.abs(energy)+'</span>':'')+(profit?'<span class="good">'+profit+'</span>':'')+'</div>'
}
function block(hr,e=0,money=0){
 if(remaining()<hr){dialog('late','Waktunya pulang','moon','<p>Aktivitas ini butuh '+hr+' jam. Sisa waktu hari ini '+remaining()+' jam. Jam kantor berakhir pukul 18.00.</p>'+buttons(btn('Kembali','close',''),btn('Pulang','home','purple')),'purple');return true}
 if(s.energy<e){dialog('tired','Energi menipis','bolt','<p>Kamu butuh '+e+' energi. Isi tenaga dulu atau lanjutkan besok.</p>'+buttons(btn('Istirahat','rest','orange'),btn('Pulang','home','purple')),'orange');return true}
 if(s.cash<money){toast('Saldo kurang '+rupiah(money-s.cash));return true}return false
}
function count(id,num=1){s.daily[id]=(s.daily[id]||0)+num}
function apply(rewards){
 const summary=[]
 const labels={cash:'',xp:' XP',skill:' keahlian',rel:' relasi',energy:' energi'}
 for(const [k,v] of Object.entries(rewards)){
  let delta=k==='energy'?Math.min(maxEnergy()-s.energy,Math.max(-s.energy,v)):Math.max(-s[k],v)
  if(!delta)continue
  s[k]+=delta;summary.push((delta<0?'−':'+')+(k==='cash'?rupiah(Math.abs(delta)):Math.abs(delta)+labels[k]))
 }
 return summary.join('  ·  ')
}
function result(title,ic,msg,summary='',repeat='',action='',partyOn=false){
 const actionBtn=ready()?btn(s.rank===7?'Buka cabang':'Naik jabatan','career'):remaining()===0?btn('Pulang','home','purple'):repeat?btn(repeat,action,'green'):''
 dialog('result',title,ic,'<div class="center stack">'+icon(ic)+(summary?'<h3>'+summary+'</h3>':'')+'<p>'+msg+'</p>'+info()+'</div>'+buttons(btn('Ke kantor','close',actionBtn?'':'yellow'),actionBtn),partyOn?'yellow':'green')
 if(partyOn)party()
}
function advance(hr,energy,rewards){
 s.hour+=hr;s.energy=Math.max(0,s.energy-energy)
 let summary=apply(rewards)
 if(!s.daily.event&&s.hour>=13){count('event');s.event=(s.day-1)%events.length}
 commit();return summary
}
function career(){
 const r=s.rank,header=r===7?'Ekspansi bisnis':'Target promosi'
 const target=r===7?'Cabang '+(s.branches+1):ranks[r+1]
 let levels=ranks.map((n,i)=>line((i<r?icon('tick'):i===r?icon('star'):'')+n,(i===r?'Sekarang':rupiah(salary[i])))).join('')
 let body='<div class="player-card"><div class="avatar"></div><div><h3>'+ranks[r]+'</h3><p>Gaji '+rupiah(pay())+' per hari</p></div></div>'+
 '<div class="box tint"><div class="split"><b>'+header+'</b><h3>'+target+'</h3></div>'+bar(s.xp,goal())+line('Pengalaman',s.xp+' / '+goal()+' XP')+line('Keahlian',s.skill+(r<7?' / '+needSkill[r]:''))+line('Relasi',s.rel+(r<7?' / '+needFriends[r]:''))+'</div>'
 if(ready())body+=buttons(btn(r===7?'Buka cabang baru':'Ambil promosi','promote','green'))
 else body+='<p>'+(r===7?'Kumpulkan XP untuk membuka cabang. Setiap cabang menambah bonus uang kerja 10%.':'Dapatkan XP dari tugas, keahlian dari belajar, dan relasi dari ngobrol. Sisa XP dibawa ke jabatan berikutnya.')+'</p>'+buttons(btn('Kerja','work'),btn('Belajar','study','blue'),btn('Ngobrol','talk','green'))
 if(r===7)body+=buttons(btn('Karier baru +','legacy','purple'))
 body+='<h3>Jenjang karier</h3><div class="box">'+levels+'</div><h3>Rekam jejak</h3><div class="box">'+line('Tugas selesai',s.worked)+line('Nilai sempurna',s.perfect)+line('Kombo terbaik',s.best)+line('Kunjungan Oyen',s.cats)+line('Kiriman Oyen',office().trips)+line('Kas diambil',rupiah(office().earned))+(s.record?line('Rekor jadi CEO',s.record+' hari'):'')+(s.legacy?line('Karier baru +',s.legacy):'')+'</div>'
 dialog('career','Karier','cup',body)
}
function promote(){
 if(!ready())return career()
 if(s.rank===7){
  s.xp-=goal();s.branches++;s.cash+=3500;commit();return result('Cabang baru!','cup','Cabang ke-'+s.branches+' resmi dibuka. Bonus uang kerja bertambah 10%.','+'+rupiah(3500),'','',true)
 }
 dialog('promote','Surat promosi','cup','<div class="center stack">'+icon('cup')+'<h3>Posisi baru tersedia</h3><div class="big">'+next()+'</div><p>Gaji dasar '+rupiah(salary[s.rank+1])+' per hari. Pilih satu fasilitas permanen untuk menerima jabatan ini.</p></div>'+row('star','Mentor pribadi','+10% XP dari semua tugas.','perk0')+row('coin','Tunjangan','+10% gaji harian.','perk1')+row('bolt','Jam fleksibel','+10 energi maksimum.','perk2'))
}
function perk(n){
 if(page!=='promote'||!ready()||s.rank===7)return
 s.perks[n]++;s.xp-=goal();s.rank++;s.energy=maxEnergy();s.cash+=pay()
 if(s.rank<=3)s.orders=[s.rank+2,...s.orders.filter(i=>i!==s.rank+2)].slice(0,3)
 const ceo=s.rank===7
 if(ceo){s.won=s.day;s.record=Math.min(s.record||Infinity,s.day)}
 commit()
 let note=ceo?'Dari anak magang sampai kursi CEO dalam '+s.day+' hari kerja! Kamu menyelesaikan '+s.worked+' tugas dengan '+s.perfect+' nilai sempurna. Terus main untuk membuka cabang atau mulai Karier baru +.':[
 '','Rani menempelkan kartu pegawai tetap di mejamu. Tantangan memori dan proyek harian terbuka di menu Kerja.','Bima minta kamu jadi mentor. Sekarang kamu bisa mengaudit anggaran.','Kamu memimpin tim pertama. Delegasi tersedia di menu Kerja dan semua tantangan sudah terbuka.','Selamat datang di kantor eksekutif! Pelatihan berbayar juga mendapat diskon 30%.','Tim makin besar. Kamu bisa mendelegasikan dua tugas setiap hari.','Kursi CEO tinggal selangkah lagi. Bonus tim naik dua kali lipat.'
 ][s.rank]
 dialog('win',ceo?'Kamu jadi CEO!':'Naik jabatan!','cup','<div class="center stack">'+icon('cup')+'<div class="big">'+ranks[s.rank]+'</div><p>'+note+'</p><h3>Bonus '+rupiah(pay())+'</h3><p>Energi kembali penuh.</p></div>'+buttons(btn('Lanjut main','close','green'),ceo?btn('Karier baru +','legacy','purple'):''),'yellow')
 party()
}
const lessons=[
 ['book','Belajar mandiri','Pelajari materi baru dari arsip tim.',1,10,0,1,13],
 ['star','Kelas intensif','Praktik langsung bersama mentor.',2,15,85,2,36],
 ['cup','Sertifikasi','Uji kemampuanmu lewat studi kasus.',3,25,260,4,66]
]
function lessonCost(n){return Math.floor(lessons[n][5]*(s.rank>=4?.7:1))}
function study(){
 if(block(1))return
 dialog('study','Belajar','book',info()+'<p>Keahlianmu '+s.skill+'. Tiap poin menambah 1% XP kerja, maksimal 50%. Pilih pelatihan.</p>'+lessons.map(([ic,t,d,h,e,c,k,x],i)=>row(ic,t,d+cost(h,e,'+'+k+' keahlian · +'+x+' XP'),'learn'+i,c?rupiah(lessonCost(i)):'Gratis')).join(''),'blue')
}
function learn(n){
 const [ic,t,,hours,en,,skill,xp]=lessons[n],fee=lessonCost(n)
 if(block(hours,en,fee))return
 count('study')
 const total=advance(hours,en,{skill,xp,cash:-fee})
 result('Kelas selesai',ic,pick(['Kamu baru tahu cara menyelesaikan kerja dua jam dalam 15 menit.','Sekarang kamu paham kenapa semua orang takut file bernama FINAL_v9.','Catatan belajarmu jadi bahan diskusi satu divisi.']),total,'Kerja','work')
}
const chats=[
 ['“Laptopku tiba-tiba lemot pas mau presentasi. Gimana, nih?”','Pinjamkan laptop','Bantu tutup 87 tab'],
 ['“Aku buka pesanan makan siang. Mau bantu?”','Catat pesanan tim','Bikin rekap otomatis'],
 ['“Ada anak baru yang belum kenal siapa-siapa.”','Ajak makan bareng','Buat panduan kantor'],
 ['“Klien minta revisi padahal dia bilang sudah final.”','Dengarkan curhatnya','Susun daftar revisi'],
 ['“Kalau rapat ini bisa jadi email, kenapa kita di sini?”','Bikin semua tertawa','Kirim ringkasan rapat'],
 ['“Aku lupa bawa kado buat tukar kado!”','Patungan hadiah','Buat kartu digital'],
 ['“Printer lantai tiga mengeluarkan suara aneh.”','Temani cek printer','Buka panduan servis'],
 ['“Besok ulang tahun bos. Ada ide?”','Ajak tim bikin kejutan','Rancang undangan']
]
function talk(){
 if(block(1))return
 dialog('talk','Ngobrol','chat',info()+'<p>Relasimu '+s.rel+'. Semakin akrab dengan tim, semakin besar bonus uang kerjamu.</p>'+row('heart','Rani · Operasional',s.daily.rani?'Sudah ngobrol hari ini.':'Bantu Rani mengatasi masalah kantor.'+cost(1,5),'rani','', '',!!s.daily.rani)+row('star','Bima · Keuangan',s.daily.bima?'Sudah ngobrol hari ini.':'Bima punya tawaran spesial untukmu.'+cost(1,5),'bima','','',!!s.daily.bima)+row('chat','Sapa tim lain','Kenalan di dekat dispenser.'+cost(1,5,'+1 relasi · +8 XP'),'team'),'green')
}
function converse(who){
 if(s.daily[who])return talk()
 if(block(1,5))return
 const r=who==='rani',item=chats[s.story%chats.length]
 dialog(who,r?'Rani':'Bima','chat','<div class="player-card"><div class="face '+(r?'':'man')+'"></div><p>'+(r?item[0]:'“Aku lagi cari orang buat proyek dadakan. Mau bantu atau ikut sesi latihan dulu?”')+'</p></div>'+cost(1,5)+
 (r?row('heart',item[1],'+2 relasi dan +10 XP','choice0')+row('book',item[2],'+1 relasi dan +1 keahlian','choice1'):row('bolt','Ambil proyek kilat','+1 relasi dan hadiah uang serta XP 2× untuk satu tantangan hari ini.','choice2',remaining()<3?'Besok':'','',remaining()<3)+row('coin','Bantu audit tim','+1 relasi dan '+rupiah(35+10*s.rank)+' sekarang.','choice3')),'green')
}
function choice(n){
 if(n===2&&remaining()<3)return toast('Butuh 3 jam tersisa untuk ngobrol dan bermain.')
 const who=n===4?'team':n<2?'rani':'bima'
 if(who!=='team'&&s.daily[who]||block(1,5))return
 if(n<2)s.story++
 if(n===2)s.daily.double=1
 count(who);count('talk')
 const rewards=[{rel:2,xp:10},{rel:1,skill:1},{rel:1},{rel:1,cash:35+10*s.rank},{rel:1,xp:8}][n]
 const msg=advance(1,5,rewards)
 result('Makin akrab!','heart',['Rani tersenyum. “Kamu memang bisa diandalkan!”','Kalian berdua menemukan trik baru. Rani langsung membagikannya ke grup.','Pilih satu tantangan di menu Kerja sebelum pulang untuk mengambil bonus 2×.','Angka sudah cocok. Bima mentransfer bagianmu.','Kamu hafal satu nama lagi di grup kantor.'][n],msg,'Kerja','work')
}
const breaks=[['coffee','Istirahat sebentar',1,28,0],['bolt','Es kopi susu',1,54,18],['home','Makan di warteg',2,100,25]]
function rest(){
 if(block(1))return
 dialog('rest','Istirahat','coffee',info()+'<p>'+(s.energy===maxEnergy()?'Energi masih penuh. Kamu siap bekerja!':'Pilih cara mengisi tenaga sebelum lanjut.')+'</p>'+breaks.map(([ic,t,h,en,m],i)=>row(ic,t,cost(h,-Math.min(maxEnergy()-s.energy,en+5*s.gear[2])),'relax'+i,m?rupiah(m):'Gratis','',s.energy===maxEnergy())).join('')+buttons(btn('Kerja','work'),btn('Pulang','home','purple')),'orange')
}
function relax(n){
 const [ic,,h,en,m]=breaks[n]
 if(s.energy>=maxEnergy()||block(h,0,m))return
 count('rest')
 const msg=advance(h,0,{energy:en+5*s.gear[2],cash:-m})
 result('Segar lagi!',ic,['Peregangan sebentar, kepala langsung enteng.','Kopi masuk, ide mengalir.','Tempe orek dan telur dadar memang susah dikalahkan.'][n],msg,'Kerja','work')
}
function cat(){
 const used=s.daily.cat
 if(used)return toast('Oyen sudah kenyang. Besok main lagi!')
 s.cats++;count('cat')
 const reward=pick([{energy:15,cash:5},{cash:15},{xp:12},{rel:1}])
 let summary=apply(reward);commit()
 result('Oyen mendengkur','heart',pick(['Di bawah kaki Oyen ada amplop hadiah dari tim!','Baru dielus sebentar, Oyen langsung minta ikut rapat.','Oyen setuju kamu jadi CEO. Sayang, dia belum punya hak suara.'])+' Kamu bisa mengelusnya lagi besok.',summary)
}
const upgrades=[
 ['bag','Laptop ngebut','+8% XP dari tugas',75,5],['bolt','Kursi ergonomis','+10 energi maksimum',110,5],['coffee','Mesin kopi','+5 energi saat istirahat',60,4],['coin','Dana usaha','+Rp25.000 gaji dasar',190,6]
]
const price=n=>upgrades[n][3]*(s.gear[n]+1)
function shop(){
 dialog('shop','Toko kantor','shop',info()+shopLink()+'<h3>Bonus pribadi</h3>'+upgrades.map(([ic,t,d,c,m],n)=>row(ic,t+' · Lv.'+s.gear[n],d+' per level.','buy'+n,s.gear[n]===m?'Maks.':rupiah(price(n)),'',s.gear[n]===m)).join(''),'orange')
}
function buy(n){
 const [ic,t,d,c,m]=upgrades[n]
 if(s.gear[n]>=m||block(0,0,price(n)))return
 s.cash-=price(n);s.gear[n]++;if(n===1)s.energy+=10;count('shop');commit();shop();toast(t+' naik ke level '+s.gear[n]);blip(1)
}
const events=[
 ['Jumat masih jauh','Tim ingin pesan martabak untuk penyemangat sore.','Ikut patungan',{cash:-15,rel:2,energy:10},'Bantu bagi potongan',{energy:5,xp:12}],
 ['Salah kirim stiker','Stiker kucing masuk ke grup direksi. Semua mendadak diam.','Minta maaf dengan sopan',{xp:20},'Kirim foto Oyen',{rel:2}],
 ['Wi-Fi bermasalah','Rapat daring sebentar lagi dimulai.','Beli paket data tim',{cash:-20,rel:2,xp:20},'Atur ulang router',{skill:1}],
 ['Lomba meja rapi','Panitia mencari peserta tambahan.','Ikut lomba',{energy:-10,cash:75},'Jadi juri',{rel:1,xp:15}],
 ['Bonus dadakan','Ada hadiah untuk karyawan teladan.','Ambil voucher makan',{energy:30},'Ambil uang tunai',{cash:50}],
 ['Berkas misterius','Ada amplop terselip di printer.','Cari pemiliknya',{rel:2},'Antarkan ke resepsionis',{cash:25,xp:15}],
 ['Bos minta ide','Besok ada acara kebersamaan kantor.','Usul turnamen gim',{rel:1,energy:15},'Susun anggaran piknik',{skill:1,xp:10}],
 ['Mentor tamu','Seorang pendiri perusahaan mampir ke kantor.','Tukar cerita bisnis',{skill:1,rel:1},'Tawarkan demo',{cash:45,xp:20}]
]
function eventPanel(){
 let [title,msg,a,r,b,t]=events[s.event]
 const desc=o=>Object.entries(o).map(([k,v])=>(v<0?'−':'+')+(k==='cash'?rupiah(Math.abs(v)):Math.abs(v)+' '+({xp:'XP',skill:'keahlian',energy:'energi',rel:'relasi'})[k])).join(' · ')
 dialog('event',title,'chat',info()+'<p>'+msg+'</p>'+row('heart',a,desc(r),'event0')+row('star',b,desc(t),'event1'),'green')
}
function decide(n){
 if(s.daily.event!==1)return
 let choice=events[s.event][3+2*n]
 if((choice.energy||0)<-s.energy)return toast('Energi kurang')
 if(block(0,0,-(choice.cash||0)))return
 count('event')
 let msg=apply(choice);commit()
 result('Kabar kantor','chat','Keputusanmu sudah disampaikan ke tim.',msg,remaining()?'Kerja':'Pulang',remaining()?'work':'home')
}
function quests(){
 const rank=s.daily.startRank??s.rank,target=rank>=3?3:2
 const pool=[['chat','Ngobrol dengan rekan','talk',1,'talk'],['book','Ikuti pelatihan','study',1,'study'],['heart','Elus Oyen','cat',1,'cat'],['star','Raih nilai sempurna','perfect',1,'work'],['cup','Coba dua jenis tantangan','variety',2,'work']]
 let q=[['bag','Selesaikan tugas','work',target,'work'],pool[(s.day-1)%5],pool[s.day%5]]
 return q.map(([ic,t,id,num,a],i)=>({ic,t,id,num,a,val:Math.min(s.daily[id]||0,num),reward:15+10*i+10*rank}))
}
function available(q){return q.val>=q.num&&!s.done.includes(q.id)}
function claimable(){return s.daily.event===1||quests().some(available)}
function missions(){
 s.daily.seen=1;commit()
 const cards=quests().map(q=>{
  let claimed=s.done.includes(q.id),ok=available(q)
  return row(claimed?'tick':q.ic,q.t+' · '+q.val+'/'+q.num,bar(q.val,q.num)+'<div class="sub">Bonus '+rupiah(q.reward)+'</div>',ok?'take'+q.id:q.a,claimed?'Diambil':ok?'Klaim':'Mulai',ok?'tint':claimed?'ok':'',claimed)
 }).join('')
 dialog('missions','Misi harian','clip',fieldCard()+'<p>Hari '+s.day+' · Bonus yang belum diambil otomatis masuk saat pulang.</p>'+(s.daily.event===1?row('mark','Kejadian kantor',events[s.event][0],'event','Lihat','tint'):'')+projectCard()+cards+(s.daily.event?'':'<p class="notice">Kejadian baru muncul mulai pukul 13.00.</p>'))
}
function take(id){
 const q=quests().find(q=>q.id===id)
 if(!q||!available(q))return
 s.cash+=q.reward;s.done.push(q.id);commit();missions();toast('Bonus +'+rupiah(q.reward));blip(1)
}
function day(){
 dialog('day','Hari '+s.day+' · '+days[(s.day-1)%5],'sun',info()+'<p>Jam kerja 08.00–18.00. Sisa waktumu '+remaining()+' jam. Waktu hanya berjalan saat melakukan aktivitas.</p><div class="box">'+line('Tugas hari ini',s.daily.work||0)+line('Gaji hari ini',s.daily.work?rupiah(pay()):'Belum aktif')+line('Misi selesai',quests().filter(q=>q.val===q.num).length+' / 3')+'</div><p>Kerjakan minimal satu tugas untuk mendapatkan gaji. Setelah Jumat, kamu langsung kembali pada Senin pagi.</p>'+buttons(btn('Misi','missions','green'),btn('Pulang','home','purple')))
}
function settlement(){return (s.daily.work?pay():0)+quests().filter(available).reduce((sum,q)=>sum+q.reward,0)}
function home(){
 const cash=settlement(),wage=s.daily.work?pay():0
 dialog('home','Pulang kantor','home','<p>Hari '+s.day+' · '+clock(s.hour)+(remaining()?' · Masih ada '+remaining()+' jam kerja.':' · Jam kerja sudah selesai.')+'</p><div class="box">'+line('Tugas selesai',s.daily.work||0)+line('Gaji',rupiah(wage))+line('Bonus misi tersisa',rupiah(cash-wage))+line('Diterima saat pulang',rupiah(cash))+'</div>'+(s.daily.event===1?row('mark',events[s.event][0],'Kesempatan ini akan hilang jika pulang.','event','Lihat','tint'):'')+(wage?'':'<p class="bad">Belum ada tugas selesai. Kamu tidak mendapat gaji hari ini.</p>')+'<p>Besok energi akan penuh dan misi berganti. Progres promosi tetap tersimpan.</p>'+buttons(btn('Kembali','close',''),btn('Akhiri hari','sleep','purple')),'purple')
}
function sleep(){
 const money=settlement()
 s.cash+=money;s.day++;s.hour=8;s.energy=maxEnergy();s.done=[];s.daily={startRank:s.rank};s.orders=shuffle(jobs.map((_,i)=>i).slice(0,3+s.rank)).slice(0,3);commit()
 close();toast('Hari '+s.day+' · '+(money?'+'+rupiah(money)+' · ':'')+'Energi penuh!');blip(1)
}
const progressKeys=['legacy','record','rank','day','hour','xp','energy','cash','skill','rel','streak','best','worked','perfect','cats','event','story','branches','won']
const dailyKeys=['startRank','study','rani','bima','team','double','talk','rest','cat','shop','event','seen','work','delegate','variety','perfect',...Array.from({length:6},(_,i)=>'type'+i),...Array.from({length:6},(_,i)=>'proj'+i)]
const missionKeys=['work','talk','study','cat','perfect','variety']
function exportCode(){
 const fields=[...progressKeys.map(k=>s[k]||0),...s.gear,...s.perks,...s.types,...s.orders,...dailyKeys.map(k=>s.daily[k]||0),...missionKeys.map(k=>+s.done.includes(k))]
 settleOffice()
 const b=office()
 fields.push(...b.level,...b.tenant,b.bank,b.deliveries,b.phase,b.errand,b.earned,...b.furn,b.trips,...b.items,...b.solved,s.daily.fieldMask||0)
 return 'KQ4-'+fields.map(x=>x.toString(36)).join('.')
}
function readCode(text){
 let clean=text.trim().toLowerCase().replace(/\s+/g,'')
 if(!/^kq[1234]-[a-z0-9.]+$/.test(clean))return
 const fields=clean.slice(4).split('.').map(x=>parseInt(x,36))
 if(fields.length!==progressKeys.length+16+dailyKeys.length+missionKeys.length+(clean[2]==="4"?34:clean[2]==="3"?15:clean[2]==="2"?11:0)||!fields.every(x=>Number.isSafeInteger(x)&&x>=0&&x<1e12))return
 const v=fresh(0,null,s.sound)
 for(let k of progressKeys)v[k]=fields.shift()
 v.record=v.record||null
 v.gear=fields.splice(0,4);v.perks=fields.splice(0,3);v.types=fields.splice(0,6);v.orders=fields.splice(0,3)
 for(let k of dailyKeys)v.daily[k]=fields.shift()
 v.done=missionKeys.filter((k,i)=>fields[i]===1)
 if(clean[2]!=='1'){
  fields.splice(0,missionKeys.length)
  const b=v.office
  b.level=fields.splice(0,3);b.tenant=fields.splice(0,3)
  ;[b.bank,b.deliveries,b.phase,b.errand,b.earned]=fields.splice(0,5)
  if(+clean[2]>=3){
   b.furn=fields.splice(0,3);b.trips=fields.shift()
   if(clean[2]==='4'){
    b.items=fields.splice(0,12);b.solved=fields.splice(0,6);v.daily.fieldMask=fields.shift()
    if(v.daily.fieldMask>63||b.items.some((v,i)=>v>itemTypes[i%4][2].length||v&&!b.level[Math.floor(i/4)]))return
   }
   if(b.furn.some((v,i)=>v>3||v&&!b.level[i]))return
  }
  if(b.level.some(v=>v>5)||b.tenant.some((v,i)=>v>2||v>b.level[i])||b.phase>1||b.errand>=requests.length)return
 }
 if(v.rank>7||v.day<1||v.day>999999||v.hour<8||v.hour>18||v.event>=events.length||v.daily.startRank>v.rank||v.legacy>10000||v.daily.event>2||v.gear.some((n,i)=>n>upgrades[i][3])||v.perks.reduce((a,b)=>a+b,0)!==v.rank||v.energy>100+v.gear[1]*10+v.legacy*5+v.perks[2]*10||v.orders.some(i=>i>Math.min(5,v.rank+2))||new Set(v.orders).size<3)return
 return v
}
let pending=null
function transfer(){
 pending=null
 dialog('transfer','Pindah perangkat','bag','<p>Salin kode progres ini. Di perangkat lain, buka Pengaturan dan pilih Pindah perangkat, lalu tempel kode di sana.</p><div class="stack"><label for="out">Progres saat ini · '+ranks[s.rank]+' · Hari '+s.day+'</label><textarea id="out" spellcheck="false" readonly>'+exportCode()+'</textarea>'+btn('Salin kode','copy','blue')+'</div><div class="stack"><label for="in">Kode dari perangkat lain</label><textarea id="in" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="2000" placeholder="Tempel kode progres di sini"></textarea>'+btn('Periksa kode','check','green')+'</div><p class="sub">Kode hanya memuat progres saat disalin. Perubahan berikutnya tidak ikut tersinkron.</p>','blue')
}
async function copyCode(){
 let box=$('out');box.focus();box.select();box.setSelectionRange(0,box.value.length)
 try{await navigator.clipboard.writeText(box.value);toast('Kode progres disalin!')}catch{toast('Salin teks yang sudah dipilih.')}
}
function checkCode(){
 let v=readCode($('in').value)
 if(!v)return toast('Kode tidak valid. Coba salin ulang seluruh kode.')
 pending=v
 dialog('confirm','Ganti progres?','clip','<p>Progres yang akan dimuat</p><div class="box">'+line('Jabatan',ranks[v.rank])+line('Hari '+v.day,clock(v.hour))+line('Saldo',rupiah(v.cash))+line('Pengalaman',v.xp+' XP')+'</div><p>Ini akan menggantikan progres di perangkat ini. Pastikan kamu sudah menyalin kode lama jika ingin menyimpannya.</p>'+buttons(btn('Batal','transfer',''),btn('Ganti progres','import','orange')),'orange')
}
function importCode(){
 if(page!=='confirm'||!pending)return
 if(typeof window!=='undefined')window.world?.stopAuto()
 s=pending;pending=null;commit();close();toast(storage?'Progres berhasil dimuat!':'Progres dimuat untuk sesi ini saja.')
}
function options(){
 dialog('options','Pengaturan','gear','<div class="center stack"><h3>Kantor Quest</h3><p>Dari Anak Magang ke CEO</p></div>'+row(s.sound?'sound':'mute','Musik dan efek suara','','sound',s.sound?'Aktif':'Mati')+row('book','Cara bermain','Panduan, promosi, dan kontrol keyboard.','help')+row('bag','Pindah perangkat','Salin atau muat kode progres dari HP dan PC.','transfer')+'<div class="notice">'+(storage?'Progres tersimpan otomatis di browser ini. Gunakan browser dan perangkat yang sama untuk melanjutkan.':'Penyimpanan browser tidak tersedia. Progres akan hilang saat halaman ditutup.')+'</div>'+buttons(btn('Mulai ulang','reset','orange'),btn('Lanjut','close','green')),'blue')
}
function help(){
 dialog('help','Cara bermain','book','<p>Ketuk lantai lalu <b>Masuk</b>. Gunakan <b>Lift</b> untuk berpindah. <b>Quest</b> berisi dua permainan per lantai. Selesaikan satu dari setiap lantai dalam sehari untuk bonus. <b>Perabot</b> menampilkan pratinjau PC, meja dan hiasan. Buka usaha untuk menambah staf.</p><p><b>Menara Oyen</b> punya tiga lantai. Ketuk salah satu untuk membuka usaha, memilih mitra, atau membeli perabot. Setiap perabot menambah pemasukan Rp1.000 per 15 detik saat ada mitra.</p><p>Tekan <b>Kirim</b> untuk mengutus Oyen naik lift. Kamu mendapat uang dan XP per kiriman, serta 1 relasi setiap 3 kiriman. Oyen bisa mengantar sambil kamu bermain. Tetap buka game hingga kiriman tiba.</p><p>Pilih <b>Jelajah</b> untuk masuk ke kantor dan <b>Menara</b> untuk kembali. Ketuk lantai untuk berjalan, geser peta untuk melihat sekeliling, atau pakai WASD dan tombol panah. Ketuk orang, kucing, atau perabot untuk berinteraksi.</p><p>Menu <b>Kantor</b> membuka kerja sama dengan mitra, renovasi dan pendapatan pasif. Ketuk kas untuk mengambil uang. Aktifkan <b>Auto</b> agar karaktermu berpatroli. Setiap tiga lokasi yang dikunjungi memberi XP tanpa mengurangi jam kerja. Gunakan <b>Titipan</b> untuk mengambil barang, lalu ketuk bendera tujuan. Pengantaran memerlukan 1 jam dan 5 energi.</p><p>Targetmu menjadi CEO. Buka <b>Karier</b> untuk melihat syarat promosi dan memilih bonus setiap naik jabatan.</p><div class="box stack"><p><b>Kerja</b> untuk XP dan uang. Tugas sempurna beruntun memberi bonus hingga 25%. Mulai Staf Junior, selesaikan proyek harian untuk mendapat ekstra XP. Tugas rutin bisa langsung selesai.</p><p><b>Belajar</b> menambah keahlian. <b>Ngobrol</b> menambah relasi. Coba ketuk Rani, Bima dan Oyen di ruangan.</p><p><b>Istirahat</b> mengisi energi. <b>Pulang</b> membayar gaji jika ada tugas selesai, lalu memulai hari baru.</p><p>Cek <b>Misi</b> setelah jam 13.00 untuk kejadian harian. Gunakan penghasilan di <b>Toko</b> untuk bonus permanen.</p></div><h3>Kontrol PC</h3><p>Tombol 1–5 untuk aktivitas dari kiri ke kanan. E untuk berinteraksi, V untuk beralih tampilan, L untuk lift, Q untuk quest, R untuk memusatkan kamera di dalam kantor, B untuk kantor, M untuk misi, K untuk karier, T untuk toko. Esc menutup menu. Spasi menghentikan penunjuk saat presentasi.</p>'+buttons(btn('Mengerti','close','green')),'blue')
}
function reset(plus=false){
 if(plus&&s.rank!==7)return
 dialog('reset',plus?'Karier baru +':'Mulai ulang?','cup','<p>'+(plus?'Kembali jadi anak magang dengan tambahan Rp50.000, +5 energi maksimum dan +10% XP kerja untuk setiap putaran. Rekor CEO tersimpan. Jabatan, barang, dan saldo lama akan dihapus.':'Seluruh progres, bonus, dan rekor di browser ini akan dihapus. Tindakan ini tidak bisa dibatalkan.')+'</p>'+buttons(btn('Batal','close',''),btn(plus?'Mulai lagi':'Hapus progres',plus?'plus':'erase','orange')),'orange')
}
function restart(plus){
 if(page!=='reset'||plus&&s.rank!==7)return
 if(typeof window!=='undefined')window.world?.stopAuto()
 s=fresh(plus?s.legacy+1:0,plus?s.record:null,s.sound);commit();close();toast('Selamat datang, Anak Magang!')
}
function route(a){
 if(!a)return
 if(a==='close')return close()
 if(a==='decorShop')return storeRoom(activeRoom())
 if(roomAction(a)||fieldAction(a)||officeAction(a)||gameAction(a))return
 if(a.startsWith('take'))return take(a.slice(4))
 let m=a.match(/^([a-z]+)([0-9]+)$/)
 if(m){return ({perk,choice,buy,relax,learn,event:decide})[m[1]]?.(+m[2])}
 const actions={transfer,copy:copyCode,check:checkCode,import:importCode,career,work,study,talk,rest,home,cat,missions,day,shop,options,help,sleep,promote,event:eventPanel,rani:()=>converse('rani'),bima:()=>converse('bima'),team:()=>choice(4),reset:()=>reset(),legacy:()=>reset(true),erase:()=>restart(false),plus:()=>restart(true),sound:()=>{s.sound=!s.sound;audioSync();commit();if(page==='options')options()}}
 actions[a]?.()
}
function fire(a){if(!started){started=true;audioSync()}blip()
 if(typeof window!=='undefined'&&window.world&&world.activate(a))return
 route(a)}
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-a]');if(!el||el.disabled)return
 if(modal.open&&!modal.contains(el))return
 fire(el.dataset.a)
})
document.addEventListener('keydown',e=>{
 if(e.target.tagName==='TEXTAREA'||e.altKey||e.metaKey||e.ctrlKey||e.repeat)return
 if(modal.open){if(e.code==='Space'&&page==='timing'){e.preventDefault();fire('pin')}return}
 let a=({b:'office',q:'field',l:'lift',1:'work',2:'study',3:'talk',4:'rest',5:'home',m:'missions',k:'career',t:'shop'})[e.key.toLowerCase()]
 if(a){e.preventDefault();fire(a)}
})
document.querySelectorAll('[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i))
const favicon=document.createElement('link');favicon.rel='icon';favicon.href=pixel('bag');document.head.append(favicon)
render()
