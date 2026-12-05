import pw from '/opt/node-tools/node_modules/playwright/index.js'; const { chromium } = pw
import { readFileSync, mkdirSync } from 'node:fs'
import { spawn } from 'node:child_process'
const O=0.4, DUR=49.2, FPS=30
const words=JSON.parse(readFileSync('words_b.json')).map(([w,a,b])=>[w,+(a+O).toFixed(3),+(b+O).toFixed(3)])
const cuts=[4.0,7.56,14.32,15.5,16.6,18.48,21.2,23.9,26.84,30.08,32.92,37.63,42.2].map(x=>x+O)
const D={words,cuts,shakes:[28.88+O,31.68+O,42.217+O]}
const b=await chromium.launch({args:['--allow-file-access-from-files']})
const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1})
await p.goto('file://'+process.cwd()+'/ad.html'); await p.evaluate(()=>document.fonts.ready)
await p.evaluate(d=>window.setData(d),D)
const pre=async()=>{await p.evaluate(async()=>{await Promise.all([...document.images].map(i=>i.complete?1:new Promise(r=>{i.onload=i.onerror=r})))})}
if(process.env.STILLS){mkdirSync('stills',{recursive:true});for(const t of process.env.STILLS.split(',').map(Number)){await p.evaluate(t=>window.render(t),t);await pre();await p.waitForTimeout(60);await p.screenshot({path:`stills/s_${t}.jpg`,type:'jpeg',quality:80})}await b.close();process.exit(0)}
// preload all images once
for(const t of [5,10,15,16,17.2,20,22,25,28,31,34,39]){await p.evaluate(t=>window.render(t),t);await pre()}
const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','ad_v.mp4'])
const n=Math.round(DUR*FPS); const t0=Date.now()
for(let f=0;f<n;f++){await p.evaluate(t=>window.render(t),f/FPS); if(f%15==0) await pre(); const buf=await p.screenshot({type:'jpeg',quality:90}); if(!ff.stdin.write(buf)) await new Promise(r=>ff.stdin.once('drain',r))}
ff.stdin.end(); await new Promise(r=>ff.on('close',r)); console.log('frames',n,((Date.now()-t0)/1000).toFixed(0)+'s'); await b.close()
