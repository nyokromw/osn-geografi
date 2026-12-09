import { classCode, generatePassword } from './kelas.ts'

const valid = /^[a-z][a-z0-9]{2,15}$/
Deno.test('class codes always fit the kelas.kode rule, leaving room for 2-digit student numbers', () => {
  for (const source of ['SMA Negeri 1 Bandung', '123 Sekolah', 'Ñandú Élite', '', 'x', 'Guru Geografi Indonesia Raya']) {
    const kode = classCode(source)
    if (!valid.test(kode) || kode.length + 2 > 32) throw new Error(`invalid code ${kode} for "${source}"`)
  }
  if (!classCode('SMA Negeri 1 Bandung').startsWith('smanegeri')) throw new Error('keeps a readable prefix')
})
Deno.test('generated passwords avoid ambiguous characters', () => {
  for (let i = 0; i < 50; i++) if (/[0O1lI]/.test(generatePassword())) throw new Error('ambiguous char')
})
