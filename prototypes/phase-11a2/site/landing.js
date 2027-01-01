const $=s=>document.querySelector(s),id=+document.body.dataset.id,media=(id===0?[0,1,2]:id===1?[7,6,8]:[4,3,5]).map(x=>'low'+x+'.webp'),name=['Mira Vale','Maison / 04','Line of Sight'][id]
let n=0,dark=id===2,engine,busy=false,day=id===1
const less=matchMedia('(prefers-reduced-motion: reduce)').matches
const study=id===1&&new URLSearchParams(location.search).get('study')==='1'
const studio='../../../apps/product/?study=1'
if(study){
 document.querySelectorAll('a[href^="studio.html"]').forEach(a=>{
 const href=a.getAttribute('href'),path=new URL(href,location.href)
 a.href=studio+(path.searchParams.has("t")?"#Edition"+path.searchParams.get("t"):path.hash==="#Join"?"#Start":path.hash||"#Home")
 })
 document.querySelectorAll('.word').forEach(a=>a.href='#')
 const back=document.querySelector('footer a[href="./"]')
 back.href=studio+'#Discover';back.textContent="Explore all 12 templates"
 document.querySelector('header nav a:nth-child(2)').href=studio+'#Discover'
 document.querySelector('#demo p').textContent='Try the fashion study here. Continue to start an unpublished portfolio with Mira Vale’s sample paintings. This preview uses separate artwork.'
 document.querySelector('#enter').textContent='Start with sample paintings ↗'
}
function draw(){
 $('#folio').innerHTML='<article class="'+(dark?'ink':'')+'"><b>'+name+'</b><small>SELECTED WORKS　 /　0'+(n+1)+'</small><div>'+[0,1,2].map(j=>'<img loading="lazy" alt="Work '+((n+j)%3+1)+'" src="'+media[(n+j)%3]+'">').join('')+'</div></article>'
 $('#enter').href=study?studio+'#Start':'studio.html?s='+id+'&n='+n+'&dark='+Number(dark)
}
draw()
async function load(){
 if(busy)return
 if(engine){engine.dispose();engine=null;$('#play').textContent='▶ Enable 3D';return}
 busy=true;$('#play').textContent='Loading…'
 try{
 const {construct}=await import('./objects.js')
 engine=await construct($('.object'),id,day,(a,j)=>a==='run'||a==='frame'&&!j?run():swap(j||1),n)
 $('#play').textContent='Still mode';$('#note').textContent=['Try the dial, cyan power key or glass.','Tap the sheet or orange key to print.','Choose a frame to lead the sequence.'][id]
 }catch{ $('.object canvas')?.remove();$('#note').textContent='Still mode · send the brief to continue.';$('#play').textContent='Retry 3D'}
 busy=false
}
$('#play').onclick=load
$('#tone').ariaLabel='Change lighting'
$('#tone').onclick=async()=>{if(busy)return;day=!day;document.body.classList.toggle('day');document.body.classList.toggle('dark');let p=$('.object img');p.removeAttribute('srcset');p.src='renders/0'+(id+1)+(day?'d':'n')+'.webp';if(engine){await load();load()}}
function swap(k){
 if(busy)return;n=(n+k+3)%3;draw()
 if(engine){busy=true;engine.play(n,()=>busy=false)}
 else $('#demo').scrollIntoView()
}
$('#next').onclick=()=>swap(1)
function run(){
 if(busy)return
 const v=$('.prompt input').value.toLowerCase()
 if(!/photo|paint|portfolio|home|fashion|website|image|dark/.test(v)){$('#note').textContent='Try “Create my portfolio”';return}
 if(v.includes('dark'))dark=true
 if(study&&v.includes('paint')){location.href=studio+'#Start';return}
 if(id!==0&&v.includes('paint')){location.href='studio.html?s=0';return}
 const finish=()=>{draw();busy=false;$('#demo').scrollIntoView({behavior:less?'instant':'smooth'})}
 if(engine){busy=true;engine.play(n,finish)}else finish()
}
$('.prompt form').onsubmit=e=>{e.preventDefault();run()}
$('#swap').onclick=()=>{n=(n+1)%3;draw()}
$('#bg').onclick=()=>{dark=!dark;draw()}
$('#demo form').onsubmit=e=>{e.preventDefault();let s=$('#demo input').value.toLowerCase()
 if(!/light|dark|first|cover/.test(s)){$('#reply').textContent='Which change? Try “Swap cover”.';return}
 if(/light|dark/.test(s))dark=s.includes('dark')
 if(/first|cover/.test(s))n=(n+1)%3
 draw();$('#reply').textContent='Updated this preview only.'}
if(!less)addEventListener('scroll',()=>{let z=Math.min(1,scrollY/innerHeight*1.65);if(scrollY<innerHeight){engine?.inspect(z);$('.object').style.transform='translateY('+z*13+'%) scale('+(1+z*.12)+')';$('#folio').style.transform='scale(' +(.84+z*.16)+')'}})
performance.mark('ready')
