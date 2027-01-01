import {chromium} from 'playwright-core';import c from '@sparticuz/chromium'
import fs from 'node:fs';import sharp from 'sharp'
export const base=process.env.URL||'http://127.0.0.1:8030/'
export const browser=async()=>chromium.launch({args:c.args.filter(x=>!['--disable-web-security','--single-process'].includes(x)),executablePath:await c.executablePath()})
export const ids=[1,0,2,10,16]
