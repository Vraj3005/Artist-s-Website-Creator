import {chromium} from 'playwright-core';import c from '@sparticuz/chromium'
import fs from 'node:fs';import sharp from 'sharp'
export const base=process.env.URL||'http://127.0.0.1:8029/'
export const browser=async()=>chromium.launch({args:c.args.filter(x=>!['--disable-web-security','--single-process'].includes(x)),executablePath:await c.executablePath()})
export const ids=[1,0,2,10,16]
export async function visit(p,i,w,h,opts=''){
 await p.goto("about:blank");await p.setViewportSize({width:w,height:h});await p.goto(base+opts+'#'+(i+1))
 await p.waitForSelector('main[data-ready]:not([data-ready=""])',{timeout:18000})
 await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))})
}
if(process.argv[1].endsWith('capture.mjs')){
const b=await browser(),p=await b.newPage()
p.on('pageerror',console.log);p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,180))})
try{for(const i of [...ids,...Array.from({length:17},(_,i)=>i).filter(i=>!ids.includes(i))]){
 for(const m of [false,true]){
 const n=String(i+1).padStart(2,'0')
 await visit(p,i,m?390:1440,m?844:900)
 console.log(i,m,await p.locator('main').getAttribute('data-ready'))
 await p.screenshot({path:'site/renders/'+n+(m?'m':'')+'.jpg',quality:91})
 if(!m&&ids.includes(i)){
 for(let j=0;j<2;j++){
 if(j){await p.locator('[data-act=light]').click();await p.waitForSelector('[data-ready=webgl]')}
 let s=await p.locator('canvas').evaluate(c=>c.toDataURL())
 await sharp(Buffer.from(s.split(',')[1],'base64')).webp({quality:94}).toFile('site/renders/'+n+((await p.locator('body').getAttribute('class')).includes('day')?'d':'n')+'.webp')
 if(j)await p.screenshot({path:'shots/opposite'+n+'.jpg',quality:90})
 }
 }
 }
}
}finally{await b.close()}
}
