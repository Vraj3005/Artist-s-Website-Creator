import {browser,base} from './helper.mjs'
import sharp from 'sharp'
let b=await browser(),p=await b.newPage({viewport:{width:1040,height:980}})
try{await p.goto(base+'studio.html#Templates')
for(let i=0;i<12;i++){
await p.locator('[data-a=preview]').nth(i).click()
await p.locator('[data-a=own]').click()
await p.locator('dialog .piece img').first().evaluate(x=>x.decode())
await p.evaluate(()=>document.fonts.ready)
let img=await p.locator('dialog .paper').screenshot()
await sharp(img).resize(520,340,{position:'north'}).webp().toFile('site/edition'+i+'.webp')
await p.locator('[data-a=close]').click()
}
}finally{await b.close()}
