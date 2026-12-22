const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const photos=[
[1,"Bubble Room no jardim","Bubble Room"],[21,"Castelo branco","Infláveis"],[7,"Cabana e brinquedos de madeira","Área Kids"],[9,"Máquina de pelúcias","Pelúcias"],[10,"Bubble Room em tons pastel","Bubble Room"],[13,"Pista de carrinhos","Carrinhos"],[25,"Área kids à beira-mar","Área Kids"],[26,"Inflável com arco","Infláveis"],[27,"Cozinha de faz de conta","Área Kids"],[30,"Bolha no fim da tarde","Bubble Room"],[31,"Festa no gramado","Infláveis"],[12,"Casinha e cavalinho","Área Kids"],[33,"Festa em rosa e branco","Bubble Room"],[23,"Garra de pelúcias","Pelúcias"],[19,"Cavalinho de madeira","Área Kids"],[28,"Bolha com balões amarelos","Bubble Room"],[29,"Em família no inflável","Infláveis"],[4,"Brincando entre balões","Bubble Room"]];
const data=id=>photos.find(p=>p[0]===+id),src=id=>''+id+'.jpg',viewer=$('#viewer'),large=$('#large'),cover=$('#cover'),form=$('form');
let motion=localStorage.getItem('motion')!=='off'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
let group=photos,current=0,selected=+sessionStorage.getItem('mimari'),previous,lenis,mm;
function count(parent,n,total){$(parent+' .counter').innerHTML=String(n+1).padStart(2,'0')+'<i style="--percent:'+((n+1)/total*100)+'%"></i>'+String(total).padStart(2,'0')}
function changeImg(el,id){
el.src=src(id);el.alt=data(id)[1];
if(motion&&window.gsap)gsap.fromTo(el,{opacity:.55,scale:1.07},{opacity:1,scale:1,duration:.68,ease:'power2.out',overwrite:true})}
function controls(s,fn){$(s+' .back').onclick=()=>fn(-1);$(s+' .next').onclick=()=>fn(1);let start;const el=$(s+' img');el.ontouchstart=e=>start=e.touches[0];el.ontouchend=e=>{if(!start)return;const dx=e.changedTouches[0].clientX-start.clientX;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-start.clientY))fn(dx>0?-1:1)}}
controls('dialog',d=>show(current+d));
$('#menu').onclick=()=>{const open=$('nav').classList.toggle('open');$('#menu').setAttribute('aria-expanded',open);$('#menu').textContent=open?'×':'☰'};
$('nav').onclick=()=>{if($('nav').classList.contains('open'))$('#menu').click()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('nav').classList.contains('open'))$('#menu').click();if(viewer.open&&e.key.startsWith('Arrow'))show(current+(e.key==='ArrowRight'?1:-1))});
const grid=$('#grid'),rail=$('#rail');
let drag=null,blockClick=false;
const stride=()=>grid.firstElementChild.offsetWidth+parseFloat(getComputedStyle(grid).columnGap);
function updateRail(){
if(!grid.firstElementChild)return;
const max=grid.scrollWidth-grid.clientWidth;
rail.hidden=max<2;if(rail.hidden)return;
const visible=Math.max(1,Math.round(grid.clientWidth/stride()));
const first=Math.min(group.length-visible,Math.round(grid.scrollLeft/max*(group.length-visible))),last=first+visible;
$('#position').textContent=(first+1)+(last>first+1?'–'+last:'')+' / '+group.length;
$('.track i').style.width=100*grid.clientWidth/grid.scrollWidth+'%';
$('.track i').style.transform='translateX('+100*grid.scrollLeft/grid.clientWidth+'%)';
$('#rail .back').disabled=grid.scrollLeft<1;$('#rail .next').disabled=grid.scrollLeft>=max-1}
const gallery=$('#montagens'),stage=$('#galleryStage');
let travel=0,pin=0,expected=0,measureFrame=0;
const distanceX=()=>Math.max(0,grid.scrollWidth-grid.clientWidth);
const offsetY=()=>pin-gallery.getBoundingClientRect().top;
function followPage(){
 if(!travel||drag||coast||viewer.open)return;
 const progress=Math.min(1,Math.max(0,(offsetY()-pin)/(travel-2*pin)));
 const x=progress*distanceX();
 expected=x;
 if(Math.abs(grid.scrollLeft-x)>.55)grid.scrollLeft=x;
}
function followGallery(){
 if(!travel||viewer.open)return;
 const y=offsetY();
 if(y < -2||y>travel+2)return;
 const target=window.scrollY-y+pin+(travel-2*pin)*grid.scrollLeft/distanceX();
 expected=grid.scrollLeft;
 if(Math.abs(target-window.scrollY)<.8)return;
 if(lenis)lenis.scrollTo(target,{immediate:true,force:true});
 else window.scrollTo({top:target,behavior:'instant'});
}
function writeGallery(x){grid.scrollLeft=x;followGallery()}
function measureGallery(){
 const h=stage.offsetHeight;
 const next=motion&&h<=innerHeight+1&&distanceX()>2?Math.round(distanceX()*.8):0;
 pin=Math.max(0,Math.round((innerHeight-h)/2));
 travel=next?next+2*pin:0;
 gallery.style.setProperty('--pin',pin+'px');
 gallery.style.setProperty('--panel',h+'px');
 gallery.style.setProperty('--travel',travel+'px');
 gallery.classList.toggle('linked',travel>0);
 $('#rail span').textContent=travel?'Role para ver mais':'Arraste para explorar';
 followPage();updateRail();
}
function recalcGallery(){
 cancelAnimationFrame(measureFrame);
 measureFrame=requestAnimationFrame(()=>{measureGallery();window.ScrollTrigger?.refresh();followPage()})
}
window.addEventListener('scroll',followPage,{passive:true});
window.addEventListener('resize',recalcGallery);
new ResizeObserver(recalcGallery).observe(stage);
document.fonts.ready.then(recalcGallery);
let coast=0;
function stopCoast(){cancelAnimationFrame(coast);coast=0}
function moveTo(left,speed=0){
stopCoast();
const start=grid.scrollLeft;
const end=Math.max(0,Math.min(grid.scrollWidth-grid.clientWidth,left));
const distance=end-start;
if(!motion||Math.abs(distance)<2){writeGallery(end);return}
const t0=performance.now();
const duration=speed?Math.min(920,Math.max(230,3*Math.abs(distance/speed))):430;
function frame(now){
const p=Math.min(1,Math.max(0,(now-t0)/duration));
writeGallery(start+distance*(1-(1-p)**3));
if(p<1)coast=requestAnimationFrame(frame);else coast=0}
coast=requestAnimationFrame(frame)}
$('#rail .back').onclick=()=>moveTo((Math.ceil(grid.scrollLeft/stride()-.03)-1)*stride());
$('#rail .next').onclick=()=>moveTo((Math.floor(grid.scrollLeft/stride()+.03)+1)*stride());
grid.onscroll=()=>{updateRail();if(travel&&!drag&&!coast&&Math.abs(grid.scrollLeft-expected)>2)followGallery()};
new ResizeObserver(updateRail).observe(grid);
grid.addEventListener('wheel',stopCoast,{passive:true});
grid.ondragstart=e=>e.preventDefault();
grid.onpointerdown=e=>{
stopCoast();blockClick=false;
if(e.pointerType==='touch'||e.button!==0||!e.isPrimary)return;
drag={x:e.clientX,last:e.clientX,start:grid.scrollLeft,id:e.pointerId,time:e.timeStamp,v:0};
e.target.closest('button')?.setPointerCapture(e.pointerId)};
grid.onpointermove=e=>{
if(!drag||drag.id!==e.pointerId)return;
const dx=e.clientX-drag.x;
if(!blockClick&&Math.abs(dx)<4)return;
if(!blockClick){grid.classList.add('dragging');blockClick=true}
const dt=Math.max(5,e.timeStamp-drag.time);
const v=(drag.last-e.clientX)/dt;
drag.v=(dt>90?0:drag.v*.55)+v*.45;
drag.last=e.clientX;drag.time=e.timeStamp;
writeGallery(drag.start-dx)};
function release(e){
if(!drag||drag.id!==e.pointerId)return;
const state=drag;drag=null;
grid.classList.remove('dragging');
if(!blockClick)return;
const step=stride(),dist=state.x-state.last;
const v=e.type==='pointerup'&&e.timeStamp-state.time<90?Math.max(-4,Math.min(4,state.v)):0;
const here=grid.scrollLeft;
const projected=here+(motion?v*285:0);
let target=Math.round(projected/step)*step;
const max=grid.scrollWidth-grid.clientWidth;
if(projected>=max-step*.16)target=max;
else if(Math.abs(dist)>45&&Math.abs(target-state.start)<step*.25)target=state.start+Math.sign(dist)*step;
moveTo(target,v)}
grid.onpointerup=grid.onpointercancel=grid.onlostpointercapture=release;
grid.addEventListener('click',e=>{if(blockClick&&e.detail){e.stopPropagation();e.preventDefault()}blockClick=false},true);
grid.onkeydown=e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
e.preventDefault();const el=e.key==='ArrowRight'?e.target.nextElementSibling:e.target.previousElementSibling;
if(el){el.focus({preventScroll:true});moveTo([...grid.children].indexOf(el)*stride())}};
function render(){stopCoast();
const reset=travel&&offsetY()>0&&offsetY()<travel+1;
if(reset){const y=window.scrollY-offsetY();if(lenis)lenis.scrollTo(y,{immediate:true});else window.scrollTo(0,y)}
grid.innerHTML=group.map(([id,name])=>'<button data-id="'+id+'"><div><img loading="lazy" draggable="false" src="'+src(id)+'" alt="" width="600" height="500"></div><span class="rail-caption">'+name+'</span><span aria-hidden="true">↗</span></button>').join('');
grid.scrollLeft=0;measureGallery();
$$('#grid button').forEach((el,k)=>el.onclick=()=>openPhoto(k,el));
if(motion&&window.gsap)gsap.from($$('#grid button').slice(0,4),{opacity:0,y:14,duration:.37,stagger:.06});
window.ScrollTrigger?.refresh()}
function filter(key){group=key==='Tudo'?photos:photos.filter(p=>p[2]===key);$$('#filters button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===key));render()}
$('#filters').innerHTML=['Tudo','Infláveis','Bubble Room','Área Kids','Pelúcias','Carrinhos'].map(s=>'<button>'+s+'</button>').join('');
$$('#filters button').forEach(b=>b.onclick=()=>filter(b.textContent));$$('.band a').forEach(b=>b.onclick=()=>filter(b.dataset.filter));

filter('Tudo');
function transition(fn){if(motion&&document.startViewTransition)return document.startViewTransition(fn);fn()}
function show(k){current=(k+group.length)%group.length;const [id,name]=group[current];large.src=src(id);large.alt=name;$$('dialog .circle:not(#exit)').forEach(b=>b.disabled=group.length===1);$('#caption').textContent=name;count('dialog',current,group.length);$('#select').textContent=selected===id?'Ver meu orçamento':'Quero esta montagem'}
function openPhoto(k,el){previous=el;let origin=el.querySelector('img');if(origin)origin.style.viewTransitionName='active-photo';transition(()=>{if(origin)origin.style.viewTransitionName='';show(k);large.style.viewTransitionName='active-photo';viewer.showModal();lenis?.stop()})}
function closePhoto(){let origin=previous?.querySelector('img');const t=transition(()=>{large.style.viewTransitionName='';viewer.close();if(origin)origin.style.viewTransitionName='active-photo'});if(origin)(t?.finished||Promise.resolve()).then(()=>origin.style.viewTransitionName='')}
viewer.onclose=()=>{lenis?.start();if(!location.hash.endsWith('orcamento'))previous?.focus({preventScroll:true})};viewer.oncancel=e=>{e.preventDefault();closePhoto()};$('#exit').onclick=closePhoto;viewer.onclick=e=>{if(e.target===viewer&&(e.clientX<viewer.getBoundingClientRect().left||e.clientX>viewer.getBoundingClientRect().right||e.clientY<viewer.getBoundingClientRect().top||e.clientY>viewer.getBoundingClientRect().bottom))closePhoto()};
function choose(id){
selected=id;sessionStorage.setItem('mimari',id);form.elements.item.value=id?data(id)[1]:'';
$('#choice').innerHTML=id?'<img alt="" src="'+src(id)+'"><b>Foto '+String(id).padStart(2,'0')+'</b><button type="button" class="line">Remover</button>':'';
if(id)$('#choice button').onclick=()=>choose(0)}
if(data(selected))choose(selected);form.elements.item.oninput=()=>{if(selected){selected=0;sessionStorage.removeItem('mimari');$('#choice').innerHTML=''}};
$('#select').onclick=()=>{choose(group[current][0]);viewer.close();lenis?.start();location.hash='orcamento';form.scrollIntoView({behavior:motion?'smooth':'instant'});form.elements.dia.focus({preventScroll:true})};
$$('.swap').forEach(b=>{const orig=b.innerHTML;let flipped=false;b.onclick=()=>{if(b.dataset.start==='9'){const open=()=>{b.disabled=false;const oldGroup=group;group=photos;openPhoto(photos.findIndex(p=>p[0]===23),b);viewer.addEventListener('close',()=>group=oldGroup,{once:true})};if(motion&&window.gsap){b.disabled=true;gsap.to('.claw',{yPercent:105,duration:.42,yoyo:true,repeat:1,onComplete:open})}else open();return}flipped=!flipped;changeImg(b.closest('article').querySelector('img'),flipped?b.dataset.alt:b.dataset.start);b.innerHTML=flipped?'Voltar à montagem ←':orig}});
function message(){const {dia,local,item}=Object.fromEntries(new FormData(form));return 'Oi, Mimari! Queria um orçamento para uma festa'+(local.trim()?' em '+local.trim():'')+(dia?' no dia '+dia.split('-').reverse().join('/'):'')+'. '+(item.trim()?'Gostei de '+item.trim()+(selected?' (foto '+String(selected).padStart(2,'0')+' do site)':'')+'. ':'')+'Vocês têm disponibilidade? O que está incluído e quanto espaço preciso?'}
form.onsubmit=e=>{e.preventDefault();window.open('https://wa.me/5581989095936?text='+encodeURIComponent(message()),'_blank','noopener')};
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(message());$('#copy').textContent='Copiada!';setTimeout(()=>$('#copy').textContent='Copiar mensagem',1700)}catch{prompt('Copie a mensagem',message())}};
// Preserve the original spaces and accessible text while revealing each word.
function prepareText(el){
 if(el.querySelector('.r-word'))return;
 const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
 const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 for(const node of nodes){
  if(node.parentElement.closest('svg'))continue;
  const frag=document.createDocumentFragment();
  for(const piece of node.data.split(/(\s+)/)){
   if(!piece.trim()){frag.append(piece);continue}
   const word=document.createElement('span');word.className='r-word';
   word.textContent=piece;frag.append(word);
  }
  node.replaceWith(frag);
 }
}
$$('#passeio h2,#montagens h2,#contato h2,.contact h3,.contact p').forEach(prepareText);
function setup(){
recalcGallery();
document.body.classList.toggle('reduced',!motion);$('#motion').textContent=motion?'Reduzir animações':'Ativar animações';
if(!motion||!window.gsap||!window.ScrollTrigger)return;
gsap.registerPlugin(ScrollTrigger);
mm=gsap.matchMedia();
mm.add('all',()=>{
const welcome=$('#welcome');
const delay=welcome?.isConnected && scrollY<2 ? 1.22 : 0;
if(welcome){
 const finish=()=>welcome.remove();
 if(!delay)finish();
 else {
 const intro=gsap.timeline({onComplete:finish});
 intro.from('.dawn',{y:26,opacity:0,duration:.72,ease:'power3.out'},0)
 .from('.sketch path',{strokeDasharray:640,strokeDashoffset:640,stagger:.05,duration:.86,ease:'power2.out'},0)
 .from('.glints',{opacity:0,scale:.83,transformOrigin:'center',duration:.45},.46)
 .from('#welcome .brand',{y:10,opacity:0,duration:.46,ease:'power2.out'},.08)
 .from('#welcome small',{opacity:0,y:5,duration:.42},.29)
 .from('.horizon path',{y:48,stagger:.06,duration:.93,ease:'power3.out'},0)
 .from('.silk i',{scaleX:0,duration:1.12,ease:'power2.inOut'},.04)
 .to('.seal',{y:-22,opacity:0,duration:.33,ease:'power2.in'},1.16)
 .fromTo(welcome,{clipPath:'ellipse(125% 145% at 50% 0%)'},{clipPath:'ellipse(90% 0% at 50% 0%)',duration:.86,ease:'power3.inOut'},1.17);
 for(const ev of ['wheel','touchstart','pointerdown','keydown'])window.addEventListener(ev,finish,{once:true,passive:true});
 }}
gsap.from('h1>span,h1>em,.intro p,.intro .actions',{delay:delay+.13,y:26,stagger:.095,duration:.78,opacity:0,ease:'power3.out'});
gsap.from(cover,{delay,scale:1.045,duration:4.4,ease:'power2.out'});
gsap.from('#grid',{xPercent:4,autoAlpha:0,duration:.78,scrollTrigger:{trigger:'#grid',start:'top 94%',once:true}});
$$('#reviews article').forEach((a,k)=>{
gsap.from(a,{opacity:0,rotation:k%2?3:-3,scale:.97,y:32,duration:.7,ease:'power3.out',delay:(k%3)*.08,scrollTrigger:{trigger:a,start:'top 96%',once:true}});
gsap.from(a.querySelector('span'),{clipPath:'inset(0 100% 0 0)',duration:.7,delay:.34,scrollTrigger:{trigger:a,start:'top 96%',once:true}})});
gsap.from('.family-head h2>span',{opacity:0,yPercent:55,clipPath:'inset(0 0 100% 0)',duration:.78,stagger:.13,ease:'power3.out',clearProps:'clipPath,transform,opacity',scrollTrigger:{trigger:'.family-head',start:'top 91%',once:true}});
gsap.from('.family-head path',{strokeDasharray:760,strokeDashoffset:760,delay:.45,duration:.86,ease:'power2.out',scrollTrigger:{trigger:'.family-head',start:'top 91%',once:true}});
gsap.from('form label',{opacity:0,y:12,stagger:.09,duration:.55,scrollTrigger:{trigger:'form',start:'top 80%',once:true}});
gsap.to('.hero .intro',{yPercent:-12,scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:.5}});
const revealText=el=>{
 const words=[...el.querySelectorAll('.r-word')];
 const parts=words.length?words:[el];
 gsap.from(parts,{opacity:0,y:words.length?'0.5em':18,duration:.59,ease:'power3.out',stagger:Math.min(.055,.38/parts.length),clearProps:'transform,opacity',scrollTrigger:{trigger:el,start:'top 94%',once:true}});
};
$$('#passeio h2,#montagens h2,#contato h2,.contact h3,.contact p,.score,.band a,#filters button,.rail-caption').forEach(revealText);
gsap.from('.contact iframe',{opacity:0,y:24,duration:.68,scrollTrigger:{trigger:'.contact iframe',start:'top 95%',once:true}});
});
mm.add('(pointer:fine)',()=>{if(!window.Lenis)return;lenis=new Lenis({lerp:.105,anchors:true,autoRaf:false});const tick=t=>lenis?.raf(t*1000);lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(tick);return()=>{gsap.ticker.remove(tick);lenis.destroy();lenis=null}});
mm.add('(min-width:901px) and (min-height:580px) and (pointer:fine)',()=>{
gsap.fromTo('.story article:first-child .photo',{clipPath:'circle(33% at 50% 50%)'},{clipPath:'circle(74% at 50% 50%)',scrollTrigger:{trigger:'.story',start:'top 90%',end:'top 16%',scrub:.55}});
const block=$('.story'),cards=$$('.story article');block.classList.add('pinned');
const tl=gsap.timeline({scrollTrigger:{trigger:block,pin:true,start:'top 14%',end:'+=160%',scrub:.6,invalidateOnRefresh:true}});
cards.forEach((a,k)=>{if(k){tl.to(cards[k-1],{autoAlpha:0,y:-25,duration:.28},k-.24).fromTo(a,{autoAlpha:0,y:24},{autoAlpha:1,y:0,duration:.3},k-.08)}
if(k)tl.fromTo(a.querySelectorAll('h3,p,.swap'),{opacity:0,y:24},{opacity:1,y:0,stagger:.08,duration:.26,ease:'power2.out'},k);
tl.fromTo(a.querySelector('img'),{scale:1.1},{scale:1,duration:.87,ease:'none'},k)});
return()=>block.classList.remove('pinned')});
mm.add('(max-width:900px), (max-height:579px), (pointer:coarse)',()=>{$$('.story article').forEach(a=>gsap.from(a.querySelectorAll('h3,p,.swap'),{opacity:0,y:20,duration:.62,stagger:.11,scrollTrigger:{trigger:a.querySelector('h3'),start:'top 95%',once:true}}))});
document.fonts.ready.then(()=>ScrollTrigger.refresh())}
$('#motion').onclick=()=>{motion=!motion;localStorage.setItem('motion',motion?'on':'off');mm?.revert();setup()};setup();
setTimeout(()=>$("#welcome")?.remove(),2650);
window.addEventListener('load',()=>window.ScrollTrigger?.refresh())
