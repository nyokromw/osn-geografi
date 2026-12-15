# Pembayaran otomatis Midtrans OSNGEO.id

**Alur pembelian:** tombol **Pilih paket** pada paket individu mengarah ke checkout di website, termasuk dari beranda dan dashboard. Jika pengguna belum masuk, halaman login menyimpan tujuan checkout. Paket kelas ditandai **Segera tersedia** dan belum dapat dipesan, termasuk jika URL checkout dibuka langsung.

**Aktivasi per metode:** Production memakai `MIDTRANS_SNAP_METHODS` untuk ShopeePay/DANA/SeaBank, `MIDTRANS_VA_BANKS` untuk Virtual Account, dan sakelar QRIS terpisah `MIDTRANS_QRIS_ENABLED`. Persetujuan Bank Transfer tidak otomatis mengaktifkan QRIS. Pembayaran baru tetap nonaktif jika lingkungan/kunci/sakelar/daftar metode belum lengkap. WhatsApp hanya untuk bantuan. Admin dapat menguji seluruh metode dalam Sandbox; simulasi tidak mengubah keanggotaan sungguhan. Riwayat, pemeriksaan status, dan notifikasi pesanan lama tetap tersedia ketika pembelian baru dimatikan.

QRIS, semua Virtual Account, serta ShopeePay/DANA memakai **Snap Checkout redirect** untuk pesanan baru. Website membuat halaman Midtrans yang hanya mengizinkan metode yang dipilih, menyimpan URL-nya, lalu menyediakan tombol melanjutkan pembayaran. Mandiri dipetakan ke `echannel` sesuai API Snap. Pengguna kembali ke `/pembayaran?pesanan=<id>`; parameter hasil dari browser tidak dipakai untuk aktivasi. QRIS dipetakan ke `other_qris` agar kode QR tetap tampil di ponsel dan desktop; acquirer GoPay harus aktif dan Other QRIS harus menyala di Snap Preferences. Pesanan QRIS dan VA lama yang dibuat langsung melalui Core API tetap dapat diperiksa: URL checkout tersimpan membedakan pesanan Snap dari pesanan langsung. BSI/Danamon belum diimplementasikan.

**Konfigurasi yang diverifikasi di dashboard Production (11 Desember 2026):** GoPay Dynamic QRIS dan GoPay sudah aktif, bersama CIMB Niaga, BNI, BRI, Bank Mandiri, PermataBank, dan BSI. Other QRIS pada Snap Checkout menyala dengan GoPay sebagai acquirer. Gunakan `MIDTRANS_VA_BANKS=bni,bri,mandiri,permata,cimb`, biarkan `MIDTRANS_SNAP_METHODS` tidak diisi, dan aktifkan `MIDTRANS_QRIS_ENABLED=true` sesudah backend Snap QRIS terpasang. BSI belum diimplementasikan. SeaBank, DANA, ShopeePay, dan GoPay Static QRIS masih memiliki tombol Select. Ketersediaan metode di kode tidak berarti metode tersebut sudah aktif pada merchant.

## Konfigurasi awal: Sandbox

1. Buka Midtrans Dashboard, pilih **Sandbox**, lalu **Settings → Access Keys**.
2. Untuk menguji metode melalui Snap, gunakan **Server Key Sandbox** dengan **Snap Checkout: Write** dan **Core API: Read**; produk/capability lain **None**. Core API Write hanya diperlukan bila membuat transaksi langsung melalui Core API. Salin langsung ke [Supabase Edge Functions Secrets](https://supabase.com/dashboard/project/lhzlcaxlemlmjhfmichz/functions/secrets), dengan nama `MIDTRANS_SANDBOX_SERVER_KEY`. Kunci baru hanya ditampilkan sekali. Kunci yang hanya mempunyai Core API Write tidak otomatis mempunyai Snap Checkout Write.
3. Tambahkan `MIDTRANS_ENVIRONMENT` dengan nilai `sandbox`. Biarkan `MIDTRANS_PAYMENTS_ENABLED` bernilai `false` atau belum diisi.
4. Di Midtrans Sandbox, isi **Payment Notification URL** pada pengaturan pembayaran/konfigurasi dengan:

   ```text
   https://lhzlcaxlemlmjhfmichz.supabase.co/functions/v1/midtrans-payment
   ```

5. Masuk OSNGEO.id menggunakan akun admin. Buka **Dashboard → Paket dan akses → Pilih paket**, pilih QRIS atau bank VA, lalu **Buat pembayaran uji**. Selesaikan pembayaran menggunakan [simulator Sandbox Midtrans](https://simulator.sandbox.midtrans.com/), bukan transfer uang sungguhan.
6. Pastikan pesanan berubah menjadi **Lunas** dan diberi label **Simulasi**. Profil dan tanggal kedaluwarsa akun harus tetap sama.

Sandbox hanya tersedia untuk akun dengan `profiles.role = 'admin'`. Pelanggan dapat memilih paket dan membuka checkout; tombol pembayaran belum aktif sampai mode Production diaktifkan. Pembayaran Sandbox tidak pernah mengaktifkan keanggotaan sungguhan.

Server Key merupakan rahasia. Jangan masukkan di kode, GitHub, `NEXT_PUBLIC_*`, screenshot, atau percakapan. Tidak diperlukan Client Key untuk alur Snap redirect ini. Kunci Supabase server sudah tersedia otomatis di Edge Functions dan tidak perlu dipasang ke Vercel.

## Membuka pembayaran pelanggan

Sesudah Midtrans menyetujui merchant dan metode Production yang akan dipakai aktif:

1. Tambahkan **Server Key Production** sebagai `MIDTRANS_PRODUCTION_SERVER_KEY` di Supabase Secrets. Pertahankan kunci Sandbox agar pesanan uji lama masih dapat diperiksa.
2. Isi **Payment Notification URL Production** dengan URL yang sama di atas.
3. Pastikan **Snap Checkout Production** tersedia untuk ShopeePay/DANA/SeaBank. Jika memakai QRIS/VA langsung, pastikan pula **Core API Production** diaktifkan Midtrans. Persetujuan metode pembayaran dan izin pada Server Key adalah dua pemeriksaan yang terpisah; jika 403 masih muncul, periksa keduanya.
4. Untuk peluncuran QRIS dan VA saat ini, gunakan **Snap Checkout Write** dan **Core API Read** (Core API Write yang sudah terpasang juga mencakup pembacaan status). Produk/capability lain tetap **None**. Pertahankan `MIDTRANS_VA_BANKS=bni,bri,mandiri,permata,cimb`, biarkan `MIDTRANS_SNAP_METHODS` tidak diisi, dan `MIDTRANS_QRIS_ENABLED=true`. Jika ShopeePay/DANA/SeaBank disetujui di kemudian hari, barulah tambahkan metode tersebut pada `MIDTRANS_SNAP_METHODS`. QRIS baru memakai Snap, sehingga tidak memerlukan Core API Write atau aktivasi charge Core API terpisah.
5. Ubah `MIDTRANS_ENVIRONMENT=production` dan `MIDTRANS_PAYMENTS_ENABLED=true`. Muat ulang checkout: hanya metode aktif yang ditampilkan. Sebaiknya aktifkan terakhir setelah konfigurasi notifikasi dan bank benar.
6. Pemilik akun melakukan satu transaksi nyata melalui akun siswa yang disiapkan untuk pengujian. Pastikan nominal, status **Lunas**, tingkat keanggotaan, masa berlaku, dan akses materi benar. Verifikasi juga saat tab pembayaran ditutup: webhook tetap harus mengaktifkan akun.

Perubahan secrets berlaku tanpa redeploy fungsi. Matikan pembelian baru dengan `MIDTRANS_PAYMENTS_ENABLED=false`; webhook dan pemeriksaan pesanan yang sudah dibuat tetap berjalan. Jangan menghapus kunci Production ketika masih ada pesanan.

Pesanan berlaku 15 menit. Waktu untuk `custom_expiry` dikirim dalam GMT+7 sesuai format Core API. Jika penerbitan pembayaran ditolak, layar menampilkan kode kesalahan tanpa membocorkan respons penyedia: `400`/`408` menunjukkan format data, `401` menunjukkan kunci atau mode, `402` menunjukkan akses metode atau produk integrasi, dan `403` memerlukan pemeriksaan izin produk pada kunci serta aktivasi integrasi. Log fungsi hanya menyimpan kode dan status HTTP.

**Penanganan 402:** metode bank yang terlihat aktif di dashboard belum membuktikan akses produk Core API Production aktif. Midtrans memerlukan permintaan aktivasi Core API Production secara terpisah. Pesanan QRIS dan VA baru karena itu memakai Snap Checkout, dengan izin Snap Checkout Write pada Server Key. Jika Snap juga ditolak dengan 402, pemilik merchant harus meminta aktivasi produk Snap kepada Midtrans; jangan mengganti-ganti bank atau mencoba kunci Sandbox di Production.

## Aturan keanggotaan

- Harga, tingkat akses, nama, dan durasi disalin dari paket aktif di database saat pesanan dibuat. Perubahan katalog berikutnya tidak mengubah pesanan itu.
- Akses baru dimulai setelah pembayaran diverifikasi oleh server.
- Perpanjangan paket dengan tingkat yang sama menambahkan durasi ke masa aktif yang tersisa.
- Level akses: Gratis < Pemula < Premium < Platinum (`osngeo_private.access_rank`). Upgrade ke level yang lebih tinggi memulai durasi baru; sisa level lama tidak dikonversi. Informasi ini ditampilkan sebelum checkout.
- Akun dengan level aktif yang lebih tinggi tidak dapat membeli level yang lebih rendah. Akun berbayar tanpa batas waktu diarahkan ke admin.
- Paket berjenis `kelas` (Paket Kelas) tidak dijual lewat checkout; admin membuat kelas melalui fungsi `kelas-admin`.
- Jika akses berubah menjadi lebih tinggi ketika pembayaran masih tertunda, pesanan ditandai **Perlu peninjauan**. Sistem menjaga akses yang sudah lebih tinggi dan tidak menurunkannya.
- Notifikasi berulang tidak menambah durasi dua kali. Notifikasi pending/kedaluwarsa tidak membatalkan pesanan yang sudah lunas.
- Refund/chargeback dicatat dan ditandai untuk peninjauan admin. Penyesuaian akses terkait refund dilakukan admin; jangan menganggap refund otomatis mencabut semua akses, karena akun bisa memiliki perpanjangan atau pemberian akses lain.
- Jika penyedia membalik status lunas menjadi deny/cancel/failure, pesanan ditandai untuk peninjauan admin; akses tidak diberikan dua kali.

## Keamanan dan pemeliharaan

Fungsi `midtrans-payment` memverifikasi login Supabase untuk checkout/pemeriksaan status. Notifikasi Midtrans tidak membutuhkan login pengguna: fungsi selalu mengambil **GET Transaction Status** langsung dari Midtrans dengan otorisasi Server Key, lalu mencocokkan identitas transaksi, nominal, metode pembayaran, dan mata uang dengan pesanan di database. Status/nominal dari notifikasi atau browser tidak dipakai untuk aktivasi. Ini mengikuti metode verifikasi status langsung yang digunakan library resmi Midtrans.

Untuk Snap, webhook memberikan kandidat `transaction_id` yang diverifikasi lewat GET Status sebelum disimpan. DANA dan SeaBank memerlukan ID transaksi tersebut serta header `transaction-source: SNAP_API`; status belum tersedia sebelum pengguna mengonfirmasi metode di halaman Midtrans. URL checkout dibatasi ke host Midtrans yang sesuai lingkungan, path Snap resmi, dan token yang cocok. Setelah percobaan gagal, ID baru untuk retry Snap hanya boleh mengganti ID lama pada pesanan yang belum dipenuhi; transaksi yang masih pending/lunas tetap menolak pergantian ID.

Sejak 28 Oktober 2026, Midtrans memisahkan **Signature Secret Key** dari Server Key. Jika ingin menambahkan pemeriksaan signature sebelum GET Status, simpan rahasia tersebut sebagai `MIDTRANS_SANDBOX_SIGNATURE_SECRET_KEY` dan/atau `MIDTRANS_PRODUCTION_SIGNATURE_SECRET_KEY`. Konfigurasi ini opsional; GET Status yang terautentikasi tetap wajib dijalankan. Jangan menggunakan Server Key baru sebagai pengganti Signature Secret Key. Dokumentasi: [Access Keys](https://docs.midtrans.com/docs/access-keys).

RPC `midtrans_create_order_for_method`, wrapper QRIS `midtrans_create_order`, dan `midtrans_reconcile_order` memakai **SECURITY INVOKER**, dengan izin eksekusi hanya untuk `service_role`. Pesanan terbuka hanya dipakai ulang untuk pengguna, paket, lingkungan, dan metode yang sama. Tabel `pembayaran_midtrans` memakai RLS: siswa hanya membaca pesanan sendiri dan admin dapat membaca semua pesanan. Klien tidak dapat menyisipkan/mengubah pesanan atau memanggil RPC aktivasi.

Aktivasi dan pencatatan pesanan berjalan dalam satu transaksi database. Row lock mencegah pemrosesan ganda, termasuk dua notifikasi yang masuk bersamaan. Pemeriksaan status dari halaman pembayaran menjadi jalur pemulihan jika notifikasi terlambat.

Kode fungsi ada di `supabase/functions/midtrans-payment/index.ts`; pengujian murni di `supabase/functions/_shared/midtrans_test.ts`. Jalankan dengan Deno:

```sh
deno test supabase/functions/_shared/midtrans_test.ts
deno check supabase/functions/midtrans-payment/index.ts
```

Pengujian transaksi database ada di `supabase/tests/midtrans_membership.sql`, `supabase/tests/midtrans_virtual_accounts.sql`, dan `supabase/tests/midtrans_snap.sql`. Skrip menggunakan fixture sementara dan `ROLLBACK`, sehingga tidak menyimpan akun atau transaksi uji.

Dokumentasi penyedia: [Snap](https://docs.midtrans.com/reference/snap-api-overview), [DANA](https://docs.midtrans.com/reference/dana), [SeaBank VA](https://docs.midtrans.com/reference/seabank-virtual-account), [Bank Transfer Core API](https://docs.midtrans.com/docs/coreapi-core-api-bank-transfer-integration), [QRIS Core API](https://docs.midtrans.com/reference/qris), [HTTP notifications](https://docs.midtrans.com/docs/https-notification-webhooks), [Get Transaction Status](https://docs.midtrans.com/reference/get-transaction-status).

