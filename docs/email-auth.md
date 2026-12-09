# Email dan pemulihan akun OSNGEO.id

## Konfigurasi Supabase Production (harus dipasang lewat dashboard)

- Project: `lhzlcaxlemlmjhfmichz`.
- Authentication → URL Configuration: Site URL `https://www.osngeo.id`.
- Redirect URLs: izinkan **alamat lengkap** `https://www.osngeo.id/reset-password` dan `https://osngeo.id/reset-password`. Pertahankan redirect pendaftaran yang sudah diperlukan. Hindari wildcard seluruh domain di Production.
- Authentication → Email → Templates → Reset Password: subject `Atur ulang kata sandi OSNGEO.id`, body dari `supabase/templates/recovery.html`.
- Confirm signup: subject `Konfirmasi email OSNGEO.id`, body dari `supabase/templates/confirmation.html`. Jangan mengubah kebijakan konfirmasi email hanya untuk mengganti tampilannya.
- Template memakai `{{ .ConfirmationURL }}` agar token verifikasi dan `redirect_to` dari Auth tetap dipakai. Jangan menggantinya dengan tautan beranda.

## Resend (belum aktif sampai akun, DNS, dan SMTP dikonfigurasi)

1. Pemilik membuat akun Resend, menambahkan domain `osngeo.id`, lalu memasang record DNS persis yang diberikan Resend sampai berstatus verified. Pertahankan record DNS situs dan email yang sudah ada.
2. Gunakan nama pengirim `OSNGEO.id` dan alamat pada domain terverifikasi, misalnya `noreply@osngeo.id`. Alamat ini bukan otomatis sebuah kotak masuk. Pakai alamat balasan yang benar-benar dipantau jika tersedia.
3. Buat API key pengiriman terbatas pada domain tersebut. Pemilik memasukkan key langsung di pengaturan SMTP Supabase; jangan kirim key lewat chat, commit Git, atau menaruhnya pada environment `NEXT_PUBLIC_*`.
4. Authentication → Email → SMTP Settings: host `smtp.resend.com`, port `465`, username `resend`, password = API key Resend, sender email/name sesuai langkah 2.
5. Matikan click tracking untuk email autentikasi agar tautan sekali pakai tidak ditulis ulang. Pastikan batas kirim Supabase dan Resend mencukupi kebutuhan.
6. Setelah save, pemilik mengirim permintaan reset baru, membuka email terbaru, mengganti password sendiri, lalu menguji masuk. Tautan lama yang `otp_expired` tidak dapat dipulihkan.

## Perilaku website

- Callback pemulihan yang kembali ke beranda diteruskan ke `/reset-password`.
- Error dari callback diteruskan memakai kode lokal tetap, tanpa menyalin token atau uraian error ke URL baru.
- Event `PASSWORD_RECOVERY` dicatat sebelum React mount. Marker per-tab berisi ID pengguna dan waktu, tanpa token, agar refresh tidak kehilangan konteks pemulihan.
- Form meminta sesi yang diverifikasi oleh Auth dan konteks recovery yang sesuai. Sesi login biasa saja tidak membuka form.
- Tautan invalid/expired menawarkan kirim ulang dan pesan yang tidak mengungkap apakah email terdaftar.

## Notifikasi pembayaran

Midtrans Production → Settings → Email Notification: **Send email to customer** dan **Send email to me** diaktifkan pada 4 Desember 2026 dan diverifikasi setelah reload. Nama/email pelanggan diteruskan di `customer_details` saat membuat checkout. Pengiriman aktual perlu diuji pada transaksi pengguna berikutnya; pengaturan aktif tidak menjamin email masuk ke inbox.

Email status pembayaran disediakan Midtrans. Website belum mengirim email khusus OSNGEO seperti “Paket Premium aktif sampai …”. Mengganti SMTP Auth ke Resend mengubah pengiriman email autentikasi, bukan otomatis email pembayaran Midtrans.

## Validasi

`node --test tests/auth-recovery.test.mjs`, scoped ESLint, `npx tsc --noEmit`, dan `npm run build`. Uji browser callback expired di beranda dan halaman reset. Jangan membuat transaksi berbayar atau mengganti kata sandi pengguna untuk pengujian otomatis.

Sumber: [Supabase Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls), [Custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp), [Email templates](https://supabase.com/docs/guides/auth/auth-email-templates), [Resend SMTP](https://resend.com/docs/send-with-supabase-smtp), [Midtrans Email Notification](https://docs.midtrans.com/docs/email-notification).
