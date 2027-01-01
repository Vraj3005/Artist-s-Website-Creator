const theme=['Quiet Wall','Folio No. 1','Afterlight','Cut & Sew','Sequence','Storyboard','Type Specimen','Plan & Section','Plinth','Pixel Field','Loop Study','Room Guide']
const B=(t,a,v='',cl='')=>`<button class="${cl}" data-a="${a}" data-v="${v}">${t}</button>`
const title=i=>works[i].title
const base=()=>({style:0,bg:'#fffef9',font:'N',hero:10,second:0,spacing:24,bio:'Paintings on light and distance.',group:[],event:'',note:'',added:false,caption:'',heading:'Mira Vale',created:false})
function site(v){
const i=v.style,order=[...new Set([v.hero,v.second,12,13,1,2,14,16,8,6,18,11,3,5,4,7,9,15,17,19,...works.map((_,i)=>i)])]
const pic=(x,n)=>B(im(x)+`<small>${String(n+1).padStart(2,'0')}　${x===10&&v.caption?v.caption:title(x)} · ${works[x].year}</small>`,'inspect',x,'piece')
const a=order.map(pic)
const selected=i===10||i===2||i===8
return `<div class="paper"><article class="t${i}" style="--paper:${v.bg};--font:${v.font};--gap:${v.spacing}px"><nav><strong>${v.heading}</strong>${B('Works','jump','pieces')}${B('About','jump','about')}${B('Contact','jump','contact')}</nav>
${i===1?'<h1>Selected<br><i>works.</i></h1>':i===3?'<h1>Collection / 01</h1>':i===6?'<h1>LIGHT<br>STUDIES</h1>':i===7?'<p>01　/　Landscapes　　　　 Project index</p>':i===11?'<h1>Room I　·　Distance</h1>':i===10?'<h1>Still frames</h1>':''}
${selected?`<div class="strip">${B('← Previous','slide',-1)} ${slide+1} / ${a.length} ${B('Next →','slide',1)}</div>`:''}
<div id="pieces" class="pieces">${selected?a[slide%a.length]+a.filter((x,j)=>j!==slide%a.length).join(''):a.join('')}</div>
${v.event?'<h2>'+v.event+'</h2>':''}
${v.group.length?'<h2>December 2026</h2><div class="six">'+v.group.map(pic).join('')+'</div>':''}
<footer id="about"><h2>About</h2>${v.bio}<p>${v.note}</p><p id="contact">Studio enquiries · mira@example.invalid</p></footer></article></div>`
}
function options(xs,current){return xs.map((x,i)=>`<option value="${i}" ${i===current?'selected':''}>${x}</option>`).join('')}
const $=q=>document.querySelector(q),dlg=$('dialog'),params=new URLSearchParams(location.search)
const works=await fetch('works.json').then(r=>r.json())
let localArt=[],slide=0,screen,rev=0,undo=[],redo=[],plan=null,live=null,approval=null,paired=false,grant=false,activity=[],historyLog=[],upload=[],mobile=false,own=true,selected=10,prevStyle=0,view=0,compare=-1,mode='',seq=0
const seed=Number(params.get('s'))||0
let draft={...base(),style:seed,fx:'None',amount:50,desktop:false}
if(params.has('s')){
 let order=seed===0?[10,12,16]:seed===1?[4,3,5]:[1,0,2]
 if(seed){draft.heading=seed===1?'Maison / 04':'Line of Sight';works.splice(0,3,...order.map((n,i)=>({id:'F'+i,title:'Study '+(i+1),source:n,file:'media/'+n+'.webp',alt:'Editorial study '+(i+1),credits:'Synthetic',year:2026})));order=[0,1,2]}
 draft.hero=order[+params.get('n')||0];draft.bg=params.get('dark')==='1'?'#242625':'#fffef9'
}
let frozen=JSON.stringify(works)
const im=i=>'<img loading="lazy" alt="'+works[i].alt+'" src="'+(localArt[i]||works[i].file||'art/'+works[i].source+'.jpg')+'">'
const pages=['Studio','Artwork','Collections','Templates','Effects','History','WhatsApp','Connections','Settings','Inbox','Analytics','Join']
const names=['Quiet Wall','Folio No. 1','Afterlight','Cut & Sew','Sequence','Storyboard','Type Specimen','Plan & Section','Plinth','Pixel Field','Loop Study','Room Guide']
const tags=['Painters Fine artists Minimal Gallery','Illustrators Graphic designers Editorial Magazine','Photographers Cinematic Photography Full-screen','Fashion designers Luxury Editorial','Photographers Horizontal scrolling Photography','Illustrators Grid','Graphic designers Brutalist','Architects Interior designers Minimal','Sculptors 3D artists Gallery Luxury','Digital artists Experimental Masonry','Motion designers Interactive Cinematic','Other creative professionals Exhibition Spatial']
const layouts=['Gallery','Asymmetric','Full-screen','Diptych','Horizontal scrolling','Grid','Type','Index','Object','Mosaic','Frames','Exhibition']
const folders=['All professions','Painters','Fine artists','Illustrators','Photographers','Fashion designers','Graphic designers','Digital artists','Architects','Interior designers','Sculptors','3D artists','Motion designers','Other creative professionals']
let copies=[],saved=[],recent=[],keys=[0,0,0,0,0],query=''
try{[saved,recent]=JSON.parse(localStorage.editions||'[[],[]]')}catch{}
const remember=()=>{try{localStorage.editions=JSON.stringify([saved.filter(i=>i<12),recent.filter(i=>i<12)])}catch{}}
const fx=['None','Float','Develop','Print','Turn','Spotlight']
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function art(v){
 if(v.fx!=='None'&&!$('#'+v.fx)){let l=document.createElement('link');l.rel='stylesheet';l.id=v.fx;l.href=v.fx+'.css';document.head.append(l)}
 return '<div class="mount '+(v.desktop?'desktop ':'')+v.fx+'" style="--a:'+v.amount+'">'+site(v)+'</div>'
}
const button=(t,a,v='')=>B(t,a,v,'solid')
function delta(a,b){return Object.keys(b).filter(k=>JSON.stringify(a?.[k])!==JSON.stringify(b[k])).map(k=>k+' → '+(k==='style'?names[b[k]]:k==='hero'?title(b[k]):k==='group'?b[k].length+' works':b[k])).join(' · ')||'No changes'}
function save(v){if(JSON.stringify(v)===JSON.stringify(draft))return;undo.push(draft);redo=[];if(v.style!==draft.style)prevStyle=draft.style;draft=v;rev++;historyLog.push('r'+rev+' · '+delta(undo.at(-1),draft));approval=null}
function proposal(p){plan={...draft,...plan,...p};approval=null;msg='Review '+delta(draft,plan)}
let msg='Tell me what you’d like to show.',chat=[],look=false
const examples=['Create a website for my paintings','Use the second template','Make the background darker','Add these five artworks to a new collection','Put this painting on my homepage','Change my portfolio to a photography website','Show me another design','Undo the previous change','Publish my website']
function speak(s){
 if(screen==='WhatsApp'&&!paired)return
 chat.push(s);let t=s.trim().toLowerCase(),p=plan||draft
 if(t==='yes, publish'){release(approval?.id);return}
 if(t.includes('publish')){review();return}
 if(t.includes('undo')||t.includes('redo')){move(t.includes('undo'));return}
 if(t.includes('second'))proposal({style:1})
 else if(t.includes('photo'))proposal({style:2,hero:16,bg:'#242625'})
 else if(t.includes('another'))proposal({style:(p.style+1)%12})
 else if(t.includes('dark'))proposal({bg:'#242625'})
 else if(/light|previous background/.test(t))proposal({bg:t.includes('previous')?draft.bg:'#fffef9'})
 else if(t.includes('collection'))proposal({group:upload.length===5?upload:[0,1,2,3,4]})
 else if(t.includes('homepage'))proposal({hero:selected})
 else if(t.includes('paint'))proposal({style:0,hero:10,note:'Selected paintings'})
 else {approval=null;msg='Which part should change? Choose a sample instruction.'}
 chat.push(msg);render()
}
function move(back){let list=back?undo:redo;approval=plan=null;if(list.length){(back?redo:undo).push(draft);draft=list.pop();rev++;msg='Draft r'+rev+' restored';historyLog.push(msg)}else msg='No earlier action in this direction.';render()}
function review(){
 if(plan){msg='Apply or reject the proposal first.'}
 else{approval={id:++seq,rev,screen,until:Date.now()+120000};msg='Review r'+rev+' · '+(live?delta(live,draft):'First release · '+names[draft.style]+' · '+title(draft.hero)+', '+works.length+' works, collection '+draft.group.length+', '+draft.bg)}
 render()
}
function release(n){
 if(approval&&approval.id===n&&approval.rev===rev&&approval.screen===screen&&Date.now()<approval.until&&(screen!=='WhatsApp'||paired)&&!plan){live=draft;msg='Simulation receipt · r'+rev+' published';historyLog.push(msg)}else msg='Invalid or expired review. Nothing published.'
 approval=null;render()
}
function controls(){
 if(screen==='WhatsApp'&&!paired)return '<h2>Pair phone</h2><p>Match 48 26 in the signed-in owner session. Grant review and ordinary release approval.</p>'+button('Verify as owner · demo','pair')
 return `<small>${screen==='WhatsApp'?'WHATSAPP · LINKED':'MIRA VALE / STUDIO'}</small><h2>${screen==='WhatsApp'?'From your phone':'What’s next?'}</h2>
 ${chat.length?'<details><summary>Conversation</summary>'+chat.map(x=>'<p>'+esc(x)+'</p>').join('')+'</details>':''}
 <p role="status">${esc(msg)}</p>
 ${upload.length?'<div class="row">'+upload.map(im).join('')+'</div>':''}
 ${plan?button('Apply to draft','apply')+B('Correct ground','correct')+B('Reject','reject')+B('Compare','compare'):''}
 ${approval?button(screen==='WhatsApp'?'Yes, publish':'Confirm simulation','confirm',approval.id)+B('Cancel','reject')+B('Expire','expire'):''}
 <form data-review="${approval?.id||0}"><textarea aria-label="Request" placeholder="Describe your website…" maxlength="320"></textarea><button aria-label="Send">↑</button></form>
 ${B('+ Image','image')+B('Voice sample','voice')+B('Attach five','five')}
 <select aria-label="Try a command" id="cmd"><option value="-1">Try a command…</option>${options(examples,-1)}</select>
 ${B('Undo','undo')+B('Redo','redo')+B('Publish','publish')+B('Live','live')}
 ${screen==='WhatsApp'?B('Unlink','pair'):'<hr><small>MANUAL EDIT</small><p>'+B('Ground','ground')+B('Type','type')+B('Spacing','gap')+B('Cover','image')+'</p>'}`
}
function library(){
 const choices=[folders,['Category','Minimal','Editorial','Luxury','Brutalist','Cinematic','Photography','Experimental','Interactive','Magazine','Exhibition','Spatial'],['Layout',...layouts],['Color','Light','Dark'],['Style','Minimal','Immersive']]
 return '<h2>Choose a setting.</h2><input id="search" placeholder="Search templates…" aria-label="Search" value="'+esc(query)+'">'+choices.map((a,i)=>'<select data-key="'+i+'" aria-label="'+a[0]+'">'+options(a,keys[i])+'</select>').join('')+B('Favorites','mode','fav')+B('Recent','mode','recent')+B('All','mode','')+B('Restore previous','restore')+B('17 object studies','archive')+'<div id="cards"></div>'
}
function cards(){
 let a=mode==='fav'?saved:mode==='recent'?recent:names.map((_,i)=>i)
 $('#cards').innerHTML=a.map(j=>{
 let i=copies[j]??j,t=tags[i]
 if(![names[j],t,layouts[i]].join(' ').toLowerCase().includes(query.toLowerCase())||keys[0]&&!t.includes(folders[keys[0]])||keys[1]&&!t.includes(['','Minimal','Editorial','Luxury','Brutalist','Cinematic','Photography','Experimental','Interactive','Magazine','Exhibition','Spatial'][keys[1]])||keys[2]&&keys[2]!==i+1||keys[3]&&keys[3]!==([2,9,10].includes(i)?2:1)||keys[4]&&!(keys[4]===1?[0,7]:[2,4,8,10,11]).includes(i))return ''
 return '<div>'+B('<img loading="lazy" src="edition'+i+'.webp" alt="">'+names[j],'preview',j)+B(saved.includes(j)?'♥':'♡','fav',j)+B('Compare','pick',j)+B('Duplicate','copy',j)+'</div>'
 }).join('')||'<p>No matching editions. Try All.</p>'
}
function dialog(html){dlg.innerHTML=B('Close ×','close')+html;if(!dlg.open)dlg.showModal()}
function preview(){
 let draw=i=>art({...draft,style:copies[i]??i,hero:own?draft.hero:[10,0,16,1,13,2,7,8,6,4,14,9][(copies[i]??i)%12]})
 dialog('<label>Try local artwork <input type="file" accept="image/jpeg,image/png,image/webp" id="files" multiple></label>'+B('Clear local preview','removeLocal')+B(mobile?'Desktop':'Mobile','phone')+B(own?'Show sample cover':'Use my artwork','own')+button('Apply '+names[view],'use',view)+B('Compare with next','versus')+'<label> Compare with <select id="other"><option value="-1">Single view</option>'+names.map((n,k)=>k===view?'':'<option value="'+k+'" '+(compare===k?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>'+'<div class="proof '+(mobile?'compact':'')+'">'+draw(view)+(compare>=0?draw(compare):'')+'</div>')
}
function render(){if(JSON.stringify(works)!==frozen)throw Error("Artwork mutated");
 const WA=screen==='WhatsApp',v=plan||draft
 const cover=()=>'<div class="canvas"><small>'+ (plan?'PROPOSED':'DRAFT')+'　/　'+names[v.style]+'</small>'+art(v)+'</div>'
 const panes={
 Join:button('Continue with Google · simulation','join')+B('Recover account','recover'),
 Settings:'<p>Website · Mira Vale</p><p>Domains · mira.example — unverified</p><p>Billing · private trial example. No charges.</p><p>Account · Google preferred. Verify a backup address.</p>'+B('Remove phone','unlink'),
 Connections:'<p>Sedani assistant · direct operations, optional internal MCP.</p><p>External MCP · published title only</p>'+B(grant?'Revoke':'Grant read','grant')+(grant?B('Read title','read'):'')+B('Third-party folder · sample','image')+'<p>'+activity.join('<br>')+'</p>',
 Analytics:'<p>Draft actions · '+rev+'</p><p>Release status · '+(live?'Simulated live':'Private')+'</p><p>Visitor data off. Staff view planned separately for monitoring, error tracking and queue alerts.</p>',
 Inbox:'<p>No inquiries yet. A contact request would appear here privately.</p>',
 History:historyLog.join('<br>')+B('Undo','undo')+B('Redo','redo'),
 Collections:'<p>New selection · '+draft.group.length+' works</p><div class="row">'+draft.group.map(im).join('')+'</div>'+B('Create with five','collect')
 }
 let content
 if(screen==='Templates')content=library()
 else if(WA&&!paired)content=controls()
 else if(screen==='Studio'||WA)content='<div class="desk"><aside>'+controls()+'</aside>'+cover()+'</div>'
 else if(screen==='Effects')content='<div class="desk"><aside><h2>Motion</h2><select id="effect" aria-label="Effect">'+options(fx,draft.fx?fx.indexOf(draft.fx):0)+'</select><label>Intensity<input type="range" min="1" max="100" value="'+draft.amount+'" id="amount"></label><label><input type="checkbox" id="desktop" '+(draft.desktop?'checked':'')+'> Disable on mobile</label>'+B('Reset presentation','clear')+'</aside>'+cover()+'</div>'
 else if(screen==='Artwork')content='<h2>Artwork</h2><p>Choose the opening work</p><div id="cards">'+works.map((x,i)=>B(im(i)+x.title,'cover',i)).join('')+'</div>'
 else content='<h2>'+screen+'</h2><p>'+panes[screen]+'</p>'
 $('main').innerHTML='<header><a class="word" href="./">SEDANI</a><small>r'+rev+' / SCRIPTED</small>'+B('Review','publish')+'</header><nav>'+pages.map(x=>B(x,'page',x,screen===x?'sel':'')).join('')+'</nav><section class="area">'+content+'</section>'
 if(screen==='Templates')cards()
 $('.sel')?.scrollIntoView({block:'nearest',inline:'center'})
}
function page(p){
 screen=pages.includes(p)?p:'Studio';approval=null;dlg.close();render();scrollTo(0,0)
}
document.onclick=e=>{
 const t=e.target.closest('[data-a]');if(!t)return
 const a=t.dataset.a,s=t.dataset.v,i=+s
 if(a==='archive'){
 dialog('<h2>Working Objects</h2><p>Historical studies · loading…</p>')
 const anchor=dlg.querySelector('p')
 fetch('archive/studies.json').then(x=>x.json()).then(items=>{
 if(!anchor.isConnected)return
 anchor.outerHTML='<p>17 design studies from the archive. Select a study to enlarge its original composition.</p><div class="studies">'+items.map(([name,type,note],j)=>'<details><summary><img loading="lazy" alt="" src="archive/'+(j+1)+'.webp"><strong>'+esc(name)+'</strong></summary><p>'+esc(note)+'</p><small>'+esc(type)+'</small></details>').join('')+'</div>'
 }).catch(()=>anchor.textContent='Archive unavailable. Reopen to retry.')
 return
 }
 if(a==='page')return page(s)
 if(a==='removeLocal'){localArt.forEach(u=>URL.revokeObjectURL(u));localArt=[];return preview()}
 if(a==='close'){localArt.forEach(u=>URL.revokeObjectURL(u));localArt=[];return dlg.close()}
 if(a==='jump')return t.closest('article').querySelector('#'+s).scrollIntoView()
 if(a==='slide'){const g=t.closest('article').querySelector('.pieces');if(i>0)g.append(g.firstElementChild);else g.prepend(g.lastElementChild);slide=(slide+i+20)%20;t.parentElement.childNodes[1].textContent=' '+(slide+1)+' / 20 ';return}
 if(a==='inspect')return dialog(im(i)+'<p>'+title(i)+' · '+works[i].credits+'</p>')
 if(a==='preview'||a==='pick'){
 if(a==='preview'){view=i;compare=-1}else{view=i;compare=(copies[i]??i)===draft.style?(i+1)%12:draft.style}
 recent=[i,...recent.filter(x=>x!==i)];remember();return preview()}
 if(a==='phone'||a==='own'||a==='versus'){if(a==='phone')mobile=!mobile;if(a==='own')own=!own;if(a==='versus')compare=(view+1)%12;return preview()}
 if(a==='fav'){saved=saved.includes(i)?saved.filter(x=>x!==i):[...saved,i];remember();return cards()}
 if(a==='copy'){copies[names.length]=copies[i]??i;names.push(names[i]+' copy');mode='';return cards()}
 if(a==='mode'){mode=s;keys.fill(0);query=''}
 if(a==='join')return page('Studio')
 if(a==='recover')return dialog('Verify an independent recovery address and second factor.')
 if(a==='use'||a==='restore'){localArt.forEach(u=>URL.revokeObjectURL(u));localArt=[];if(plan)return dialog('Resolve the pending Studio proposal first.');save({...draft,style:a==='restore'?prevStyle:(copies[i]??i)});msg='Template applied. Artwork preserved.';return page('Studio')}
 if(a==='pair'||a==='unlink'){paired=a==='pair'&&!paired;plan=null;approval=null;msg=paired?'Phone paired.':'Phone revoked.'}
 if(a==='publish'){if(screen==='WhatsApp'&&!paired)return;if(screen!=='WhatsApp')screen='Studio';return review()}
 if(a==='confirm')return release(i)
 if(a==='expire'){approval.until=0;msg='Expired. Request a new review.'}
 if(a==='undo'||a==='redo')return move(a==='undo')
 if(a==='reject'){approval=plan=null;msg='Cancelled.'}
 if(a==='apply'&&plan){save(plan);plan=null;msg='Saved r'+rev+' · live unchanged.'}
 if(a==='compare')return dialog('<div class="proof">'+art(draft)+art(plan)+'</div>')
 if(a==='image')return dialog('<p>Attach sample · choose a cover</p><div class="row">'+[0,1,2,10,12].map(j=>B(im(j),'cover',j)).join('')+'</div>')
 if(a==='cover'){selected=i;upload=[i];proposal({hero:i});return page(screen==='WhatsApp'?screen:'Studio')}
 if(a==='collect'){proposal({group:[0,1,2,3,4]});return page('Studio')}
 if(a==='five'){upload=[0,1,2,3,4];msg='Five attached. Ask to create a collection.'}
 if(a==='voice'){$('textarea').value='Make the background darker';$('textarea').focus();return}
 if(a==='ground')proposal({bg:(plan||draft).bg==='#242625'?'#fffef9':'#242625'})
 if(a==='correct')proposal({bg:draft.bg})
 if(a==='type')proposal({font:(plan||draft).font==='N'?'Inter':'N'})
 if(a==='gap')proposal({spacing:(plan||draft).spacing===24?45:24})
 if(a==='clear'){if(plan)return dialog('Resolve the proposal first.');save({...draft,fx:'None',amount:50,desktop:false})}
 if(a==='grant'){grant=!grant;activity.unshift(grant?'Reader connected':'Revoked')}
 if(a==='read'&&grant)activity.unshift(live?live.heading:'No public title')
 if(a==='live')return dialog(live?art(live):'Nothing published.')
 render()
}
document.onchange=e=>{
 let t=e.target,i=+t.value
 if(t.id==='other'){compare=i;preview();$('#other').focus();return}
 if(t.id==='files'){
 let files=[...t.files].filter(f=>['image/jpeg','image/png','image/webp'].includes(f.type)&&f.size<1e7).slice(0,20)
 localArt.forEach(u=>URL.revokeObjectURL(u));localArt=[];own=true
 ;[draft.hero,...works.map((_,i)=>i).filter(i=>i!==draft.hero)].slice(0,files.length).forEach((id,k)=>localArt[id]=URL.createObjectURL(files[k]))
 return preview()}
 if(t.dataset.key){keys[+t.dataset.key]=i;return cards()}
 if(t.id==='cmd'&&i>=0)return speak(examples[i])
 if(['desktop','effect','amount'].includes(t.id)){if(plan){render();return dialog('Resolve the proposal first.')}save({...draft,[t.id==='effect'?'fx':t.id]:t.id==='effect'?fx[i]:t.id==='amount'?i:t.checked});render()}
}
document.oninput=e=>{if(e.target.id==='search'){query=e.target.value.toLowerCase();cards()}}
document.onsubmit=e=>{e.preventDefault();let s=$('textarea').value.trim();if(s.toLowerCase()==='yes, publish')return release(+e.target.dataset.review);speak(s)}
document.onkeydown=e=>{if(e.target.tagName==='TEXTAREA'&&e.key==='Enter'&&!e.shiftKey){e.preventDefault();e.target.form.requestSubmit()}}
dlg.addEventListener('cancel',()=>{localArt.forEach(u=>URL.revokeObjectURL(u));localArt=[]});page(location.hash.slice(1))
if(params.has('t')){view=+params.get('t');if(names[view])preview()}
