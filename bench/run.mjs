import fs from 'fs';
const T=JSON.parse(fs.readFileSync('bench/truth.json')),key={metro:'metro',metro2:'metro',food:'food',long:'long',fuel:'fuel'};
console.log('== start');
for(const round of [1,2]) for(const n in key){const t=T[key[n]],f=new FormData();for(const x of fs.readdirSync('bench').filter(x=>new RegExp(`^s_${n}_(all|\\d)\\.jpg$`).test(x)).sort((a,b)=>(b.includes('all')-a.includes('all'))||a.localeCompare(b)))f.append('p',new Blob([fs.readFileSync('bench/'+x)],{type:'image/jpeg'}),x);
 const a=Date.now(),r=await fetch('https://kanjoos-ai.awaisiqbal2000.workers.dev/see',{method:'POST',headers:{origin:'https://kanjoosai.pages.dev'},body:f}),j=await r.json().catch(()=>({}));
 if(!r.ok){console.log(n,r.status,JSON.stringify(j));continue}
 const am=j.items.map(x=>x.amount),ok=JSON.stringify(am)===JSON.stringify(t.amts);
 console.log(`${n} r${round} ${Date.now()-a}ms items ${ok?'EXACT':'WRONG'} ${am.length}/${t.amts.length} total ${j.total===t.total?'ok':j.total+' want '+t.total} date ${j.date===t.date?'ok':j.date} tax ${j.tax}/${t.tax} extras ${JSON.stringify(j.extras)} disc ${j.discount}/${t.discount||0} pts ${j.points}/${t.points} adds ${j.adds}`);
 if(!ok||round===1)console.log('   ',j.shop,'|',j.items.map(x=>`${x.name} x${x.qty}=${x.amount} ${x.category[0]}`).join('; '));}
