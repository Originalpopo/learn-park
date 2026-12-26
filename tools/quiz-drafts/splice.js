// put the new quiz sections into the lesson pages
const fs=require('fs'),path=require('path');const [,,qdir,pdir,...names]=process.argv;
for(const n of names){const p=path.join(pdir,n+'.html');let s=fs.readFileSync(p,'utf8');const q=fs.readFileSync(path.join(qdir,n+'.js'),'utf8');
 const a=s.indexOf('/* ---------- 3. quiz ---------- */'),b=s.lastIndexOf('L.lesson({');if(a<0||b<a)throw n;
 const kinds=q.match(/^\/\/ easy to hard: (.*)$/m)[1].trim().split(', ');
 s=s.slice(0,a)+'/* ---------- 3. quiz ---------- */\n'+q.trim()+'\n\n'+s.slice(b).replace(/^  quiz: .*$/m,()=>`  quiz: () => round(${kinds.join(', ')})`);
 if(n[0]==='6'&&!s.includes('ch6.js'))s=s.replace('<script src="../../shared/core.js"></script>','<script src="../../shared/core.js"></script>\n<script src="ch6.js"></script>');
 fs.writeFileSync(p,s);
 const js=s.match(/<script>([\s\S]*?)<\/script>/)[1];try{new Function(js)}catch(e){console.log(n,e.message)}}
