# Struktur Backend OSN GEO (Supabase)

Snapshot dari database live, 17 Des 2026. Ini peta lengkap backend untuk dipelajari
(manusia atau AI) sebelum membangun web serupa. Tidak berisi data, password, atau kunci API.

## Arsitektur singkat

```
Browser (Next.js, app/)  ──supabase-js (anon key + login)──▶  Postgres (RLS)  ← tabel & fungsi RPC
          │                                                      ▲
          └── functions.invoke ──▶ Edge Functions (Deno) ─service_role─┘
                                      ├─ midtrans-payment  ◀── webhook Midtrans
                                      └─ kelas-admin (guru buat akun siswa)
```

- **Tidak ada server backend sendiri.** Semua logika ada di: (1) RLS policy, (2) fungsi SQL
  (`supabase.rpc`), dan (3) dua Edge Function untuk hal yang butuh rahasia (Midtrans, buat akun).
- Frontend hanya memegang anon key. Keamanan dijamin RLS, bukan oleh frontend.

## Urutan file

| File | Isi |
|---|---|
| `01_tabel.sql` | Semua tabel, kolom, relasi, CHECK constraint |
| `02_fungsi_helper.sql` | `osngeo_private.*`: level akses, is_admin, aturan drill, trigger akun baru, impor soal |
| `03_fungsi_pembayaran.sql` | Logika Midtrans: buat pesanan, pesanan tamu, rekonsiliasi & pemberian membership |
| `04_fungsi_aplikasi.sql` | RPC yang dipanggil frontend: catat jawaban, drill, peringkat, katalog, profil, guru, admin |
| `05_rls_storage.sql` | Semua RLS policy, bucket storage, hak eksekusi fungsi |

Kode lain yang terkait di repo:
- `supabase/functions/midtrans-payment/` + `_shared/midtrans.ts`, `_shared/guest.ts`, `_shared/kelas.ts`
- `supabase/functions/kelas-admin/` (guru membuat/reset akun siswa)
- `supabase/migrations/` (perubahan sejak Nov 2026; tabel awal dibuat lewat dashboard, jadi pakai snapshot ini sebagai acuan)
- `supabase/tests/*.sql` (tes pgTAP alur pembayaran), `docs/midtrans-qris.md`, `docs/email-auth.md`

## Model akses (inti bisnis)

Level: `gratis (0) < pemula (1) < premium (2) < platinum (3)`.

- `profiles.status` + `profiles.status_expired` = level user dan masa aktifnya.
- Setiap paket konten (`paket_to`, `paket_pendalaman`, `modul_materi`, `video_pembelajaran`, `grup_whatsapp`)
  punya kolom `akses`. Konten terbuka bila `membership_level() >= content_rank(akses, is_premium)`.
- Aturan ini ditegakkan di RLS (`05_rls_storage.sql`), jadi soal terkunci memang tidak terkirim ke browser.
- Drill harian: gratis untuk 3 hari berbeda, setelah itu perlu level ≥ pemula (`drill_terbuka`).
- Video: level ditentukan otomatis oleh `video_rank` (video beranda = tamu, "konsep dasar" = pemula,
  materi yang sering keluar = premium, sisanya platinum).

## Alur belajar

1. Daftar → trigger `on_auth_user_created` membuat baris `profiles` (status `gratis`).
2. Tryout: baca `soal` (RLS cek level) → progres disimpan di `progres_tryout` (bisa dilanjut) →
   selesai: insert `hasil_to` + `rpc('catat_jawaban_soal')` → `rpc('peringkat_tryout')` / `papan_peringkat`.
3. Soal salah masuk `soal_salah` (ulangan berjarak): muncul lagi besok; benar 2× berturut-turut → keluar.
4. Pendalaman: sama, dengan tabel `*_pendalaman`; `ringkasan_materi` menampilkan jumlah soal terbuka/terkunci per materi.
5. Drill: `rpc('drill_soal_campur')` → simpan skor di `drill_harian`.

## Alur pembayaran (Midtrans)

Edge function `midtrans-payment` (`verify_jwt = false`, karena juga menerima webhook) dengan `action`:

| action | Siapa | Yang terjadi |
|---|---|---|
| `config` | semua | Metode pembayaran yang aktif (QRIS, e-wallet, VA bank) |
| `create` | user login | `midtrans_create_order_for_method` → charge ke Midtrans (`/v2/charge` atau Snap) → simpan QR/VA/checkout_url |
| `status` | user login | Ambil status dari Midtrans → `midtrans_reconcile_order` |
| `guest_create` | tamu | `midtrans_create_guest_order` (data di `pembayaran_tamu`, token disimpan sebagai sha256) |
| `guest_status` | tamu + token | Cek status; bila lunas → `provisionGuestAccount` membuat akun + password sementara |
| (tanpa action) | webhook Midtrans | Verifikasi signature → **ambil ulang status dari API Midtrans** (tidak percaya isi webhook) → reconcile |

Aturan keamanan penting di `midtrans_reconcile_order`:
- Membership hanya diberikan bila `settlement` + kode `200` + fraud `accept`, dan **nominal, metode, mata uang, order_id cocok**.
- Idempoten: webhook dan cek status boleh datang berkali-kali/bersamaan (`for update` lock).
- Level sama yang masih aktif → masa aktif **diperpanjang**; level lebih tinggi masih aktif → status `review` (admin).
- Refund/chargeback atau settlement yang dibatalkan → status `refunded`/`review`, tidak memberi akses lagi.
- Pesanan kedaluwarsa 15 menit; batas 5 pesanan baru / 10 menit per user (tamu: per email, per IP, global).
- Sandbox hanya untuk admin. Fungsi `midtrans_*` hanya bisa dipanggil `service_role`.

Paket Kelas (`paket_membership.jenis = 'kelas'`): setelah lunas, `_shared/kelas.ts` membuat baris `kelas`
(unik per `pembayaran_id`). Guru lalu memakai edge function `kelas-admin` untuk membuat akun siswa
(`username@siswa.osngeo.id`, password awal disimpan di `kelas_anggota.password_awal` sampai siswa ganti).

Secret Edge Function (diset di dashboard Supabase, **bukan** di repo): `MIDTRANS_*` (server key,
signature key, environment, metode aktif), `SUPABASE_SERVICE_ROLE_KEY`/`SUPABASE_SECRET_KEYS`, `SUPABASE_URL`.

## Storage

- `soal-images` (publik): gambar soal; `gambar_url` = URL publik ke bucket ini. Upload hanya admin.
- `modul-halaman` (privat, webp ≤ 2 MB): halaman modul sebagai gambar, hanya platinum/admin.

## Tabel lama (kosong, tidak dipakai)

`latihan_soal`, `hasil_latihan`, `transaksi`, `user_akses`, `banner`, `pengumuman`.
Untuk proyek baru, tidak perlu disalin.
