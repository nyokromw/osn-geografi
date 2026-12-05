'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowLeft, CheckCircle2, Pause, Play, RotateCcw, XCircle } from 'lucide-react'
import { WorkspaceHeader } from '../../components/atlas'
import { QuakeMap, type Circle } from './quake-map'
import { Seismograms, ShadowSection, WaveMotion } from './diagrams'
import { SCENARIOS, VP, VS, fmt, kmFromSp, readings } from './quake-model'
import { glossary } from './glossary'
import { lessons } from './lessons'
import { ChapterNav, LessonPanel, QuizCard, TermDialog, TermGrid, useDone } from '../shared'
import '../simulasi.css'

const COLORS = ['#c2255c', '#1c6fc2', '#0b7a6f']
const MAX_T = 200

export default function LabGempaPage() {
  const [lessonIndex, setLessonIndex] = useState(0)
  const [stepIndex, setStepIndex] = useState(0)
  const lesson = lessons[lessonIndex]
  const step = lesson.steps[stepIndex]
  const sc = SCENARIOS[step.scenario]
  const reads = readings(sc)
  const [time, setTime] = useState(step.time ?? 0)
  const [playing, setPlaying] = useState(Boolean(step.play))
  const [guess, setGuess] = useState<number[]>([0, 0, 0])
  const [checked, setChecked] = useState(false)
  const [hint, setHint] = useState(false)
  const [termKey, setTermKey] = useState<string | null>(null)
  const [done, markDone] = useDone('lab-gempa-selesai')

  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => setTime(t => {
      if (t >= MAX_T) { setPlaying(false); return t }
      return Math.min(MAX_T, t + 1)
    }), 50)
    return () => window.clearInterval(id)
  }, [playing])

  const goStep = (li: number, si: number) => {
    const s = lessons[li].steps[si]
    setLessonIndex(li); setStepIndex(si)
    setTime(s.time ?? 0); setPlaying(Boolean(s.play))
    if (s.hideEpicentre) setChecked(false)
  }

  const circles: Circle[] = step.circles === 'auto'
    ? reads.slice(0, step.circleCount ?? 3).map((r, i) => ({ lon: r.station.lon, lat: r.station.lat, km: r.km, color: COLORS[i] }))
    : step.circles === 'user'
      ? reads.map((r, i) => ({ lon: r.station.lon, lat: r.station.lat, km: guess[i], color: COLORS[i] })).filter(c => c.km > 0)
      : []
  const errors = reads.map((r, i) => (guess[i] - r.km) / r.km)
  const allGood = errors.every(e => Math.abs(e) <= 0.1)

  return (
    <>
      <WorkspaceHeader title="Simulasi">
        <Link href="/simulasi" className="atlas-button"><ArrowLeft size={16} aria-hidden="true" /><span className="hidden sm:inline">Semua simulasi</span></Link>
      </WorkspaceHeader>
      <main className="atlas-container atlas-work-content sim-page">
        <header className="sim-head">
          <span className="dash-eyebrow">Simulasi · Litosfer</span>
          <h1 className="atlas-title">Lab Gempa &amp; Gelombang Seismik</h1>
          <p>Belajar sendiri langkah demi langkah: lihat gelombang gempa menjalar di peta, temukan zona bayangan, baca seismogram, lalu tentukan sendiri episentrum gempa sungguhan. Istilah yang <span className="sim-inline-term sim-inline-term--demo">bergaris bawah</span> dan label di peta bisa diklik.</p>
        </header>

        <ChapterNav chapters={lessons} current={lessonIndex} done={done} onPick={i => goStep(i, 0)} />
        <LessonPanel chapter={lessonIndex} step={stepIndex} steps={lesson.steps.length} title={step.title} text={step.text}
          onTerm={setTermKey} onStep={i => goStep(lessonIndex, i)} />

        {step.time !== undefined && (
          <section className="sim-controls qk-controls" aria-label="Waktu sejak gempa">
            <div className="sim-month">
              <label htmlFor="qk-time">Waktu sejak gempa: <strong>{time} detik</strong></label>
              <div className="sim-month-row">
                <button type="button" className="atlas-button" onClick={() => { if (time >= MAX_T) setTime(0); setPlaying(p => !p) }}
                  aria-label={playing ? 'Jeda gelombang' : 'Putar gelombang'}>
                  {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
                </button>
                <input id="qk-time" type="range" min={0} max={MAX_T} step={1} value={time} onChange={e => { setPlaying(false); setTime(Number(e.target.value)) }} />
              </div>
            </div>
            <ul className="qk-arrivals" aria-label="Waktu tiba gelombang di stasiun">
              {reads.map(r => {
                const tp = r.km / VP, ts = r.km / VS
                return (
                  <li key={r.station.name}>
                    <strong>{r.station.name}</strong> <small>{fmt(r.km)} km</small>
                    <span data-on={time >= tp}>P tiba {fmt(tp)} dtk</span>
                    <span data-on={time >= ts}>S tiba {fmt(ts)} dtk</span>
                  </li>
                )
              })}
            </ul>
          </section>
        )}

        <section className="sim-map-card" aria-label="Peta simulasi">
          <QuakeMap resetKey={`${lessonIndex}-${stepIndex}`} viewKey={step.view} scenario={sc} showEpicentre={!step.hideEpicentre}
            time={step.time !== undefined ? time : null} circles={circles} shadow={Boolean(step.shadow)} intensity={Boolean(step.intensity)}
            tags={step.tags} onTerm={setTermKey} />
          <div className="sim-legend tec-legend">
            <div className="tec-legend-row">
              {!step.hideEpicentre && <button type="button" onClick={() => setTermKey('episentrum')}><i className="qk-legend-star" aria-hidden="true">★</i> Episentrum (USGS)</button>}
              <button type="button" onClick={() => setTermKey('stasiun')}><i className="tec-legend-volc qk-legend-station" aria-hidden="true" /> Stasiun seismik (contoh di pusat kota)</button>
              {step.time !== undefined && <>
                <button type="button" onClick={() => setTermKey('gelombangp')}><i className="tec-legend-line" style={{ background: '#c2255c' }} /> Muka gelombang P</button>
                <button type="button" onClick={() => setTermKey('gelombangs')}><i className="tec-legend-line" style={{ background: '#e8590c' }} /> Muka gelombang S</button>
                <button type="button" onClick={() => setTermKey('gelombangpermukaan')}><i className="tec-legend-line" style={{ background: '#0b7a6f' }} /> Gelombang permukaan</button>
              </>}
              {step.shadow && <>
                <button type="button" onClick={() => setTermKey('zonabayanganp')}><i className="tec-legend-line" style={{ background: '#f08c00' }} /> Zona bayangan P (103°–142°)</button>
                <button type="button" onClick={() => setTermKey('zonabayangans')}><i className="tec-legend-line qk-legend-dash" /> Batas 103° (zona bayangan S di luarnya)</button>
              </>}
              {step.circles && <button type="button" onClick={() => setTermKey('triangulasi')}><i className="tec-legend-dot qk-legend-ring" /> Lingkaran jarak dari stasiun</button>}
            </div>
            <p className="sim-source">
              Episentrum dan kedalaman: katalog <a className="atlas-link" href="https://earthquake.usgs.gov/earthquakes/search/" target="_blank" rel="noreferrer">USGS</a>. Peta dasar: <a className="atlas-link" href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">Natural Earth</a>; garis tipis abu-abu adalah batas lempeng PB2002.
              Kecepatan gelombang memakai nilai rata-rata buku teks (P 6 km/detik, S ±3,4 km/detik, permukaan 3 km/detik), sehingga waktu tiba adalah perkiraan.
            </p>
          </div>
        </section>

        {lesson.diagrams.includes('motion') && (
          <section className="atlas-card sim-panel" aria-labelledby="qk-motion">
            <h2 id="qk-motion">Bagaimana batuan bergetar?</h2>
            <p className="sim-panel-lead">Titik-titik adalah butiran batuan. Gelombang merambat dari kiri ke kanan, tetapi tiap butiran hanya bergetar di tempatnya. Klik nama gelombang untuk penjelasan.</p>
            <div className="sim-diagram-scroll"><WaveMotion onTerm={setTermKey} focus={step.motion} /></div>
          </section>
        )}

        {lesson.diagrams.includes('shadow') && (
          <section className="atlas-card sim-panel" aria-labelledby="qk-shadow">
            <h2 id="qk-shadow">Penampang bumi: jalur gelombang dan zona bayangan</h2>
            <p className="sim-panel-lead">Gempa di puncak lingkaran. Jari-jari inti digambar sesuai skala; jalur gelombang disederhanakan.</p>
            <div className="sim-diagram-scroll"><ShadowSection onTerm={setTermKey} /></div>
          </section>
        )}

        {lesson.diagrams.includes('seismo') && (
          <section className="atlas-card sim-panel" aria-labelledby="qk-seismo">
            <h2 id="qk-seismo">Seismogram tiga stasiun · gempa {sc.title}</h2>
            <p className="sim-panel-lead">Seismogram sintetis (disederhanakan), disejajarkan pada datangnya gelombang P. Selisih S − P dihitung dari jarak sebenarnya tiap stasiun.</p>
            <div className="sim-diagram-scroll"><Seismograms items={reads} hideValues={false} onTerm={setTermKey} colors={COLORS} /></div>
            <ul className="qk-calc">
              {reads.map((r, i) => (
                <li key={r.station.name} style={{ borderColor: COLORS[i] }}>
                  <strong>{r.station.name}</strong>
                  {r.unit === 'detik'
                    ? <span>S − P = {fmt(r.sp, 1)} detik → jarak ≈ 8 × {fmt(r.sp, 1)} = <b>{fmt(kmFromSp(r.sp, 'dekat'))} km</b></span>
                    : <span>S − P = {fmt(r.sp, 2)}′ → Δ = ({fmt(r.sp, 2)} − 1) × 1.000 = <b>{fmt(kmFromSp(r.sp, 'jauh'))} km</b></span>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {lesson.diagrams.includes('solver') && sc.mode === 'dekat' && (
          <section className="atlas-card sim-panel" aria-labelledby="qk-solver">
            <h2 id="qk-solver">Lembar kerja triangulasi · {step.hideEpicentre ? 'gempa misterius di Sulawesi' : `gempa ${sc.title}`}</h2>
            <p className="sim-panel-lead">1) Baca S − P pada grafik (garis tebal tiap 10 detik, tipis tiap 5 detik). 2) Hitung jarak = 8 × (S − P). 3) Atur penggeser. Lingkaranmu langsung tergambar di peta.</p>
            <div className="sim-diagram-scroll"><Seismograms items={reads} hideValues={Boolean(step.hideEpicentre) && !hint} onTerm={setTermKey} colors={COLORS} /></div>
            <div className="qk-sliders">
              {reads.map((r, i) => (
                <label key={r.station.name} style={{ borderColor: COLORS[i] }}>
                  <span><b style={{ color: COLORS[i] }}>{i + 1}. {r.station.name}</b> jarak: <strong>{fmt(guess[i])} km</strong></span>
                  <input type="range" min={0} max={1000} step={5} value={guess[i]} style={{ accentColor: COLORS[i] }}
                    onChange={e => { const v = Number(e.target.value); setGuess(g => g.map((x, j) => (j === i ? v : x))); setChecked(false) }} />
                  {checked && <small data-ok={Math.abs(errors[i]) <= 0.1}>
                    {Math.abs(errors[i]) <= 0.1 ? 'Tepat (selisih ≤ 10%)' : errors[i] > 0 ? 'Terlalu jauh, kecilkan' : 'Terlalu dekat, besarkan'}
                  </small>}
                </label>
              ))}
            </div>
            <div className="sim-quiz-end">
              <button type="button" className="atlas-button atlas-button--primary" onClick={() => setChecked(true)}>Periksa jawaban</button>
              <button type="button" className="atlas-button" onClick={() => setHint(h => !h)}>{hint ? 'Sembunyikan' : 'Tampilkan'} nilai S − P</button>
              <button type="button" className="atlas-button" onClick={() => { setGuess([0, 0, 0]); setChecked(false) }}><RotateCcw size={15} aria-hidden="true" /> Ulangi</button>
            </div>
            {checked && (
              <p className="sim-quiz-why qk-result" role="status" data-ok={allGood}>
                {allGood
                  ? <><CheckCircle2 size={16} aria-hidden="true" /> Hebat! Ketiga lingkaranmu berpotongan di dekat episentrum. {step.hideEpicentre && 'Tekan Lanjut untuk melihat lokasi gempa sebenarnya.'}</>
                  : <><XCircle size={16} aria-hidden="true" /> Belum tepat. Periksa lagi pembacaan S − P dan perkalian dengan 8.</>}
              </p>
            )}
          </section>
        )}

        <TermGrid glossary={glossary} terms={lesson.terms} onTerm={setTermKey} />
        <QuizCard key={lesson.key} id={lesson.key} title={lesson.title} quiz={lesson.quiz} onPassed={() => markDone(lesson.key)}
          next={lessonIndex < lessons.length - 1 ? { label: `Bab berikutnya: ${lessons[lessonIndex + 1].title}`, go: () => { goStep(lessonIndex + 1, 0); window.scrollTo({ top: 0, behavior: 'smooth' }) } } : undefined} />
      </main>
      <TermDialog glossary={glossary} term={termKey} onClose={() => setTermKey(null)} onTerm={setTermKey} />
    </>
  )
}
