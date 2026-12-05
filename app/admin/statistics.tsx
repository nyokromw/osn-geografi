'use client'

import { useEffect, useState } from 'react'
import { Activity, BarChart3, BookOpen, Eye, RefreshCw, UserPlus, Users } from 'lucide-react'
import { supabase } from '../lib/supabase'
import './statistics.css'

type Daily = { day: string; pageviews: number; visitors: number; tryouts: number; practices: number; drills: number }
type Report = {
  generated_at: string
  tracking_started_at: string
  since: string
  metrics: {
    pageviews: number; visitors: number; sessions: number; online: number; active_users: number
    learning_users: number; registered: number; new_accounts: number; tryouts: number; practices: number; drills: number
  }
  daily: Daily[]
  pages: { path: string; views: number; visitors: number }[]
  sources: { source: string; sessions: number }[]
  devices: { device: string; visitors: number }[]
  recent: { at: string; kind: string; detail: string; name: string }[]
  online_users: { session_id: string; name: string; path: string; last_seen: string }[]
}

const numbers = new Intl.NumberFormat('id-ID')
const dates = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short' })
const times = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
const labels: Record<string, string> = {
  '/': 'Beranda', '/login': 'Masuk', '/register': 'Pendaftaran', '/dashboard': 'Dashboard siswa',
  '/akun': 'Akun', '/pembayaran': 'Pembayaran', '/drill': 'Drill harian',
}
const activityLabels: Record<string, string> = {
  pageview: 'Membuka halaman', tryout: 'Tryout selesai', pendalaman: 'Pendalaman selesai',
  drill: 'Drill selesai', tersimpan: 'Menyimpan tryout', daftar: 'Mendaftar',
}
function pageName(path: string) {
  if (labels[path]) return labels[path]
  const parts = path.split('/')
  const kind = { tryout: 'Tryout', pendalaman: 'Pendalaman', modul: 'Modul' }[parts[1]]
  return kind ? kind + ' #' + parts[2] : path
}
function dayLabel(day: string) { return dates.format(new Date(day + 'T12:00:00+07:00')) }
function studyCount(day: Daily) { return day.tryouts + day.practices + day.drills }

function DailyChart({ daily }: { daily: Daily[] }) {
  const [mode, setMode] = useState<'visits' | 'learning'>('visits')
  const [selected, setSelected] = useState<string | null>(null)
  const values = daily.map(day => mode === 'visits' ? day.pageviews : studyCount(day))
  const maximum = Math.max(1, ...values)
  const chosen = daily.find(day => day.day === selected) ?? daily[daily.length - 1]
  return (
    <section className="atlas-card stats-section">
      <div className="stats-section-top">
        <h3>Aktivitas harian</h3>
        <div className="stats-chart-tabs" role="group" aria-label="Pilih grafik">
          <button type="button" aria-pressed={mode === 'visits'} onClick={() => setMode('visits')}>Kunjungan</button>
          <button type="button" aria-pressed={mode === 'learning'} onClick={() => setMode('learning')}>Belajar</button>
        </div>
      </div>
      <p className="stats-subtext">{mode === 'visits' ? 'Halaman dibuka per hari' : 'Tryout, pendalaman, dan drill yang selesai per hari'} · WIB</p>
      <div className="stats-chart" aria-label="Grafik aktivitas harian">
        <div className="stats-chart-scale"><span>{numbers.format(maximum)}</span><span>0</span></div>
        <div className="stats-bars">
          {daily.map((day, index) => (
            <button key={day.day} type="button" className="stats-bar-button" aria-pressed={chosen?.day === day.day}
              aria-label={dayLabel(day.day) + ', ' + numbers.format(values[index]) + (mode === 'visits' ? ' halaman dibuka' : ' latihan selesai')}
              onClick={() => setSelected(day.day)}>
              <span className="stats-bar-space">
                <span className={'stats-bar stats-bar--' + mode} style={{ height: (values[index] / maximum * 100) + '%' }} />
              </span>
              <span className="stats-bar-label">{daily.length <= 7 || index % Math.ceil(daily.length / 6) === 0 || index === daily.length - 1
                ? dayLabel(day.day) : ''}</span>
            </button>
          ))}
        </div>
      </div>
      {chosen && <div className="stats-day-detail" aria-live="polite">
        <strong>{dayLabel(chosen.day)}</strong>
        <span>{numbers.format(chosen.pageviews)} halaman dibuka</span>
        <span>{numbers.format(chosen.visitors)} browser</span>
        <span>{numbers.format(studyCount(chosen))} latihan selesai</span>
      </div>}
    </section>
  )
}

export function AdminStatistics() {
  const [days, setDays] = useState(7)
  const [revision, setRevision] = useState(0)
  const [report, setReport] = useState<Report | null>(null)
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true
    let inFlight = false
    setReport(null)
    async function load() {
      if (inFlight) return
      inFlight = true
      setBusy(true)
      try {
        const { data, error } = await supabase.rpc('admin_web_statistics', { p_days: days })
        if (!mounted) return
        if (error || !data) {
          setError('Statistik belum dapat dimuat. Klik Muat ulang untuk mencoba lagi.')
        } else {
          setReport(data as Report)
          setError('')
        }
      } catch {
        if (mounted) setError('Koneksi terputus. Klik Muat ulang untuk mencoba lagi.')
      } finally {
        inFlight = false
        if (mounted) setBusy(false)
      }
    }
    void load()
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') void load()
    }, 60_000)
    return () => { mounted = false; clearInterval(timer) }
  }, [days, revision])

  const metrics = report?.metrics
  const cards = metrics ? [
    { label: 'Halaman dibuka', value: metrics.pageviews, detail: metrics.sessions + ' sesi kunjungan', Icon: Eye },
    { label: 'Pengunjung unik', value: metrics.visitors, detail: 'Dihitung per browser', Icon: Users },
    { label: 'Online 5 menit', value: metrics.online, detail: 'Sesi dengan aktivitas terbaru', Icon: Activity },
    { label: 'Pengguna aktif', value: metrics.active_users, detail: 'Akun yang membuka halaman / belajar', Icon: Users },
    { label: 'Akun baru', value: metrics.new_accounts, detail: numbers.format(metrics.registered) + ' total akun siswa', Icon: UserPlus },
    { label: 'Siswa belajar', value: metrics.learning_users, detail: 'Mengerjakan atau menyimpan latihan', Icon: BookOpen },
  ] : []

  return (
    <div className="stats-page">
      <div className="stats-heading">
        <div><h2>Statistik Kunjungan & Aktivitas</h2><p>Pengunjung website dan aktivitas belajar siswa.</p></div>
        <button className="atlas-button" type="button" disabled={busy} onClick={() => setRevision(value => value + 1)}>
          <RefreshCw size={16} aria-hidden="true" />{busy ? 'Memuat…' : 'Muat ulang'}
        </button>
      </div>
      <div className="stats-periods" role="group" aria-label="Periode statistik">
        {[1,7,30,90].map(value => (
          <button className={'atlas-button' + (days === value ? ' atlas-button--primary' : '')} type="button"
            key={value} aria-pressed={days === value} onClick={() => setDays(value)}>
            {value === 1 ? 'Hari ini' : value + ' hari'}
          </button>
        ))}
      </div>
      {error && <p className="atlas-notice" data-error="true" role="alert">{error}</p>}
      {!report && busy && <p className="stats-subtext" role="status">Memuat statistik…</p>}
      {report && metrics && <>
        <p className="stats-subtext">Kunjungan mulai dicatat {times.format(new Date(report.tracking_started_at))} WIB. Aktivitas belajar memakai riwayat yang sudah tersimpan. Akun admin dikecualikan.</p>
        <div className="stats-cards">
          {cards.map(({ label, value, detail, Icon }) => (
            <article className="atlas-card stats-metric" key={label}>
              <div><span>{label}</span><Icon size={18} aria-hidden="true" /></div>
              <strong>{numbers.format(value)}</strong><p>{detail}</p>
            </article>
          ))}
        </div>
        <div className="stats-learning" aria-label="Aktivitas belajar selesai">
          <span><strong>{numbers.format(metrics.tryouts)}</strong> Tryout selesai</span>
          <span><strong>{numbers.format(metrics.practices)}</strong> Pendalaman selesai</span>
          <span><strong>{numbers.format(metrics.drills)}</strong> Drill selesai</span>
        </div>
        <DailyChart key={days} daily={report.daily} />
        <div className="stats-two-columns">
          <section className="atlas-card stats-section">
            <h3>Halaman paling sering dibuka</h3>
            {report.pages.length ? <div className="stats-table-scroll"><table className="stats-table">
              <thead><tr><th>Halaman</th><th>Dibuka</th><th>Browser</th></tr></thead>
              <tbody>{report.pages.map(page => <tr key={page.path}><td>{pageName(page.path)}<small>{page.path}</small></td>
                <td>{numbers.format(page.views)}</td><td>{numbers.format(page.visitors)}</td></tr>)}</tbody>
            </table></div> : <p className="stats-empty">Kunjungan akan muncul saat ada yang membuka website.</p>}
          </section>
          <section className="atlas-card stats-section">
            <h3>Asal kunjungan</h3>
            {report.sources.length ? <ul className="stats-list">{report.sources.map(source => (
              <li key={source.source}><span>{source.source}</span><strong>{numbers.format(source.sessions)} sesi</strong></li>
            ))}</ul> : <p className="stats-empty">Sumber kunjungan belum tercatat.</p>}
            {report.devices.length > 0 && <div className="stats-device-list">
              {report.devices.map(device => <span key={device.device}>{device.device === 'mobile' ? 'HP / layar kecil' : 'Desktop'} · {numbers.format(device.visitors)} browser</span>)}
            </div>}
          </section>
        </div>
        <section className="atlas-card stats-section">
          <h3>Pengunjung aktif lima menit terakhir</h3>
          {report.online_users.length ? <ul className="stats-list stats-online">
            {report.online_users.map(visit => <li key={visit.session_id}><span><strong>{visit.name}</strong><small>{pageName(visit.path)}</small></span>
              <time dateTime={visit.last_seen}>{times.format(new Date(visit.last_seen))} WIB</time></li>)}
          </ul> : <p className="stats-empty">Belum ada pengunjung aktif yang terpantau.</p>}
        </section>
        <section className="atlas-card stats-section">
          <div className="stats-section-top"><h3>Aktivitas terbaru</h3><BarChart3 size={18} aria-hidden="true" /></div>
          {report.recent.length ? <div className="stats-table-scroll"><table className="stats-table">
            <thead><tr><th>Pengguna</th><th>Aktivitas</th><th>Waktu WIB</th></tr></thead>
            <tbody>{report.recent.map((item,index) => <tr key={item.at + item.kind + index}>
              <td>{item.name}</td><td>{activityLabels[item.kind] ?? item.kind}<small>{item.kind === 'pageview' ? pageName(item.detail) : item.detail}</small></td>
              <td className="stats-nowrap"><time dateTime={item.at}>{times.format(new Date(item.at))}</time></td>
            </tr>)}</tbody>
          </table></div> : <p className="stats-empty">Belum ada aktivitas dalam periode ini.</p>}
        </section>
        <p className="stats-subtext">Diperbarui {times.format(new Date(report.generated_at))} WIB · Otomatis setiap menit selama halaman ini terbuka.</p>
      </>}
    </div>
  )
}
