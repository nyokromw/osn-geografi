'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import { parseVideoSource, storedVideoSource, videoProviderName, videoThumbnail, videoWatchUrl } from '../lib/video-source'
import { landingVideoSlots, thumbnailPattern, type LandingVideo } from '../lib/landing-videos'

const toStored = (value: string) => { const source = parseVideoSource(value); return source ? storedVideoSource(source) : null }

const blank: LandingVideo[] = landingVideoSlots.map(posisi => ({ posisi, judul: '', youtube_id: '', thumbnail_url: '' }))

export function LandingVideoSettings() {
  const [slots, setSlots] = useState<LandingVideo[]>(blank)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [message, setMessage] = useState<{ error: boolean; text: string } | null>(null)

  useEffect(() => {
    let mounted = true
    void supabase.from('video_beranda').select('posisi, judul, youtube_id, thumbnail_url').order('posisi').then(({ data, error }) => {
      if (!mounted) return
      if (error) setLoadError(true)
      else setSlots(blank.map(slot => data?.find(item => item.posisi === slot.posisi) ?? slot))
      setLoading(false)
    })
    return () => { mounted = false }
  }, [])

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const updated = slots.map(slot => ({
      posisi: slot.posisi,
      judul: slot.judul.trim(),
      youtube_id: toStored(slot.youtube_id),
      thumbnail_url: slot.thumbnail_url?.trim() || null,
    }))
    const invalid = updated.find(slot => !slot.judul || !slot.youtube_id)
    if (invalid) {
      setMessage({ error: true, text: 'Periksa judul dan tautan YouTube/Google Drive pada Video ' + invalid.posisi + '.' })
      return
    }
    const badThumb = updated.find(slot => slot.thumbnail_url && !thumbnailPattern.test(slot.thumbnail_url))
    if (badThumb) {
      setMessage({ error: true, text: 'Thumbnail Video ' + badThumb.posisi + ' harus link https:// atau path seperti /brand/gambar.jpg.' })
      return
    }
    setSaving(true)
    setMessage(null)
    try {
      const { error } = await supabase.from('video_beranda').upsert(updated, { onConflict: 'posisi' })
      setMessage(error
        ? { error: true, text: 'Video beranda gagal disimpan. Coba lagi.' }
        : { error: false, text: 'Video beranda sudah diperbarui.' })
    } finally {
      setSaving(false)
    }
  }

  function change(position: number, field: 'judul' | 'youtube_id' | 'thumbnail_url', value: string) {
    setSlots(current => current.map(slot => slot.posisi === position ? { ...slot, [field]: value } : slot))
  }

  return (
    <section className="max-w-3xl">
      <h2 className="text-xl font-black">Video beranda</h2>
      <p className="mt-1 text-sm text-gray-600">Pilih tiga video (YouTube atau Google Drive) untuk karusel di halaman publik. Urutan mengikuti nomor slot. Pratinjau muncul otomatis setelah tautan ditempel.</p>
      <a href="/" target="_blank" rel="noreferrer" className="atlas-link mt-2 inline-block text-sm">Lihat beranda ↗</a>
      {loading ? <p className="mt-4 text-sm text-gray-600">Memuat pengaturan…</p> : loadError ? (
        <p className="atlas-notice mt-4" data-error="true" role="alert">Pengaturan belum dapat dimuat. Muat ulang halaman untuk mencoba lagi.</p>
      ) : (
        <form className="mt-5 grid gap-4" onSubmit={save}>
          {slots.map(slot => {
            const preview = parseVideoSource(slot.youtube_id)
            return (
              <fieldset key={slot.posisi} className="atlas-card grid gap-4 px-4 pb-4 sm:grid-cols-[11rem_minmax(0,1fr)]">
                <legend className="px-1 text-sm font-bold">Video {slot.posisi}{slot.posisi === 1 ? ' · tampil pertama' : ''}</legend>
                <div className="relative aspect-video overflow-hidden rounded-lg bg-forest-800 text-[#fff7e7]">
                  {preview ? (
                    <a href={videoWatchUrl(preview)} target="_blank" rel="noreferrer" title={'Buka di ' + videoProviderName(preview)}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={slot.thumbnail_url?.trim() || videoThumbnail(preview, 'md')} alt={'Pratinjau ' + (slot.judul || 'video ' + slot.posisi)}
                        className="absolute inset-0 size-full object-cover" />
                    </a>
                  ) : (
                    <span className="grid size-full place-items-center px-3 text-center text-xs">
                      {slot.youtube_id ? 'Tautan belum valid' : 'Belum ada video'}
                    </span>
                  )}
                </div>
                <div className="grid gap-3">
                  <label className="grid gap-1 text-sm font-semibold">Judul video
                    <input className="atlas-field" value={slot.judul} maxLength={90} required disabled={saving}
                      onChange={event => change(slot.posisi, 'judul', event.target.value)} />
                  </label>
                  <label className="grid gap-1 text-sm font-semibold">Tautan YouTube atau Google Drive
                    <input className="atlas-field" value={slot.youtube_id} required disabled={saving}
                      placeholder="Link YouTube atau https://drive.google.com/file/d/…"
                      onChange={event => change(slot.posisi, 'youtube_id', event.target.value)} />
                  </label>
                  <label className="grid gap-1 text-sm font-semibold">Thumbnail kustom <span className="font-normal text-gray-500">(opsional; kosongkan untuk thumbnail otomatis. Untuk video Drive sebaiknya diisi)</span>
                    <input className="atlas-field" value={slot.thumbnail_url ?? ''} disabled={saving}
                      placeholder="https://… atau /brand/promo-thumbnail.jpg"
                      onChange={event => change(slot.posisi, 'thumbnail_url', event.target.value)} />
                  </label>
                </div>
              </fieldset>
            )
          })}
          {message && <p className="atlas-notice" data-error={message.error} role={message.error ? 'alert' : 'status'}>{message.text}</p>}
          <button className="atlas-button atlas-button--primary justify-self-start" type="submit" disabled={saving}>
            {saving ? 'Menyimpan…' : 'Simpan Video Beranda'}
          </button>
        </form>
      )}
    </section>
  )
}
