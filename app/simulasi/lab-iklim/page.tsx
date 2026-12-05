'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowLeft, CheckCircle2, Pause, Play, RotateCcw, XCircle } from 'lucide-react'
import { WorkspaceHeader } from '../../components/atlas'
import { ClimateMap, legendGradient, type Layers } from './climate-map'
import { WalkerSection, ThreeCells } from './diagrams'
import { explain, impacts, monthNames, type ClimateState, type Enso, type Iod } from './climate-model'
import '../simulasi.css'

const presets: { label: string; detail: string; state: ClimateState }[] = [
  { label: 'Normal · Januari', detail: 'Monsun Barat, musim hujan', state: { month: 1, enso: 0, iod: 0 } },
  { label: 'Normal · Juli', detail: 'Monsun Timur, kemarau', state: { month: 7, enso: 0, iod: 0 } },
  { label: '1997 & 2015', detail: 'El Niño + IOD positif', state: { month: 9, enso: 1, iod: 1 } },
  { label: '2010', detail: 'La Niña + IOD negatif', state: { month: 9, enso: -1, iod: -1 } },
]

const quiz = [
  { q: 'Saat El Niño, angin pasat di Pasifik ekuator…', options: ['Menguat', 'Melemah', 'Tidak berubah'], answer: 1,
    why: 'Pasat melemah sehingga air hangat bergeser ke timur. Coba pilih El Niño dan lihat partikel angin di Pasifik tengah.' },
  { q: 'IOD positif membuat perairan barat Sumatra lebih dingin. Dampaknya bagi Indonesia bagian barat?', options: ['Lebih basah', 'Lebih kering', 'Lebih banyak siklon'], answer: 1,
    why: 'Laut yang lebih dingin mengurangi penguapan dan konveksi, sehingga hujan berkurang.' },
  { q: 'Pada bulan Januari, angin yang bertiup di atas Jawa adalah…', options: ['Monsun Timur (kering)', 'Monsun Barat (basah)', 'Angin pasat timur laut'], answer: 1,
    why: 'Angin dari Asia berbelok menjadi angin barat setelah melewati khatulistiwa dan membawa uap air → musim hujan.' },
]

function Segmented<T extends number>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <fieldset className="sim-seg">
      <legend>{label}</legend>
      <div>
        {options.map(([v, name]) => (
          <button key={name} type="button" aria-pressed={value === v} onClick={() => onChange(v)}>{name}</button>
        ))}
      </div>
    </fieldset>
  )
}

export default function LabIklimPage() {
  const [state, setState] = useState<ClimateState>({ month: 1, enso: 0, iod: 0 })
  const [layers, setLayers] = useState<Layers>({ sst: true, anomaly: false, wind: true, itcz: true, impacts: true })
  const [playing, setPlaying] = useState(false)
  const [animate, setAnimate] = useState(true)
  const [picked, setPicked] = useState<Record<number, number>>({})

  useEffect(() => {
    if (!playing) return
    const t = window.setInterval(() => setState(s => ({ ...s, month: s.month % 12 + 1 })), 1400)
    return () => window.clearInterval(t)
  }, [playing])

  const set = (patch: Partial<ClimateState>) => setState(s => ({ ...s, ...patch }))
  const toggle = (key: keyof Layers) => setLayers(l => ({ ...l, [key]: !l[key] }))
  const notes = explain(state)
  const places = impacts(state)
  const score = quiz.filter((item, i) => picked[i] === item.answer).length

  return (
    <>
      <WorkspaceHeader title="Simulasi">
        <Link href="/simulasi" className="atlas-button"><ArrowLeft size={16} aria-hidden="true" /><span className="hidden sm:inline">Semua simulasi</span></Link>
      </WorkspaceHeader>
      <main className="atlas-container atlas-work-content sim-page">
        <header className="sim-head">
          <span className="dash-eyebrow">Simulasi · Atmosfer & Iklim</span>
          <h1 className="atlas-title">Lab Iklim Bumi</h1>
          <p>Sirkulasi atmosfer, monsun, ITCZ, El Niño–La Niña, dan IOD dalam satu peta. Ubah bulan dan kondisi laut, lalu amati angin, suhu muka laut, dan dampaknya pada hujan.</p>
        </header>

        <section className="sim-controls" aria-label="Pengaturan simulasi">
          <div className="sim-month">
            <label htmlFor="sim-month">Bulan: <strong>{monthNames[state.month - 1]}</strong></label>
            <div className="sim-month-row">
              <button type="button" className="atlas-button" onClick={() => setPlaying(p => !p)} aria-label={playing ? 'Jeda pergantian bulan' : 'Putar pergantian bulan'}>
                {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
              </button>
              <input id="sim-month" type="range" min={1} max={12} step={1} value={state.month}
                onChange={e => { setPlaying(false); set({ month: Number(e.target.value) }) }} />
            </div>
            <div className="sim-month-ticks" aria-hidden="true">{monthNames.map(m => <span key={m}>{m.slice(0, 3)}</span>)}</div>
          </div>
          <Segmented<Enso> label="Samudra Pasifik" value={state.enso} onChange={enso => set({ enso })}
            options={[[-1, 'La Niña'], [0, 'Normal'], [1, 'El Niño']]} />
          <Segmented<Iod> label="Samudra Hindia" value={state.iod} onChange={iod => set({ iod })}
            options={[[-1, 'IOD −'], [0, 'Netral'], [1, 'IOD +']]} />
        </section>

        <div className="sim-presets" role="group" aria-label="Skenario">
          {presets.map(p => {
            const on = p.state.month === state.month && p.state.enso === state.enso && p.state.iod === state.iod
            return (
              <button key={p.label} type="button" aria-pressed={on} onClick={() => { setPlaying(false); setState(p.state) }}>
                <strong>{p.label}</strong><span>{p.detail}</span>
              </button>
            )
          })}
        </div>

        <section className="sim-map-card" aria-label="Peta simulasi">
          <div className="sim-layer-bar">
            <div className="sim-layers" role="group" aria-label="Lapisan peta">
              {([['sst', 'Suhu laut'], ['anomaly', 'Anomali'], ['wind', 'Angin'], ['itcz', 'ITCZ'], ['impacts', 'Dampak hujan']] as [keyof Layers, string][]).map(([key, name]) => (
                <label key={key}><input type="checkbox" checked={layers[key]} onChange={() => toggle(key)} disabled={key === 'anomaly' && !layers.sst} /> {name}</label>
              ))}
            </div>
            <button type="button" className="atlas-button sim-anim-btn" onClick={() => setAnimate(a => !a)}>
              {animate ? <><Pause size={15} aria-hidden="true" /> Diamkan angin</> : <><Play size={15} aria-hidden="true" /> Gerakkan angin</>}
            </button>
          </div>
          <ClimateMap state={state} layers={layers} animate={animate} />
          <div className="sim-legend">
            {layers.sst && (
              <div className="sim-legend-scale">
                <span>{layers.anomaly ? 'Anomali suhu muka laut' : 'Suhu muka laut'}</span>
                <i style={{ background: legendGradient(layers.anomaly) }} />
                <small>{layers.anomaly ? <><b>−2,5°C</b><b>0</b><b>+2,5°C</b></> : <><b>16°C</b><b>24°C</b><b>31°C</b></>}</small>
              </div>
            )}
            <p className="sim-source">
              Peta dasar: <a className="atlas-link" href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">Natural Earth</a> 1:50 juta, proyeksi ekuidistan silinder, 28°BT–67°BB.
              Angin, suhu laut, dan ITCZ adalah model sederhana sesuai buku teks, ditempatkan pada koordinat sebenarnya, bukan data pengamatan harian.
            </p>
          </div>
        </section>

        <div className="sim-grid">
          <section className="atlas-card sim-panel" aria-labelledby="sim-explain">
            <h2 id="sim-explain">Apa yang terjadi?</h2>
            {notes.map(n => <p key={n}>{n}</p>)}
          </section>
          <section className="atlas-card sim-panel" aria-labelledby="sim-impact">
            <h2 id="sim-impact">Dampak curah hujan</h2>
            <ul className="sim-impacts">
              {places.map(p => (
                <li key={p.key} data-tone={p.rain > 0 ? 'wet' : p.rain < 0 ? 'dry' : 'normal'}>
                  <strong>{p.name}</strong>
                  <span className="sim-impact-tag">{p.rain > 0 ? 'Lebih basah' : p.rain < 0 ? 'Lebih kering' : 'Normal'}</span>
                  <small>{p.note}</small>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section className="atlas-card sim-panel" aria-labelledby="sim-walker">
          <h2 id="sim-walker">Penampang khatulistiwa: Sirkulasi Walker & termoklin</h2>
          <p className="sim-panel-lead">Udara naik di atas laut yang hangat (awan & hujan) dan turun di atas laut yang dingin (cerah & kering). Termoklin adalah batas air hangat di atas dan air dingin di bawah.</p>
          <div className="sim-diagram-scroll"><WalkerSection state={state} /></div>
        </section>

        <section className="atlas-card sim-panel" aria-labelledby="sim-cells">
          <h2 id="sim-cells">Sirkulasi global tiga sel</h2>
          <p className="sim-panel-lead">Sel Hadley, Ferrel, dan Polar membentuk sabuk tekanan (T = tinggi, R = rendah) dan sabuk angin permukaan. ITCZ ikut bergeser mengikuti matahari — geser bulan untuk melihatnya.</p>
          <div className="sim-diagram-scroll"><ThreeCells state={state} /></div>
        </section>

        <section className="atlas-card sim-panel" aria-labelledby="sim-quiz">
          <h2 id="sim-quiz">Cek pemahaman <span className="sim-score">{score}/{quiz.length}</span></h2>
          <ol className="sim-quiz">
            {quiz.map((item, i) => (
              <li key={item.q}>
                <p>{item.q}</p>
                <div className="sim-quiz-options">
                  {item.options.map((opt, j) => {
                    const chosen = picked[i] === j
                    const state = picked[i] === undefined ? undefined : j === item.answer ? 'right' : chosen ? 'wrong' : undefined
                    return (
                      <button key={opt} type="button" data-state={state} aria-pressed={chosen}
                        onClick={() => setPicked(p => ({ ...p, [i]: j }))}>
                        {state === 'right' && <CheckCircle2 size={15} aria-hidden="true" />}
                        {state === 'wrong' && <XCircle size={15} aria-hidden="true" />}
                        {opt}
                      </button>
                    )
                  })}
                </div>
                {picked[i] !== undefined && <p className="sim-quiz-why" role="status">{picked[i] === item.answer ? 'Benar. ' : 'Belum tepat. '}{item.why}</p>}
              </li>
            ))}
          </ol>
          {Object.keys(picked).length > 0 && (
            <button type="button" className="atlas-button" onClick={() => setPicked({})}><RotateCcw size={15} aria-hidden="true" /> Ulangi</button>
          )}
        </section>
      </main>
    </>
  )
}
