'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { WorkspaceHeader } from '../../components/atlas'
import { VolcanoMap } from './volcano-map'
import { EruptionLab, SHAPES, Shapes, SubductionMagma, VeiChart, type ShapeKey } from './diagrams'
import { GAS_NAMES, LEVELS, VISCOSITY, eruptionType, type Gas, type Viscosity } from './volcano-model'
import { glossary } from './glossary'
import { lessons } from './lessons'
import { ChapterNav, LessonPanel, QuizCard, Rich, Segmented, TermDialog, TermGrid, useDone } from '../shared'
import '../simulasi.css'

export default function LabGunungApiPage() {
  const [lessonIndex, setLessonIndex] = useState(0)
  const [stepIndex, setStepIndex] = useState(0)
  const lesson = lessons[lessonIndex]
  const step = lesson.steps[stepIndex]
  const [v, setV] = useState<Viscosity>('encer')
  const [gas, setGas] = useState<Gas>(1)
  const [lake, setLake] = useState(false)
  const [shape, setShape] = useState<ShapeKey>('strato')
  const [termKey, setTermKey] = useState<string | null>(null)
  const [done, markDone] = useDone('lab-gunung-api-selesai')
  const type = eruptionType(v, gas, lake)
  const magma = VISCOSITY[v]

  const goStep = (li: number, si: number) => {
    const s = lessons[li].steps[si]
    setLessonIndex(li); setStepIndex(si)
    if (s.lab) { setV(s.lab.v); setGas(s.lab.gas); setLake(Boolean(s.lab.lake)) }
    if (s.shape) setShape(s.shape)
  }

  return (
    <>
      <WorkspaceHeader title="Simulasi">
        <Link href="/simulasi" className="atlas-button"><ArrowLeft size={16} aria-hidden="true" /><span className="hidden sm:inline">Semua simulasi</span></Link>
      </WorkspaceHeader>
      <main className="atlas-container atlas-work-content sim-page">
        <header className="sim-head">
          <span className="dash-eyebrow">Simulasi · Litosfer</span>
          <h1 className="atlas-title">Lab Gunung Api &amp; Erupsi</h1>
          <p>Belajar sendiri langkah demi langkah: dari mana magma berasal, mengapa letusan ada yang meleleh dan ada yang meledak, bentuk-bentuk gunung api, sampai bahaya dan mitigasinya, dengan letusan nyata di peta sungguhan. Istilah yang <span className="sim-inline-term sim-inline-term--demo">bergaris bawah</span> dan label di peta bisa diklik.</p>
        </header>

        <ChapterNav chapters={lessons} current={lessonIndex} done={done} onPick={i => goStep(i, 0)} />
        <LessonPanel chapter={lessonIndex} step={stepIndex} steps={lesson.steps.length} title={step.title} text={step.text}
          onTerm={setTermKey} onStep={i => goStep(lessonIndex, i)} />

        <section className="sim-map-card" aria-label="Peta simulasi">
          <VolcanoMap resetKey={`${lessonIndex}-${stepIndex}`} viewKey={step.view} highlight={step.highlight ?? []}
            rings={step.rings ?? []} plume={step.plume} places={step.places ?? []} tags={step.tags} onTerm={setTermKey} />
          <div className="sim-legend tec-legend">
            <div className="tec-legend-row">
              <button type="button" onClick={() => setTermKey('gunungapi')}><i className="tec-legend-volc" aria-hidden="true" /> Gunung api aktif</button>
              <button type="button" onClick={() => setTermKey('subduksi')}><i className="tec-legend-line" style={{ background: 'rgba(27,50,43,.4)' }} /> Batas lempeng</button>
              {step.rings && step.rings.map(r => (
                <button key={r.km} type="button" onClick={() => setTermKey('merapi2010')}><i className="tec-legend-dot va-legend-ring" style={{ borderColor: r.color }} /> Radius {r.label} dari puncak</button>
              ))}
              {step.plume && <button type="button" onClick={() => setTermKey('abu')}><i className="tec-legend-line va-legend-plume" /> Arah sebaran abu (disederhanakan)</button>}
              {step.places && <button type="button" onClick={() => setTermKey(step.view === 'merapi' ? 'krb' : 'kelud2014')}><i className="tec-legend-dot va-legend-city" /> Kota</button>}
            </div>
            <p className="sim-source">
              Lokasi gunung api: <a className="atlas-link" href="https://volcano.si.edu/" target="_blank" rel="noreferrer">Smithsonian Global Volcanism Program</a>. Peta dasar: <a className="atlas-link" href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">Natural Earth</a>; garis tipis abu-abu adalah batas lempeng PB2002.
              {step.rings && ' Lingkaran adalah radius pengungsian 2010 (PVMBG/BNPB), bukan peta KRB resmi.'}
              {step.plume && ' Bentuk sebaran abu hanya ilustrasi arah; sebaran sebenarnya bergantung pada angin di tiap ketinggian.'}
            </p>
          </div>
        </section>

        {lesson.diagrams.includes('subduksi') && (
          <section className="atlas-card sim-panel" aria-labelledby="va-sub">
            <h2 id="va-sub">Dari mana magma gunung api Indonesia?</h2>
            <p className="sim-panel-lead">Penampang zona subduksi dari selatan (kiri) ke utara (kanan), seperti di bawah Jawa. Klik label untuk penjelasan.</p>
            <div className="sim-diagram-scroll"><SubductionMagma onTerm={setTermKey} /></div>
          </section>
        )}

        {lesson.diagrams.includes('lab') && (
          <section className="atlas-card sim-panel" aria-labelledby="va-lab">
            <h2 id="va-lab">Laboratorium erupsi</h2>
            <p className="sim-panel-lead">Atur sifat magma, lalu lihat tipe letusannya. Aturan ini mengikuti klasifikasi tipe letusan di buku geografi; gunung api sungguhan bisa berganti tipe dari satu letusan ke letusan lain.</p>
            <div className="sim-controls va-controls">
              <Segmented label="Kekentalan magma" value={v} onChange={setV}
                options={(Object.keys(VISCOSITY) as Viscosity[]).map(k => [k, VISCOSITY[k].name])} />
              <Segmented label="Tekanan gas" value={gas} onChange={setGas}
                options={([1, 2, 3, 4] as Gas[]).map(g => [g, GAS_NAMES[g][0].toUpperCase() + GAS_NAMES[g].slice(1)])} />
              <Segmented label="Danau kawah" value={lake ? 'ya' : 'tidak'} onChange={x => setLake(x === 'ya')} options={[['tidak', 'Tidak ada'], ['ya', 'Ada']]} />
            </div>
            <div className="sim-diagram-scroll"><EruptionLab type={type} viscosity={v} lake={lake} onTerm={setTermKey} /></div>
            <div className="va-result">
              <div>
                <span className="dash-eyebrow">Hasil</span>
                <h3><button type="button" className="sim-inline-term" onClick={() => setTermKey(type.key)}>{type.name}</button> <small data-style={type.style}>{type.style}</small></h3>
                <p>{type.what}</p>
                <p><b>Contoh:</b> {type.example}</p>
              </div>
              <dl>
                <div><dt>Magma</dt><dd>{magma.rock}, silika {magma.silica}, {magma.temp}</dd></div>
                <div><dt>Tekanan gas</dt><dd>{GAS_NAMES[gas]}</dd></div>
                <div><dt>Ukuran letusan</dt><dd><button type="button" className="sim-inline-term" onClick={() => setTermKey('vei')}>VEI</button> {type.vei}</dd></div>
                <div><dt>Ciri</dt><dd>{type.column}</dd></div>
              </dl>
            </div>
            {v === 'encer' && gas >= 3 && <p className="sim-panel-lead va-note"><Rich onTerm={setTermKey} text="Pada magma encer, gas mudah lepas sebelum tekanannya terkumpul, sehingga letusan tetap kecil. Letusan besar dari magma encer memang ada, tetapi jarang." /></p>}
          </section>
        )}

        {lesson.diagrams.includes('shapes') && (
          <section className="atlas-card sim-panel" aria-labelledby="va-shape">
            <h2 id="va-shape">Bentuk gunung api</h2>
            <div className="sim-controls va-controls va-controls--shape">
              <Segmented label="Pilih bentuk" value={shape} onChange={setShape}
                options={(Object.keys(SHAPES) as ShapeKey[]).map(k => [k, SHAPES[k].name.split(' (')[0]])} />
            </div>
            <div className="sim-diagram-scroll"><Shapes shape={shape} onTerm={setTermKey} /></div>
            <p className="sim-panel-lead">{SHAPES[shape].note}</p>
          </section>
        )}

        {lesson.diagrams.includes('vei') && (
          <section className="atlas-card sim-panel" aria-labelledby="va-vei">
            <h2 id="va-vei">Seberapa besar letusannya?</h2>
            <p className="sim-panel-lead">Letusan nyata pada skala VEI. Klik nama letusan untuk penjelasan.</p>
            <div className="sim-diagram-scroll"><VeiChart onTerm={setTermKey} /></div>
          </section>
        )}

        {lesson.diagrams.includes('status') && (
          <section className="atlas-card sim-panel" aria-labelledby="va-status">
            <h2 id="va-status"><button type="button" className="sim-inline-term" onClick={() => setTermKey('status')}>Tingkat aktivitas gunung api (PVMBG)</button></h2>
            <ol className="va-levels">
              {LEVELS.map(l => (
                <li key={l.level} style={{ borderColor: l.color }}>
                  <strong><i style={{ background: l.color }} aria-hidden="true" />Level {l.level} · {l.name}</strong>
                  <span>{l.what}</span>
                </li>
              ))}
            </ol>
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
