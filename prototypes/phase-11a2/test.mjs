import {browser,base} from './helper.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const b=await browser(),p=await b.newPage({hasTouch:true}),errors=[],checks=[],times=[]
p.setDefaultTimeout(4500)
p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
const click=(a,v)=>p.locator('[data-a="'+a+'"]'+(v==null?'':'[data-v="'+v+'"]')).first().click(),page=x=>click('page',x),shot=name=>p.screenshot({path:'shots/'+name+'.jpg',quality:89})
const cmd=i=>p.selectOption('#cmd',String(i))
try{
await p.goto(base+'studio.html')
for(let w of [1440,320,390,768,1024,1920]){
 await p.setViewportSize({width:w,height:900})
 for(let x of ['Studio','Templates','Effects','WhatsApp','Settings','Connections','Artwork','Join']){
 await page(x);let d=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
 checks.push([x,w,d]);if(w===1440||w===390)await shot(x+w)
 }
}
await page('Templates')
for(let i=0;i<12;i++){
 let t=Date.now();await click('preview',i);assert.equal(await p.locator('dialog .piece').count(),20);await p.locator('dialog img').first().evaluate(x=>x.decode());times.push(Date.now()-t)
 await click('phone');await click('own');await click('use',i);await page('Templates')
}
await click('copy',1);assert.equal(await p.locator('[data-a=preview]').count(),13)
await click('fav',0);await click('mode','fav');assert.equal(await p.locator('[data-a=preview]').count(),1)
await click('mode','');await click('pick',0);await shot('compare');await click('close');await click('restore')
for(let i=0;i<7;i++){await cmd(i);await click('apply')}
await cmd(7);await click('redo');await cmd(8);await click('expire');await click('confirm');assert.match(await p.locator('[role=status]').innerText(),/expired/)
await page('Effects');for(let i=1;i<=5;i++)await p.selectOption('#effect',String(i))
await click('clear')
await page('WhatsApp');await click('pair');await click('image');await click('cover',1);await cmd(1);await click('correct');await click('apply');await click('publish');await shot('remote')
const reply=async()=>{await p.fill('textarea','Yes, publish');await p.press('textarea','Enter')}
await reply();assert.match(await p.locator('[role=status]').innerText(),/receipt/);await reply();assert.match(await p.locator('[role=status]').innerText(),/Invalid/)
await click('pair');assert.equal(await p.locator('textarea').count(),0)
await page('Connections');await click('grant');await click('read');await click('grant')
console.log(checks.filter(x=>x[2]),times,errors)
fs.writeFileSync('test.json',JSON.stringify({checks,times,errors}))
assert(!errors.length&&!checks.some(x=>x[2]))
}finally{await b.close()}
