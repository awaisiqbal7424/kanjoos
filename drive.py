import json,subprocess as S,time,urllib.request,websocket
def sh(c): return S.run(c,shell=True,capture_output=True,text=True).stdout.strip()
def shot(n): S.run('adb exec-out screencap -p > out/%s.png'%n,shell=True)
def conn():
    for _ in range(40):
        pid=sh('adb shell pidof com.kanjoosai.app')
        sh('adb forward tcp:9222 localabstract:webview_devtools_remote_%s'%pid)
        try:
            t=[x for x in json.load(urllib.request.urlopen('http://127.0.0.1:9222/json')) if x['type']=='page'][0]
            return websocket.create_connection(t['webSocketDebuggerUrl'],suppress_origin=True,timeout=40)
        except Exception as e: err=e; time.sleep(1)
    print('no devtools',err)
n=0; W=None
def js(w,c):
    global n,W; n+=1; w=W or w
    w.send(json.dumps({'id':n,'method':'Runtime.evaluate','params':{'expression':c,'awaitPromise':True,'returnByValue':True,'userGesture':True}}))
    while 1:
        m=json.loads(w.recv())
        if m.get('id')==n: return m['result'].get('result',{}).get('value',m['result'])
def click(w,t): return js(w,"(()=>{const b=[...document.querySelectorAll('button,a')].reverse().find(x=>(x.textContent.trim()===%s||x.getAttribute('aria-label')===%s)&&x.offsetParent);if(b)b.click();return !!b})()"%(json.dumps(t),json.dumps(t)))
def text(w): return js(w,"document.body.innerText.slice(0,700)")
def say(w,t):
    js(w,"(()=>{const i=document.querySelector('#say');i.focus();i.value=%s;i.dispatchEvent(new Event('input',{bubbles:true}));i.form?i.form.requestSubmit():0})()"%json.dumps(t))
time.sleep(4); shot('a1'); w=conn()
print('ready ms',js(w,'Math.round(performance.timing.domContentLoadedEventEnd-performance.timing.navigationStart)'),'origin',js(w,'location.href'),'online',js(w,'navigator.onLine'))
print('TEXT1',text(w)); print('native',js(w,"Object.keys(KanjoosNative).join()+typeof KanjoosNative.shareImage"))
print('tap login offline',click(w,'Continue with Google')); time.sleep(1); print(js(w,"document.querySelector('#toast').textContent"))
print('skip',click(w,'Use without login')); time.sleep(1); shot('a2'); print('TEXT2',text(w))
# finished setup, written straight into storage by the app's own shape
js(w,"localStorage.setItem('kanjoos',JSON.stringify(Object.assign(K.fresh(),{setup:true,name:'Ali',income:80000,goal:10000})));location.reload()"); time.sleep(4)
shot('a3'); print('TEXT3',text(w))
for t in ['chai 200','cigarettes 650','is mahine kitna kharch hua?','bijli ka bill 7000']:
    a=time.time(); say(w,t); time.sleep(2.5); print('SAY',t,'->',js(w,"[...document.querySelectorAll('.k')].slice(-1)[0]?.innerText"))
shot('a4')
print('fonts',js(w,"document.fonts.ready.then(()=>[...document.fonts].map(f=>f.family+f.status).join())"))
print('OCR',js(w,"(async()=>{const r=await fetch('ocr/eng.traineddata.gz');const b=new Uint8Array(await r.arrayBuffer());return r.status+' '+b.length+' '+b[0]+','+b[1]})()"))
print('OCR read',js(w,"(async()=>{const s=document.createElement('script');s.src='ocr/tesseract.min.js';document.head.append(s);await new Promise(r=>s.onload=r);const c=document.createElement('canvas');c.width=600;c.height=120;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,600,120);x.fillStyle='#000';x.font='48px sans-serif';x.fillText('TOTAL 1450',40,80);const b=new URL('ocr/',location.href).href;const t=performance.now();const wk=await Tesseract.createWorker('eng',1,{workerPath:b+'worker.min.js',corePath:b,langPath:b,gzip:true,cacheMethod:'none',workerBlobURL:false});const o=await wk.recognize(c);return o.data.text+Math.round(performance.now()-t)+'ms'})()"))
print('share btn',js(w,"(()=>{const b=document.querySelector('.shr');if(b)b.click();return !!b})()")); time.sleep(2); shot('a5')
print('sheet',js(w,"document.querySelector('#layer').innerText")); print('tap',js(w,"(()=>{const b=document.querySelector('#layer .bigb');b.click();return b.textContent})()")); time.sleep(6); shot('a6')
print('top',sh("adb shell dumpsys activity activities | grep -m3 -i 'topResumed\\|ResumedActivity'"))
sh('adb shell input keyevent BACK'); time.sleep(2); click(w,'Close')
# online
sh('adb shell svc wifi enable; adb shell svc data enable'); time.sleep(15); print('online',js(w,'navigator.onLine'))
print('worker',js(w,"fetch(window.KANJOOS_AI+'me/cfg',{method:'POST',headers:{'content-type':'application/json'},body:'{}'}).then(async r=>r.status+' '+await r.text()).catch(e=>'ERR '+e)"))
print('mic',js(w,"Promise.race([navigator.mediaDevices.getUserMedia({audio:true}).then(s=>{s.getTracks().forEach(t=>t.stop());return 'got mic'}).catch(e=>'ERR '+e),new Promise(r=>setTimeout(()=>r('asking'),4000))])")); shot('a7')
sh('adb shell input tap 540 1172'); time.sleep(3); shot('a7')
print('mic2',js(w,"Promise.race([navigator.mediaDevices.getUserMedia({audio:true}).then(s=>{s.getTracks().forEach(t=>t.stop());return 'got mic'}).catch(e=>'ERR '+e),new Promise(r=>setTimeout(()=>r('asking'),5000))])"))
js(w,"KanjoosNative.openTab('https://kanjoosai.pages.dev/privacy')"); time.sleep(15); shot('a8'); print(sh("adb shell dumpsys activity activities | grep -m1 topResumed"))
sh('adb shell am start -n com.kanjoosai.app/.MainActivity'); time.sleep(3)
js(w,"KanjoosNative.googleLogin(window.KANJOOS_GOOGLE,'abc')"); time.sleep(8); shot('a9'); print('google',js(w,"document.querySelector('#toast').textContent")); sh('adb shell input keyevent BACK'); time.sleep(2); sh('adb shell am start -n com.kanjoosai.app/.MainActivity'); time.sleep(2)
# dark, keyboard, reopening
print('dark',click(w,'New chat')); time.sleep(1); click(w,'New chat'); time.sleep(1); print(js(w,"[...document.querySelectorAll('.top button')].map(b=>{const l=b.getAttribute('aria-label');if(/dark|light/i.test(l))b.click();return l}).join()")); time.sleep(1); click(w,'Add a receipt or income'); time.sleep(1); shot('a10')
sh('adb shell am force-stop com.kanjoosai.app'); print(sh('adb shell am start -W -n com.kanjoosai.app/.MainActivity')); shot('b1'); time.sleep(.3); shot('b1b'); time.sleep(4); w=conn(); print('kept',js(w,"JSON.parse(localStorage.getItem('kanjoos')).tx.length")); shot('b2')
# login answers from outside: a wrong one must be refused
sh("adb shell am start -a android.intent.action.VIEW -d 'kanjoos://login?id_token=x.y.z\\&state=app.bad' com.kanjoosai.app"); time.sleep(2); print('forged login',js(w,"document.querySelector('#toast').textContent")); shot('b3')
js(w,"document.querySelector('#say').focus()"); sh('adb shell input tap 400 2180'); time.sleep(3); shot('b4')
