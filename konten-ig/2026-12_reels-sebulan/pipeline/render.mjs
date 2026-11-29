import pw from '/opt/node-tools/node_modules/playwright/index.js'; const { chromium } = pw
import { readFileSync, existsSync, mkdirSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
const require = createRequire('/tmp/claude-0/-home-user-osn-geografi/68752a11-352f-545c-a5de-135a46902880/scratchpad/gen/package.json')
const { geoMercator, geoPath } = require('d3-geo')
const { feature } = require('topojson-client')
const REPO='/home/user/osn-geografi'
const b64=f=>readFileSync(f).toString('base64')
let html=readFileSync('template.html','utf8')
  .replace('FONT_SANS','data:font/woff2;base64,'+b64(REPO+'/app/fonts/dm-sans.woff2'))
  .replace('FONT_SERIF_I','data:font/woff2;base64,'+b64(REPO+'/app/fonts/instrument-serif-italic.woff2'))
  .replace('LOGO_SRC','data:image/svg+xml;base64,'+b64(REPO+'/public/brand/logo-mark.svg'))
const topo=JSON.parse(readFileSync('/tmp/claude-0/-home-user-osn-geografi/68752a11-352f-545c-a5de-135a46902880/scratchpad/gen/node_modules/world-atlas/countries-50m.json'))
const land=feature(topo,topo.objects.countries)
const TRENCH=[[93.5,7],[95.2,2.5],[97.5,-1.5],[100,-4.6],[103,-7.3],[106,-8.7],[110,-9.9],[115,-10.6],[120,-10.9]]
const VOLC=[[96.0,4.6],[98.4,3.17],[99.6,1.5],[100.47,-0.38],[101.26,-1.7],[102.6,-3.5],[104.3,-5.0],[105.42,-6.1],[106.7,-6.7],[107.6,-7.2],[108.1,-7.1],[109.2,-7.24],[110.44,-7.54],[111.2,-7.6],[112.3,-7.9],[112.92,-8.1],[114.2,-8.06],[115.5,-8.34],[116.47,-8.41],[118.0,-8.25],[121.7,-8.6],[123.3,-8.3]]
function hull(pts){pts=pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const lo=[],up=[]
 for(const p of pts){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}
 for(const p of pts.reverse()){while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}
 return lo.slice(0,-1).concat(up.slice(0,-1))}
function buildMap(s){
  const proj=geoMercator().fitExtent([[30,30],[930,830]],{type:'MultiPoint',coordinates:s.bbox})
  const path=geoPath(proj)
  const near=land.features.filter(f=>{const [[x0,y0],[x1,y1]]=path.bounds(f);return x1>-100&&x0<1060&&y1>-100&&y0<960})
  const idf=land.features.find(f=>f.id==='360')
  const M={land:near.map(f=>path(f)).join(''),idland:idf?path(idf):''}
  if(s.mode==='after'){const pts=[];const walk=c=>typeof c[0]==='number'?pts.push(proj(c)):c.forEach(walk);walk(idf.geometry.coordinates)
    const h=hull(pts.filter((p,i)=>i%3===0));M.hull='M'+h.map(p=>p.map(v=>v.toFixed(1)).join(',')).join('L')+'Z'}
  if(s.trench)M.trench=path({type:'LineString',coordinates:TRENCH})
  if(s.volcanoes)M.volc=VOLC.map(c=>proj(c))
  M.labels=(s.labels||[]).map(l=>{const [x,y]=proj(l.ll);return {...l,x,y}})
  M.arrows=(s.arrows||[]).map(a=>{const p=a.path.map(c=>proj(c));let len=0;for(let i=1;i<p.length;i++)len+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])
    let d='M'+p[0].join(',');for(let i=1;i<p.length-1;i++){const m=[(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2];d+=' Q'+p[i].join(',')+' '+m.join(',')};d+=' L'+p[p.length-1].join(',')
    return {d,len:len*1.05,t:a.t,end:p[p.length-1]}})
  if(s.zoomdot)M.dot=proj(s.zoomdot)
  return M}
const ids=process.argv.slice(2)
const FPS=30
const browser=await chromium.launch()
const page=await browser.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1})
await page.setContent(html,{waitUntil:'load'}); await page.evaluate(()=>document.fonts.ready)
mkdirSync('video',{recursive:true})
for(const id of ids){
  const D=JSON.parse(readFileSync('data/'+id+'.json'))
  const maps={}; (D.scenes||[]).forEach((s,i)=>{if(s.type==='map'){s._k='m'+i;maps[s._k]=buildMap(s)}})
  await page.evaluate(([d,m])=>window.setData(d,m),[D,maps])
  if(process.env.STILLS){for(const t of process.env.STILLS.split(',').map(Number)){await page.evaluate(t=>window.render(t),t);await page.screenshot({path:'stills/'+id+'_'+t+'.jpg',type:'jpeg',quality:80})};continue}
  const n=Math.ceil(D.dur*FPS)
  const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart','video/'+id+'_v.mp4'])
  const t0=Date.now()
  for(let f=0;f<n;f++){await page.evaluate(t=>window.render(t),f/FPS);const buf=await page.screenshot({type:'jpeg',quality:90});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r))}
  ff.stdin.end(); await new Promise(r=>ff.on('close',r))
  console.log(id,n,'frames',((Date.now()-t0)/1000).toFixed(0)+'s')
}
await browser.close()
