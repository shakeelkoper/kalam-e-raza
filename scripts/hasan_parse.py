# Maulana Hasan Raza Khan: naat-hindi.com text (Rekhta-style scheme: KH, G, .n, .D, T, D) -> site Roman style.
# Source batches are in hasan/b*.txt, one "## id|script|title|url" header per kalaam and one couplet per line ("line 1 / line 2").
import re, json, glob
def word(w):
    if w in ('e', 'o'): return w
    parts = w.split('-')
    out = []
    for i, p in enumerate(parts):
        if i and p in ('e', 'o'): out.append(p); continue
        m = re.match(r"^([’\"]*)(.*)$", p)
        pre, rest = m.group(1), m.group(2)
        out.append(pre + rest[:1].upper() + rest[1:])
    return '-'.join(out)
def conv(line):
    s = line.strip()
    s = s.replace("'", "’")
    s = s.replace('KH', 'kh').replace('G', 'gh')
    s = s.replace('.n', 'ñ').replace('.D', 'r')
    s = s.replace('T', 't').replace('D', 'd')
    s = re.sub(r'(?<=[a-zñ])\.(?=[a-z])', '', s)
    s = s.replace('Hasan', 'hasan')
    s = re.sub(r'-(e|o)-', r' \1 ', s); s = re.sub(r'-(e|o)-', r' \1 ', s)
    s = re.sub(r'\s+([!?,])', r'\1', s)
    s = re.sub(r'\s+', ' ', s).strip()
    return ' '.join(word(w) for w in s.split(' '))
poems = []
for f in sorted(glob.glob('hasan/b*.txt')):
    cur = None
    for line in open(f, encoding='utf-8'):
        line = line.rstrip('\n')
        if not line.strip(): continue
        if line.startswith('## '):
            i, sc, title, url = line[3:].split('|')
            cur = dict(src_i=int(i), script=sc, title=title.strip(), url=url.strip(), stanzas=[])
            poems.append(cur)
        else:
            cur['stanzas'].append([conv(x) for x in line.split(' / ')])
for n, p in enumerate(poems, 1):
    p['n'] = n
    p['first'] = p['stanzas'][0][0]
json.dump(poems, open('hasan_poems.json', 'w'), ensure_ascii=False, indent=0)
print(len(poems), 'kalaam', sum(len(p['stanzas']) for p in poems), 'couplets')
for p in poems[:2] + poems[-2:]: print(p['n'], p['title'], '|', ' / '.join(p['stanzas'][0]), '|', ' / '.join(p['stanzas'][-1]))
