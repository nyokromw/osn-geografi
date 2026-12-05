import pw from '/opt/node-tools/node_modules/playwright/index.js'; const { chromium } = pw
import { mkdirSync } from 'node:fs'; import { spawn } from 'node:child_process'
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1})
p.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text())}); p.on('pageerror',e=>console.log('ERR',e.message))
await p.goto('http://127.0.0.1:8077/index.html'); await p.waitForFunction('window.__ready===true',null,{timeout:180000})
const pre=()=>p.evaluate(async()=>{await Promise.all([...document.images].map(i=>i.complete?1:new Promise(r=>{i.onload=i.onerror=r})))})
if(process.env.STILLS){mkdirSync('stills',{recursive:true});for(const t of process.env.STILLS.split(',').map(Number)){const s=Date.now();await p.evaluate(t=>window.__frame(t),t);await pre();await p.screenshot({path:`stills/s_${t}.jpg`,type:'jpeg',quality:82});console.log(t,Date.now()-s,'ms')}await b.close();process.exit(0)}
const FPS=30,DUR=49.2,n=Math.round(DUR*FPS)
const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','slow','-crf','17','-pix_fmt','yuv420p','promo3d_v.mp4'])
const t0=Date.now()
for(let f=0;f<n;f++){await p.evaluate(t=>window.__frame(t),f/FPS); if(f%20==0){await pre(); console.log('f',f,((Date.now()-t0)/1000).toFixed(0)+'s')}
 const buf=await p.screenshot({type:'jpeg',quality:92}); if(!ff.stdin.write(buf)) await new Promise(r=>ff.stdin.once('drain',r))}
ff.stdin.end(); await new Promise(r=>ff.on('close',r)); console.log('DONE',n,((Date.now()-t0)/1000).toFixed(0)+'s'); await b.close()
