'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowRight, Medal } from 'lucide-react'
import { supabase } from '../lib/supabase'

type Row = { peringkat: number; nama: string; provinsi: string | null; skor: number; saya: boolean }
type Board = { peserta: number; teratas: Row[]; saya: Row | null }

function BoardRow({ row }: { row: Row }) {
  return (
    <li className="board-row" data-me={row.saya || undefined} data-top={row.peringkat <= 3 ? row.peringkat : undefined}>
      <span className="board-rank">{row.peringkat <= 3 ? <Medal size={16} aria-label={`Peringkat ${row.peringkat}`} /> : row.peringkat}</span>
      <span className="board-who">
        <span className="board-name">{row.nama}</span>
        <span className="board-prov">{row.saya && <em>Kamu · </em>}{row.provinsi ?? 'Provinsi belum diisi'}</span>
      </span>
      <span className="board-score">{row.skor}</span>
    </li>
  )
}

/** Leaderboard for one tryout package: censored names (done in the database), first attempt only. */
export function Leaderboard({ paketId, limit = 10, more = false }: { paketId: number; limit?: number; more?: boolean }) {
  const [board, setBoard] = useState<Board | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let active = true
    void supabase.rpc('papan_peringkat', { p_paket: paketId, p_limit: limit }).then(({ data, error }) => {
      if (!active) return
      if (error || !data) setFailed(true)
      else setBoard(data as Board)
    })
    return () => { active = false }
  }, [paketId, limit])

  if (failed) return <p className="text-sm text-gray-500">Papan peringkat belum dapat dimuat.</p>
  if (!board) return <p className="text-sm text-gray-500">Memuat papan peringkat…</p>
  if (!board.teratas.length) return <p className="text-sm text-gray-500">Belum ada peserta di paket ini. Jadilah yang pertama!</p>

  return (
    <section className="board" aria-labelledby={`board-${paketId}`}>
      <div className="board-head">
        <h2 id={`board-${paketId}`}>{board.teratas.length >= board.peserta ? 'Papan peringkat' : `${board.teratas.length} besar`}</h2>
        <span>{board.peserta} peserta</span>
      </div>
      <ol className="board-list">
        {board.teratas.map((row, i) => <BoardRow key={i} row={row} />)}
        {board.saya && <>
          <li className="board-gap" aria-hidden="true">⋯</li>
          <BoardRow row={board.saya} />
        </>}
      </ol>
      <p className="board-note">Dihitung dari percobaan pertama tiap peserta. Nama disamarkan untuk menjaga privasi.</p>
      {more && board.peserta > limit && <Link href={`/peringkat/${paketId}`} className="board-more">
        Lihat 50 besar <ArrowRight size={14} aria-hidden="true" />
      </Link>}
    </section>
  )
}
