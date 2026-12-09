import json,re
from subjects import subjects, A
def norm(w):
    w=w.lower()
    w=re.sub(r"[’'‘`\-]","",w).replace('ñ','n')
    w=w.replace('q','k').replace('w','v').replace('ee','i').replace('oo','u').replace('ou','u').replace('aw','av')
    w=re.sub(r'(.)\1+',r'\1',w)
    w=w.replace('aa','a')
    return w
P=json.load(open('poems.json'))
# dictionary
D=[];idx={}
for line in open('dict.txt',encoding='utf-8'):
    line=line.strip()
    if not line: continue
    h,v,o,m=line.split('|')
    e=dict(id=len(D),w=h.replace("'","’"),o=o,m=[x.strip() for x in m.split(';')])
    keys={norm(h)}|{norm(x) for x in v.split(',') if x}
    new=[k for k in keys if k not in idx]
    if not new: continue
    for k in new: idx[k]=e['id']
    D.append(e)
# themes
TH=[
 ('death-grave','Death & the grave','Maut, qabr, lahad: the poet on dying and the grave','maut mar mare marna marke mare qabr lahad gor turbat kafan ajal janaaza mayyat'),
 ('judgement-day','Day of Judgement','Hashr, mahshar, mizaan and the bridge of siraat','hashr mahshar qiyaamat mizaan siraat pul hisaab'),
 ('intercession','Intercession (shafa’at)','The Prophet ﷺ as intercessor for sinners','shafa’at shafaat shaafe shafee shaafa shaafa’'),
 ('madina','Madina and the Rauza','Taiba, the Rauza, the lanes and dust of Madina','madina madinah taiba taibah rauza raudha koocha'),
 ('longing','Longing and separation','Hijr, firaaq, distance from the beloved Prophet ﷺ','hijr firaaq hasrat tarap tarapte faryaad judaa door dooree yaad watan betaab'),
 ('beauty','Beauty of the Prophet ﷺ','His face, tresses, eyes, lips and blessed feet','rukh chehra gaisoo zulf aariz husn jamaal abru chashm dahan ay’riyaañ talwa talwe talwoñ mizhgaañ'),
 ('light','Light (noor)','Noor, the sun, the moon and radiance','noor anwaar nur ujaala chamak roshan sooraj qamar mahr khursheed hilaal tajal’li'),
 ('generosity','Generosity and mercy','Jood, karam, ataa: the giving court of the Prophet ﷺ','jood karam sakha ataa ’ataa rahmat bheek gada saa-il faiz sadqa sadqe kareem'),
 ('sins','Sins and forgiveness','The sinner, his faults, and hope for pardon','gunah gunaah gunahgaar isyaañ jurm mujrim khata khataa aasi aasiyo afw'),
 ('meraj','The Me’raj (Ascension)','The night journey, the Arsh, Sidra and La-makaañ','me’raj meraj sidra la-makaañ buraaq lamakaañ'),
 ('ghaus','Ghaus e Azam','Praise of Shaykh Abdul Qadir Jilani','ghaus jeelaan jeelaani baghdaad muhyiddeen'),
 ('hajj','Hajj and the Ka’ba','Pilgrims, the Ka’ba and the sacred sanctuary','hajj haaji haajiyo kaa’ba kaa’be zamzam ehraam tawaaf haram'),
 ('love','Love (ishq)','Ishq and devotion to the beloved Prophet ﷺ','ishq aashiq ’ishq mahboob habeeb mohabbat qurbaan nisaar fida'),
 ('paradise','Paradise','Khuld, jannat, firdaus, Kausar and Tooba','khuld jannat firdaus jinaañ kausar tooba'),
 ('maqta','The poet’s signature (Raza)','Couplets where Ala Hazrat names himself, Raza','raza'),
]
tw={t[0]:{norm(x) for x in t[3].split()} for t in TH}
shers=[];
poems=[]
for i,p in enumerate(P):
    pid=f"{p['vol']}-{p['n']}"
    th_poem={}
    sts=[]
    for j,s in enumerate(p['stanzas']):
        toks=[]
        for l in s:
            toks+= [norm(w) for w in re.findall(r"[A-Za-zñ’'‘\-]+",l)]
        ts=set(toks); tags=[k for k,v in tw.items() if ts&v]
        for t in tags: th_poem[t]=th_poem.get(t,0)+1
        sts.append(dict(l=s,t=tags))
    top=sorted(th_poem,key=lambda k:-th_poem[k])[:3]
    poems.append(dict(id=pid,v=p['vol'],n=p['n'],title=p['title'],page=p['page'],th=[t for t in top if t!='maqta'],sub=A[pid].split(),s=sts))
out=dict(poems=poems,themes=[dict(id=a,name=b,desc=c) for a,b,c,_ in TH],dict=D,idx=idx,subjects=subjects())
json.dump(out,open('../public/data.json','w'),ensure_ascii=False,separators=(',',':'))
from collections import Counter
c=Counter(t for p in poems for s in p['s'] for t in s['t'])
print(len(D),'dict', c)
# coverage
tot=hit=0
for p in poems:
  for s in p['s']:
    for l in s['l']:
      for w in re.findall(r"[A-Za-zñ’'‘\-]+",l):
        tot+=1; hit+= norm(w) in idx
print('word coverage',hit,tot)
