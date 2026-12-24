const $=q=>document.querySelector(q), page=$('#page'),openGift=$('#openGift'), entry=$('#link'),note=$('#note')
let pages=[],pos=0,x=null
const id='darcek-2026-v1'
function read(s){try{return localStorage.getItem(id+s)}catch{return null}}
function save(s,v){try{localStorage.setItem(id+s,v)}catch{}}
function show(i){
 if(!pages.length)return
 pos=Math.max(0,Math.min(pages.length-1,i))
 page.src='data:image/jpeg;base64,'+pages[pos]
 page.alt='Strana '+(pos+1)
 $('#prev').disabled=!pos
 $('#next').disabled=pos===pages.length-1
 $('#count').textContent=(pos+1)+' / '+pages.length
 save('page',pos)
}
function begin(){
 $('#start').hidden=true
 page.hidden=$('nav').hidden=false
 show(Number(read('page'))||0)
}
async function unlock(k,go=false){
 openGift.hidden=true
 try{
 if(!/^[A-Za-z0-9_-]{43}$/.test(k))throw Error()
 const secret=Uint8Array.from(atob(k.replaceAll('-','+').replaceAll('_','/')+'='),c=>c.charCodeAt(0))
 const key=await crypto.subtle.importKey('raw',secret,'AES-GCM',false,['decrypt'])
 const res=await fetch('gift.bin')
 const data=new Uint8Array(await res.arrayBuffer())
 const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},key,data.slice(12))
 pages=JSON.parse(new TextDecoder().decode(raw))
 save('key',k);entry.value='';entry.hidden=true
 note.textContent='Pre moju Maťu. S láskou, Viktor.'
 openGift.textContent=Number(read('page'))?'Pokračovať v čítaní':'Rozbaliť darček'
 if(go)begin()
 }catch{
 note.textContent=k?'Darček sa nepodarilo otvoriť. Skontroluj pripojenie a vlož pôvodný odkaz.':'Vlož odkaz z vianočného priania aj s časťou za znakom #.'
 entry.hidden=false
 }finally{openGift.hidden=false}
}
openGift.onclick=()=>pages.length?begin():unlock(entry.value.trim().split('#').pop(),true)
$('#prev').onclick=()=>show(pos-1);$('#next').onclick=()=>show(pos+1);$('#count').onclick=()=>show(0)
window.onkeydown=e=>{if(!page.hidden && ['ArrowLeft','ArrowRight'].includes(e.key))show(pos+(e.key==='ArrowRight'?1:-1))}
page.ontouchstart=e=>x=e.touches.length===1?e.touches[0].clientX:null
page.ontouchend=e=>{if(x!==null && (window.visualViewport?.scale||1)<=1.01){let dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>45)show(pos+(dx<0?1:-1))}x=null}
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>$('#status').textContent='Pripravené aj na čítanie bez internetu').catch(()=>{})
unlock(location.hash.slice(1)||read('key')||'')
