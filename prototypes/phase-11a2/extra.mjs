import {browser,base} from './helper.mjs'
import assert from 'node:assert/strict'
const b=await browser(),p=await b.newPage()
try{
p.setDefaultTimeout(6500)
const requests=[]
p.on('request',r=>requests.push(r.url()))
await p.goto(base+'studio.html#Templates')
await p.waitForSelector('[data-a=archive]')
assert(!requests.some(x=>x.includes('/archive/')))
await p.click('[data-a=archive]')
await p.waitForSelector('.studies img')
assert.equal(await p.locator('.studies details').count(),17)
await p.evaluate(()=>Promise.all([...document.querySelectorAll('.studies img')].map(x=>{x.loading='eager';return x.decode()})))
await p.screenshot({path:'shots/studies.jpg'})
await p.click('.studies summary')
await p.keyboard.press('Escape')
await p.click('[data-a=preview]')
await p.selectOption('#other','9')
assert.equal(await p.locator('.proof article').count(),2)
await p.selectOption('#other','-1')
assert.equal(await p.locator('.proof article').count(),1)
console.log('On-demand archive 17/17 and two-way comparison passed')
}finally{await b.close()}
