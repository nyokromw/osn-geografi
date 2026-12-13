import re, sys
R = "/home/user/osn-geografi/docs/video"; F = sys.argv[1]
for code in sys.argv[2:]:
    md = open(f"{R}/{code}_youtube.md").read()
    head = md.splitlines()[0][2:].replace(" · Paket Unggah YouTube", "")
    T = re.findall(r"^\d\. \*\*(.+?)\*\*", md, re.M)
    desc = re.search(r"## Deskripsi\n```\n(.*?)\n```", md, re.S).group(1)
    tags = re.search(r"## Tag\n```\n(.*?)\n```", md, re.S).group(1)
    srt = re.search(r"Subtitle: `(.+?)`", md).group(1)
    out = f"{head}\n\nJUDUL (pilih satu):\n" + "\n".join(f"{i+1}. {t}{'  <- rekomendasi' if i == 0 else ''}" for i, t in enumerate(T)) + f"\n\nDESKRIPSI:\n{desc}\n\nTAG:\n{tags}\n"
    open(f"{F}/{srt[:-4]}_JUDUL-DESKRIPSI.txt", "w").write(out); print(srt[:-4])
