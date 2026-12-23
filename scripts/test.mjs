import {chromium} from 'playwright'
import {readFileSync,mkdirSync} from 'node:fs'
import {validate} from '../validator.js'
import assert from 'node:assert/strict'
const {manifest,files}=validate(readFileSync('boss.zip'))
const browser=await chromium.launch()
try{
const page=await browser.newPage({viewport:{width:640,height:400}})
const base=process.env.GAME_ROOT||'https://files.invalid/'
const origin=process.env.APP_ROOT||'https://app.invalid'
await page.route('**/*',async route=>{
 const u=route.request().url()
 if(u===origin+'/')return route.fulfill({contentType:'text/html',body:'<style>*{margin:0;border:0}</style><iframe sandbox="allow-scripts" width="640" height="400"></iframe>'})
 if(!u.startsWith(base))return route.abort()
 if(process.env.GAME_ROOT)return route.continue()
 const name=u.slice(base.length)
 if(!files[name])return route.abort()
 return route.fulfill({body:Buffer.from(files[name]),headers:{'Access-Control-Allow-Origin':'*','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; script-src "+base},contentType:name.endsWith('.html')?'text/html':'text/javascript'})
})
await page.goto(origin+'/')
await page.evaluate(url=>{
 const iframe=document.querySelector('iframe')
 const nonce=crypto.randomUUID()
 window.events=[]
 onmessage=e=>{
 if(e.source!==iframe.contentWindow||e.origin!=='null'||e.data?.nonce!==nonce)return
 events.push(e.data.type)
 if(e.data.type==='ready')e.source.postMessage({type:'start',fc:1,seed:1,loadout:[],nonce},'*')
 }
 iframe.onload=()=>iframe.contentWindow.postMessage({fc:1,type:'init',nonce},'*')
 iframe.src=url
},base+manifest.entry)
await page.waitForFunction(()=>events.includes('start'),null,{timeout:5000})
const f=page.frames()[1]
assert.deepEqual(await f.evaluate(async()=>{
 let cookie=false,parentRead=false,network=false
 try{cookie=typeof document.cookie==='string'}catch{}
 try{parentRead=!!parent.document.body}catch{}
 try{await fetch('https://example.org/',{mode:'no-cors'});network=true}catch{}
 return [cookie,parentRead,network]
}),[false,false,false])
await f.locator('canvas').click();await page.waitForTimeout(320)
mkdirSync('dist/frames',{recursive:true})
for(let i=0;i<20;i++){
 await page.keyboard.press('Space')
 if(process.env.GIF)for(let j=0;j<3;j++){await page.waitForTimeout(80);await page.screenshot({path:'dist/frames/'+String(i*3+j).padStart(3,'0')+'.png'})}
 else await page.waitForTimeout(255)
}
const events=await page.evaluate(()=>events)
console.log(events);assert(events.includes('win')&&events.includes('inputLog'))
console.log('Opaque iframe, cookie, parent, fetch and SDK checks passed',events.length)
}finally{await browser.close()}
