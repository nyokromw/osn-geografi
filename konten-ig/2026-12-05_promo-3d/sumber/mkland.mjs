import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const require=createRequire('/tmp/claude-0/-home-user-osn-geografi/68752a11-352f-545c-a5de-135a46902880/scratchpad/gen/package.json')
const { feature } = require('topojson-client')
const topo=JSON.parse(readFileSync('/tmp/claude-0/-home-user-osn-geografi/68752a11-352f-545c-a5de-135a46902880/scratchpad/gen/node_modules/world-atlas/countries-50m.json'))
const fc=feature(topo,topo.objects.countries)
const out=fc.features.map(f=>({id:f.id,g:f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates})).filter(f=>f.g)
const r=a=>a.map(p=>[+p[0].toFixed(2),+p[1].toFixed(2)])
writeFileSync('land.json',JSON.stringify(out.map(f=>({id:f.id,g:f.g.map(poly=>poly.map(r))}))))
