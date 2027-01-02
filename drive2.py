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
w=conn(); js(w,"(()=>{const s=Object.assign(K.fresh(),{setup:true,name:'Ali',asked:1,offered:1,cur:'AED'});localStorage.setItem('kanjoos',JSON.stringify(s));})()"); js(w,"location.reload()"); time.sleep(4)
say(w,'50 dirham grocery'); time.sleep(3); print(js(w,"[...document.querySelectorAll('.k')].slice(-1)[0].innerText")); print(click(w,'Settings')); time.sleep(1); print(js(w,"[...document.querySelectorAll('.sr')].find(x=>/Currency/.test(x.textContent)).click()")); time.sleep(1)
