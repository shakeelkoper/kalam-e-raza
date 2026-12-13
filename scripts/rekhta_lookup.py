# Look up the words the dictionary does not cover yet on Rekhta Dictionary (rekhtadictionary.com).
#   python3 rekhta_lookup.py [min_freq] [max_words]
# Reads ../public/data.json for the words in the kalaam that have no entry, asks Rekhta's search page for each
# (under two requests a second; robots.txt allows /search) and keeps the results whose spelling matches the word once
# both are normalised; a word with no result is tried again in its dictionary form (madine -> madina,
# rote -> rona). Results are cached in rekhta_cache.json, so a rerun only asks for words not seen before.
# Nothing here writes the dictionary itself.
import html, json, os, re, subprocess, sys, time, urllib.parse
from collections import Counter, defaultdict

CACHE = 'rekhta_cache.json'
# Grammar words: left without a meaning on purpose, so that not every word on the page is underlined.
STOP = set("""e o a hai hain ho hon hun hu tha thi the thay he ki ke ka ko se men me pe par na ya vo ye bhi to jo kya tum un
tera tere teri mera mere meri tu ham main ne de hi har do jis us ab sab mujhe mujh tujh tujhe koi phir aur avr is kyun jab kis
le liye kuch ae ai ay ek ik aj apne apni apna yun tak ap in kisi unhen unhin unhi usi isi jin tumhen tumhara tumhari tumhare
hamara hamari hamare hamen kabhi jahan vahan yahan kahan kyunkar magar lekin agar gar bas ban kar karke ja
rah raha rahi rahe gaya gai gae hua hui hue kiya kiye di diya diye li liya lo ga gi ge thin sa si vale vala vali
jise use ise kise tujhi mujhi tumhi hamin yahi vahi kahin nahin ni mat jitna itna utna kitna aisa aise aisi
jaisa jaise jaisi kaisa kaise kaisi vaisa are vah han ji""".split())

def norm(w):
    w = w.lower()
    w = re.sub(r"[’'‘`\-]", "", w).replace('ñ', 'n')
    w = w.replace('q', 'k').replace('w', 'v').replace('ee', 'i').replace('oo', 'u').replace('ou', 'u').replace('aw', 'av')
    w = re.sub(r'(.)\1+', r'\1', w)
    return w.replace('aa', 'a')

def ours(h):
    """Rekhta's Roman spelling (KH, G, .n, .D, T, D, a.a) -> this site's, as far as norm() needs."""
    h = h.replace('KH', 'kh').replace('G', 'gh').replace('.n', 'n').replace('.D', 'r').replace('T', 't').replace('D', 'd')
    return h.replace('.', '')

def missing():
    """-> [(key, frequency, most common spelling)] for words in the kalaam with no dictionary entry."""
    d = json.load(open('../public/data.json'))
    freq, forms = Counter(), defaultdict(Counter)
    for p in d['poems']:
        for s in p['s']:
            for l in s['l']:
                for w in re.findall(r"[A-Za-zñ’'‘\-]+", l):
                    k = norm(w)
                    if k and k not in d['idx'] and k not in STOP: freq[k] += 1; forms[k][w] += 1
    return [(k, n, forms[k].most_common(1)[0][0]) for k, n in freq.most_common()]

CARD = re.compile(r"<div class='rdWordCard' id='[^']*'>\s*<h3>(.*?)</h3>.*?<p class='rdWrdCrdMeaning\s*'>(.*?)</p>.*?<a href='/(meaning-of-[^']*)'", re.S)

def lookup(word):
    """-> [(Rekhta spelling, gloss, slug)] for the search results spelled like word; None if the request failed."""
    q = re.sub(r"[’'‘`]", '', word.lower().replace('ñ', 'n'))
    url = 'https://www.rekhtadictionary.com/search?keyword=' + urllib.parse.quote(q)
    r = subprocess.run(['curl', '-fsS', '--max-time', '40', '-A', 'Mozilla/5.0', url], capture_output=True)
    if r.returncode: return None
    out, key = [], norm(word)
    for h, m, slug in CARD.findall(r.stdout.decode('utf-8', 'replace')):
        h = html.unescape(re.sub(r'<[^>]+>', '', h)).strip(); m = html.unescape(re.sub(r'<[^>]+>', '', m)).strip()
        if norm(ours(h)) == key and [h, m, slug] not in out: out.append([h, m, slug])
    return out

def bases(word):
    """Likely dictionary forms of an inflected word: plural and oblique nouns, and verb forms (-> infinitive)."""
    w, out = re.sub(r"[’'‘`]", '', word.lower()), []
    for suf, reps in (('iyoñ', ['i']), ('iyaañ', ['i']), ('oñ', ['', 'a']), ('eñ', ['', 'a', 'na']), ('e', ['a'])):
        if w.endswith(suf) and len(w) > len(suf) + 1: out += [w[:-len(suf)] + r for r in reps]; break
    for suf in ('enge', 'unga', 'ungi', 'egi', 'ega', 'iye', 'te', 'ta', 'ti', 'ne', 'ni', 'ya', 'uñ', 'o', 'e', 'a', 'i'):
        if w.endswith(('oñ', 'aañ')): break
        if w.endswith(suf) and len(w) > len(suf) + 1: out.append(w[:-len(suf)] + 'na'); break
    else:
        if not w.endswith('na'): out.append(w + 'na')
    return [b for i, b in enumerate(out) if b != w and b not in out[:i]][:3]

if __name__ == '__main__':
    lo = int(sys.argv[1]) if len(sys.argv) > 1 else 2
    cap = int(sys.argv[2]) if len(sys.argv) > 2 else 10 ** 9
    cache = json.load(open(CACHE)) if os.path.exists(CACHE) else {}
    todo = [(k, n, w) for k, n, w in missing() if n >= lo and k not in cache][:cap]
    print(len(todo), 'words to look up', flush=True)
    fails = 0
    for i, (k, n, w) in enumerate(todo, 1):
        res = lookup(w)
        if res is None:
            fails += 1
            if fails > 20: print('too many failed requests, stopping'); break
            time.sleep(5); continue
        cache[k] = dict(w=w, n=n, r=res)
        for b in ([] if res else bases(w)):  # no entry under this spelling: try its dictionary form
            time.sleep(0.6); rb = lookup(b)
            if rb: cache[k].update(b=b, r=rb); break
        if i % 50 == 0 or i == len(todo):
            json.dump(cache, open(CACHE, 'w'), ensure_ascii=False, indent=0)
            print(i, 'done,', sum(1 for v in cache.values() if v['r']), 'of', len(cache), 'found', flush=True)
        time.sleep(0.6)
    json.dump(cache, open(CACHE, 'w'), ensure_ascii=False, indent=0)
