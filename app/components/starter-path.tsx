'use client'

import Link from 'next/link'
import { useEffect, useState, type ReactNode } from 'react'
import { CheckCircle2, ClipboardList, MessageCircle, Orbit, X, Zap } from 'lucide-react'
import { supabase } from '../lib/supabase'

// Browser-side marks for steps the database does not record.
export const labTriedKey = 'osngeo:lab-dicoba'
export const waJoinedKey = 'osngeo:wa-gabung'
const dismissedKey = 'osngeo:mulai-tutup'

export function markStep(key: string) {
  try { localStorage.setItem(key, new Date().toISOString()) } catch { /* private mode: the step just stays open */ }
}
function hasMark(key: string) {
  try { return !!localStorage.getItem(key) } catch { return false }
}

type Step = { key: string; done: boolean; icon: ReactNode; title: string; detail: string; action: (className: string) => ReactNode }

/**
 * "Mulai di sini": the first four things a new account should do, in order of effort.
 * A lab (no score, pure curiosity), a 10-question drill (quick score), a full free tryout (ranking), the WhatsApp group.
 */
export function StarterPath({ tryoutDone, onTryout }: { tryoutDone: boolean; onTryout: () => void }) {
  const [state, setState] = useState<{ lab: boolean; drill: boolean; wa: boolean; waLink: string | null; dismissed: boolean } | null>(null)

  useEffect(() => {
    let active = true
    void Promise.all([
      supabase.from('drill_harian').select('tanggal', { count: 'exact', head: true }),
      supabase.from('grup_whatsapp').select('link').eq('aktif', true).order('urutan').limit(1),
    ]).then(([drills, groups]) => {
      if (!active) return
      setState({
        lab: hasMark(labTriedKey), drill: (drills.count ?? 0) > 0, wa: hasMark(waJoinedKey),
        waLink: (groups.data?.[0]?.link as string | undefined) || null, dismissed: hasMark(dismissedKey),
      })
    })
    return () => { active = false }
  }, [])

  if (!state || state.dismissed) return null

  const steps: Step[] = [
    { key: 'lab', done: state.lab, icon: <Orbit size={18} aria-hidden="true" />, title: 'Coba satu simulasi',
      detail: 'Klik El Niño dan La Niña, lihat sendiri hujan berpindah. ±5 menit.',
      action: c => <Link href="/simulasi/lab-iklim" className={c}>Buka Lab Iklim</Link> },
    { key: 'drill', done: state.drill, icon: <Zap size={18} aria-hidden="true" />, title: 'Tes kilat 10 soal',
      detail: 'Langsung dapat skor dan pembahasan. ±10 menit.',
      action: c => <Link href="/drill" className={c}>Mulai 10 soal</Link> },
    { key: 'tryout', done: tryoutDone, icon: <ClipboardList size={18} aria-hidden="true" />, title: 'Tryout gratis lengkap',
      detail: 'Lihat peringkatmu di antara peserta lain. Bisa disimpan dan dilanjutkan kapan saja.',
      action: c => <button type="button" className={c} onClick={onTryout}>Pilih tryout</button> },
  ]
  if (state.waLink) steps.push({ key: 'wa', done: state.wa, icon: <MessageCircle size={18} aria-hidden="true" />, title: 'Gabung grup WhatsApp',
    detail: 'Info tryout mingguan, soal prediksi, dan tanya jawab bareng teman OSN.',
    action: c => <a href={state.waLink!} target="_blank" rel="noreferrer" className={c}
      onClick={() => { markStep(waJoinedKey); setState(s => s && { ...s, wa: true }) }}>Gabung</a> })

  const doneCount = steps.filter(step => step.done).length
  if (doneCount === steps.length) return null
  const next = steps.find(step => !step.done)!

  return (
    <section className="atlas-card starter" aria-labelledby="starter-title">
      <header className="starter-head">
        <div>
          <span className="dash-eyebrow">Mulai di sini</span>
          <h2 id="starter-title">{doneCount === 0 ? `${steps.length === 4 ? 'Empat' : 'Tiga'} langkah pertama di OSNGEO.id` : `${doneCount} dari ${steps.length} langkah selesai`}</h2>
        </div>
        <button type="button" className="starter-close" aria-label="Sembunyikan langkah awal" title="Sembunyikan"
          onClick={() => { markStep(dismissedKey); setState(s => s && { ...s, dismissed: true }) }}>
          <X size={18} aria-hidden="true" />
        </button>
      </header>
      <div className="starter-meter" role="img" aria-label={`${doneCount} dari ${steps.length} langkah selesai`}>
        <span style={{ width: (doneCount / steps.length * 100) + '%' }} />
      </div>
      <ol className="starter-steps">
        {steps.map((step, index) => (
          <li key={step.key} className="starter-step" data-done={step.done} data-next={step === next}>
            <span className="starter-step-icon">{step.done ? <CheckCircle2 size={18} aria-hidden="true" /> : step.icon}</span>
            <div className="grow">
              <h3><span className="sr-only">Langkah {index + 1}: </span>{step.title}{step.done && <span className="sr-only"> (selesai)</span>}</h3>
              <p>{step.detail}</p>
            </div>
            {!step.done && step.action(step === next ? 'atlas-button atlas-button--primary' : 'atlas-button')}
          </li>
        ))}
      </ol>
    </section>
  )
}
