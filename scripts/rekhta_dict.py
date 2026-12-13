# Turn the Rekhta lookups (rekhta_cache.json, from rekhta_lookup.py) into rekhta_dict.txt, which build_data.py reads
# after dict.txt. Each line: head|variants|origin|meanings|slug (slug = the word's page on rekhtadictionary.com).
#   python3 rekhta_dict.py           write rekhta_dict.txt
#   python3 rekhta_dict.py review    list every word with the meaning it would get, for checking by eye
# Rekhta's search shows one short gloss per entry, often a rare sense first (sar: "secret"), so every choice is
# reviewed and recorded in rekhta_pick.txt, one "key|choice" per line:
#   key|-            no entry for this word
#   key|1            use the second search result instead of the first
#   key|=head; hand  our own meaning (no Rekhta link); "key|=meaning|Head" also sets the headword shown
import json, re, sys
from rekhta_lookup import ours

def fine(s):
    s = re.sub(r"[’'‘`.\-]", '', s.lower().replace('ñ', 'n'))
    return s.replace('ii', 'ee').replace('uu', 'oo')

def usable(g): return bool(g) and g.isascii() and re.search('[a-z]', g) is not None

def gloss(g):
    parts = [p.strip(' .') for p in re.split(r'[,;]', re.sub(r'\([^)]*\)', '', g)) if p.strip(' .')]
    return '; '.join([p for p in parts if len(p) <= 45][:3])

def candidates(e):
    """Usable search results, those spelled exactly like the word first."""
    want = fine(e.get('b') or e['w'])
    c = [r for r in e['r'] if usable(r[1]) and gloss(r[1])]
    return sorted(c, key=lambda r: fine(ours(r[0])) != want)

def head(e):
    w = e.get('b') or e['w']
    return w.title() if w.isupper() or w.islower() else w

cache = json.load(open('rekhta_cache.json'))
picks = {}
try:
    for line in open('rekhta_pick.txt', encoding='utf-8'):
        if line.strip() and not line.startswith('#'):
            k, _, v = line.rstrip('\n').partition('|'); picks[k] = v
except FileNotFoundError: pass

if sys.argv[1:] == ['review']:
    for k, e in sorted(cache.items(), key=lambda kv: -kv[1]['n']):
        if k in picks: continue
        c = candidates(e)
        if not c: print(f"{k}\t{e['w']} {e['n']}\t(none)"); continue
        base = f" <{e['b']}>" if e.get('b') else ''
        print(f"{k}\t{e['w']} {e['n']}{base}\t" + ' | '.join(gloss(r[1])[:48] for r in c[:3]))
    sys.exit()

out, order = {}, []
for k, e in sorted(cache.items(), key=lambda kv: -kv[1]['n']):
    p = picks.get(k, '0')
    if p == '-': continue
    if p.startswith('='):
        m, _, h = p[1:].partition('|')
        key = (h or (e['w'].title() if e['w'].isupper() else e['w']), m, '')
    else:
        c = candidates(e)
        if int(p) >= len(c): continue
        r = c[int(p)]
        key = (head(e), gloss(r[1]), r[2])
    if key not in out: out[key] = []; order.append(key)
    if e['w'].lower() != key[0].lower(): out[key].append(e['w'])
with open('rekhta_dict.txt', 'w', encoding='utf-8') as f:
    for h, m, slug in order: f.write(f"{h}|{','.join(out[(h, m, slug)])}||{m}|{slug}\n")
print(len(order), 'entries;', sum(1 for _, _, s in order if s), 'from Rekhta,', sum(1 for _, _, s in order if not s), 'our own')
