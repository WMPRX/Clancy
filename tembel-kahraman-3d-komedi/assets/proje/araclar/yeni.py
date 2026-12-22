# Yeni film klasörü açar: python araclar/yeni.py <kisa-ad>
import os, re, shutil, sys
[a.reconfigure(encoding='utf-8', errors='replace') for a in (sys.stdout, sys.stderr)]
K = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'filmler'); ad = sys.argv[1] if len(sys.argv) > 1 else ''
if not re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*', ad): raise SystemExit('kullanım: python araclar/yeni.py kisa-ad (küçük harf, rakam, tire; Türkçe harf yok)')
if os.path.exists(os.path.join(K, ad)): raise SystemExit('bu adda film var: filmler/' + ad)
shutil.copytree(os.path.join(K, 'baslangic'), os.path.join(K, ad), ignore=shutil.ignore_patterns('ses', 'words.json')); print(f'filmler/{ad} hazır: script.json, film.json, film.js, ses.py dosyalarını düzenle')
