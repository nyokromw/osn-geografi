import Link from 'next/link'
import { ArrowRight, Layers3, PlayCircle } from 'lucide-react'
import type { ExamScore } from './exam'

/** After a tryout: point the student at per-chapter practice (and videos when the score is low). */
export function NextStep({ score }: { score: ExamScore }) {
  const total = score.benar + score.salah + score.kosong
  const accuracy = total ? Math.round(score.benar / total * 100) : 0
  const low = accuracy < 50
  return (
    <section className="atlas-card mt-6 p-5" aria-labelledby="next-step-title">
      <span className="dash-eyebrow">Langkah berikutnya</span>
      <h2 id="next-step-title" className="text-lg font-bold">
        {low ? 'Kuatkan konsep dulu, lalu latihan per bab' : 'Naikkan skor lewat latihan per bab'}
      </h2>
      <p className="mt-1 text-sm leading-relaxed text-gray-600">
        Akurasi tryout ini {accuracy}%. Cek pembahasan di bawah, catat bab yang paling banyak salah,
        lalu kerjakan soal pendalaman bab itu. Hasilnya tercatat di grafik kemajuanmu.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href="/dashboard?tab=pendalaman" className="atlas-button atlas-button--primary">
          <Layers3 size={16} aria-hidden="true" /> Latihan per bab <ArrowRight size={15} aria-hidden="true" />
        </Link>
        {low && <Link href="/dashboard?tab=video" className="atlas-button">
          <PlayCircle size={16} aria-hidden="true" /> Tonton video konsep
        </Link>}
      </div>
    </section>
  )
}
