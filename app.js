'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const tiktok = 'https://www.tiktok.com/@motorbekaspalembang_';
const external = 'target="_blank" rel="noopener noreferrer"';
const phones = [['+6285357531384','0853 5753 1384'],['+6285380036140','0853 8003 6140']];
const units = [
 { id:'beat-street', model:'Honda BeAT Street', year:2025, cc:110, type:'Matik', state:'Tersedia', keys:'cokelat coklat brown', post:'/photo/7720914148741123380',
   facts:['Warna cokelat, varian Street','Surat lengkap dan pajak aktif saat diiklankan','Mesin terawat, siap pakai'] },
 { id:'mx-king', model:'Yamaha MX King 150', year:2026, cc:150, type:'Bebek', state:'Tersedia', keys:'biru blue', post:'/photo/7715730000405613842',
   facts:['Warna biru, transmisi manual','Surat lengkap dan pajak aktif saat diiklankan','Mesin terawat, jarak tempuh rendah menurut penjual'] },
 { id:'primavera', model:'Vespa Primavera', year:2025, cc:150, type:'Matik', state:'Tersedia', keys:'skuter',
   facts:['Tahun pemakaian 2025','Surat lengkap dan pajak aktif saat diiklankan','Bodi mulus dan mesin terawat'] },
 { id:'crf150l', model:'Honda CRF150L', year:2024, cc:150, type:'Trail', state:'Cek stok', keys:'sport trail offroad',
   facts:['Tahun pemakaian 2024, bodi orisinal','Surat lengkap, dua kunci dan starter berfungsi','Pajak tidak aktif sejak 2025 menurut iklan. Tanyakan status terbarunya.'], warning:2 },
 { id:'beat-deluxe', model:'Honda BeAT Deluxe', year:2025, cc:110, type:'Matik', state:'Cek stok', keys:'delux',
   facts:['Keluaran akhir 2025, pelat Kota Palembang','Surat lengkap, pajak sampai Desember 2027 menurut iklan','Bodi orisinal, dua remote dan kode kunci'] },
 { id:'aerox', model:'Yamaha Aerox CyberCity', year:2024, cc:155, type:'Matik', state:'Terjual', keys:'new cyber city', post:'/video/7716205807435566343',
   facts:['Varian Aerox 155 CyberCity','Unit ini sudah terjual. Hubungi admin untuk mencari Aerox lain.'] }
];
const statuses = { 'Terjual':'sold', 'Cek stok':'check', 'Tersedia':'ready' };
const filterFields = [
 ['brand','Merek',['Honda','Yamaha','Vespa']],
 ['year','Tahun',['2026','2025','2024']],
 ['type','Jenis motor',['Matik','Bebek','Trail']],
 ['state','Status',['Tersedia','Cek stok','Terjual']]
];
units.forEach(u => u.brand = u.model.split(' ')[0]);
const getUnit = id => units.find(u => u.id===id);
const full = u => u.model+' '+u.year;
const savedKey = 'mbp-favorit-v1';
const fav = new Set();
try {
 const ids = JSON.parse(localStorage.getItem(savedKey)||'[]');
 if (Array.isArray(ids)) ids.filter(getUnit).forEach(id => fav.add(id));
} catch {}
const state = {onlyFav:false,filters:{}};
const modal = $('#sheet');
const sheet = $('#sheet-inner');
const query = $('#q');
let timer;
function statusBadge(u) {
 return '<span class="status '+statuses[u.state]+'">'+u.state+'</span>';
}
function favorite(u) {
 const on = fav.has(u.id);
 return '<button type="button" class="ico favorite" data-action="like" data-id="'+u.id+'" aria-pressed="'+on+'" aria-label="'+(on?'Hapus dari favorit':'Simpan ke favorit')+', '+full(u)+'">'+icon('heart')+'</button>';
}
function specs(u) {
 return '<div class="specs"><span>'+icon('calendar')+u.year+'</span><span>'+icon('gauge')+u.cc+' cc</span><span>'+icon('gears')+u.type+'</span></div>';
}

function card(u) {
 const sold = u.state === 'Terjual';
 return '<article class="unit '+(sold?'sold-unit':'')+'">'+
  '<button type="button" class="unit-photo" data-action="detail" data-id="'+u.id+'" aria-label="Lihat detail '+full(u)+'">'+unitPhoto(u)+statusBadge(u)+'</button>'+photoRail(u)+
  favorite(u)+'<div class="unit-body"><h3><button type="button" data-action="detail" data-id="'+u.id+'">'+u.model+'</button></h3>'+
  specs(u)+'<div class="unit-actions"><button type="button" class="ask" data-action="price" data-id="'+u.id+'">'+icon('chat')+(sold?'Cari Serupa':'Tanya Harga')+'</button>'+
  '<button type="button" class="btn secondary" data-action="detail" data-id="'+u.id+'">Lihat Detail</button></div></div></article>';
}
const compact = value => value.toLowerCase().replace(/matic|skutik|otomatis/g,'matik').replace(/[^a-z0-9]/g,'');
function matches(u,filters) {
 const terms = query.value.trim().toLowerCase().split(/\s+/).map(compact);
 const searchable = compact([u.model,u.type,u.year,u.cc+'cc',u.keys,u.state].join(' '));
 return (!state.onlyFav || fav.has(u.id)) && terms.every(term=>searchable.includes(term)) &&
   Object.entries(filters).every(([key,value])=>!value || String(u[key])===value);
}
function notice(text) {
 clearTimeout(timer);
 $('#notice').textContent = text;
 $('#notice').hidden=false;
 timer=setTimeout(()=>$('#notice').hidden=true,2100);
}
function draw() {
 const list=units.filter(u=>matches(u,state.filters));
 const filters=Object.entries(state.filters).filter(([,val])=>val);
 const selected=state.onlyFav;
 $('#fav-count').textContent=fav.size;
 $('#fav-count').hidden=!fav.size;
 $('.liked').setAttribute('aria-pressed',String(selected));
 $('.liked').setAttribute('aria-label',selected?'Tampilkan semua motor':'Motor favorit, '+fav.size+' disimpan');
 $('#cat-title').textContent=selected?'Motor Favorit':'Katalog Motor';
 $('#filter-count').textContent=filters.length;
 $('#filter-count').hidden=!filters.length;
 $('.filter').classList.toggle('active',!!filters.length);
 $('#applied').hidden=!filters.length&&!selected;
 $('#applied').innerHTML=filters.map(([key,val])=>'<button class="chip" data-action="remove" data-key="'+key+'" aria-label="Hapus filter '+val+'">'+val+icon('close')+'</button>').join('')+
  '<button class="plain" data-action="reset">'+(selected?'Lihat semua motor':'Atur ulang')+'</button>';
 $('#result-count').textContent=list.length+' motor ditemukan';
 const none=selected&&!fav.size;
 $('#cards').innerHTML=list.length?list.map(card).join(''):'<div class="empty">'+icon(none?'heart':'search')+
 '<h3>'+(none?'Belum ada motor favorit':'Motor belum ditemukan')+'</h3><p>'+(none?'Tekan ikon hati pada motor yang ingin kamu simpan di perangkat ini.':'Coba merek atau tahun lain, atau tanyakan stok langsung ke admin.')+'</p><div class="row"><button class="btn dark" type="button" data-action="reset">Lihat Semua Motor</button>'+
 (none?'':'<button class="btn secondary" type="button" data-action="price">Tanya Stok</button>')+'</div></div>';
}
function reset(onlyFav=false) {
 state.filters={};state.onlyFav=onlyFav;query.value='';draw();
}
function toggleFav(u,button) {
 const old = fav.has(u.id);
 if(old) fav.delete(u.id); else fav.add(u.id);
 let persisted=true;
 try { localStorage.setItem(savedKey,JSON.stringify([...fav])); } catch { persisted=false; }
 const inModal=modal.contains(button);
 draw();
 if(inModal) {
  button.setAttribute('aria-pressed',String(!old));
  button.setAttribute('aria-label',(old?'Simpan ke favorit':'Hapus dari favorit')+', '+full(u));
 } else {
  const newEl = $('#cards .favorite[data-id="'+u.id+'"]') || $('#applied .plain');
  if(newEl) newEl.focus({preventScroll:true});
  notice(old?'Dihapus dari favorit':persisted?'Tersimpan di favorit':'Tersimpan selama halaman ini terbuka');
 }
}
const closeBtn = '<button class="ico close" type="button" data-action="close" aria-label="Tutup">'+icon('close')+'</button>';
const heading = text => '<div class="dialog-heading"><h2 id="dialog-title" tabindex="-1">'+text+'</h2>'+closeBtn+'</div>';
function display(html,details=false) {
 $('#notice').hidden=true;
 modal.classList.remove('zoom');
 modal.classList.toggle('details',details);
 sheet.innerHTML=details?html:'<div class="dialog-body">'+html+'</div>';
 if(!modal.open){document.body.classList.add('modal-open');modal.showModal();}
 modal.scrollTop=0;
 $('#dialog-title').focus({preventScroll:true});
}
modal.addEventListener('close',()=>document.body.classList.remove('modal-open'));
modal.addEventListener('click',e=>{
 if(e.target!==modal)return;
 const r=modal.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
});
function showFilter() {
 const controls = filterFields.map(([key,title,options])=>'<fieldset class="choices"><legend>'+title+'</legend>'+
  ['',...options].map(val=>'<label><input type="radio" name="'+key+'" value="'+val+'" '+((state.filters[key]||'')===val?'checked':'')+'><span>'+(val||'Semua')+'</span></label>').join('')+'</fieldset>').join('');
 display(heading('Filter Motor')+'<form id="filter-form">'+controls+
 '<div class="row"><button type="button" class="btn secondary" data-action="clear-filters">Atur Ulang</button><button type="submit" class="btn dark" id="apply">Terapkan</button></div></form>');
 const form=$('#filter-form');
 function result() {
  const count=units.filter(u=>matches(u,Object.fromEntries(new FormData(form)))).length;
  $('#apply').textContent='Lihat '+count+' Motor';
 }
 result();form.onchange=result;
 $('[data-action="clear-filters"]').onclick=()=>{form.querySelectorAll('input[value=""]').forEach(input=>input.checked=true);result();};
 form.onsubmit=e=>{e.preventDefault();state.filters=Object.fromEntries(new FormData(form));draw();modal.close();};
}
function showInfo(u,view=0) {
 const sold=u.state==='Terjual';
 display('<div class="detail-img">'+unitPhoto(u,view,true)+statusBadge(u)+closeBtn+'<button type="button" class="toggle-size ico" aria-label="Perbesar foto">'+icon('expand')+'</button></div>'+photoRail(u,view,true)+'<div class="dialog-body">'+
 '<div class="dialog-heading"><h2 id="dialog-title" tabindex="-1">'+u.model+'</h2>'+favorite(u)+'</div>'+specs(u)+
 '<ul class="facts">'+u.facts.map((text,i)=>'<li '+(i===u.warning?'class="warn"':'')+'>'+icon(i===u.warning?'info':'check')+'<span>'+text+'</span></li>').join('')+'</ul>'+
 '<p class="hint">Foto ilustrasi. Detail mengikuti unggahan penjual. Konfirmasi kondisi dan ketersediaan terbaru ke admin.</p>'+
 '<a class="detail-link" href="'+tiktok+(u.post||'')+'" '+external+'>'+icon('tiktok')+(u.post?'Lihat unit di TikTok':'Lihat profil TikTok')+'</a>'+
 '<div class="modal-actions"><button type="button" class="btn orange" data-action="price" data-id="'+u.id+'">'+icon('chat')+(sold?'Cari Motor Serupa':'Tanya Harga & Stok')+'</button>'+
 (sold?'':'<button type="button" class="btn secondary" data-action="visit" data-id="'+u.id+'">'+icon('calendar')+'Jadwalkan Kunjungan</button>')+'</div></div>',true);
}
function contact() {
 display(heading('Hubungi Kami')+'<p>Tanya stok, harga, atau waktu kunjungan ke Motor Bekas Plaju lewat telepon atau DM TikTok.</p>'+
 phones.map(([phone,label],i)=>'<a class="dialog-contact" href="tel:'+phone+'">'+icon('phone')+'<span><small>Telepon admin '+(i+1)+'</small>'+label+'</span></a>').join('')+
 '<a class="dialog-contact" href="'+tiktok+'" '+external+'>'+icon('tiktok')+'<span><small>Profil TikTok</small>@motorbekaspalembang_</span></a>'+
 '<div class="modal-actions"><button class="btn dark" data-action="visit">'+icon('calendar')+'Jadwalkan Kunjungan</button></div>');
}

// Palembang is always seven hours ahead of UTC.
function localDate(){
 return new Date(Date.now()+7*3600000).toISOString().slice(0,10);
}
const localYear = () => Number(localDate().slice(0,4));
const moneyFmt = new Intl.NumberFormat('id-ID');
const dateFmt = new Intl.DateTimeFormat('id-ID',{timeZone:'Asia/Jakarta',weekday:'long',day:'numeric',month:'long',year:'numeric'});
function motorcycleSelect(u){
 return '<label class="form-label">Motor yang ingin dilihat<span class="select-wrap"><select class="control" name="unit"><option value="">Lihat beberapa pilihan</option>'+
 units.filter(bike=>bike.state!=='Terjual').map(bike=>'<option value="'+bike.id+'" '+(bike===u?'selected':'')+'>'+full(bike)+'</option>').join('')+
 '</select>'+icon('down')+'</span></label>';
}
function budget(title){
 return '<label class="form-label">'+title+' (opsional)<input class="control" inputmode="numeric" name="nominal" maxlength="15" placeholder="Jumlah dalam rupiah"></label>';
}
const normalize=value=>value.trim().replace(/\s+/g,' ');
function inquiry(kind,u){
 const visit=kind==='visit', sell=kind==='sell', sold=u?.state==='Terjual';
 let title,body;
 if(visit){
  title='Jadwalkan Kunjungan';
  body='<p>Pilih waktu untuk melihat motor di Perumahan Juventus, Plaju. Waktu kunjungan mengikuti konfirmasi admin.</p>'+motorcycleSelect(u)+
   '<div class="row choice-row"><label class="form-label">Tanggal<input class="control" type="date" name="day" min="'+localDate()+'" required></label>'+
   '<label class="form-label">Jam (WIB)<input class="control" type="time" name="time" required></label></div>';
 } else if(sell){
  title='Tawarkan Motor';
  body='<p>Siapkan informasi motormu untuk admin. Kamu juga bisa menambahkan foto saat mengirim DM.</p>'+
   '<label class="form-label">Merek dan model<input class="control" name="model" placeholder="Contoh: Honda Vario 125" maxlength="72" required></label>'+
   '<label class="form-label">Tahun motor<input class="control" name="year" type="number" min="1900" max="'+localYear()+'" inputmode="numeric" placeholder="Contoh: 2022" required></label>'+
   '<label class="form-label">Kondisi motor<textarea rows="3" maxlength="360" class="control" name="condition" placeholder="Mesin, bodi, pajak dan kelengkapan surat" required></textarea></label>'+budget('Harga yang diinginkan');
 } else {
  title=sold?'Cari Motor Serupa':'Tanya Harga & Stok';
  body=(u?'<p><strong>'+full(u)+'</strong><br>'+(sold?'Motor ini sudah terjual. Tanyakan pilihan lain yang serupa.':'Tanyakan harga terbaru dan ketersediaan unit kepada admin.')+'</p>':
     '<label class="form-label">Motor yang dicari<input class="control" name="model" placeholder="Contoh: Yamaha Aerox" maxlength="72" required></label>')+
   budget('Anggaran maksimal')+'<label class="form-label">Pertanyaan lain (opsional)<textarea class="control" rows="3" name="extra" maxlength="360" placeholder="Misalnya, boleh lihat video mesin menyala?"></textarea></label>';
 }
 display(heading(title)+'<form id="inquiry">'+body+'<button class="btn orange wide" type="submit">'+icon('chat')+'Siapkan Pesan</button><p class="hint">Pesan bisa kamu periksa sebelum dikirim sendiri lewat DM TikTok.</p></form>');
 const form=$('#inquiry');
 if(form.elements.model&&!sell)form.elements.model.value=query.value.trim().slice(0,72);
 form.oninput=e=>{
  if(e.target.name==='nominal'){
   const n=e.target.value.replace(/\D/g,'').slice(0,12);
   e.target.value=Number(n)>0?moneyFmt.format(Number(n)):'';
  }
  e.target.setCustomValidity('');
  if(visit)form.elements.time.setCustomValidity('');
 };
 form.onsubmit=e=>{
  e.preventDefault();
  const f=Object.fromEntries(new FormData(form));
  for(const key of ['model','condition']){
   if(key in f&&!normalize(f[key])) {
    form.elements[key].setCustomValidity('Mohon isi bagian ini.');
    form.elements[key].reportValidity();
    return;
   }
  }
  let text='Halo Kak, ';
  if(visit) {
   const unit=getUnit(f.unit);
   const when=new Date(f.day+'T'+f.time+':00+07:00');
   if(!Number.isFinite(when.getTime())||when.getTime()<=Date.now()){
    form.elements.time.setCustomValidity('Pilih waktu kunjungan yang belum lewat (WIB).');
    form.elements.time.reportValidity();
    return;
   }
   text+='saya ingin melihat '+(unit?full(unit):'beberapa pilihan motor')+' di Perumahan Juventus, Plaju, pada '+dateFmt.format(when)+' pukul '+f.time.replace(':','.')+' WIB. '+(unit?'Apakah unitnya masih tersedia dan saya bisa datang pada waktu itu?':'Apakah saya bisa datang pada waktu itu?')+' Boleh minta titik lokasi lengkapnya?';
  } else if(sell){
   text+='saya ingin menawarkan '+normalize(f.model)+' tahun '+f.year+'. Kondisinya: '+normalize(f.condition)+(f.nominal?'\nHarga yang saya harapkan Rp'+f.nominal+'.':'')+'\nApakah Kakak berminat? Saya bisa kirim foto motornya.';
  } else {
   text+=sold?'saya lihat '+full(u)+' sudah terjual. Apakah ada motor serupa yang tersedia? Berapa harganya?':'saya tertarik dengan '+(u?full(u):normalize(f.model))+'. Apakah masih tersedia? Boleh minta harga terbaru dan foto unitnya?';
   if(f.nominal)text+=' Anggaran saya maksimal Rp'+f.nominal+'.';
   if(f.extra.trim())text+=' '+normalize(f.extra);
  }
  previewMessage(text+' Terima kasih, Kak.',visit,form);
 };
}
function previewMessage(text,visit,form) {
 const previous=sheet.firstElementChild;
 previous.remove();
 display(heading('Pesan untuk Admin')+'<p>Salin pesan ini, buka profil TikTok Motor Bekas Plaju, lalu pilih Pesan dan tempel di DM.</p>'+
 '<label class="form-label">Isi pesan<textarea class="control" id="message" rows="6" maxlength="1100"></textarea></label>'+
 '<div class="row"><button class="btn dark" type="button" id="copy">'+icon('copy')+'Salin Pesan</button>'+
 '<a class="btn orange" href="'+tiktok+'" '+external+'>'+icon('tiktok')+'Buka TikTok</a></div><div id="copy-result" role="status"></div>'+
 '<p class="hint">Pesan belum dikirim.'+(visit?' Kunjungan berlaku setelah admin mengonfirmasi waktu.':'')+'</p>'+
 '<div class="row" style="margin-top:1rem"><button type="button" id="edit" class="plain">Ubah data</button><button class="plain" type="button" data-action="contact">Telepon admin</button></div>');
 const msg=$('#message');
 msg.value=text;
 const result=$('#copy-result');
 msg.addEventListener('input',()=>result.textContent='');
 $('#copy').onclick=async()=>{
  if(!msg.value.trim()){result.textContent='Tulis pesan terlebih dahulu.';msg.focus();return;}
  try {
   await navigator.clipboard.writeText(msg.value);
   result.textContent='Pesan disalin. Tempelkan di DM TikTok.';
  } catch {
   msg.focus();msg.select();
   let copied=false;
   try {copied=document.execCommand('copy');} catch {}
   result.textContent=copied?'Pesan disalin. Tempelkan di DM TikTok.':'Teks dipilih. Tekan Salin di perangkatmu.';
  }
 };
 $('#edit').onclick=()=>{
  sheet.replaceChildren(previous);
  modal.scrollTop=0;
  form.querySelector('input, select').focus({preventScroll:true});
 };
}
const nav=$('#mainnav'), toggle=$('#toggle');
function menu(expand){
 nav.classList.toggle('open',expand);
 toggle.setAttribute('aria-expanded',String(expand));
 toggle.setAttribute('aria-label',expand?'Tutup menu':'Buka menu');
 toggle.querySelector('use').setAttribute('href',expand?'#close':'#menu');
}
toggle.onclick=event=>{event.stopPropagation();menu(!nav.classList.contains('open'));};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);toggle.focus();}
});
query.addEventListener('input',draw);
document.addEventListener('click',e=>{
 const target=e.target.closest('a,button');
 if(nav.classList.contains('open')&&target!==toggle)menu(false);
 if(!target)return;
 if(target.dataset.reset||target.getAttribute('href')==='#katalog')reset();
 const action=target.dataset.action,u=getUnit(target.dataset.id);
 switch(action){
  case 'detail':case 'enlarge':showInfo(u,selectedView(target.closest('.unit')));if(action==='enlarge'){toggleLarge(true);$('.toggle-size').focus({preventScroll:true});}break;
  case 'like':toggleFav(u,target);break;
  case 'contact':contact();break;
  case 'filter':showFilter();break;
  case 'close':modal.close();break;
  case 'favorites':
   reset(!state.onlyFav);
   $('#katalog').scrollIntoView({block:'start'});
   break;
  case 'visit':case 'price':case 'sell':inquiry(action,u);break;
  case 'remove':delete state.filters[target.dataset.key];draw();break;
  case 'reset':reset();break;
 }
});
const menuLinks=$$('#mainnav a');
const sections=menuLinks.map(a=>$(a.getAttribute('href')));
let ticking=false;
function navScroll(){
 ticking=false;
 let n=0;
 if(window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-5)n=location.hash==='#jual'&&$('#jual').getBoundingClientRect().top>=$('#header').offsetHeight-3?2:sections.length-1;
 else sections.forEach((el,i)=>{if(el.getBoundingClientRect().top<=$('#header').offsetHeight+42)n=i;});
 menuLinks.forEach((a,i)=>{if(i===n)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
}
window.addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(navScroll);}},{passive:true});
window.addEventListener('resize',()=>{if(window.innerWidth>896&&nav.classList.contains('open'))menu(false);navScroll();});
initGalleries();
draw();
navScroll();


window.addEventListener("hashchange",navScroll);
