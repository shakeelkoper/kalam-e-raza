import re, json, sys
txt=open('hb.txt',encoding='utf-8').read().split('\n')
# TOCs
def toc(start,end):
    out=[]
    for l in txt[start:end]:
        m=re.match(r'^\s*(\d+)\.\s+(.*?)\s{2,}(\d+)\s*$',l)
        if m: out.append((int(m.group(1)),m.group(2).strip(),int(m.group(3))))
    return out
v1=toc(110,205); 
i2=[i for i,l in enumerate(txt) if 'VOLUME 2' in l][0]
v2=toc(i2,i2+60)
# pages: footer lines
pages={}; cur=[]
for l in txt:
    if re.match(r'^\s*\d{1,3}\s*$',l):
        n=int(l.strip()); pages[n]=cur; cur=[]
    else: cur.append(l)
# page N content = lines before footer N
U=set('hai haiñ hain ke ka ki se tera teri tere ko na jo wo ye kya hee nahiñ mera meri mere tu tum un unka unki par hu huñ ho kar diya dil tha phir aur bhi ab kahaañ yahaañ jaan'.split())
E=set('the of and is to you your in my for with are we his he who this that on by be all at as it from our will have not was o'.split())
E|=set('a an i am our us its their they them she her him has had been being which when where what whose whom there these those than then so but if or into upon over such every each one only also very more most even never always before after through until without within beloved king sacred grand mercy heart love allah almighty blessed blessings will shall can do does did may might must would should could like just now how why indeed see seen eyes'.split())
def lang(block):
    t=re.sub(r'[^A-Za-zñ’\' -]',' ',' '.join(block)).lower().split()
    if not t: return '?'
    u=sum((w in U) or ('ñ' in w) or ('aa' in w) or ('ee' in w) or ('oo' in w) or w=='e' for w in t)
    e=sum(w in E for w in t)
    return 'u' if u>e else ('e' if e>u else '?')
def blocks(lines):
    out=[];b=[]
    for l in lines:
        s=l.strip()
        # drop arabic-only lines
        if s and not re.search(r'[A-Za-z]',s): s=''
        if s: b.append(re.sub(r'\s+',' ',re.sub(r'[؀-ۿﭐ-﻿ݐ-ݿ]+','',s)).strip())
        elif b: out.append(b); b=[]
    if b: out.append(b)
    return out
poems=[]
for vol,tc,last in ((1,v1,321),(2,v2,437)):
    for k,(n,title,p) in enumerate(tc):
        endp = tc[k+1][2] if k+1<len(tc) else last
        lines=[]
        for pg in range(p,endp): lines+=pages.get(pg,[])+['']
        bl=blocks(lines); langs=[lang(b) for b in bl]
        st=[]
        for i,b in enumerate(bl):
            if langs[i]=='u' and i+1<len(bl) and langs[i+1]!='u':
                st.append(b)
        poems.append(dict(vol=vol,n=n,title=title,page=p,stanzas=st,raw=[(langs[i],b) for i,b in enumerate(bl)]))
json.dump(poems,open('raw.json','w'),ensure_ascii=False,indent=0)
from collections import Counter
for p in poems:
    c=Counter(len(s) for s in p['stanzas'])
    print(p['vol'],p['n'],p['title'][:30],len(p['stanzas']),dict(c), Counter(l for l,_ in p['raw']))

def clean(l):
    l=re.sub(r'[‪-‮�`]','',l)
    l=re.sub(r'\s+',' ',l).strip(' ,')
    l=l.replace("’","’").replace(" ,",",")
    return l
final=[]
for p in poems:
    raw=p['raw']; st=[]
    for i,(lg,b) in enumerate(raw):
        if not(lg=='u' and i+1<len(raw) and raw[i+1][0]!='u'): continue
        b=[clean(x) for x in b if clean(x)]
        if len(b)==1 and i>0 and raw[i-1][0]=='u':
            b=[clean(x) for x in raw[i-1][1]][-1:]+b
        if len(b)==5: b=b[-2:]
        if 'Poetic Quatrains' in ' '.join(b): continue
        if len(b)<2: continue
        st.append(b)
    final.append(dict(vol=p['vol'],n=p['n'],title=clean(p['title']),page=p['page'],stanzas=st))
json.dump(final,open('poems.json','w'),ensure_ascii=False)
print('stanzas',sum(len(p['stanzas']) for p in final))
