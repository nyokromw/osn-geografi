'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { WorkspaceHeader } from '../../components/atlas'
import { FS_TONES, LongsorMap, type MapPoint } from './longsor-map'
import { GayaLereng, JenisGerakan, Kemiringan, TandaLongsor } from './diagrams'
import {
  ROOT_C, SLOPE_CLASSES, USE_NAME, WETNESS, cellKm2, factorOfSafety, landUse, loadLereng, pctOf, runout, slopeClass, stability, wetnessOf,
  type Lereng,
} from './longsor-model'
import { glossary } from './glossary'
import { CIJEDIL, lessons } from './lessons'
import { ChapterNav, LessonPanel, QuizCard, Rich, Segmented, TermDialog, TermGrid, useDone } from '../shared'
import '../simulasi.css'

const PEAKS = [{ name: 'Pangrango', lon: 106.965, lat: -6.770 }, { name: 'Gede', lon: 106.982, lat: -6.790 }]
const TOWNS = [{ name: 'Cipanas', lon: 107.04, lat: -6.735 }, { name: 'Cianjur', lon: 107.14, lat: -6.82 }, { name: 'Cisarua', lon: 106.94, lat: -6.68 }]
const EPICENTER = { name: '', lon: 107.05, lat: -6.84 }
const cellAt = (Ld: Lereng, [lon, lat]: [number, number]) => Math.floor((Ld.lat1 - lat) / Ld.res) * Ld.w + Math.floor((lon - Ld.lon0) / Ld.res)
const fmt = (n: number, d = 0) => n.toLocaleString('id-ID', { maximumFractionDigits: d, minimumFractionDigits: d })

export default function LabLongsorPage() {
  const [lessonIndex, setLessonIndex] = useState(0)
  const [stepIndex, setStepIndex] = useState(0)
  const lesson = lessons[lessonIndex]
  const step = lesson.steps[stepIndex]
  const [L, setL] = useState<Lereng | null>(null)
  const [wet, setWet] = useState(step.wet ?? 1)
  const [quake, setQuake] = useState(step.quake ?? 0)
  const [opened, setOpened] = useState(step.opened ?? 0)
  const [pick, setPick] = useState<number | null>(null)
  const [deg, setDeg] = useState(30)
  const [diagUse, setDiagUse] = useState(0)
  const [termKey, setTermKey] = useState<string | null>(null)
  const [done, markDone] = useDone('lab-longsor-selesai')

  useEffect(() => {
    let active = true
    loadLereng().then(d => { if (active) { setL(d); setPick(p => p ?? cellAt(d, CIJEDIL)) } })
    return () => { active = false }
  }, [])


  const goStep = (li: number, si: number) => {
    const s = lessons[li].steps[si]
    setLessonIndex(li); setStepIndex(si)
    if (s.wet !== undefined) setWet(s.wet)
    if (s.quake !== undefined) setQuake(s.quake)
    if (s.opened !== undefined) setOpened(s.opened)
    if (s.pick && L) setPick(cellAt(L, s.pick))
  }

  const fsMode = step.layer === 'fs'
  const use = useMemo(() => (L ? landUse(L, opened) : null), [L, opened])
  const fs = useMemo(() => (L && use && fsMode ? stability(L, use, { wet, quake, opened }) : null), [L, use, fsMode, wet, quake, opened])
  const ro = useMemo(() => (L && fs ? runout(L, fs) : null), [L, fs])
  const stats = useMemo(() => {
    if (!L || !fs || !ro) return null
    let a = 0, b = 0, c = 0
    for (let i = 0; i < fs.length; i++) { if (fs[i] < 1) a++; else if (fs[i] < 1.5) b++; if (ro[i]) c++ }
    const k = cellKm2(L)
    return { runtuh: a * k, kritis: b * k, luncur: c * k }
  }, [L, fs, ro])

  const points: MapPoint[] = useMemo(() => {
    const pts: MapPoint[] = [
      ...TOWNS.map(t => ({ ...t, kind: 'city' as const })),
      ...PEAKS.map(p => ({ ...p, kind: 'peak' as const })),
    ]
    if (lesson.key === 'pemicu' && quake > 0) pts.push({ ...EPICENTER, kind: 'quake' })
    if (L && pick !== null) {
      const y = (pick / L.w) | 0, x = pick - y * L.w
      pts.push({ name: '', lon: L.lon0 + (x + 0.5) * L.res, lat: L.lat1 - (y + 0.5) * L.res, kind: 'pick' })
    }
    return pts
  }, [L, pick, lesson.key, quake])

  const info = useMemo(() => {
    if (!L || pick === null || !use) return null
    const s = L.slope[pick], u = use[pick], m = wetnessOf(L, pick, WETNESS[wet].rt)
    const f = s < 5 ? null : factorOfSafety(s, m, quake, ROOT_C[u])
    const y = (pick / L.w) | 0, x = pick - y * L.w
    return { elev: L.elev[pick], slope: s, cls: SLOPE_CLASSES[slopeClass(s)], use: u, m, f, runout: Boolean(ro?.[pick]), lon: L.lon0 + (x + 0.5) * L.res, lat: L.lat1 - (y + 0.5) * L.res }
  }, [L, pick, use, wet, quake, ro])

  const state = (f: number | null) => (f === null || f >= 1.5 ? 'aman' : f >= 1 ? 'kritis' : 'runtuh')

  return (
    <>
      <WorkspaceHeader title="Simulasi">
        <Link href="/simulasi" className="atlas-button"><ArrowLeft size={16} aria-hidden="true" /><span className="hidden sm:inline">Semua simulasi</span></Link>
      </WorkspaceHeader>
      <main className="atlas-container atlas-work-content sim-page">
        <header className="sim-head">
          <span className="dash-eyebrow">Simulasi · Mitigasi bencana</span>
          <h1 className="atlas-title">Lab Longsor dan Kemiringan Lereng</h1>
          <p>Belajar sendiri langkah demi langkah dengan medan asli Puncak–Cipanas–Cianjur: cara mengukur dan mengelompokkan kemiringan lereng, mengapa lereng runtuh, bagaimana hujan, gempa, dan alih fungsi lahan memicunya, serta cara mengenali tanda dan mengurangi risikonya. Istilah yang <span className="sim-inline-term sim-inline-term--demo">bergaris bawah</span> dan label di peta bisa diklik.</p>
        </header>

        <ChapterNav chapters={lessons} current={lessonIndex} done={done} onPick={i => goStep(i, 0)} />
        <LessonPanel chapter={lessonIndex} step={stepIndex} steps={lesson.steps.length} title={step.title} text={step.text}
          onTerm={setTermKey} onStep={i => goStep(lessonIndex, i)} />

        {fsMode && (
          <section className="sim-controls bj-controls" aria-label="Pengaturan pemicu longsor">
            <div className="bj-sliders">
              <fieldset>
                <legend><button type="button" className="sim-inline-term" onClick={() => setTermKey('hujan')}>Kebasahan tanah</button></legend>
                <Segmented label="Kebasahan tanah" value={wet} onChange={setWet} options={WETNESS.map((w, k) => [k, w.name] as [number, string])} />
              </fieldset>
              <fieldset>
                <legend><button type="button" className="sim-inline-term" onClick={() => setTermKey('gempa')}>Guncangan gempa</button></legend>
                <label><span>k = <strong>{fmt(quake, 2)} g</strong>{quake === 0 ? ' (tanpa gempa)' : ''}</span>
                  <input type="range" min={0} max={0.3} step={0.025} value={quake} onChange={e => setQuake(Number(e.target.value))} aria-label="Koefisien guncangan gempa" /></label>
                <label><span><button type="button" className="sim-inline-term" onClick={() => setTermKey('alihfungsi')}>Lereng hutan/kebun yang dibuka</button>: <strong>{Math.round(opened * 100)}%</strong></span>
                  <input type="range" min={0} max={1} step={0.05} value={opened} onChange={e => setOpened(Number(e.target.value))} aria-label="Bagian lereng hutan dan kebun yang dibuka" /></label>
              </fieldset>
              {stats && (
                <div className="ls-stats">
                  <div data-state="runtuh"><small>Lereng runtuh (FK &lt; 1)</small><strong>±{fmt(stats.runtuh, stats.runtuh < 10 ? 1 : 0)} km²</strong></div>
                  <div data-state="kritis"><small>Kritis (FK 1–1,5)</small><strong>±{fmt(stats.kritis)} km²</strong></div>
                  <div data-state="luncur"><small>Jalur luncuran</small><strong>±{fmt(stats.luncur, stats.luncur < 10 ? 1 : 0)} km²</strong></div>
                </div>
              )}
            </div>
          </section>
        )}

        <section className="sim-map-card" aria-label="Peta simulasi">
          <LongsorMap L={L} viewKey={step.view} layer={step.layer} resetKey={`${lessonIndex}-${stepIndex}`}
            use={step.showUse ? use : null} fs={fs} runout={ro} points={points} tags={step.tags} onTerm={setTermKey} onPick={setPick} />
          {!L && <p className="ts-pick-msg" role="status">Memuat data ketinggian…</p>}
          {info && (
            <div className="ls-inspect" aria-live="polite">
              <strong>Titik yang diklik</strong>
              <span>{fmt(Math.abs(info.lat), 3)}° LS, {fmt(info.lon, 3)}° BT · {fmt(info.elev)} m dpl</span>
              <span><button type="button" className="sim-inline-term" onClick={() => setTermKey('derajatpersen')}>Kemiringan</button> {fmt(info.slope, 1)}° = {fmt(pctOf(info.slope))}% · <button type="button" className="sim-inline-term" onClick={() => setTermKey('kelaslereng')}>{info.cls.name}</button>{pctOf(info.slope) >= 40 ? <> · <button type="button" className="sim-inline-term" onClick={() => setTermKey('kawasanlindung')}>kriteria lindung</button></> : null}</span>
              {fsMode && <span>{USE_NAME[info.use]} · muka air {Math.round(info.m * 100)}% · <button type="button" className="sim-inline-term" onClick={() => setTermKey('faktorkeamanan')}>FK</button> <b data-state={state(info.f)}>{info.f === null ? 'datar (aman)' : info.f > 9 ? '> 9' : fmt(info.f, 2)}</b>{info.runout ? ' · di jalur luncuran' : ''}</span>}
              {!fsMode && <small>Klik titik lain di peta untuk membandingkan.</small>}
            </div>
          )}
          <div className="sim-legend tec-legend">
            <div className="tec-legend-row">
              <button type="button" onClick={() => setTermKey('dem')}><i className="tec-legend-line ls-legend-relief" /> Ketinggian 150 → 3.000 m</button>
              {step.layer === 'lereng' && SLOPE_CLASSES.map(c => (
                <button key={c.name} type="button" onClick={() => setTermKey('kelaslereng')}><i className="tec-legend-line" style={{ background: c.tone }} /> {c.name}</button>
              ))}
              {fsMode && <button type="button" onClick={() => setTermKey('faktorkeamanan')}><i className="tec-legend-line" style={{ background: FS_TONES.runtuh }} /> Runtuh (FK &lt; 1)</button>}
              {fsMode && <button type="button" onClick={() => setTermKey('faktorkeamanan')}><i className="tec-legend-line" style={{ background: FS_TONES.kritis }} /> Kritis (FK 1–1,5)</button>}
              {fsMode && <button type="button" onClick={() => setTermKey('jarakluncur')}><i className="tec-legend-line" style={{ background: FS_TONES.runout }} /> Jalur luncuran</button>}
              {step.showUse && <button type="button" onClick={() => setTermKey('akar')}><i className="tec-legend-line" style={{ background: '#226e3c' }} /> Hutan</button>}
              {step.showUse && <button type="button" onClick={() => setTermKey('akar')}><i className="tec-legend-line" style={{ background: '#96c450' }} /> Kebun teh & campuran</button>}
              {step.showUse && <button type="button" onClick={() => setTermKey('alihfungsi')}><i className="tec-legend-line" style={{ background: '#d65448' }} /> Ladang & permukiman</button>}
              <button type="button" onClick={() => setTermKey('gedepangrango')}><i className="ls-legend-peak" aria-hidden="true" /> Puncak gunung</button>
            </div>
            <p className="sim-source">
              Ketinggian: SRTM (NASA) melalui <a className="atlas-link" href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noreferrer">AWS Terrain Tiles</a>, kotak ±66 m. Kemiringan, arah aliran, dan faktor keamanan dihitung dari ketinggian itu dengan model lereng tak hingga (tanah 2 m, kohesi 4 kPa, φ 30°).
              {' '}Tutupan lahan adalah skenario menurut ketinggian, bukan peta lahan sebenarnya. Ini model belajar, bukan peta zona kerentanan gerakan tanah resmi dari Badan Geologi.
            </p>
          </div>
        </section>

        {lesson.diagrams.includes('kemiringan') && (
          <section className="atlas-card sim-panel" aria-labelledby="ls-kem">
            <h2 id="ls-kem">Derajat, persen, dan kelas lereng</h2>
            <p className="sim-panel-lead">Geser sudutnya. Segitiga diwarnai menurut kelas lereng yang sama dengan peta. Klik label untuk penjelasan.</p>
            <div className="sim-diagram-scroll"><Kemiringan onTerm={setTermKey} /></div>
          </section>
        )}

        {lesson.diagrams.includes('gaya') && (
          <section className="atlas-card sim-panel" aria-labelledby="ls-gaya">
            <h2 id="ls-gaya">Gaya pada lapisan tanah di lereng</h2>
            <p className="sim-panel-lead">Lapisan tanah 2 m di atas batuan. Panah merah = <Rich onTerm={setTermKey} text="[[gayapenggerak|gaya penggerak]]" />, panah hijau = <Rich onTerm={setTermKey} text="[[gayapenahan|gaya penahan]]" />. Kebasahan dan guncangan mengikuti pengaturan di atas peta; tutupan lahan bisa dipilih di sini.</p>
            <Segmented label="Tutupan lahan" value={diagUse} onChange={setDiagUse} options={USE_NAME.map((n, k) => [k, n] as [number, string])} />
            <div className="sim-diagram-scroll">
              <GayaLereng onTerm={setTermKey} wet={Math.min(1, [0, 0.25, 0.5, 0.75, 1][wet])} quake={quake} use={diagUse} deg={deg} setDeg={setDeg} />
            </div>
          </section>
        )}

        {lesson.diagrams.includes('jenis') && (
          <section className="atlas-card sim-panel" aria-labelledby="ls-jenis">
            <h2 id="ls-jenis"><button type="button" className="sim-inline-term" onClick={() => setTermKey('jenisgerakan')}>Enam jenis gerakan tanah</button></h2>
            <p className="sim-panel-lead">Pembagian menurut Badan Geologi, Kementerian ESDM. Klik gambar untuk penjelasan.</p>
            <JenisGerakan onTerm={setTermKey} />
          </section>
        )}

        {lesson.diagrams.includes('tanda') && (
          <section className="atlas-card sim-panel" aria-labelledby="ls-tanda">
            <h2 id="ls-tanda">Tanda-tanda awal longsor</h2>
            <p className="sim-panel-lead">Klik setiap tanda untuk penjelasan.</p>
            <div className="sim-diagram-scroll"><TandaLongsor onTerm={setTermKey} /></div>
          </section>
        )}

        {lesson.diagrams.includes('mitigasi') && (
          <section className="atlas-card sim-panel" aria-labelledby="ls-mit">
            <h2 id="ls-mit">Mitigasi longsor</h2>
            <ol className="bj-mit">
              <li><strong>Vegetatif</strong><span><Rich onTerm={setTermKey} text="Pertahankan hutan di lereng ≥ 40%, tanam pohon berakar dalam dan [[vetiver|akar wangi]] di tebing." /></span></li>
              <li><strong>Teknik</strong><span><Rich onTerm={setTermKey} text="[[drainase|Drainase lereng]], [[terasering|terasering]] dengan saluran pembuang, [[dinding|dinding penahan dan bronjong]]." /></span></li>
              <li><strong>Tata ruang</strong><span><Rich onTerm={setTermKey} text="Ikuti peta [[zona|zona kerentanan gerakan tanah]], jangan [[potonglereng|memotong kaki lereng]], pertimbangkan [[relokasi|relokasi]]." /></span></li>
              <li><strong>Kesiapsiagaan</strong><span><Rich onTerm={setTermKey} text="Kenali [[tanda|tanda-tanda]], pasang [[peringatandini|peringatan dini]], tentukan jalur dan tempat evakuasi." /></span></li>
            </ol>
          </section>
        )}

        {lesson.diagrams.includes('kejadian') && (
          <section className="atlas-card sim-panel" aria-labelledby="ls-kejadian">
            <h2 id="ls-kejadian">Belajar dari kejadian</h2>
            <ul className="ls-events">
              <li><button type="button" onClick={() => setTermKey('banjarnegara')}><strong>Jemblung, Banjarnegara</strong><small>12 Desember 2014 · pemicu hujan</small><span>Hujan lebat berhari-hari di lereng bertanah vulkanik tebal; satu dusun tertimbun.</span></button></li>
              <li><button type="button" onClick={() => setTermKey('ponorogo')}><strong>Banaran, Ponorogo</strong><small>1 April 2017 · pemicu hujan</small><span>Retakan sudah terlihat berminggu-minggu sebelumnya: tanda harus diikuti evakuasi.</span></button></li>
              <li><button type="button" onClick={() => setTermKey('sumedang')}><strong>Cimanggung, Sumedang</strong><small>9 Januari 2021 · pemicu hujan</small><span>Perumahan di kaki lereng yang dipotong; longsor susulan menimpa tim penolong.</span></button></li>
              <li><button type="button" onClick={() => setTermKey('gempacianjur')}><strong>Cugenang, Cianjur</strong><small>21 November 2022 · pemicu gempa</small><span>Gempa M5,6 dangkal memicu longsoran yang menimbun rumah dan jalan raya.</span></button></li>
            </ul>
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
