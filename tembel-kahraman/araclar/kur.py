# Tek seferlik kurulum ve sağlık kontrolü: python araclar/kur.py
import importlib.util, os, re, shutil, subprocess, sys
[a.reconfigure(encoding='utf-8', errors='replace') for a in (sys.stdout, sys.stderr)]; K = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(K); hata = []
def surum(c): 
    p = shutil.which(c[0])
    return subprocess.run([p, *c[1:]], capture_output=True, text=True, errors='replace').stdout.split('\n')[0].strip() if p else None
n = surum(['node', '-v']); print('node  ', n); hata += [] if n and int(re.sub(r'\D.*', '', n[1:])) >= 20 else ['Node.js 20+ gerekli: https://nodejs.org']
for c in ('ffmpeg', 'ffprobe'): v = surum([c, '-version']); print(c, v and v[:40]); hata += [] if v else [f'{c} gerekli: https://ffmpeg.org (Windows: winget install Gyan.FFmpeg)']
if hata: print('\n'.join('EKSİK: ' + h for h in hata)); sys.exit(1)
eksik = [p for p, m in (('numpy', 'numpy'), ('scipy', 'scipy'), ('edge-tts', 'edge_tts')) if importlib.util.find_spec(m) is None]
if eksik: print('python paketleri kuruluyor:', *eksik); subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', '-r', 'requirements.txt'], check=True)
npm = shutil.which('npm')
if not os.path.exists('node_modules/three') or not os.path.exists('node_modules/playwright-core'): print('node paketleri kuruluyor'); subprocess.run([npm, 'install', '--no-audit', '--no-fund', '--loglevel=error'], check=True)
subprocess.run([sys.executable, 'araclar/vokal.py'])
r = subprocess.run([shutil.which('node'), 'araclar/render.mjs', 'mumya-muzesi', 'kare', '5.0', '--sutun', '1', '--en', '960', '--out', os.path.join('out', 'kurulum-testi.jpg')], capture_output=True, text=True, encoding='utf-8', errors='replace'); c = r.stdout + r.stderr
if 'Chrome/Chromium bulunamadı' in c: print('Chromium indiriliyor'); subprocess.run([shutil.which('npx'), 'playwright-core', 'install', 'chromium-headless-shell'], check=True); r = subprocess.run([shutil.which('node'), 'araclar/render.mjs', 'mumya-muzesi', 'kare', '5.0', '--sutun', '1', '--en', '960', '--out', os.path.join('out', 'kurulum-testi.jpg')], capture_output=True, text=True, encoding='utf-8', errors='replace'); c = r.stdout + r.stderr
print(c.strip()); print('HAZIR: out/kurulum-testi.jpg dosyasına bak' if r.returncode == 0 else 'RENDER TESTİ BAŞARISIZ'); sys.exit(r.returncode)
