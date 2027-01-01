import {browser,base} from './helper.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const b=await browser(),rows=[]
try{for(let i=0;i<3;i++){
let p=await b.newPage({hasTouch:true}),errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.addInitScript(()=>{window.cls=0;new PerformanceObserver(l=>l.getEntries().forEach(e=>window.lcp=e.startTime)).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)window.cls+=e.value})).observe({type:'layout-shift',buffered:true})})
for(let [width,height] of [[1440,900],[320,710],[390,844],[768,1024],[1024,768],[1920,1080]]){
await p.setViewportSize({width,height});await p.goto(base+'abc'[i]+'.html');await p.evaluate(async()=>{await document.fonts.ready;await document.querySelector('.object img').decode()});await p.waitForTimeout(350)
const row=await p.evaluate(()=>({width:innerWidth,overflow:document.body.scrollWidth-innerWidth,bytes:performance.getEntriesByType('resource').reduce((s,e)=>s+e.transferSize,performance.getEntriesByType('navigation')[0].transferSize),ready:performance.getEntriesByName('ready')[0]?.startTime,lcp:window.lcp,cls,three:performance.getEntriesByType('resource').some(e=>e.name.includes('three.'))}))
row.i=i;rows.push(row)
if(width===1440||width===390){
await p.screenshot({path:'site/shots/'+i+(width===390?'m':'')+'.jpg',quality:91})
await p.evaluate(async()=>Promise.all([...document.images].map(m=>{m.loading='eager';return m.decode()})))
await p.screenshot({path:'site/shots/full'+i+(width===390?'m':'')+'.jpg',quality:85,fullPage:true})
}
if(width===1440){
await p.locator('#play').click();await p.waitForSelector('canvas');await p.waitForFunction(()=>document.querySelector('#play').textContent.includes('Still'))
Object.assign(row,await p.evaluate(async()=>{let c=document.querySelector('canvas'),g=c.getContext('webgl2'),r=c.getBoundingClientRect(),start=performance.now();for(let j=0;j<10;j++){c.dispatchEvent(new MouseEvent('pointermove',{clientX:r.x+r.width*(.2+.05*j),clientY:r.y+120}));await new Promise(requestAnimationFrame);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4))}return {fps:10000/(performance.now()-start),buffer:[g.drawingBufferWidth,g.drawingBufferHeight],heap:performance.memory?.usedJSHeapSize,total:performance.getEntriesByType('resource').reduce((s,e)=>s+e.transferSize,0)}}))
}
await p.locator('.prompt input').press('Enter');await p.waitForFunction(()=>scrollY>100);await p.locator('#swap').tap();await p.locator('#demo input').press('Enter');assert.match(await p.locator('#reply').innerText(),/Updated/);await p.locator('#tone').click()
}
console.log(i,rows.at(-6),errors);assert(!errors.length);await p.close()
}
assert(rows.every(x=>!x.overflow&&!x.three))
}finally{fs.writeFileSync('bench.json',JSON.stringify(rows,null,1));await b.close()}
