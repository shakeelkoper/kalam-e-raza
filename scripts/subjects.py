# Two ways of browsing the kalaam:
#  - Subjects are the six kinds (genres) of kalaam: Hamd, Naat, Manqabat, Munajat, Salam and Nasheed.
#  - Themes are everything a kalaam talks about. A theme can be tagged by hand on a whole kalaam (the A_* lists
#    below), matched by keyword on single couplets (the last field), or both.
# Subject line: id | Roman name | Hindi name | what it covers | search aliases
SUBJECTS = """
hamd|Hamd|हम्द|Praise of Allah|hamd, hamd e bari, hamd e bari tala, hamd sharif
naat|Naat|नात|Praise of the Prophet ﷺ|naat, na'at, nat, naat sharif, naat e paak
manqabat|Manqabat|मन्क़बत|Praise of the Ahl-e-Bait, the Sahaba and the Awliya|manqabat, manqbat, manqabat sharif
munajat|Munajaat|मुनाजात|Dua, pleas for help and mercy, and istighasa|munajat, munajaat, dua, istighasa, istigasa, faryad, iltija
salam|Salaam|सलाम|Durood-o-Salaam upon the Prophet ﷺ|salam, salaam, durood, darood, durood o salam, salat o salam
nasheed|Nasheed|नशीद|Other kalaam: sehra, Ramzan, Dawat-e-Islami and the like|nasheed, nashid, tarana, sehra, sehra sharif
"""
# Theme line: id | group | Roman name | Hindi name | what it covers | search aliases | couplet keywords
THEMES = """
awsaf|The Prophet ﷺ|Awsaf-e-Mustafa ﷺ|अवसाफ-ए-मुस्तफ़ा ﷺ|Praise of the Prophet’s ﷺ qualities and rank|awsaf, ausaf, shaan e mustafa, tareef|
beauty|The Prophet ﷺ|Beauty of the Prophet ﷺ||His face, tresses, eyes, lips and blessed feet|husn, jamal|rukh chehra gaisoo zulf aariz husn jamaal abru chashm dahan ay’riyaañ talwa talwe talwoñ mizhgaañ
light|The Prophet ﷺ|Noor (light)||Noor, the sun, the moon and radiance|noor, nur|noor anwaar nur ujaala chamak roshan sooraj qamar mahr khursheed hilaal tajal’li
ishq|The Prophet ﷺ|Ishq (love)|इश्क़|Love of the Prophet ﷺ and devotion to him|ishq, ishq e rasool, love, mohabbat|ishq aashiq ’ishq mahboob habeeb mohabbat qurbaan nisaar fida
shafaat|The Prophet ﷺ|Shafa’at (intercession)|शफ़ाअत|The Prophet ﷺ as intercessor for sinners|shafaat, shafa'at, intercession, shafi|shafa’at shafaat shaafe shafee shaafa shaafa’
generosity|The Prophet ﷺ|Generosity and mercy||Jood, karam, ataa: the giving court of the Prophet ﷺ|karam, ata, jood, rahmat|jood karam sakha ataa ’ataa rahmat bheek gada saa-il faiz sadqa sadqe kareem
gham-e-madina|The Prophet ﷺ|Gham-e-Madina (longing)|ग़म-ए-मदीना|Longing for Madina and the pain of being far from it|gham e madina, hijr, yaad e madina, longing, separation|hijr firaaq hasrat tarap tarapte faryaad judaa door dooree yaad watan betaab
fatima|Ahl-e-Bait and Sahaba|Hazrat Fatima Zahra|हज़रत फ़ातिमा ज़हरा (रदी.)|Praise of Sayyida Fatima Zahra|fatima, fatimah, zahra, batool, khatoon e jannat|
ali|Ahl-e-Bait and Sahaba|Hazrat Ali|हज़रत अली (रदी.)|Praise of Maula Ali|ali, hazrat ali, maula ali, mola ali, haidar, murtaza|
husain|Ahl-e-Bait and Sahaba|Imam-e-Husain|इमाम-ए-हुसैन|Imam Husain and the Ahl-e-Bait|imam husain, hussain, ahle bait, ahl e bait|
karbala|Ahl-e-Bait and Sahaba|Karbala|कर्बला (करबला)|The martyrs of Karbala|karbala|
abu-bakr|Ahl-e-Bait and Sahaba|Hazrat Abu Bakr Siddiq|हज़रत अबू बकर सिद्दीक़ (रदी.)|Praise of Sayyiduna Abu Bakr Siddiq|abu bakr, abu bakar, siddiq, siddique e akbar|
umar|Ahl-e-Bait and Sahaba|Hazrat Umar|हज़रत उमर (रदी.)|Praise of Sayyiduna Umar Farooq|umar, omar, farooq e azam|
usman|Ahl-e-Bait and Sahaba|Hazrat Usman-e-Ghani|हज़रत उस्मान-ए-ग़नी (रदी.)|Praise of Sayyiduna Usman|usman, uthman, usman e ghani, zunnoorain|
khwaja|Awliya and Mashaikh|Khwaja Moinuddin Chishti|ख़्वाजा मुइनुद्दीन चिस्ती|Khwaja Ghareeb Nawaz of Ajmer|khwaja, ghareeb nawaz, garib nawaz, ajmer|
akhtar-raza|Awliya and Mashaikh|Tajush Shariah Akhtar Raza|मन्क़बते-अख़्तर रज़ा (र.अ.)|Tajush Shariah Mufti Akhtar Raza Khan|akhtar raza, tajush shariah, azhari miya|
attar|Awliya and Mashaikh|Ameer-e-Ahle-Sunnat|मन्क़बते-अत्तार|Maulana Ilyas Attar Qadri|attar, ilyas qadri|
pir|Awliya and Mashaikh|Pir (Murshid)|पीर (मुर्शिद)|The spiritual guide and the Qadiri Barakati chain|pir, peer, murshid, shajra, shajrah, silsila|
milad|Occasions|Eid-e-Miladunnabi|ईद-ए-मीलादुन्नबी|The blessed birth of the Prophet ﷺ|milad, eid e milad, eid milad un nabi, miladunnabi, mawlid, wiladat, baarhween, 12 rabi ul awwal|
meraj|Occasions|Me’raj (Ascension)|ईद-ए-मे’अराजुन्नबी|The night journey, the Arsh, Sidra and La-makaañ|meraj, me'raj, miraj, shab e meraj, ascension|me’raj meraj sidra la-makaañ buraaq lamakaañ
muharram|Occasions|Muharram|मुहर्रम|Muharram and Ashura|muharram, ashura|
ramzan|Occasions|Ramzan|रमज़ान|The month of Ramadan|ramzan, ramadan, ramazan, roza, alvida|
hajj|Occasions|Hajj|हज|The pilgrimage and the pilgrims|hajj, haj, haji, pilgrimage|hajj haaji haajiyo ehraam
ghaus|Occasions|Ghaus-e-Azam|ग़ौस-ए-आज़म (र. अ.)|Gyarhween Shareef: Shaykh Abdul Qadir Jilani|ghaus e azam, ghous, gaus, abdul qadir jilani, gyarvi, baghdad|ghaus jeelaan jeelaani baghdaad muhyiddeen
ala-hazrat|Occasions|Urs-e-Razvi (Ala Hazrat)|उर्स-ए-रज़वी|Ala Hazrat, his Urs and Yawm-e-Raza|urs e ala hazrat, urs e razvi, yaum e raza, youm e raza, yawm e raza, urs|
madina|Places|Madina and the Rauza|मदीना|Taiba, the Rauza, the lanes and dust of Madina|madina, madeena, medina, taiba, rauza|madina madinah taiba taibah rauza raudha koocha
safar-e-madina|Places|Safar-e-Madina|सफर-ए-मदीना|The journey to Madina and presence at the Rauza|safar e madina, haaziri, hazri, journey, ziyarat|
kaaba|Places|Kaaba and Makkah|क़ाबा|The Ka’ba and the Haram of Makkah|kaaba, kaba, ka'ba, makkah, mecca|kaa’ba kaa’be zamzam tawaaf haram
masjid|Places|Masjid|मस्जिद|The mosque|masjid, mosque|
maut|The hereafter|Maut and the grave|मौत|Death, the grave and the hereafter|maut, death, qabr, grave|maut mar mare marna marke mare qabr lahad gor turbat kafan ajal janaaza mayyat
judgement-day|The hereafter|Day of Judgement||Hashr, mahshar, mizaan and the bridge of siraat|hashr, qayamat, qiyamat|hashr mahshar qiyaamat mizaan siraat pul hisaab
paradise|The hereafter|Jannat||Khuld, jannat, firdaus, Kausar and Tooba|jannat, paradise, kausar|khuld jannat firdaus jinaañ kausar tooba
sins|The hereafter|Sins and forgiveness||The sinner, his faults, and hope for pardon|gunah, tauba, maghfirat|gunah gunaah gunahgaar isyaañ jurm mujrim khata khataa aasi aasiyo afw
namaz|Deen and life|Namaz|नमाज़|Prayer|namaz, namaaz, salah|
maa-baap|Deen and life|Maa-Baap|माँ-बाप|Mother, father and parents|maa, mother, maa baap, parents, walidain|
maqta|Poetic form|The poet’s signature||Couplets where the poet names himself: Raza, Hasan, Noori, Attar, Ubaid, Naseer or Akhtar|maqta|raza
"""
# Tags in the A_* lists below that are older names for a theme, or that name a subject rather than a theme.
OLD_TAG = {'urs-ala-hazrat': 'ala-hazrat', 'yawm-e-raza': 'ala-hazrat', 'maa': 'maa-baap'}
GENRE_OF_TAG = {'munajat': 'munajat', 'durood': 'salam'}
for t in 'awsaf ishq shafaat gham-e-madina madina safar-e-madina kaaba hajj milad meraj'.split(): GENRE_OF_TAG[t] = 'naat'
for t in 'ghaus khwaja ali fatima husain karbala muharram abu-bakr umar usman pir akhtar-raza attar urs-ala-hazrat yawm-e-raza'.split(): GENRE_OF_TAG[t] = 'manqabat'
# Subjects as published sources label each kalaam (genres.txt); these win over the hand tags.
import os
SOURCED = {}
for line in open(os.path.join(os.path.dirname(__file__), 'genres.txt'), encoding='utf-8'):
    if line.strip() and not line.startswith('#'):
        pid, g, *_ = line.split('|'); SOURCED[pid] = g.split()

def classify(pid, tags):
    """(subjects, hand-tagged themes) for one kalaam from its A_* tags, most central first."""
    tags = tags.split()
    themes = []
    for t in tags:
        t = OLD_TAG.get(t, t)
        if t not in ('munajat', 'durood') and t not in themes: themes.append(t)  # those two are subjects only
    genres = []
    for t in tags:
        g = GENRE_OF_TAG.get(t)
        if g and g not in genres: genres.append(g)
    if 'salam' in genres and 'naat' in genres: genres.remove('naat')  # a salaam is already addressed to the Prophet ﷺ
    if pid in SOURCED: genres = SOURCED[pid]
    return genres or ['nasheed'], themes

# Hand tags for each kalaam, most central first; classify() turns them into subjects and themes. Key = "volume-kalaam".
A = {
 '1-1':'awsaf shafaat','1-2':'ghaus','1-3':'ghaus','1-4':'ghaus','1-5':'madina','1-6':'munajat','1-7':'awsaf',
 '1-8':'shafaat awsaf','1-9':'awsaf gham-e-madina ishq','1-10':'madina','1-11':'ramzan','1-12':'gham-e-madina',
 '1-13':'meraj awsaf','1-14':'awsaf','1-15':'madina','1-16':'gham-e-madina madina','1-17':'ishq awsaf','1-18':'awsaf',
 '1-19':'awsaf','1-20':'shafaat munajat','1-21':'ghaus','1-22':'awsaf madina','1-23':'awsaf','1-24':'awsaf',
 '1-25':'awsaf','1-26':'awsaf','1-27':'awsaf','1-28':'munajat','1-29':'awsaf','1-30':'ishq','1-31':'ishq gham-e-madina',
 '1-32':'meraj','1-33':'gham-e-madina madina','1-34':'gham-e-madina','1-35':'shafaat','1-36':'awsaf madina','1-37':'awsaf',
 '1-38':'awsaf','1-39':'awsaf','1-40':'awsaf','1-41':'awsaf','1-42':'awsaf','1-43':'pir','1-44':'safar-e-madina madina',
 '1-45':'madina awsaf','1-46':'hajj safar-e-madina','1-47':'ishq gham-e-madina','1-48':'hajj madina kaaba safar-e-madina',
 '1-49':'shafaat','1-50':'munajat maut','1-51':'shafaat','1-52':'ishq','1-53':'awsaf','1-54':'ishq','1-55':'ishq',
 '1-56':'munajat','1-57':'pir munajat','1-58':'awsaf shafaat','1-59':'safar-e-madina gham-e-madina','1-60':'shafaat',
 '1-61':'awsaf munajat','1-62':'gham-e-madina maut','1-63':'awsaf','1-64':'maut','1-65':'awsaf madina','1-66':'awsaf',
 '1-67':'shafaat','1-68':'awsaf','1-69':'awsaf ishq','1-70':'shafaat munajat','1-71':'shafaat','1-72':'munajat',
 '1-73':'awsaf','1-74':'meraj awsaf','1-75':'shafaat','1-76':'shafaat','1-77':'ishq milad',
 '1-78':'safar-e-madina hajj madina kaaba','1-79':'madina safar-e-madina','1-80':'meraj','1-81':'awsaf',
 '2-1':'milad awsaf','2-2':'ghaus','2-3':'ghaus','2-4':'ghaus','2-5':'ghaus','2-6':'durood awsaf',
 '2-7':'durood awsaf milad husain abu-bakr umar usman ali ghaus','2-8':'awsaf munajat','2-9':'awsaf','2-10':'awsaf',
 '2-11':'ishq awsaf','2-12':'awsaf','2-13':'awsaf','2-14':'madina ishq','2-15':'awsaf shafaat','2-16':'maut ishq','2-17':'maut',
}
# Mufti-e-Azam Hind Mustafa Raza Khan, keyed the same way (src_i in mustafa_poems.json)
A_MUSTAFA = {
 1:'milad awsaf', 2:'madina gham-e-madina', 3:'awsaf durood', 4:'ishq', 5:'awsaf shafaat', 6:'awsaf',
 7:'ishq', 9:'ghaus', 10:'awsaf madina', 11:'durood awsaf', 12:'gham-e-madina madina',
}
# Maulana Muhammad Ilyas Attar Qadri (src_i in ilyas_poems.json). Mostly the site's own labels; the wedding
# sehras (16, 38) and the Dawat-e-Islami kalaam (44, 68) fit none of the subjects above.
A_ILYAS = {
 0:'ghaus', 1:'ghaus', 2:'milad', 3:'urs-ala-hazrat', 4:'ishq', 5:'husain karbala muharram durood', 6:'husain muharram',
 7:'gham-e-madina madina', 8:'hajj munajat', 9:'hajj safar-e-madina', 10:'ramzan', 11:'ramzan', 12:'ramzan', 13:'ramzan',
 14:'maut munajat', 15:'munajat', 16:'', 17:'gham-e-madina madina durood', 18:'milad', 19:'milad', 20:'milad',
 22:'munajat gham-e-madina', 23:'gham-e-madina madina', 24:'munajat', 25:'ghaus', 26:'milad durood',
 27:'gham-e-madina madina', 28:'safar-e-madina madina', 29:'munajat', 30:'munajat', 31:'husain', 32:'ramzan', 33:'ramzan',
 34:'meraj', 35:'khwaja', 36:'khwaja', 37:'safar-e-madina gham-e-madina madina', 38:'',
 39:'safar-e-madina gham-e-madina madina', 40:'gham-e-madina madina', 41:'ghaus', 42:'namaz', 43:'milad', 44:'',
 45:'safar-e-madina madina', 46:'gham-e-madina madina', 47:'safar-e-madina gham-e-madina madina', 48:'gham-e-madina madina',
 49:'munajat', 50:'ramzan', 51:'ramzan', 52:'gham-e-madina madina', 53:'munajat', 54:'ramzan', 55:'ramzan', 56:'ramzan',
 57:'ramzan', 58:'ramzan safar-e-madina gham-e-madina', 59:'munajat', 60:'safar-e-madina gham-e-madina madina',
 61:'gham-e-madina madina', 62:'khwaja', 63:'gham-e-madina', 64:'durood', 65:'ghaus', 66:'ghaus', 67:'urs-ala-hazrat',
 68:'', 69:'gham-e-madina madina', 70:'gham-e-madina madina durood', 71:'husain', 72:'gham-e-madina madina', 73:'ishq',
 74:'safar-e-madina madina', 75:'safar-e-madina gham-e-madina madina', 76:'munajat', 77:'ramzan', 78:'munajat', 79:'ishq',
 80:'milad', 81:'gham-e-madina madina', 82:'safar-e-madina madina', 84:'husain karbala muharram', 86:'munajat maut', 88:'usman',
}
# Muhammad Owais Raza Qadri, pen name Ubaid (src_i in owais_poems.json). Mostly the site's own labels; the
# manqabat of Ahmad Kabir Rifai (20) fits none of the subjects above.
A_OWAIS = {
 0:'milad', 1:'milad', 2:'milad', 3:'milad', 4:'milad', 5:'ramzan', 7:'gham-e-madina madina', 8:'gham-e-madina madina',
 9:'shafaat ishq', 10:'munajat', 11:'gham-e-madina madina', 12:'ishq', 13:'munajat', 14:'safar-e-madina madina',
 15:'munajat', 16:'ishq awsaf', 17:'meraj awsaf', 18:'gham-e-madina madina kaaba', 19:'munajat', 20:'', 21:'ramzan',
 22:'milad', 23:'milad', 24:'munajat', 26:'safar-e-madina gham-e-madina madina', 27:'safar-e-madina madina', 28:'khwaja',
 29:'durood', 30:'ishq', 31:'ghaus', 32:'awsaf', 33:'milad', 34:'milad', 35:'hajj', 36:'ishq gham-e-madina',
 37:'gham-e-madina madina ramzan', 38:'urs-ala-hazrat', 39:'ishq', 40:'awsaf', 41:'awsaf', 42:'munajat',
}
# Pir Syed Naseeruddin Naseer of Golra Sharif (src_i in naseer_poems.json). Mostly the site's own labels.
A_NASEER = {
 0:'abu-bakr', 1:'awsaf ishq', 2:'ali', 3:'karbala husain muharram', 4:'ishq', 5:'awsaf', 6:'ghaus', 7:'ghaus', 9:'maut',
 10:'fatima', 11:'ishq maut', 12:'ishq', 13:'awsaf', 14:'awsaf', 15:'ishq', 16:'fatima', 17:'awsaf', 18:'urs-ala-hazrat',
 19:'meraj awsaf', 20:'awsaf shafaat', 21:'ishq', 22:'munajat', 23:'husain muharram',
}
# Tajush Shariah Mufti Akhtar Raza Khan (src_i in akhtar_poems.json). Mostly the site's own labels.
A_AKHTAR = {
 0:'husain muharram', 1:'ishq', 2:'ishq', 3:'shafaat ishq', 4:'gham-e-madina', 5:'awsaf', 6:'ishq', 9:'ishq madina',
 10:'ghaus munajat', 11:'safar-e-madina madina', 12:'safar-e-madina madina', 13:'awsaf', 14:'ishq', 15:'awsaf',
 16:'ishq maut', 17:'ishq', 18:'gham-e-madina madina ishq', 19:'madina', 20:'ishq', 21:'gham-e-madina madina',
 22:'awsaf', 23:'gham-e-madina madina',
}
def _rows(text):
    return [[x.strip() for x in line.split('|')] for line in text.strip().split('\n')]
def subjects():
    return [dict(id=i, name=name, hi=hi, desc=desc, k=[x.strip() for x in k.split(',')]) for i, name, hi, desc, k in _rows(SUBJECTS)]
def themes():
    """Theme dicts, plus {id: couplet keywords} for the ones matched on single couplets."""
    out = [dict(id=i, g=g, name=name, hi=hi, desc=desc, k=[x.strip() for x in k.split(',') if x.strip()]) for i, g, name, hi, desc, k, _ in _rows(THEMES)]
    return out, {r[0]: r[6].split() for r in _rows(THEMES) if r[6]}

# Maulana Hasan Raza Khan, keyed by the naat-hindi.com list position (src_i in hasan_poems.json)
A_HASAN = {
 0:'awsaf', 1:'awsaf munajat', 2:'ghaus munajat', 3:'usman', 4:'madina gham-e-madina', 5:'ishq maut',
 6:'khwaja ghaus', 7:'abu-bakr', 9:'awsaf ishq', 10:'awsaf', 11:'munajat awsaf', 13:'awsaf madina',
 14:'awsaf', 15:'umar', 16:'durood munajat shafaat', 17:'madina gham-e-madina', 18:'munajat', 19:'ghaus',
 20:'awsaf shafaat', 22:'milad', 24:'madina', 25:'awsaf maut', 26:'munajat', 27:'husain', 28:'milad',
 29:'awsaf madina', 30:'shafaat',
}
