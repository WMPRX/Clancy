# Yaratık/insan sesleri için ham ünlemler (ücretsiz edge-tts). ses.py içinde beast('g1', süre, r) ve vx('yawn') ile kullanılır.
import asyncio, os, subprocess, sys
[a.reconfigure(encoding='utf-8', errors='replace') for a in (sys.stdout, sys.stderr)]; D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'ornekler', 'vokal'); os.makedirs(D, exist_ok=True)
J = [('g1', 'en-US-ChristopherNeural', 'Uuuuuurgh.', '-35%', '-40Hz'), ('g2', 'en-US-EricNeural', 'Uhhhhhhh...', '-40%', '-40Hz'), ('g3', 'en-GB-ThomasNeural', 'Aaaaaargh!', '-20%', '-30Hz'), ('g4', 'en-US-RogerNeural', 'Mmmmmuuuuuh.', '-40%', '-45Hz'), ('g5', 'en-US-GuyNeural', 'Raaaaaaaah!', '-15%', '-30Hz'), ('g6', 'en-US-BrianMultilingualNeural', 'Ooooooooh...', '-35%', '-40Hz'),
     ('yawn', 'en-US-BrianMultilingualNeural', 'Haaaaaaaaah...', '-30%', '-10Hz'), ('eek', 'en-US-AnaNeural', 'Eek!', '+10%', '+40Hz'), ('eek2', 'en-US-AnaNeural', 'Oh!', '+20%', '+50Hz'), ('gasp', 'en-US-GuyNeural', 'Huh!', '+10%', '+10Hz'), ('hmph', 'en-US-BrianMultilingualNeural', 'Hmph.', '-10%', '-10Hz'), ('wow', 'en-US-AnaNeural', 'Wooow!', '-10%', '+30Hz'), ('waa', 'en-US-AnaNeural', 'Waah! Waah!', '+15%', '+40Hz')]
def SERTIFIKA():  # kurumsal vekil sunucu arkasında: SSL_CERT_FILE verilmişse edge-tts onu kullansın (certifi ortam değişkenini okumaz)
    p = os.environ.get('SSL_CERT_FILE')
    if p and os.path.exists(p): import certifi; certifi.where = lambda: p
async def main():
    SERTIFIKA(); import edge_tts; n = 0
    for ad, v, t, r, p in J:
        w = os.path.join(D, ad + '.wav')
        if os.path.exists(w): n += 1; continue
        try: await edge_tts.Communicate(t, v, rate=r, pitch=p).save(w + '.mp3'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w + '.mp3', '-ac', '1', '-ar', '48000', '-c:a', 'pcm_f32le', w], check=True); n += 1
        except Exception as e: print('  olmadı', ad, repr(e)[:80])
        finally:
            if os.path.exists(w + '.mp3'): os.remove(w + '.mp3')
    print(f'vokal: {n}/{len(J)} hazır (eksikler sentezle doldurulur)')
asyncio.run(main())
