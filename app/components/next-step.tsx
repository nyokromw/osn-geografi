import Link from 'next/link'
import { ArrowRight, Layers3, PlayCircle, Repeat, Trophy } from 'lucide-react'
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

export type Rank = { peringkat: number; peserta: number; skor: number; rata_rata: number; tertinggi: number }

/** Where the caller's first attempt stands among everyone's first attempt on the same package. */
export function RankCard({ rank }: { rank: Rank }) {
  const top = Math.max(1, Math.round(rank.peringkat / rank.peserta * 100))
  return (
    <section className="rank-card mt-6" aria-labelledby="rank-title">
      <div className="rank-card-badge"><Trophy size={22} aria-hidden="true" /></div>
      <div className="grow">
        <p className="text-xs font-bold uppercase tracking-[.08em] text-[#ffd9c7]">Peringkat di paket ini</p>
        <h2 id="rank-title" className="text-2xl font-bold">#{rank.peringkat} <span className="text-base font-semibold text-[#dfe9e2]">dari {rank.peserta} peserta</span></h2>
        <p className="mt-1 text-sm text-[#dfe9e2]">
          {rank.peserta > 1 ? `Kamu masuk top ${top}%. ` : 'Kamu peserta pertama di paket ini. '}
          Skor percobaan pertamamu {rank.skor} · rata-rata peserta {rank.rata_rata} · tertinggi {rank.tertinggi}.
        </p>
        <p className="mt-2 flex items-center gap-1.5 text-xs text-[#ffd9c7]"><Repeat size={13} aria-hidden="true" /> Soal yang salah otomatis masuk Drill Harian untuk diulang.</p>
      </div>
    </section>
  )
}
