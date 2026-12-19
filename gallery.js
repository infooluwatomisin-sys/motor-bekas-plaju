'use strict';
const photoViews=['Depan','Belakang','Detail'];
const photoPath=(u,index)=>'assets/'+u.id+['','-rear','-detail'][index]+'.webp';
const unitPhoto=(u,index=0,immediate=false)=>'<img class="unit-view" width="627" height="418" src="'+photoPath(u,index)+'" alt="Ilustrasi '+full(u)+', '+photoViews[index].toLowerCase()+'" '+(!immediate&&units.indexOf(u)>2?'loading="lazy"':'')+'>';
function photoRail(u,index=0,details=false) {
 const frames=photoViews.map((view,i)=>'<button type="button" data-view="'+i+'" aria-pressed="'+(index===i)+'" aria-label="'+view+' '+full(u)+'"><img alt="" loading="lazy" width="75" height="50" src="'+photoPath(u,i)+'"></button>').join('');
 const opener=details?'<span class="view-label" aria-live="polite">'+photoViews[index]+'</span>':'<button type="button" class="enlarge" data-id="'+u.id+'" data-action="enlarge" aria-label="Perbesar foto '+full(u)+'">'+icon('expand')+'<span>3 foto</span></button>';
 return '<div class="photo-rail"><div class="thumbnails" role="group" aria-label="Galeri '+u.model+'">'+frames+'</div>'+opener+'</div>';
}
function changeView(scope,i) {
 const frame=scope.querySelector('.unit-view');
 const u=getUnit(scope.querySelector('[data-id]').dataset.id);
 if(!u||!frame)return;
 i=(i+3)%3;
 const buttons=[...scope.querySelectorAll('[data-view]')];
 buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
 frame.src=photoPath(u,i);frame.alt='Ilustrasi '+full(u)+', '+photoViews[i].toLowerCase();
 const label=scope.querySelector('.view-label');
 if(label)label.textContent=photoViews[i];
}
function selectedView(scope) {
 return Number(scope?.querySelector('[data-view][aria-pressed="true"]')?.dataset.view||0);
}
function toggleLarge(on) {
 modal.classList.toggle('zoom',on);
 const trigger=modal.querySelector('.toggle-size');
 if(!trigger)return;
 trigger.setAttribute('aria-label',on?'Perkecil foto':'Perbesar foto');
 trigger.innerHTML=icon(on?'shrink':'expand');
 modal.scrollTop=0;
}
function initGalleries(){
 const hero=$('.hero'),featured=$('.featured'),rotation=$('#rotation'),slides=$$('.hero-photo img'),previews=$$('[data-slide]');
 let current=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,interval;
 const updatePlay=()=>{
  clearInterval(interval);
  rotation.setAttribute('aria-label',playing?'Jeda pergantian gambar':'Putar galeri otomatis');
  rotation.innerHTML=icon(playing?'pause':'start');
  if(playing&&!document.hidden)interval=setInterval(()=>{
   if(!modal.open&&hero.getBoundingClientRect().bottom>120&&!featured.matches(':hover, :focus')&&!hero.querySelector('.hero-buttons :is(:hover, :focus)'))selectHero(current+1);
  },6800);
 };
 function selectHero(i,manual=false){
  current=(i+slides.length)%slides.length;
  const u=units[current];
  slides.forEach((img,n)=>{img.classList.toggle('show',n===current);img.setAttribute('aria-hidden',String(n!==current));previews[n].setAttribute('aria-pressed',String(n===current));});
  featured.dataset.id=u.id;
  featured.setAttribute('aria-label','Lihat detail '+full(u));
  $('.hero-label').textContent=u.model;
  $('.hero-year').textContent=u.year;
  $('.hero-buttons [data-action="visit"]').dataset.id=u.id;
  if(manual){playing=false;updatePlay();}
 }
 previews.forEach((el,i)=>el.addEventListener('click',()=>selectHero(i,true)));
 rotation.addEventListener('click',()=>{playing=!playing;updatePlay();});
 document.addEventListener('visibilitychange',updatePlay);
 updatePlay();
 document.addEventListener('click',e=>{
  const button=e.target.closest('[data-view]');
  if(button)changeView(button.closest('.unit,dialog'),Number(button.dataset.view));
  if(e.target.closest('.toggle-size'))toggleLarge(!modal.classList.contains('zoom'));
 });
 document.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  const delta=e.key==='ArrowRight'?1:-1;
  if(e.target.closest('.slide-picker')){
   e.preventDefault();selectHero(current+delta,true);previews[current].focus({preventScroll:true});return;
  }
  const scope=e.target.closest('.unit,dialog.details');
  if(!scope)return;
  e.preventDefault();
  const next=(selectedView(scope)+delta+3)%3;
  changeView(scope,next);
  if(e.target.closest('.thumbnails'))scope.querySelector('[data-view="'+next+'"]').focus({preventScroll:true});
 });
 modal.addEventListener('cancel',e=>{if(modal.classList.contains('zoom')){e.preventDefault();toggleLarge(false);}});
 modal.addEventListener('close',()=>modal.classList.remove('zoom'));
 let swipe=null,skipTap=0;
 document.addEventListener('touchstart',e=>{
  const area=e.target.closest('.hero,.unit-photo,.detail-img');
  swipe=area&&e.touches.length===1?{area,x:e.touches[0].clientX,y:e.touches[0].clientY}:null;
 },{passive:true});
 document.addEventListener('touchend',e=>{
  if(!swipe)return;
  const {area,x,y}=swipe;swipe=null;
  const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;
  if(Math.abs(dx)<42||Math.abs(dx)<1.55*Math.abs(dy))return;
  const delta=dx<0?1:-1;
  if(area===hero)selectHero(current+delta,true);
  else{const scope=area.closest('.unit,dialog');if(scope)changeView(scope,selectedView(scope)+delta);}
  skipTap=Date.now()+280;
 },{passive:true});
 document.addEventListener('click',e=>{if(Date.now()<skipTap&&e.target.closest('.hero,.unit-photo,.detail-img')){e.stopPropagation();e.preventDefault();}},true);
}
