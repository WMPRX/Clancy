# ASTRA KULAĞI: ses dosyalarını Codex üzerinden gpt-6.3-astra'ya (muhakeme: high) doğrudan dinletir, metin cevabını yazdırır.
# Kullanım: python araclar/astra.py istek.txt cikti.txt ETIKET=dosya.mp3 [ETIKET2=dosya2.mp3 ...]     (önce: codex login --device-auth)
import json, os, subprocess, sys, threading
def dinle(istek, sesler=(), cikti=None, model='gpt-6.3-astra', efor='high', sure=600):
    p = subprocess.Popen(['codex', 'app-server'], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True, bufsize=1); no = [0]; zaman = threading.Timer(sure, p.kill); zaman.start()
    def yolla(m, prm=None, bildirim=False):
        d = {'method': m, 'params': prm or {}}
        if not bildirim: no[0] += 1; d['id'] = no[0]
        p.stdin.write(json.dumps(d) + '\n'); p.stdin.flush(); return no[0]
    def bekle(i):
        for l in p.stdout:
            d = json.loads(l)
            if d.get('id') == i and ('result' in d or 'error' in d):
                if 'error' in d: raise RuntimeError(d['error'])
                return d['result']
        raise RuntimeError('codex kapandı')
    try:
        bekle(yolla('initialize', {'clientInfo': {'name': 'tembel-kahraman', 'title': 'Tembel Kahraman', 'version': '1.0'}})); yolla('initialized', bildirim=True)
        th = bekle(yolla('thread/start', {'model': model, 'ephemeral': True, 'sandbox': 'read-only', 'approvalPolicy': 'never', 'cwd': '/tmp', 'baseInstructions': 'Sen deneyimli bir ses yönetmenisin. Ekteki sesleri doğrudan dinleyip değerlendirirsin. Komut çalıştırma, araç kullanma; yalnız duyduğuna dayan. Duyamadığın şeyi uydurma.'}))
        inp = [{'type': 'text', 'text': istek}]
        for et, f in sesler: inp += [{'type': 'text', 'text': f'--- {et}:'}, {'type': 'localAudio', 'path': os.path.abspath(f)}]
        yolla('turn/start', {'threadId': th['thread']['id'], 'model': model, 'effort': efor, 'input': inp}); son = ''
        for l in p.stdout:
            d = json.loads(l); m = d.get('method')
            if m == 'item/completed' and d['params']['item'].get('type') == 'agentMessage': son = d['params']['item']['text']
            elif m == 'item/completed' and d['params']['item'].get('type') == 'commandExecution': print('NOT: komut çalıştırdı:', d['params']['item'].get('command'))
            elif m == 'error': print('HATA', json.dumps(d['params'])[:500])
            elif m == 'turn/completed':
                if d['params']['turn'].get('status') != 'completed': raise RuntimeError(json.dumps(d['params']['turn'])[:800])
                break
        if cikti: open(cikti, 'w', encoding='utf8').write(son)
        return son
    finally: zaman.cancel(); p.kill()
if __name__ == '__main__': print(dinle(open(sys.argv[1], encoding='utf8').read(), [a.split('=', 1) for a in sys.argv[3:]], sys.argv[2]))
