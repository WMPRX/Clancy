# konuşmayı yazıya geri çevirip metinle karşılaştırır (ElevenLabs Scribe): python araclar/dogrula.py <film>
import json, os, re, subprocess, sys, difflib, numpy as np
from scipy.io import wavfile
F='filmler/'+sys.argv[1]; T=sys.argv[2]; import glob
v=sum(np.load(f) for f in glob.glob(F+'/ses/rol/*.npy')); wavfile.write(T+'/vo.wav',48000,(np.clip(v,-1,1)*32767).astype(np.int16)); subprocess.run(['ffmpeg','-v','error','-y','-i',T+'/vo.wav','-b:a','64k',T+'/vo.mp3'])
r=subprocess.run(['curl','-sS','https://api.elevenlabs.io/v1/speech-to-text','-H','xi-api-key: p','-F','model_id=scribe_v1','-F','language_code=tur','-F','tag_audio_events=false','-F','file=@'+T+'/vo.mp3'],capture_output=True,text=True).stdout; open(T+'/stt.json','w').write(r); y=json.loads(r)
if 'words' not in y: raise SystemExit(r[:400])
D=json.load(open(F+'/words.json')); n=lambda s: re.sub(r'\W','',s.replace('İ','i').replace('I','ı').lower()); tek=[w for w in y['words'] if w.get('type')=='word']; k=0
for i,l in enumerate(D['lines']):
  h=' '.join(w['text'] for w in tek if l['a']-.12<=(w['start']+w['end'])/2<=l['b']+.12); q=difflib.SequenceMatcher(None,n(l['text']),n(h)).ratio()
  if q<.86: print(f"{l['id']} {q:.2f}\n   {l['text']}\n   {h}")
