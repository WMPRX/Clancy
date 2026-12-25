# Filmin özel efektlerini ElevenLabs ile üretir: python filmler/arthur/efekt_uret.py   (var olanı yeniden üretmez)
# Anahtar ELEVENLABS_API_KEY ortam değişkeninden okunur; vekil sunucu ekliyorsa boş kalabilir.
import json, os, sys, urllib.request, concurrent.futures as cf
K = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'efekt'); os.makedirs(K, exist_ok=True)
L = {  # ad: (süre, tarif, bağlılık)
 'gicirti': (5, 'massive iceberg slowly scraping along the riveted steel hull of a huge ship, deep metal groan and long screech, heard from inside a cabin, no music', .5),
 'deniz_gece': (10, 'calm open ocean at night, gentle water lapping, soft low wind, seamless ambience, no music', .5),
 'deniz_gunduz': (8, 'ship deck at sea in daytime, soft waves far below, light breeze, a few distant seagulls, ambience, no music', .5),
 'liman': (8, 'busy 1912 harbour, cheerful crowd murmur, distant seagulls, carts and footsteps on wooden pier, ambience, no music', .5),
 'duduk': (4, 'huge ocean liner steam horn, one long deep majestic blast, outdoor echo', .6),
 'panik': (9, 'crowd of passengers in panic running through a ship corridor, many hurried footsteps and worried shouting, no distinct words, no music', .5),
 'inleme': (8, 'gigantic steel ship hull slowly groaning, creaking and bending under stress, deep resonant metal, no music', .5),
 'kirilma': (6, 'enormous steel ship breaking in half, colossal metal tearing, deep boom and rumble, distant, no music', .5),
 'girdap': (7, 'giant whirlpool roaring, massive water swirling and being sucked down, deep powerful water rumble, no music', .5),
 'kapi_kirildi': (2.5, 'heavy wooden door bursting open and crashing down flat onto a wooden deck, splintering wood', .6),
 'kapi_zorlama': (3.5, 'person rattling a stuck door handle, then shoulder thumps against a heavy wooden door, grunts not audible', .6),
 'sicrama': (2.2, 'large wooden plank slapping down onto the sea surface, big water splash, droplets falling', .6),
 'kizak': (2.5, 'thick wooden board sliding fast down a smooth wooden ship deck like a sledge, scraping whoosh', .6),
 'ruzgar': (3, 'strong sudden gust of wind sweeping past, outdoor, no music', .6),
 'fiskirma': (5, 'high pressure jets of water spraying through a cracked porthole into a metal room, no music', .5),
 'tencere': (2.5, 'big heavy copper pot smashing into a metal ship wall and getting stuck, loud clang with short ringing', .6),
 'tencere_raf': (2, 'metal pots and pans clattering loudly together as they slide along a shelf, loud, close microphone', .6),
 'kavusma': (7, 'crowd of families reuniting on a pier, happy laughter, joyful sobbing and relieved murmur, no distinct words, no music', .5),
 'saatci': (7, 'old clock shop interior, dozens of antique clocks ticking at different speeds, no music', .6),
 'saatler': (4, 'many antique clocks chiming at the same time, cuckoo clocks, bells and gongs, chaotic and funny', .6),
 'bebek': (2, 'newborn baby crying, short and cute', .6),
 'kedi': (1.2, 'annoyed cat yowling once, short comedic meow', .6),
 'pervane': (7, 'loud steam ship engine room and giant propeller humming, rhythmic low mechanical thumping, no music', .5),
 'fisek': (4, 'distress flare rocket launching with a hiss, rising whistle, then a distant burst in the night sky', .6),
 'isirik': (2, 'one big crunchy bite of a crusty bread sandwich followed by chewing, close up', .6),
 'ekmek': (2.5, 'knife sawing through a crusty loaf of bread on a wooden board, close up', .6),
 'mide': (1.6, 'empty stomach growling loudly, comedic, close up', .6),
 'cay': (1.5, 'loud wet liquid splash, a full cup of water thrown onto fabric, close microphone, loud', .6),
 'demir_kapi': (2.5, 'heavy iron watertight ship door slamming shut, big metallic boom and locking bolts', .6),
 'servis': (3, 'vintage 1900s automobile engine puttering and driving away, one funny brass horn honk', .6),
 'kurek': (5, 'rowing a small wooden boat on calm water, oars creaking and dipping slowly', .6),
 'canlar': (3, 'ship lookout alarm bell rung three times fast, brass bell', .6),
 'ugultu': (6, 'muffled distant crowd commotion heard through a thick wooden door, low rumbling, no distinct words, no music', .5),
 'halat': (4, 'thick rope creaking under heavy strain with a swinging wooden boat, close up', .6),
 'kalabalik': (6, 'crowd walking and murmuring on a wooden deck, light footsteps, calm evacuation, no distinct words, no music', .5),
 # ikinci tur: Astra'nın dinleme notlarına göre
 'gece2': (10, 'vast open ocean at night heard from the high deck of a ship, wide distant wash of waves and low steady wind, no close water, no bubbling, no gurgling, seamless ambience, no music', .6),
 'cay2': (1.2, 'hot tea spilling out of a cup and splashing onto trousers, one wet splat followed by a few drips, very close microphone, loud and clear', .7),
 'celik': (5, 'long high pitched screech of steel plates scraping against hard ice, rough grinding metal squeal, sustained, loud, no music', .7),
 'ciglik': (6, 'large crowd of people screaming in terror far away, several distinct distant screams of men and women, outdoor night, no music', .7),
 'omuz': (1, 'single heavy body slam, a shoulder ramming into a thick solid wooden door, deep dull thump', .7),
 'tekme': (1, 'single hard boot kick against a heavy wooden door, sharp crack and deep thud', .7),
 'gerilme': (1.5, 'heavy wooden door creaking and straining under a slow push, wood flexing, close up', .7),
 'kagit': (1.8, 'leather briefcase dropping on a wooden pier and popping open, papers and tickets scattering and fluttering', .7),
 'tiktik': (1.6, 'two soft slow knuckle knocks on a thick steel door, light metallic resonance, corridor', .7),
 'surgu': (1.6, 'heavy iron bolt sliding and locking into place, short solid metal clank', .7),
 'basamak': (3, 'one person running quickly up a wooden staircase, fast hard shoe steps, close up, no voice', .7),
 'taban': (3, 'man in hard leather shoes running fast toward the microphone on a wooden pier, footsteps getting closer and louder, cane tapping', .7),
 'yirtilma': (5, 'gigantic steel plates tearing apart, violent screaming metal rip followed by one enormous boom, no music', .7),
 'suya': (5, 'many people and heavy objects falling into the sea one after another, multiple overlapping water splashes, no voices, no music', .7),
 'yudum': (1.2, 'person taking one gentle sip of hot tea from a porcelain cup then a small swallow, natural foley, close up', .6),
 'cay3': (1.6, 'mug of liquid pouring out over a lap, wide wet splash on cloth followed by dripping onto a carpet, natural foley, close up', .6),
 'tiktik2': (1.4, 'natural foley recording, knuckles knocking twice gently on a solid metal door', .6),
 'kumas': (1.4, 'hand searching inside a trouser pocket, soft fabric rustle and pat, natural foley, close up', .6),
 'sap': (1.2, 'small light object dropping into the sea, one soft plop with a little splash, natural foley', .6),
 'bagcik': (.7, 'thick cord snapping, one short dry snap, natural foley, close up', .7),
 'dugme': (1.5, 'small button popping off a coat with a snap, then bouncing and rolling on a wooden floor, natural foley', .6),
 'kapi_ac': (1.6, 'door latch clicking and a heavy wooden door swinging open quickly, natural foley', .6),
 'cep_tik': (3, 'antique mechanical pocket watch ticking steadily, very close microphone, dry', .7),
 'homur': (2.5, 'angry old gentleman grumbling and muttering furiously under his breath, unintelligible gibberish, no real words, natural voice', .6),
 'tabak': (1.5, 'fancy restaurant plates and cutlery clinking softly, short', .6),
}
def uret(a):
    f = os.path.join(K, a + '.mp3'); d, t, p = L[a]
    if os.path.exists(f): return a, 'var'
    q = urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192', json.dumps({'text': t, 'duration_seconds': d, 'prompt_influence': p}).encode(), {'content-type': 'application/json', 'xi-api-key': os.environ.get('ELEVENLABS_API_KEY', 'vekil')})
    try:
        b = urllib.request.urlopen(q, timeout=90).read(); open(f, 'wb').write(b); return a, len(b)
    except Exception as e: return a, 'HATA ' + str(e)[:120]
with cf.ThreadPoolExecutor(4) as h:
    for a, r in h.map(uret, sys.argv[1:] or L): print(a, r, flush=True)
