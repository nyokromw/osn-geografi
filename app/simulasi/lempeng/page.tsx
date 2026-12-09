'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { WorkspaceHeader } from '../../components/atlas'
import { TectonicMap, KIND_COLOR, depthColor, type BoundaryKind, type Layers } from './tectonic-map'
import { BenioffProfile, BoundarySection, EarthLayers, type SectionKind } from './diagrams'
import { glossary } from './glossary'
import { lessons } from './lessons'
import { ChapterNav, LessonPanel, QuizCard, Segmented, TermDialog, TermGrid, useDone } from '../shared'
import '../simulasi.css'

const layerNames: Record<keyof Layers, string> = { plates: 'Warna lempeng', bounds: 'Batas lempeng', quakes: 'Gempa M5,5+', volcanoes: 'Gunung api' }
const kindTerm: Record<BoundaryKind, string> = { divergen: 'divergen', konvergen: 'konvergen', transform: 'transform' }
const kindName: Record<BoundaryKind, string> = { divergen: 'Divergen (menjauh)', konvergen: 'Konvergen (mendekat)', transform: 'Transform (berpapasan)' }

export default function LabLempengPage() {
  const [lessonIndex, setLessonIndex] = useState(0)
  const [stepIndex, setStepIndex] = useState(0)
  const lesson = lessons[lessonIndex]
  const step = lesson.steps[stepIndex]
  const [layers, setLayers] = useState<Layers>({ ...lesson.layers, ...step.layers })
  const [focus, setFocus] = useState<BoundaryKind | 'all'>(step.focus ?? 'all')
  const [section, setSection] = useState<SectionKind>(step.section ?? 'divergen')
  const [minMag, setMinMag] = useState(step.minMag ?? 5.5)
  const [shown, setShown] = useState(0)
  const [termKey, setTermKey] = useState<string | null>(null)
  const [done, markDone] = useDone('lab-lempeng-selesai')

  const goStep = (li: number, si: number) => {
    const l = lessons[li], s = l.steps[si]
    setLessonIndex(li); setStepIndex(si)
    if (si === 0) setLayers({ ...l.layers, ...s.layers })
    else if (s.layers) setLayers(prev => ({ ...prev, ...s.layers }))
    setFocus(s.focus ?? (si === 0 ? 'all' : focus))
    if (s.section) setSection(s.section)
    if (s.minMag !== undefined) setMinMag(s.minMag)
    else if (si === 0) setMinMag(5.5)
  }

  return (
    <>
      <WorkspaceHeader title="Simulasi">
        <Link href="/simulasi" className="atlas-button"><ArrowLeft size={16} aria-hidden="true" /><span className="hidden sm:inline">Semua simulasi</span></Link>
      </WorkspaceHeader>
      <main className="atlas-container atlas-work-content sim-page">
        <header className="sim-head">
          <span className="dash-eyebrow">Simulasi · Litosfer</span>
          <h1 className="atlas-title">Lab Lempeng Tektonik</h1>
          <p>Belajar sendiri langkah demi langkah dengan data nyata: batas lempeng ilmiah, gempa asli sejak 1990, dan gunung api Indonesia. Tekan <b>Lanjut</b> dan peta akan menyesuaikan. Istilah yang <span className="sim-inline-term sim-inline-term--demo">bergaris bawah</span> dan label di peta bisa diklik.</p>
        </header>

        <ChapterNav chapters={lessons} current={lessonIndex} done={done} onPick={i => goStep(i, 0)} />
        <LessonPanel chapter={lessonIndex} step={stepIndex} steps={lesson.steps.length} title={step.title} text={step.text}
          onTerm={setTermKey} onStep={i => goStep(lessonIndex, i)} />

        <section className="sim-controls" aria-label="Pengaturan simulasi">
          <Segmented<BoundaryKind | 'all'> label="Sorot batas lempeng" value={focus} onChange={setFocus}
            options={[['all', 'Semua'], ['divergen', 'Divergen'], ['konvergen', 'Konvergen'], ['transform', 'Transform']]} />
          {layers.quakes && <Segmented<number> label={`Gempa ditampilkan (${shown.toLocaleString('id-ID')} kejadian)`} value={minMag} onChange={setMinMag}
            options={[[5.5, 'M5,5+'], [6.5, 'M6,5+'], [7, 'M7+'], [7.5, 'M7,5+']]} />}
        </section>

        <section className="sim-map-card" aria-label="Peta simulasi">
          <div className="sim-layer-bar">
            <div className="sim-layers" role="group" aria-label="Lapisan peta">
              {(Object.keys(layerNames) as (keyof Layers)[]).map(key => (
                <label key={key}><input type="checkbox" checked={layers[key]} onChange={() => setLayers(l => ({ ...l, [key]: !l[key] }))} />{' '}
                  {key === 'quakes' ? `Gempa M${String(minMag).replace('.', ',')}+` : layerNames[key]}</label>
              ))}
            </div>
          </div>
          <TectonicMap resetKey={`${lessonIndex}-${stepIndex}`} viewKey={lesson.view} layers={layers} focus={focus} minMag={minMag} tags={step.tags} onTerm={setTermKey}
            onStats={s => setShown(s.shown)} />
          <div className="sim-legend tec-legend">
            {layers.bounds && (
              <div className="tec-legend-row">
                {(Object.keys(KIND_COLOR) as BoundaryKind[]).map(k => (
                  <button key={k} type="button" onClick={() => setTermKey(kindTerm[k])}><i className="tec-legend-line" style={{ background: KIND_COLOR[k] }} /> {kindName[k]}</button>
                ))}
              </div>
            )}
            {layers.quakes && (
              <div className="tec-legend-row">
                <span>Kedalaman gempa:</span>
                <button type="button" onClick={() => setTermKey('kedalaman')}><i className="tec-legend-dot" style={{ background: depthColor(10) }} /> dangkal &lt;70 km</button>
                <button type="button" onClick={() => setTermKey('kedalaman')}><i className="tec-legend-dot" style={{ background: depthColor(100) }} /> menengah 70–300 km</button>
                <button type="button" onClick={() => setTermKey('kedalaman')}><i className="tec-legend-dot" style={{ background: depthColor(400) }} /> dalam &gt;300 km</button>
                <button type="button" onClick={() => setTermKey('magnitudo')}>Titik besar = magnitudo besar</button>
              </div>
            )}
            {layers.volcanoes && lesson.view === 'indonesia' && (
              <div className="tec-legend-row">
                <button type="button" onClick={() => setTermKey('gunungapiindonesia')}><i className="tec-legend-volc" aria-hidden="true" /> Gunung api aktif (pilihan, posisi dibulatkan)</button>
              </div>
            )}
            <p className="sim-source">
              Batas &amp; lempeng: model PB2002 (Bird, 2003) via Hugo Ahlenius/Nordpil, lisensi ODC-BY. Gempa: katalog <a className="atlas-link" href="https://earthquake.usgs.gov/earthquakes/search/" target="_blank" rel="noreferrer">USGS</a> M5,5+ tahun 1990–2026.
              Peta dasar: <a className="atlas-link" href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">Natural Earth</a>. Arahkan kursor/ketuk titik gempa untuk melihat detail.
            </p>
          </div>
        </section>

        {lesson.diagrams.includes('layers') && (
          <section className="atlas-card sim-panel" aria-labelledby="tec-layers">
            <h2 id="tec-layers">Penampang isi bumi</h2>
            <p className="sim-panel-lead">Tebal lapisan digambar sesuai skala (jari-jari bumi ±6.371 km), kecuali garis kerak yang dipertebal agar terlihat. Klik nama lapisan untuk penjelasan.</p>
            <div className="sim-diagram-scroll"><EarthLayers onTerm={setTermKey} /></div>
          </section>
        )}

        {lesson.diagrams.includes('section') && (
          <section className="atlas-card sim-panel" aria-labelledby="tec-section">
            <h2 id="tec-section">Penampang batas lempeng</h2>
            <Segmented<SectionKind> label="Jenis penampang" value={section} onChange={setSection}
              options={[['divergen', 'Divergen'], ['subduksi', 'Subduksi'], ['kolisi', 'Tumbukan benua'], ['transform', 'Transform']]} />
            <p className="sim-panel-lead">Gambar skematis (tidak berskala). Panah menunjukkan arah gerak lempeng; klik label untuk penjelasan.</p>
            <div className="sim-diagram-scroll"><BoundarySection kind={section} onTerm={setTermKey} /></div>
          </section>
        )}

        {lesson.diagrams.includes('benioff') && (
          <section className="atlas-card sim-panel" aria-labelledby="tec-benioff">
            <h2 id="tec-benioff">Penampang gempa di bawah Jawa (data asli USGS)</h2>
            <p className="sim-panel-lead">Setiap titik adalah gempa M5,5+ antara 105°–115° BT, digambar menurut jaraknya dari palung dan kedalamannya. Pola miringnya adalah lempeng yang menunjam.</p>
            <div className="sim-diagram-scroll"><BenioffProfile onTerm={setTermKey} /></div>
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
