import re
U={'nol':0,'satu':1,'dua':2,'tiga':3,'empat':4,'lima':5,'enam':6,'tujuh':7,'delapan':8,'sembilan':9}
SPECIAL={'sepuluh':10,'sebelas':11,'seratus':100,'seribu':1000}
NUMW=set(U)|set(SPECIAL)|{'belas','puluh','ratus','ribu','setengah'}
def core(w): return re.sub(r'[^\wñ-]','',w.lower())
def parse(ws):
    total=0; cur=0; half=False
    for w in ws:
        if w in U: cur+=U[w]
        elif w=='sepuluh': cur+=10
        elif w=='sebelas': cur+=11
        elif w=='seratus': cur+=100
        elif w=='seribu': total+=1000
        elif w=='belas': cur=(cur%10)+10+(cur-cur%10)
        elif w=='puluh': cur=(cur-cur%10)+(cur%10)*10
        elif w=='ratus': cur=(cur-cur%10)+(cur%10)*100
        elif w=='ribu': total+=(cur or 1)*1000; cur=0
        elif w=='setengah': half=True
    return total+cur, half
def is_start(w): return core(w) in NUMW and core(w) not in ('belas','puluh','ratus','ribu','setengah')
def convert(tokens, get=lambda t:t, make=None):
    """tokens: list of items; get(item)->word. make(items_run, text)->new item."""
    out=[]; i=0
    while i<len(tokens):
        w=get(tokens[i])
        if is_start(w):
            j=i; run=[]
            while j<len(tokens) and core(get(tokens[j])) in NUMW:
                run.append(core(get(tokens[j])))
                if re.search(r'[.,?!:;]$',get(tokens[j])): j+=1; break
                j+=1
            # "lima faktor" etc. single small numbers still converted
            n,half=parse(run)
            prev=core(get(tokens[i-1])) if i>0 else ''
            if 1900<=n<=2099 and prev in ('tahun','desember'): s=str(n)
            else: s=f'{n:,}'.replace(',','.')
            if half: s+=',5'
            nxt=core(get(tokens[j])) if j<len(tokens) else ''
            trail=re.search(r'[.,?!:;]+$',get(tokens[j-1]))
            trail=trail.group(0) if trail else ''
            if nxt=='persen' and not trail:
                t2=re.search(r'[.,?!:;]+$',get(tokens[j])); s+='%'+(t2.group(0) if t2 else ''); out.append(make(tokens[i:j+1],s)); i=j+1; continue
            if nxt=='derajat' and not trail:
                t2=re.search(r'[.,?!:;]+$',get(tokens[j])); s+='°'+(t2.group(0) if t2 else ''); out.append(make(tokens[i:j+1],s)); i=j+1; continue
            out.append(make(tokens[i:j],s+trail)); i=j; continue
        if core(w)=='osngeo' and i+2<len(tokens) and core(get(tokens[i+1]))=='titik' and core(get(tokens[i+2]))=='id':
            t2=re.search(r'[.,?!:;]+$',get(tokens[i+2])); out.append(make(tokens[i:i+3],'osngeo.id'+(t2.group(0) if t2 else ''))); i+=3; continue
        out.append(tokens[i]); i+=1
    return out
def text(s):
    return ' '.join(convert(s.split(), make=lambda run,t:t))
def words(ws):
    return convert(ws, get=lambda x:x[0], make=lambda run,t:[t,run[0][1],run[-1][2]])
if __name__=='__main__':
    for s in ["Peta berskala satu banding dua puluh lima ribu. Jarak dua kota di peta delapan sentimeter.","sekitar dua puluh tiga setengah derajat lintang selatan.","tahun seribu sembilan ratus lima puluh tujuh, dan seribu tahun","seratus dua puluh tujuh gunung api","lima persen. Pembahasan ada di osngeo titik id.","tujuh puluh empat ribu tahun lalu","Dua puluh enam Desember dua ribu empat,","dua belas jam","sebelas Desember","dua ratus ribu sentimeter"]:
        print(text(s))
