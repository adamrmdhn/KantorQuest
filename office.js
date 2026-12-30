'use strict'
/* Real-time business ledger. Currency stays in thousands of rupiah, like game.js. */
const areas=[
 {title:'Studio Ide',icon:'book',color:'blue',price:45,detail:'Rak buku, meja riset dan pelatihan.',tenants:['Komik Komet','Kelas Kancil'],stations:['Perpustakaan','Komunitas penulis','Tim ilustrasi','Penerbitan','Akademi kreatif']},
 {title:'Ruang Kerja',icon:'bag',color:'green',price:65,detail:'Meja kerja, komputer dan peralatan tim.',tenants:['Awan Media','Kirim Kilat'],stations:['Kantor bersama','Meja lengkap','Komputer baru','Monitor lebar','Studio digital']},
 {title:'Kedai Kopi',icon:'coffee',color:'orange',price:50,detail:'Tempat rehat dan bertemu klien.',tenants:['Kopi Layar','Roti Pagi'],stations:['Kedai kecil','Kedai & lounge','Sofa premium','Taman dalam','Kafe eksekutif']}
]
function newOffice(){return {level:[0,1,0],tenant:[0,1,0],bank:0,mark:Date.now(),deliveries:0,phase:0,errand:0,earned:0,furn:[0,0,0],trips:0,items:Array(12).fill(0),solved:Array(6).fill(0)}}
function office(){
 const b=s.office??=newOffice()
 b.furn??=[0,0,0];b.trips??=0;b.items??=Array(12).fill(0);b.solved??=Array(6).fill(0)
 return b
}
const furniture=[
 ['Papan sketsa','Kanvas warna','Galeri seni'],
 ['Printer tim','Printer laser','Pusat cetak'],
 ['Mesin kopi','Mesin espresso','Bar kopi']
]
function furnPrice(i){return [25,90,190][office().furn[i]]}
function buyFurn(i){
 settleOffice()
 const b=office(),price=furnPrice(i)
 if(!price||!b.level[i]||block(0,0,price))return
 s.cash-=price;b.furn[i]++;s.xp+=5
 commit();close();blip(1)
 if(window.tower?.visible())window.tower.reveal(i);else window.world?.inspect(i,4)
 toast(furniture[i][b.furn[i]-1]+' terpasang! +5 XP')
}
function rate(i){
 const b=office(),lv=b.level[i],customer=b.tenant[i]
 if(!customer||!lv)return 0
 return (customer===2?lv*2+1:lv)+b.furn[i]+itemRevenue(i)
}
function totalRate(){return rate(0)+rate(1)+rate(2)}
function settleOffice(now=Date.now()){
 const b=office(),periods=Math.floor((now-b.mark)/15000)
 if(periods<0)b.mark=now
 if(periods<=0)return false
 b.mark+=periods*15000
 b.bank+=Math.min(480,periods)*totalRate()
 save()
 return true
}
function showLedger(){
 const b=office(),v=b.bank
 $('earnTxt').textContent=v>=1000?'Rp'+(v/1000).toLocaleString('id-ID',{maximumFractionDigits:2})+' jt':rupiah(v)
 $('incTxt').textContent='+'+rupiah(totalRate())+' / 15 dtk'
 $('ledger').classList.toggle('ripe',v>0)
 $('teamPing').textContent=b.phase===1?'!':''
}
function tickOffice(){
 if(document.hidden)return
 const changed=settleOffice()
 if(changed){
  showLedger()
  if(page==='office')updateBank()
  if(!document.hidden&&!modal.open&&window.world){if(window.tower?.visible())tower.profit();else world.profit()}
 }
 let pct=Math.min(100,Math.max(0,(Date.now()-office().mark)/150))
 $('incomeBar').style.width=pct+'%'
}
function updateBank(){
 if(!$('balance'))return
 $('balance').innerText=rupiah(office().bank)
 $('withdraw').disabled=!office().bank
}
function officeMenu(){
 settleOffice()
 const b=office()
 const roomList=areas.map(({title,icon:ic,tenants},i)=>{
  let level=b.level[i],status=!level?'Buka dan pilih mitra baru.':!b.tenant[i]?'Siap menerima mitra.':tenants[b.tenant[i]-1]+' · +'+rupiah(rate(i))+' per 15 detik'
  return row(ic,title+(level?' · Lv.'+level:''),status,'area'+i,level?'Kelola':rupiah(areas[i].price),level?'':'tint')
 }).join('')
 dialog('office','Kelola kantor','shop',info()+'<p>'+teamSize()+' karyawan · '+b.level.filter(Boolean).length+'/3 usaha aktif</p>'+'<div class="box ok"><div class="split"><div><div class="sub">Kas kantor</div><h3 id="balance"></h3></div><button id="withdraw" class="panel cta yellow" style="max-width:42%" data-a="collect">Ambil kas</button></div><div class="sub">+'+rupiah(totalRate())+' tiap 15 detik. Pendapatan tetap berjalan saat kamu pergi, maksimal 2 jam per kunjungan.</div></div>'+roomList+
 row('clip','Titipan kantor',errandText(), 'errand',b.phase?'Antar':'Ambil','tint')+'<p class="sub">Di menara, ketuk Kirim untuk menugaskan Oyen. Dalam mode Jelajah, aktifkan Auto untuk bonus XP tiap tiga kunjungan. Tingkatkan ruangan untuk menambah staf. Mitra kedua tersedia mulai level 2.</p>','green')
 updateBank();showLedger()
}
function collect(refresh=true){
 settleOffice()
 const b=office(),value=b.bank
 if(!value)return officeMenu()
 s.cash+=value;b.bank=0;b.earned+=value;commit()
 if(refresh)officeMenu()
 blip(1);toast('Kas masuk ke saldo  +'+rupiah(value))
}
function upgradePrice(i){return areas[i].price*(office().level[i]+1)**2}
function areaMenu(i){
 const a=areas[i],b=office(),lv=b.level[i]
 let upgrade=lv<5?row('star',lv?'Naik ke level '+(lv+1):'Buka ruangan',a.stations[lv]+' · +'+(lv?6:12)+' XP','build'+i,rupiah(upgradePrice(i)),'tint'):'<p class="notice">Semua fasilitas sudah maksimal!</p>'
 let f=b.furn[i],upgradeFurn=!lv?'':f===3?'<p class="notice">'+furniture[i][2]+' maksimal · +Rp3.000 tiap 15 detik dengan mitra.</p>':row(a.icon,furniture[i][f]+' · '+(f+1)+'/3','+Rp1.000 tiap 15 detik dengan mitra dan +5 XP.','equip'+i,rupiah(furnPrice(i)),'tint')
 let partners=lv?'<h3>Pilih mitra</h3>'+a.tenants.map((name,k)=>{
  const active=b.tenant[i]===k+1,fee=k?50:0
  return row(active?'tick':'coin',name,'+'+rupiah((k?lv*2+1:lv)+f+itemRevenue(i))+' per 15 detik'+(k?' · Biaya kerja sama sekali bayar saat dipilih.':''),'client'+i+k,active?'Aktif':k&&lv<2?'Lv.2':fee?rupiah(fee):'Gratis',active?'ok':'',active||k&&lv<2)
 }).join(''):'<p>Setelah ruangan dibuka, pilih mitra untuk mulai menghasilkan uang. Mitra pertama gratis.</p>'
 dialog('area'+i,a.title,a.icon,info()+'<p>Lt. '+(3-i)+' · '+(lv?'Level '+lv+'/5 · '+crew(i).length+' karyawan':'Bebas berkunjung · Buka usaha untuk merekrut 2 staf')+'</p>'+buttons(btn('Masuk','visit'+i,a.color),btn('Quest','field'+i,'orange'),btn('Perabot','store'+i,'yellow'))+(lv?'<div class="notice">'+crew(i).map(id=>namesTeam[id]).join(' · ')+(lv<5&&crew(i,lv+1).length>crew(i).length?'<br>Naik level untuk merekrut '+namesTeam[crew(i,lv+1).at(-1)]+'.':'')+'</div>':'')+upgrade+partners+upgradeFurn+buttons(btn('Semua ruang','office','')),a.color)
}
function buildRoom(i){
 settleOffice()
 const lv=office().level[i],cost=upgradePrice(i)
 if(lv>=5||block(0,0,cost))return
 s.cash-=cost;office().level[i]++;s.xp+=lv?6:12;commit()
 count('shop');save()
 if(lv&&window.tower){close();if(tower.visible())tower.reveal(i);else world.inspect(i,1)}else areaMenu(i)
 toast(lv?areas[i].title+' Lv.'+(lv+1)+' · '+crew(i).length+' staf':'2 staf bergabung! Pilih mitra untuk mulai.');blip(1)
}
function chooseClient(i,k){
 settleOffice()
 const b=office(),fee=k?50:0
 if(b.level[i]<k+1||b.tenant[i]===k+1||block(0,0,fee))return
 s.cash-=fee;b.tenant[i]=k+1;commit()
 close();if(window.tower?.visible())tower.reveal(i);else world.visit(i);toast(areas[i].tenants[k]+' bergabung!  +'+rupiah(rate(i))+' / 15 dtk')
}
const requests=[
 ['Antar kopi ke studio',2,0,'Kopi','coffee'],
 ['Bawa proposal ke tim',0,1,'Proposal','book'],
 ['Kirim kuitansi ke kedai',1,2,'Kuitansi','clip'],
 ['Bagikan roti saat rapat',2,1,'Roti','coffee'],
 ['Bawa berkas ke studio',1,0,'Berkas','bag'],
 ['Kirim menu ke kedai',0,2,'Menu','book']
]
function errandText(){
 const b=office(),[task,from,to,item]=requests[b.errand]
 return b.phase?item+' siap. Antar ke '+areas[to].title+'.':task+'. Ambil di '+areas[from].title+'.'
}
function doErrand(){
 const b=office(),job=requests[b.errand],target=job[b.phase+1]
 if(block(b.phase?0:1,b.phase?0:5))return
 close();world.stopAuto();world.visit(target,()=>{
  const curr=office()
  if(curr!==b)return
  if(!b.phase){
   b.phase=1;commit();toast(job[3]+' dibawa! Ketuk bendera di '+areas[job[2]].title+'.')
  }else{
   if(block(1,5))return
   b.phase=0;b.errand=(b.errand+1)%requests.length;b.deliveries++
   count('work');s.worked++
   const amounts=advance(1,5,{cash:10+5*s.rank,xp:14+2*s.rank,rel:1})
   world.hearts();toast('Terkirim! '+amounts);blip(1)
  }
 })
}
function officeAction(a){
 if(a==='office')officeMenu()
 else if(a==='ledger'){if(office().bank)collect(false);else officeMenu()}
 else if(a==='collect')collect()
 else if(a==='errand')doErrand()
 else{
  let m=a.match(/^(visit|area|client|build|equip)([0-2])([01])?$/)
  if(!m)return false
  const i=+m[2]
  if(m[1]==='visit'){close();world.stopAuto();world.visit(i)}
  else if(m[1]==='area')areaMenu(i)
  else if(m[1]==='equip')buyFurn(i)
  else if(m[1]==='client')chooseClient(i,+m[3])
  else buildRoom(i)
 }
 return true
}
