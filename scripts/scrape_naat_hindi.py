# Scrape one naat-hindi.com label into this repo's batch format (see hasan_parse.py).
#   python3 scrape_naat_hindi.py "Mustafa Raza Khan" > mustafa/b1.txt
# Reads the label's Blogger feed (robots.txt disallows /search but allows /feeds) and prints one
# "## id|script|title|url" header per post, then one stanza per line ("line 1 / line 2").
# Left out automatically: the reciter's refrain (red on the site), and stanzas repeated within a post.
# A refrain is kept once when it rhymes with the rest: that is the opening couplet, sung as the refrain.
# Where a post carries several versions of the text (split by a dashed line) the longest one is kept.
# Still to do by hand afterwards: delete medleys and duplicates of another post (the summary on stderr
# lists each post's credited poets), and transliterate posts marked H, which have no Roman text.
import json, re, subprocess, sys, urllib.parse
from collections import Counter
from html.parser import HTMLParser

SITE = 'https://www.naat-hindi.com'
RED = '\x01'

def feed(label):
    entries, start = [], 1
    while True:
        url = f"{SITE}/feeds/posts/default/-/{urllib.parse.quote(label)}?alt=json&max-results=150&start-index={start}"
        # curl rather than urllib: the python.org build of Python on macOS ships without root certificates
        raw = subprocess.run(['curl', '-fsS', '-A', 'Mozilla/5.0', url], check=True, capture_output=True).stdout
        page = json.loads(raw)['feed'].get('entry', [])
        entries += page
        if len(page) < 150: return entries
        start += 150

class Sections(HTMLParser):
    """Text of each <div id=...> section of a post, with lines inside red spans marked."""
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out, self.sec, self.depth, self.stack, self.red = {'': []}, '', 0, [], 0
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'br': self.out[self.sec].append('\n'); return
        if tag == 'div' and (a.get('id') or '').endswith('_section'):  # may sit inside an unclosed section
            self.sec, self.depth, self.stack, self.red = a['id'], 1, [], 0
            self.out.setdefault(self.sec, []); return
        if tag == 'div': self.depth += 1; self.out[self.sec].append('\n')
        red = 'color:red' in (a.get('style') or '').replace(' ', '').lower()
        self.stack.append((tag, red)); self.red += red
    def handle_endtag(self, tag):
        if tag == 'div' and self.sec:
            self.depth -= 1; self.out[self.sec].append('\n')
            if not self.depth: self.sec, self.stack, self.red = '', [], 0
            return
        for k in range(len(self.stack) - 1, -1, -1):
            if self.stack[k][0] == tag:
                self.red -= sum(r for _, r in self.stack[k:]); del self.stack[k:]; break
    def handle_data(self, data):
        data = data.replace('\n', ' ')
        self.out[self.sec].append(RED + data if self.red and data.strip() else data)

LABEL = re.compile(r"[^:]{2,30}:")  # "Poet:", "Naat-Khwaan:", "शायर:" ... on a line of their own
POET = re.compile(r"(Poet|Sha+[iy]i?r|शा[इय]र)", re.I)

def ending(line):
    return re.sub(r"[\s!?,.'\"]+$", '', line).split(' ')[-1].lower()

def versions(chunks):
    """-> [(stanzas, credited poets)], one per version. A credit label ends the text; a dashed line starts
    the next version. Refrains (all red) and stanzas repeated within a version are dropped, except a
    refrain that is the kalaam's own opening couplet."""
    vers, groups, cur, poets, credit = [], [], [], [], ''
    def close():
        nonlocal groups, cur, poets, credit
        if cur: groups.append(cur)
        refrains = {tuple(l for l, _ in g) for g in groups if all(r for _, r in g)}
        rest = [g for g in groups if any(not r for _, r in g) and tuple(l for l, _ in g) not in refrains]
        if rest:  # a refrain shaped and rhymed like the other stanzas is the opening couplet: keep it
            size = Counter(len(g) for g in rest).most_common(1)[0][0]
            rhyme = Counter(ending(g[-1][0]) for g in rest).most_common(1)[0][0]
            refrains = {k for k in refrains if not (len(k) == size and len(set(k)) > 1 and ending(k[-1]) == rhyme)}
        out, seen = [], set()
        for g in groups:
            key = tuple(l for l, _ in g)
            if key not in refrains and key not in seen and all(r for _, r in g): seen.add(key); out.append(list(key)); continue
            key = tuple(l for l, r in g if not r)
            if not key or key in refrains or key in seen: continue
            seen.add(key); out.append(list(key))
        if out: vers.append((out, poets))
        groups, cur, poets, credit = [], [], [], ''
    for raw in ''.join(chunks).split('\n'):
        line = re.sub(r'\s+', ' ', raw.replace(RED, '').replace('\xa0', ' ')).strip()
        if re.fullmatch(r'[-–—_=* ]{5,}', line): close(); continue
        if LABEL.fullmatch(line) and len(line.split()) <= 3:
            credit = 'poet' if POET.match(line) else 'other'; continue
        if credit:
            if line and credit == 'poet': poets.append(line)
            continue
        if not line:
            if cur: groups.append(cur); cur = []
            continue
        cur.append((line, RED in raw))
    close()
    return vers

if __name__ == '__main__':
    for i, e in enumerate(feed(sys.argv[1])):
        url = next(l['href'] for l in e['link'] if l['rel'] == 'alternate')
        title = e['title']['$t'].split(' / ')[-1].split(' | ')[0].strip()
        p = Sections(); p.feed(e['content']['$t'])
        vers = versions(p.out.get('roman_section') or p.out.get('hindi_section') or p.out[''])
        # posts without sections run Hindi then Roman: keep the Roman stanzas when there are any
        roman = [([s for s in st if all(l.isascii() for l in s)], poets) for st, poets in vers]
        script = 'R' if any(len(st) >= 3 for st, _ in roman) else 'H'
        st, poets = max(roman if script == 'R' else vers or [([], [])], key=lambda v: len(v[0]))
        print(f"## {i}|{script}|{title}|{url}")
        for x in st: print(' / '.join(x))
        note = f" | {len(vers)} versions, longest kept" if len(vers) > 1 else ''
        print(f"{i:3} {script} {len(st):3} stanzas | {title} | poets: {'; '.join(poets)}{note}", file=sys.stderr)
