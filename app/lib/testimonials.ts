// Testimoni asli dari pengguna OSNGEO.id, dikumpulkan admin lewat WhatsApp (Desember 2026).
export type Testimonial = { nama: string; asal: string; isi: string; lolos?: string }

export const featuredTestimonial: Testimonial = {
  nama: 'Alya Putri', asal: 'Jawa Barat', lolos: 'Lolos OSN-K & OSN-P',
  isi: 'Senang banget akhirnya bisa lolos OSN-K dan lanjut lolos OSN-P! Selama persiapan, saya belajar materi dan rutin latihan di OSNGEO.id. Menurut pengalaman saya, banyak tipe soal latihannya mirip banget dengan soal OSN yang saya hadapi, terutama cara membaca peta dan menganalisis kasus. Pas lomba jadi lebih terbiasa, meskipun tetap harus mikir keras.',
}

export const testimonials: Testimonial[] = [
  { nama: 'Rizky Pratama', asal: 'Lampung', lolos: 'Lolos OSN-K', isi: 'Setelah rutin latihan di OSNGEO.id, akhirnya saya lolos OSN-K. Pembahasan soalnya membantu saya memahami materi yang sebelumnya sering bikin salah.' },
  { nama: 'Nabila Safitri', asal: 'Jawa Tengah', isi: 'Menurut saya, tipe soalnya mirip banget dengan OSN sungguhan. Jadi saat lomba, saya sudah lebih terbiasa membaca soal yang panjang dan butuh analisis.' },
  { nama: 'Nadya Kirana', asal: 'Nusa Tenggara Barat', lolos: 'Lolos OSN-K', isi: 'Senang akhirnya bisa lolos OSN-K. OSNGEO.id jadi salah satu sumber belajar saya selama persiapan, terutama untuk latihan dan evaluasi materi.' },
  { nama: 'Fajar Ramadhan', asal: 'Sumatera Selatan', isi: 'Awalnya cuma mengandalkan hafalan. Setelah latihan di sini, saya mulai belajar menghubungkan konsep dengan kasus yang ditanyakan.' },
  { nama: 'Keisha Aulia', asal: 'DKI Jakarta', isi: 'Modul dan videonya saling melengkapi. Kalau ada materi yang belum paham, saya pelajari lagi sebelum lanjut mengerjakan soal.' },
  { nama: 'Dimas Saputra', asal: 'Jawa Timur', isi: 'Simulasi waktunya berguna banget. Saya jadi belajar kapan harus lanjut ke soal berikutnya supaya tidak kehabisan waktu.' },
  { nama: 'Intan Maharani', asal: 'DI Yogyakarta', isi: 'Persiapan saya jadi lebih terarah. Dari hasil latihan, saya tahu materi mana yang sudah cukup kuat dan mana yang perlu diulang.' },
  { nama: 'Muhammad Farhan', asal: 'Sumatera Utara', isi: 'Soal analisis peta dan fenomena geografinya menantang. Pembahasannya membantu saya memahami cara menemukan jawaban.' },
  { nama: 'Bagas Wicaksono', asal: 'Bali', isi: 'Ada beberapa pola soal saat seleksi yang terasa familiar karena pernah latihan tipe serupa di OSNGEO.id. Itu bikin saya lebih tenang.' },
  { nama: 'Zahra Humaira', asal: 'Aceh', isi: 'Belajar lewat HP memudahkan saya mencicil persiapan setelah sekolah. Materi dan latihan bisa dibuka sesuai waktu luang.' },
  { nama: 'Arkan Maulana', asal: 'Sulawesi Selatan', isi: 'Bagian paling membantu buat saya justru pembahasannya. Saya jadi tahu kenapa jawaban saya keliru dan konsep apa yang harus diperbaiki.' },
  { nama: 'Citra Lestari', asal: 'Kalimantan Timur', isi: 'Saya pakai OSNGEO.id untuk mendampingi belajar mandiri. Setelah membaca materi, langsung latihan supaya tahu sudah paham atau belum.' },
  { nama: 'Rehan Aditya', asal: 'Riau', isi: 'Latihan soalnya membuat saya lebih teliti membaca pertanyaan. Dulu sering salah karena buru-buru, sekarang lebih terbiasa mengecek informasi yang diberikan.' },
]

export const initials = (nama: string) => nama.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
