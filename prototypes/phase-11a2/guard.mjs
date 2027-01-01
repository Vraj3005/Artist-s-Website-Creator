import {browser,base} from './helper.mjs'
import assert from 'node:assert/strict'
let b=await browser(),p=await b.newPage({reducedMotion:'reduce'})
try{
await p.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t.includes('webgl')?null:get.call(this,t,...a)}})
for(let l of 'abc'){
 await p.goto(base+l+'.html')
 await p.click('#play');await p.waitForSelector('#play:text("Retry")')
 await p.press('.prompt input','Enter');await p.waitForFunction(()=>scrollY>80)
 await p.click('#enter');await p.waitForSelector('.canvas article')
 assert.equal(await p.locator('.piece').count(),20)
}
await p.goto(base+'studio.html#Templates')
await p.fill('#search','afterlight');assert.equal(await p.locator('[data-a=preview]').count(),1)
await p.click('[data-a=preview]');await p.setInputFiles('#files','site/art/M03.jpg');await p.waitForSelector('dialog img[src^="blob:"]');await p.click('[data-a=close]')
await p.selectOption('[data-key="3"]','1');assert.equal(await p.locator('[data-a=preview]').count(),0)
console.log('3 no-WebGL routes, local preview, search and color intersection passed')
}finally{await b.close()}
