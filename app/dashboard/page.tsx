'use client'

import Link from 'next/link'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'
import type { User } from '@supabase/supabase-js'
import { ArrowRight, BookOpen, CheckCircle2, CircleDashed, ClipboardList, Clock, FileText, LayoutDashboard, Layers3, Lock, LogOut, Megaphone, MessageCircle, Orbit, ShieldCheck, Ticket, Trophy, UserRound, Users, Video } from 'lucide-react'
import { Notice, PageLoading, WorkspaceHeader } from '../components/atlas'
import { accessLabels, activeAccess, adminWhatsApp, bisaAkses, membershipExpiry, requiredAccess, rupiah, type AccessLevel, type MembershipPlan } from '../lib/membership'
import { supabase } from '../lib/supabase'
import { tryoutLevel, tryoutLevelLabels, tryoutLevelOptions, type TryoutLevelFilter } from '../lib/tryout-levels'
import { groupTryoutPackages, predictionYear, tryoutCategories, tryoutCategory, tryoutCategoryLabels, type TryoutCategoryFilter } from '../lib/tryout-catalog'
import { LearningProgress, type StudyResult } from './learning-progress'
import type { LearningVideo } from './learning-video'
import { hasVideo } from '../lib/video-source'
import { accuracy, activityByDay, ActivityHeatmap, DashboardHero, KpiCard, MeterBar, QuickLink, studyStreak } from './overview'
import { DrillCard, FirstSteps, Reminders, WhatsAppGroups } from './engagement'
import { LockedSummary, MembershipStatus, upgradePlans } from './membership-status'
import { MobileNav } from './mobile-nav'
import './dashboard.css'

function LoadingSection() {
  return <p className="atlas-card p-5 text-sm text-gray-500" role="status">Memuat…</p>
}

const VideoLibrary = dynamic(() => import('./learning-video').then(module => module.VideoLibrary), { loading: LoadingSection })
const ClassroomPanel = dynamic(() => import('./classroom').then(module => module.ClassroomPanel), { loading: LoadingSection })
const MembershipPlans = dynamic(() => import('../components/membership-plans').then(module => module.MembershipPlans), { loading: LoadingSection })
const PaymentHistory = dynamic(() => import('../components/payment-history').then(module => module.PaymentHistory), { loading: LoadingSection })
const MateriSection = dynamic(() => import('./materi-list').then(module => module.MateriSection), { loading: LoadingSection })

const menu = [
  { key: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { key: 'tryout', label: 'Tryout', Icon: ClipboardList },
  { key: 'pendalaman', label: 'Soal Pendalaman Materi', Icon: Layers3 },
  { key: 'video', label: 'Video', Icon: Video },
  { key: 'modul', label: 'Modul', Icon: FileText },
  { key: 'pengumuman', label: 'Pengumuman', Icon: Megaphone },
  { key: 'paket', label: 'Paket dan akses', Icon: Ticket },
  { key: 'kelas', label: 'Kelas saya', Icon: Users },
] as const

type Tab = (typeof menu)[number]['key']
type Profile = { nama: string | null; status: string | null; status_expired: string | null; role: string | null; username?: string | null }
type TryoutPackage = {
  id: number
  nama: string
  jenis: string
  kategori?: string | null
  tahun: number | null
  durasi_menit: number
  deskripsi: string | null
  akses?: string | null
  is_premium?: boolean | null
}

const questionAccessLabels: Record<AccessLevel, string> = {
  gratis: 'Gratis',
  pemula: 'Pemula ke atas',
  premium: 'Premium + Platinum',
  platinum: 'Khusus Platinum',
}

function QuestionAccessBadge({ access, label }: { access: AccessLevel; label?: string }) {
  return <span className="access-badge" data-access={access}>{label ?? questionAccessLabels[access]}</span>
}

type PracticeRow = StudyResult & { paket_id: number | null }

function bestAccuracy(rows: PracticeRow[]) {
  const values = rows.flatMap(row => { const value = accuracy(row); return value === null ? [] : [value] })
  return values.length ? Math.max(...values) : null
}

const resultColumns = 'id, paket_id, created_at, total_poin, total_soal, poin_benar, poin_salah, poin_kosong'
const dateFormat = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })

function formatDate(date: string | null) {
  if (!date) return ''
  const value = membershipExpiry(date)
  return Number.isFinite(value) ? dateFormat.format(value) : ''
}

function SectionHead({ eyebrow, title, detail, children }: { eyebrow: string; title: string; detail?: string; children?: ReactNode }) {
  return (
    <header className="dash-section-head">
      <div>
        <span className="dash-eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        {detail && <p>{detail}</p>}
      </div>
      {children}
    </header>
  )
}

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [accountError, setAccountError] = useState(false)
  const [overviewLoading, setOverviewLoading] = useState(true)
  const [catalogLoading, setCatalogLoading] = useState(true)
  const [catalogError, setCatalogError] = useState(false)
  const [activeTab, setActiveTab] = useState<Tab>('dashboard')
  const [tryoutFilter, setTryoutFilter] = useState<TryoutLevelFilter>('semua')
  const [categoryFilter, setCategoryFilter] = useState<TryoutCategoryFilter>('semua')
  const [accessDenied, setAccessDenied] = useState(false)
  const [riwayat, setRiwayat] = useState<StudyResult[]>([])
  const [practiceResults, setPracticeResults] = useState<StudyResult[]>([])
  const [practiceAll, setPracticeAll] = useState<PracticeRow[]>([])
  const [savedTryouts, setSavedTryouts] = useState<Map<number, { answered: number; sisa: number }>>(new Map())
  const [savedNotice, setSavedNotice] = useState(false)
  const [loadErrors, setLoadErrors] = useState({ tryout: false, latihan: false })

  const [paketTO, setPaketTO] = useState<TryoutPackage[]>([])
  const [topikList, setTopikList] = useState<any[]>([])
  const [paketPendalaman, setPaketPendalaman] = useState<any[]>([])
  const [videoList, setVideoList] = useState<LearningVideo[] | null>(null)
  const [videoError, setVideoError] = useState(false)
  const [modulList, setModulList] = useState<any[]>([])
  const [modulCatalog, setModulCatalog] = useState<{ id: number; akses?: string | null; is_premium?: boolean | null }[]>([])
  const [pengumumanList, setPengumumanList] = useState<any[] | null>(null)
  const [pengumumanError, setPengumumanError] = useState(false)
  const [membershipList, setMembershipList] = useState<MembershipPlan[]>([])
  const [upgradePlanId, setUpgradePlanId] = useState<number | null>(null)
  const [selectedTopik, setSelectedTopik] = useState<any>(null)
  const [videoBab, setVideoBab] = useState<number | undefined>()
  const [isGuru, setIsGuru] = useState(false)

  useEffect(() => {
    let active = true
    const init = async () => {
      const { data: { user }, error } = await supabase.auth.getUser()
      if (!active) return
      if (error && error.name !== 'AuthSessionMissingError') throw error
      if (!user) { router.replace('/login'); return }

      const params = new URLSearchParams(window.location.search)
      const tab = params.get('tab')
      if (params.get('akses') === 'ditolak') {
        setAccessDenied(true)
        setActiveTab('paket')
        window.history.replaceState({}, '', '/dashboard')
      } else if (tab === 'modul' || tab === 'video' || tab === 'tryout' || tab === 'paket' || tab === 'kelas' || tab === 'pendalaman') {
        setActiveTab(tab)
        if (params.get('tersimpan')) setSavedNotice(true)
        const bab = Number(params.get('bab'))
        if (tab === 'video' && Number.isSafeInteger(bab) && bab > 0) setVideoBab(bab)
        if (tab === 'pendalaman' && Number.isSafeInteger(bab) && bab > 0) setSelectedTopik({ id: bab })
        window.history.replaceState({}, '', '/dashboard')
      }

      const account = await supabase.from('profiles').select('nama, status, status_expired, role, username').eq('id', user.id).single()
      if (account.error) throw account.error
      if (!active) return
      setUser(user)
      setProfile(account.data)
      setLoading(false)
    }
    void init().catch(() => {
      if (active) { setAccountError(true); setLoading(false) }
    })
    return () => { active = false }
  }, [router])

  useEffect(() => {
    if (!user) return
    let active = true
    // Charts can render as soon as the student's results arrive, independently of the catalog.
    void Promise.all([
        supabase.from('hasil_to').select(resultColumns + ', paket_to(nama)')
          .eq('user_id', user.id).order('created_at', { ascending: true, nullsFirst: true }).order('id')
          .overrideTypes<StudyResult[], { merge: false }>(),
        supabase.from('hasil_pendalaman').select(resultColumns + ', paket_pendalaman(nama)')
          .eq('user_id', user.id).order('created_at', { ascending: false, nullsFirst: false }).order('id', { ascending: false })
          .overrideTypes<PracticeRow[], { merge: false }>(),
    ]).then(([tryouts, practices]) => {
      if (!active) return
      setRiwayat(tryouts.data ?? [])
      setPracticeResults((practices.data ?? []).slice(0, 12).reverse())
      setPracticeAll(practices.data ?? [])
      setLoadErrors({ tryout: !!tryouts.error, latihan: !!practices.error })
    }).catch(() => {
      if (active) setLoadErrors({ tryout: true, latihan: true })
    }).finally(() => { if (active) setOverviewLoading(false) })
    return () => { active = false }
  }, [user])

  useEffect(() => {
    if (!user || !profile) return
    let active = true
    void Promise.all([
        supabase.from('paket_to').select('id, nama, jenis, kategori, tahun, durasi_menit, deskripsi, akses, is_premium').eq('status', 'aktif').order('urutan'),
        supabase.from('topik_materi').select('id, nama, urutan').order('urutan'),
        supabase.from('paket_pendalaman').select('id, topik_id, nama, deskripsi, durasi_menit, akses, is_premium, topik_materi(nama)').eq('status', 'aktif').order('id'),
        supabase.from('modul_materi').select('id, judul, file_url, deskripsi, akses, is_premium, aktif, jumlah_halaman, topik_materi(nama)').order('id'),
        supabase.from('paket_membership').select('*').eq('aktif', true).order('harga'),
        supabase.from('kelas').select('id', { count: 'exact', head: true }).eq('guru_id', user.id),
        supabase.from('progres_tryout').select('paket_id, jawaban, sisa_detik').eq('user_id', user.id),
    ]).then(([pt, tp, pp, m, mb, teaching, progress]) => {
      if (!active) return
      setCatalogError([pt, tp, pp, m, mb, teaching, progress].some(result => !!result.error))
      setIsGuru((teaching.count ?? 0) > 0)
      setSavedTryouts(new Map((progress.data ?? []).filter(row => row.sisa_detik > 0)
        .map(row => [row.paket_id as number, { answered: Object.keys(row.jawaban ?? {}).length, sisa: row.sisa_detik as number }])))
      setPaketTO((pt.data ?? []) as TryoutPackage[])
      setTopikList(tp.data ?? [])
      setSelectedTopik((current: { id: number } | null) => current ? (tp.data ?? []).find(t => t.id === current.id) ?? null : null)
      setPaketPendalaman(pp.data ?? [])
      const access = profile.role === 'admin' ? 'platinum' : activeAccess(profile)
      setModulCatalog((m.data ?? []).filter(item => item.aktif !== false))
      setModulList((m.data ?? []).filter(item => item.aktif !== false && bisaAkses(access, requiredAccess(item, true))))
      setMembershipList(mb.data ?? [])
    }).catch(() => {
      if (active) setCatalogError(true)
    }).finally(() => { if (active) setCatalogLoading(false) })
    return () => { active = false }
  }, [user, profile])

  useEffect(() => {
    if (activeTab !== 'video' || !profile || videoList !== null) return
    let active = true
    setVideoError(false)
    void supabase.from('video_pembelajaran').select('*, topik_materi(nama)').order('urutan')
      .then(({ data, error }) => {
        if (!active) return
        const access = profile.role === 'admin' ? 'platinum' : activeAccess(profile)
        setVideoError(!!error)
        setVideoList((data ?? []).filter(item => !hasVideo(item.youtube_id) || (item.aktif !== false && bisaAkses(access, requiredAccess(item, true)))))
      }, () => {
        if (active) { setVideoError(true); setVideoList([]) }
      })
    return () => { active = false }
  }, [activeTab, profile, videoList])

  useEffect(() => {
    if (activeTab !== 'pengumuman' || !user || pengumumanList !== null) return
    let active = true
    setPengumumanError(false)
    void supabase.from('pengumuman').select('*').eq('aktif', true).order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!active) return
        setPengumumanError(!!error)
        setPengumumanList(data ?? [])
      }, () => {
        if (active) { setPengumumanError(true); setPengumumanList([]) }
      })
    return () => { active = false }
  }, [activeTab, user, pengumumanList])

  useEffect(() => {
    if (activeTab !== 'paket' || upgradePlanId === null) return
    const plan = document.getElementById(`membership-plan-${upgradePlanId}`)
    plan?.scrollIntoView({ block: 'start' })
    plan?.focus({ preventScroll: true })
  }, [activeTab, upgradePlanId, catalogLoading])

  if (loading) return <PageLoading>Memuat dashboard…</PageLoading>
  if (accountError) return <main className="atlas-container atlas-work-content">
    <Notice error>Akun gagal dimuat. Periksa koneksi, lalu coba lagi.</Notice>
    <button type="button" className="atlas-button mt-4" onClick={() => window.location.reload()}>Coba lagi</button>
  </main>

  const nama = profile?.nama || user?.user_metadata?.nama || 'Siswa'
  const namaDepan = String(nama).trim().split(/\s+/)[0] || 'Siswa'
  const statusAkun = activeAccess(profile)
  const learningAccess = profile?.role === 'admin' ? 'platinum' : statusAkun
  const expiry = statusAkun !== 'gratis' && profile?.status_expired ? formatDate(profile.status_expired) : undefined

  const scored = riwayat.filter(item => item.total_poin !== null)
  const points = scored.map(item => item.total_poin as number)
  const accuracies = riwayat.flatMap(item => { const value = accuracy(item); return value === null ? [] : [value] })
  const lastTwo = (values: number[]) => values.length >= 2 ? values[values.length - 1] - values[values.length - 2] : null
  const average = (values: number[]) => values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : null
  const activity = activityByDay([...riwayat, ...practiceAll])
  const streak = studyStreak(activity)
  const totalSessions = riwayat.length + practiceAll.length

  const practiceByPackage = new Map<number, PracticeRow[]>()
  for (const row of practiceAll) {
    if (row.paket_id === null) continue
    practiceByPackage.set(row.paket_id, [...(practiceByPackage.get(row.paket_id) ?? []), row])
  }
  const tryoutByPackage = new Map<number, StudyResult[]>()
  for (const row of riwayat) {
    if (!row.paket_id) continue
    tryoutByPackage.set(row.paket_id, [...(tryoutByPackage.get(row.paket_id) ?? []), row])
  }

  const liveVideos = videoList?.filter(video => hasVideo(video.youtube_id)).length

  const navTo = (tab: Tab) => {
    setActiveTab(tab)
    setSelectedTopik(null)
    setAccessDenied(false)
    setUpgradePlanId(null)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }

  const cheapest = new Map(upgradePlans(membershipList).map(plan => [plan.akses, plan.harga]))
  const priceFrom = (access: AccessLevel) => cheapest.has(access) ? ` · ${rupiah(cheapest.get(access)!)}` : ''

  const openUpgrade = (access: AccessLevel) => {
    const plans = membershipList.filter(plan => plan.akses === access)
    const target = plans.find(plan => plan.aktif) ?? plans[0]
    navTo('paket')
    setUpgradePlanId(target?.id ?? null)
  }

  return (
    <>
      <WorkspaceHeader title="Ruang belajar">
        {profile?.role === 'admin' && (
          <Link href="/admin" className="atlas-button" aria-label="Panel admin" title="Panel admin">
            <ShieldCheck size={16} aria-hidden="true" /><span className="hidden sm:inline">Admin</span>
          </Link>
        )}
        <Link href="/akun" className="atlas-button" aria-label="Akun saya" title="Akun saya">
          <UserRound size={16} aria-hidden="true" /><span className="hidden sm:inline">Akun</span>
        </Link>
        <a href={adminWhatsApp} target="_blank" rel="noreferrer"
          className="atlas-button" aria-label="Bantuan WhatsApp" title="Bantuan WhatsApp">
          <MessageCircle size={16} aria-hidden="true" /><span className="hidden sm:inline">Bantuan</span>
        </a>
        <button type="button" className="atlas-button" aria-label="Keluar akun" title="Keluar akun"
          onClick={async () => { await supabase.auth.signOut(); router.replace('/login') }}>
          <LogOut size={16} aria-hidden="true" /><span className="hidden sm:inline">Keluar</span>
        </button>
      </WorkspaceHeader>
      <div className="atlas-tabs-wrap dash-toptabs">
        <nav className="atlas-container atlas-tabs" aria-label="Ruang belajar">
          {menu.filter(item => item.key !== 'kelas' || isGuru).map(({ key, label, Icon }) => (
            <button key={key} type="button" aria-current={activeTab === key ? 'page' : undefined} onClick={() => navTo(key)}>
              <Icon size={16} aria-hidden="true" /> {label}
            </button>
          ))}
          <Link href="/simulasi"><Orbit size={16} aria-hidden="true" /> Simulasi <span className="atlas-tab-new">Baru</span></Link>
        </nav>
      </div>

      <main className="atlas-container atlas-work-content">
        {catalogError && <div className="mb-4"><Notice error>Sebagian daftar belajar gagal dimuat. <button type="button" className="atlas-link" onClick={() => window.location.reload()}>Coba lagi</button></Notice></div>}
        {catalogLoading && activeTab !== 'dashboard' && activeTab !== 'pengumuman' && <LoadingSection />}
        {accessDenied && (
          <div className="mb-4"><Notice error>Konten ini memerlukan paket berbayar. Pilih tingkat akses yang sesuai.</Notice></div>
        )}

        {profile?.username && (!profile.nama || /^Siswa \d+$/.test(profile.nama)) && (
          <div className="mb-4"><Notice>Akun ini dibuat oleh gurumu. <Link href="/akun" className="atlas-link">Lengkapi nama dan ganti kata sandi</Link> agar akunmu aman.</Notice></div>
        )}

        {/* ── KELAS SAYA (guru) ─────────────────────────────────── */}
        {activeTab === 'kelas' && !catalogLoading && isGuru && user && (
          <div>
            <SectionHead eyebrow="Paket Kelas" title="Kelas saya" detail="Login siswa, nilai tryout, dan topik yang masih lemah." />
            <ClassroomPanel userId={user.id} />
          </div>
        )}

        {/* ── DASHBOARD ─────────────────────────────────────────── */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {!catalogLoading && !overviewLoading && !isGuru && <FirstSteps tryoutDone={riwayat.length > 0}
              freeTryout={paketTO.find(p => requiredAccess(p) === 'gratis' && (p.kategori ?? 'latihan') !== 'prediksi') ?? null} />}

            <DashboardHero name={namaDepan} access={statusAkun} accessLabel={accessLabels[statusAkun]} expiry={expiry} streak={streak}>
              <button type="button" className="atlas-button atlas-button--primary" onClick={() => navTo('tryout')}>
                Kerjakan tryout <ArrowRight size={16} aria-hidden="true" />
              </button>
              <button type="button" className="atlas-button" onClick={() => navTo('paket')}>
                <Ticket size={16} aria-hidden="true" /> {learningAccess === 'platinum' ? 'Paket saya' : 'Lihat paket'}
              </button>
            </DashboardHero>

            {!catalogLoading && !overviewLoading && <MembershipStatus access={statusAkun} isAdmin={profile?.role === 'admin'} expiry={profile?.status_expired ?? null}
              plans={membershipList} tryouts={paketTO} practices={paketPendalaman} modules={modulCatalog}
              doneTryouts={new Set(tryoutByPackage.keys())} onCompare={() => navTo('paket')} />}

            {user && <Reminders userId={user.id} savedCount={savedTryouts.size}
              onTryout={() => navTo('tryout')} />}

            <div className="grid items-stretch gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
              <DrillCard access={learningAccess} />
              <WhatsAppGroups />
            </div>

            {overviewLoading ? <LoadingSection /> : <>
            <dl className="dash-kpis">
              <KpiCard label="Sesi selesai" value={loadErrors.tryout ? null : totalSessions}
                hint={`${riwayat.length} tryout · ${practiceAll.length} soal pendalaman materi`} />
              <KpiCard label="Poin tryout terakhir" value={points.length ? points[points.length - 1] : null} unit="poin"
                delta={lastTwo(points)} />
              <KpiCard label="Akurasi tryout terakhir" value={accuracies.length ? accuracies[accuracies.length - 1] : null} unit="%"
                delta={lastTwo(accuracies)} deltaUnit="%" />
              <KpiCard label="Rata-rata poin" value={average(points)} unit="poin"
                hint={points.length ? `Tertinggi ${Math.max(...points)} · terendah ${Math.min(...points)}` : 'Belum ada tryout'} />
            </dl>

            <LearningProgress tryouts={riwayat} practices={practiceResults} loadErrors={loadErrors}
              openPractice={mode => navTo(mode === 'tryout' ? 'tryout' : 'pendalaman')} />

            <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
              <section className="atlas-card overflow-hidden" aria-labelledby="riwayat-title">
                <header className="flex items-center justify-between border-b border-gray-200 px-4 py-4">
                  <h3 id="riwayat-title" className="font-bold">Riwayat tryout</h3>
                  <span className="text-xs text-gray-500">{riwayat.length} sesi</span>
                </header>
                {riwayat.length ? (
                  <ul className="dash-history max-h-[26rem] overflow-y-auto">
                    {riwayat.slice().reverse().map(item => {
                      const acc = accuracy(item)
                      return (
                        <li key={item.id}>
                          <div className="min-w-0">
                            <h4>{item.paket_to?.nama || 'Tryout'}</h4>
                            <div className="dash-history-meta">
                              {item.poin_benar !== null && <span>{item.poin_benar} benar</span>}
                              {item.poin_salah !== null && <span>{item.poin_salah} salah</span>}
                              {item.poin_kosong !== null && <span>{item.poin_kosong} kosong</span>}
                              {item.created_at && <time dateTime={item.created_at}>{formatDate(item.created_at)}</time>}
                            </div>
                          </div>
                          <div className="dash-history-acc">
                            {acc !== null && <><span>Akurasi {acc}%</span><MeterBar value={acc} label={'Akurasi ' + acc + '%'} /></>}
                          </div>
                          <div className="dash-history-score"><strong>{item.total_poin ?? '—'}</strong><span>poin</span></div>
                        </li>
                      )
                    })}
                  </ul>
                ) : (
                  <p className="px-4 py-5 text-sm text-gray-500">{loadErrors.tryout ? 'Riwayat tryout belum dapat dimuat.' : 'Belum ada riwayat tryout.'}</p>
                )}
              </section>
              <div className="grid gap-4">
                <ActivityHeatmap days={activity} />
                <section className="atlas-card dash-panel" aria-labelledby="lanjut-title">
                  <h3 id="lanjut-title" className="font-bold">Lanjut belajar</h3>
                  <div className="mt-3 grid gap-2">
                    <QuickLink icon={<ClipboardList size={18} />} label="Tryout" detail={catalogLoading ? 'Memuat paket…' : paketTO.length + ' paket'} onClick={() => navTo('tryout')} />
                    <QuickLink icon={<Layers3 size={18} />} label="Pendalaman materi" detail={catalogLoading ? 'Memuat topik…' : topikList.length + ' topik'} onClick={() => navTo('pendalaman')} />
                    <QuickLink icon={<BookOpen size={18} />} label="Video pembelajaran" detail={liveVideos === undefined ? 'Konsep per bab' : liveVideos + ' video tayang'} onClick={() => navTo('video')} />
                    <QuickLink icon={<FileText size={18} />} label="Modul" detail={catalogLoading ? 'Memuat modul…' : modulList.length + ' modul'} onClick={() => navTo('modul')} />
                  </div>
                </section>
              </div>
            </div>
            </>}
          </div>
        )}

        {/* ── TRYOUT ───────────────────────────────────────────── */}
        {activeTab === 'tryout' && !catalogLoading && (
          <div>
            <SectionHead eyebrow="Ujian simulasi" title="Paket tryout" detail="Pilih paket tryout OSN Geografi. Tidak sempat selesai? Simpan dan lanjutkan kapan saja, dari perangkat mana pun." />
            <LockedSummary access={learningAccess} items={paketTO} noun="paket tryout" plans={membershipList} onCompare={() => navTo('paket')} />
            {savedNotice && <div className="mb-4"><Notice>Tryout tersimpan. Waktu berhenti sampai kamu melanjutkan lewat tombol &ldquo;Lanjutkan tryout&rdquo;.</Notice></div>}

            {paketTO.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-x-6">
                <div role="group" aria-label="Filter jenjang tryout" className="learn-filter">
                  {(['semua', ...tryoutLevelOptions] as TryoutLevelFilter[])
                    .filter(jenjang => jenjang === 'semua' || paketTO.some(paket => tryoutLevel(paket.jenis) === jenjang))
                    .map(jenjang => (
                      <button key={jenjang} type="button" aria-pressed={tryoutFilter === jenjang} onClick={() => setTryoutFilter(jenjang)}>
                        {jenjang === 'semua' ? 'Semua jenjang' : tryoutLevelLabels[jenjang]}
                      </button>
                    ))}
                </div>
                <div role="group" aria-label="Filter kategori tryout" className="learn-filter">
                  {(['semua', ...tryoutCategories] as TryoutCategoryFilter[]).map(category => (
                    <button key={category} type="button" aria-pressed={categoryFilter === category} onClick={() => setCategoryFilter(category)}>
                      {category === 'semua' ? 'Semua kategori' : tryoutCategoryLabels[category]}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {categoryFilter === 'prediksi' && !paketTO.some(p =>
              tryoutCategory(p.kategori) === 'prediksi' && p.tahun === predictionYear &&
              (tryoutFilter === 'semua' || tryoutLevel(p.jenis) === tryoutFilter)
            ) && <p className="atlas-notice mb-6">Prediksi {predictionYear} untuk jenjang ini belum diterbitkan.</p>}

            {tryoutLevelOptions.filter(jenjang => tryoutFilter === 'semua' || tryoutFilter === jenjang).map(jenjang => {
              const list = paketTO.filter(p => tryoutLevel(p.jenis) === jenjang &&
                (categoryFilter === 'semua' || tryoutCategory(p.kategori) === categoryFilter))
              if (list.length === 0) return null
              return (
                <section key={jenjang} aria-label={tryoutLevelLabels[jenjang]} className="mb-9">
                  <div className="mb-4 flex items-center gap-3">
                    <h3 className="text-lg font-bold">{tryoutLevelLabels[jenjang]}</h3>
                    <div className="h-px flex-1 bg-gray-200" />
                    <span className="text-xs text-gray-500">{list.length} paket</span>
                  </div>
                  {groupTryoutPackages(list).map(([category, packages]) => (
                    <div key={category} className="mb-6">
                      <h4 className="mb-3 text-sm font-bold text-clay-600">{category}</h4>
                      <div className="learn-grid">
                        {packages.map(p => {
                          const access = requiredAccess(p)
                          const locked = !bisaAkses(learningAccess, access)
                          const done = tryoutByPackage.get(p.id) ?? []
                          const best = done.length ? Math.max(...done.map(row => row.total_poin ?? -Infinity)) : null
                          const saved = savedTryouts.get(p.id)
                          return (
                            <article key={p.id} className="learn-card to-card" data-locked={locked}>
                              <div className="learn-card-body">
                                <div className="to-card-top flex items-start justify-between gap-2">
                                  <QuestionAccessBadge access={access} />
                                  {p.durasi_menit ? <span className="learn-status"><Clock size={13} aria-hidden="true" /> {p.durasi_menit} menit</span> : null}
                                </div>
                                <h5>{p.nama}</h5>
                                {p.tahun && <p className="learn-card-meta to-card-extra">Tahun {p.tahun}</p>}
                                {p.deskripsi && <p className="to-card-extra text-xs leading-relaxed text-gray-600">{p.deskripsi}</p>}
                                <span className="learn-status" data-done={done.length > 0}>
                                  {done.length ? <><CheckCircle2 size={14} aria-hidden="true" /> Dikerjakan {done.length}× · terbaik {Number.isFinite(best) ? best : '—'} poin</>
                                    : <><CircleDashed size={14} aria-hidden="true" /> Belum dikerjakan</>}
                                </span>
                                {done.length > 0 && <Link href={`/peringkat/${p.id}`} prefetch={false} className="to-card-rank">
                                  <Trophy size={13} aria-hidden="true" /> Lihat peringkat
                                </Link>}
                                {saved && !locked && <span className="tryout-saved to-card-saved">
                                  Tersimpan: {saved.answered} soal dijawab · sisa {Math.floor(saved.sisa / 3600)}:{String(Math.floor(saved.sisa / 60) % 60).padStart(2, '0')}:{String(saved.sisa % 60).padStart(2, '0')}
                                </span>}
                                <div className="learn-card-foot to-card-foot">
                                  {locked ? (
                                    <button type="button" onClick={() => openUpgrade(access)} className="atlas-button w-full"
                                      aria-label={`Buka ${p.nama} dengan ${accessLabels[access]}${priceFrom(access)}`}>
                                      <Lock size={15} aria-hidden="true" />
                                      <span className="to-long">Buka dengan {accessLabels[access]}{priceFrom(access)}</span>
                                      <span className="to-short">{cheapest.has(access) ? rupiah(cheapest.get(access)!) : accessLabels[access]}</span>
                                    </button>
                                  ) : (
                                    <Link href={`/tryout/${p.id}`} prefetch={false} className="atlas-button atlas-button--primary w-full"
                                      aria-label={`${saved ? 'Lanjutkan' : done.length ? 'Kerjakan lagi' : 'Mulai'} ${p.nama}`}>
                                      <span className="to-long">{saved ? 'Lanjutkan tryout' : done.length ? 'Kerjakan lagi' : 'Mulai tryout'}</span>
                                      <span className="to-short">{saved ? 'Lanjut' : done.length ? 'Ulangi' : 'Mulai'}</span>
                                      <ArrowRight size={15} aria-hidden="true" />
                                    </Link>
                                  )}
                                </div>
                              </div>
                            </article>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </section>
              )
            })}

            {!paketTO.some(p => (tryoutFilter === 'semua' || tryoutLevel(p.jenis) === tryoutFilter) &&
              (categoryFilter === 'semua' || tryoutCategory(p.kategori) === categoryFilter)) && (
              <div className="learn-empty">Belum ada paket tryout tersedia.</div>
            )}
          </div>
        )}

        {/* ── SOAL PENDALAMAN MATERI ─────────────────────────────────── */}
        {activeTab === 'pendalaman' && !catalogLoading && (
          <div>
            <SectionHead eyebrow="Latihan per topik" title="Soal Pendalaman Materi"
              detail={selectedTopik ? undefined : 'Pilih topik, kerjakan paketnya, dan lihat kemajuanmu per topik.'} />

            {!selectedTopik && <LockedSummary access={learningAccess} items={paketPendalaman} noun="paket pendalaman" plans={membershipList} onCompare={() => navTo('paket')} />}
            {!selectedTopik ? (
              <div className="learn-grid">
                {topikList.map((t, index) => {
                  const paketTopik = paketPendalaman.filter(p => p.topik_id === t.id)
                  const selesai = paketTopik.filter(p => practiceByPackage.has(p.id)).length
                  const persen = paketTopik.length ? Math.round(selesai / paketTopik.length * 100) : 0
                  return (
                    <button key={t.id} type="button" onClick={() => setSelectedTopik(t)}
                      className="learn-card topic-tile" data-done={paketTopik.length > 0 && selesai === paketTopik.length}>
                      <div className="topic-tile-top">
                        <span className="topic-tile-num">{String(index + 1).padStart(2, '0')}</span>
                        <ArrowRight size={18} className="text-gray-400" aria-hidden="true" />
                      </div>
                      <h3>{t.nama}</h3>
                      <div className="topic-tile-progress">
                        <div><span>{selesai}/{paketTopik.length} paket selesai</span><strong>{persen}%</strong></div>
                        <MeterBar value={persen} label={`${persen}% paket selesai`} />
                      </div>
                    </button>
                  )
                })}
                {topikList.length === 0 && <div className="learn-empty col-span-full">Belum ada topik tersedia.</div>}
              </div>
            ) : (
              <div>
                <nav className="learn-crumbs" aria-label="Lokasi">
                  <button type="button" onClick={() => setSelectedTopik(null)}>Semua topik</button>
                  <span className="text-gray-400" aria-hidden="true">›</span>
                  <span className="font-bold text-gray-800">{selectedTopik.nama}</span>
                </nav>

                <MateriSection key={selectedTopik.id} topikId={selectedTopik.id} onUpgrade={openUpgrade} paketView={
                <div className="learn-grid">
                  {paketPendalaman.filter(p => p.topik_id === selectedTopik.id).map(p => {
                    const access = requiredAccess(p)
                    const locked = !bisaAkses(learningAccess, access)
                    const rows = practiceByPackage.get(p.id) ?? []
                    const best = bestAccuracy(rows)
                    return (
                      <article key={p.id} className="learn-card" data-locked={locked}>
                        <div className="learn-card-body">
                          <div className="flex items-start justify-between gap-2">
                            <QuestionAccessBadge access={access} />
                            {p.durasi_menit ? <span className="learn-status"><Clock size={13} aria-hidden="true" /> {p.durasi_menit} menit</span> : null}
                          </div>
                          <h3>{p.nama}</h3>
                          {p.deskripsi && <p className="text-xs leading-relaxed text-gray-600">{p.deskripsi}</p>}
                          {rows.length > 0 && best !== null ? (
                            <div className="grid gap-1.5 text-xs text-gray-600">
                              <div className="flex justify-between"><span className="learn-status" data-done="true"><CheckCircle2 size={14} aria-hidden="true" /> Selesai {rows.length}×</span><strong>Terbaik {best}%</strong></div>
                              <MeterBar value={best} label={`Akurasi terbaik ${best}%`} />
                            </div>
                          ) : (
                            <span className="learn-status"><CircleDashed size={14} aria-hidden="true" /> Belum dikerjakan</span>
                          )}
                          <div className="learn-card-foot">
                            {locked ? (
                              <button type="button" onClick={() => openUpgrade(access)} className="atlas-button w-full">
                                <Lock size={15} aria-hidden="true" /> Buka dengan {accessLabels[access]}{priceFrom(access)}
                              </button>
                            ) : (
                              <Link href={`/pendalaman/${p.id}`} prefetch={false} className="atlas-button atlas-button--primary w-full">
                                {rows.length ? 'Latihan lagi' : 'Mulai latihan'} <ArrowRight size={15} aria-hidden="true" />
                              </Link>
                            )}
                          </div>
                        </div>
                      </article>
                    )
                  })}
                  {paketPendalaman.filter(p => p.topik_id === selectedTopik.id).length === 0 && (
                    <div className="learn-empty col-span-full">Belum ada paket latihan untuk topik ini.</div>
                  )}
                </div>
                } />
              </div>
            )}
          </div>
        )}

        {/* ── VIDEO PEMBELAJARAN ────────────────────────────────── */}
        {activeTab === 'video' && !catalogLoading && (
          <div>
            <SectionHead eyebrow="Belajar konsep" title="Video pembelajaran"
              detail={'Penjelasan konsep 2–3 menit per bab, ditutup materi yang paling sering muncul di OSN.'} />
            {videoList === null ? <LoadingSection /> : videoError ? (
              <Notice error>Video gagal dimuat. <button type="button" className="atlas-link" onClick={() => setVideoList(null)}>Coba lagi</button></Notice>
            ) : <VideoLibrary key={videoBab ?? 'semua'} videos={videoList} topics={topikList} initialBab={videoBab} />}
          </div>
        )}

        {/* ── MODUL / PDF ───────────────────────────────────────── */}
        {activeTab === 'modul' && !catalogLoading && (
          <div>
            <SectionHead eyebrow="Bacaan mendalam" title="Modul belajar" detail={modulList.length + ' modul tersedia untuk aksesmu.'} />
            <div className="learn-grid">
              {modulList.map((m, index) => {
                const access = requiredAccess(m, true)
                return (
                  <article key={m.id} className="learn-card">
                    <div className="modul-cover" data-tone={index % 4}>
                      <div className="modul-cover-top">
                        <span>Modul {String(index + 1).padStart(2, '0')}</span>
                        <span>OSNGEO.id</span>
                      </div>
                      <h3>{m.judul}</h3>
                    </div>
                    <div className="learn-card-body">
                      <p className="learn-card-meta">
                        {[m.topik_materi?.nama, m.jumlah_halaman && m.jumlah_halaman + ' halaman'].filter(Boolean).join(' · ') || 'Modul OSN Geografi'}
                      </p>
                      {m.deskripsi && <p className="text-xs leading-relaxed text-gray-600">{m.deskripsi}</p>}
                      <div className="learn-card-foot">
                        <QuestionAccessBadge access={access} label={accessLabels[access]} />
                        {m.jumlah_halaman ? (
                          <Link href={'/modul/' + m.id} aria-label={'Baca ' + m.judul} className="atlas-button atlas-button--primary">
                            Baca modul <ArrowRight size={15} aria-hidden="true" />
                          </Link>
                        ) : m.file_url && (
                          <a href={m.file_url} target="_blank" rel="noreferrer" className="atlas-button atlas-button--primary">Buka modul <ArrowRight size={15} aria-hidden="true" /></a>
                        )}
                      </div>
                    </div>
                  </article>
                )
              })}
              {modulList.length === 0 && (
                <div className="learn-empty col-span-full">
                  {learningAccess === 'platinum' ? 'Belum ada modul tersedia.' : (
                    <>
                      <FileText size={28} className="text-forest-500" aria-hidden="true" />
                      <p className="text-gray-700">Modul lengkap 13 bab tersedia untuk akun Platinum.</p>
                      <button type="button" className="atlas-button atlas-button--primary" onClick={() => openUpgrade('platinum')}>
                        Lihat paket Platinum
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── PENGUMUMAN ────────────────────────────────────────── */}
        {activeTab === 'pengumuman' && (
          <div>
            <SectionHead eyebrow="Kabar terbaru" title="Pengumuman" detail="Informasi terbaru dari OSNGEO.id." />
            {pengumumanList === null ? <LoadingSection /> : pengumumanError ? (
              <Notice error>Pengumuman gagal dimuat. <button type="button" className="atlas-link" onClick={() => setPengumumanList(null)}>Coba lagi</button></Notice>
            ) : <div className="grid gap-3">
              {pengumumanList.map(p => {
                const date = new Date(p.created_at)
                return (
                  <article key={p.id ?? p.created_at} className="atlas-card news-item">
                    <time className="news-date" dateTime={p.created_at}>
                      <strong>{date.getDate()}</strong>
                      <span>{date.toLocaleDateString('id-ID', { month: 'short' })}</span>
                    </time>
                    <div className="min-w-0">
                      <h3 className="font-bold">{p.judul}</h3>
                      <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-gray-600">{p.isi}</p>
                      <p className="mt-2 text-xs text-gray-500">{date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                    </div>
                  </article>
                )
              })}
              {pengumumanList.length === 0 && <div className="learn-empty">Belum ada pengumuman.</div>}
            </div>}
          </div>
        )}

        {/* ── PAKET & UPGRADE ───────────────────────────────────── */}
        {activeTab === 'paket' && !catalogLoading && (
          <div>
            <SectionHead eyebrow="Keanggotaan" title="Paket dan akses"
              detail={`Akses saat ini ${accessLabels[statusAkun]}${expiry ? ` hingga ${expiry}` : ''}.`} />
            <MembershipPlans plans={membershipList} onFree={() => navTo('tryout')} highlightPlanId={upgradePlanId} />
            <PaymentHistory />
          </div>
        )}
      </main>
      <MobileNav active={activeTab} onNavigate={navTo} isGuru={isGuru} upgrade={learningAccess !== 'platinum'} />
    </>
  )
}
