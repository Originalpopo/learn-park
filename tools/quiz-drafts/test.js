// load a lesson page's scripts without a browser, capture its quiz, bulk-test it
const fs=require('fs'),path=require('path'),vm=require('vm');
const dir='math/p4',strip=s=>String(s).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
for(const n of process.argv.slice(2)){
 const html=fs.readFileSync(`${dir}/${n}.html`,'utf8');let cfg=null;
 const el=()=>new Proxy(function(){}, {get:(t,k)=>k===Symbol.toPrimitive?()=>'':el(),set:()=>true,apply:()=>el()});
 const c={console,document:{querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},fonts:null},localStorage:{getItem:()=>null,setItem(){}},addEventListener(){},setTimeout,clearTimeout,location:{search:''}};c.window=c;vm.createContext(c);
 for(const m of html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)){
  if(m[1]){vm.runInContext(fs.readFileSync(path.join(dir,m[1]),'utf8'),c);if(m[1].includes('core.js'))vm.runInContext('L.lesson=x=>{window.CFG=x}',c)}
  else vm.runInContext(m[2],c)}
 cfg=c.CFG;const L=c.L;const errs={},bad=(w,q)=>{(errs[w]=errs[w]||[]).push(strip(q.ask)+' || '+q.opts.map(o=>strip(o.html)+(o.ok?'*':'')).join(' | '))};
 for(let r=0;r<400;r++)for(const mk of cfg.quiz()){const q=mk();
  const hs=q.opts.map(o=>o.html);if(new Set(hs).size!==hs.length)bad('dup options',q);
  if(q.opts.filter(o=>o.ok).length!==1)bad('not one right',q);
  if(q.opts.length!==4)bad('options '+q.opts.length,q);
  const all=[q.ask,q.pic,q.explain,q.after||'',q.review,...hs].join(' ');if(/undefined|NaN|Infinity|null|\[object/.test(all))bad('garbage',q);
  if(/>-\d|\d\.\d{6}/.test(all.replace(/<(svg|text|line|path)[\s\S]*?>/g,'')))bad('odd number',q)}
 // a child who plays 12 rounds in a row: how many questions come back
 let back=0,tot=0,by=[];const seen=new Set();for(let r=0;r<12;r++){const qs=L.drawQuiz(cfg.id,cfg.quiz());qs.forEach((q,i)=>{tot++;if(seen.has(q.id)){back++;by.push(r+':'+(i+1))}});if(new Set(qs.map(q=>q.id)).size!==qs.length)console.log('  same question twice in a round',r);
  const l=L.store.lessons[cfg.id]||(L.store.lessons[cfg.id]={});l.seen=(l.seen||[]);qs.forEach(q=>{seen.add(q.id);l.seen=l.seen.filter(k=>k!==q.id).concat(q.id)})}
 console.log(n,'questions',cfg.quiz().length,'repeats',back+'/'+tot,by.slice(0,8).join(' '));for(const k in errs)console.log('  ',k,errs[k].length,errs[k].slice(0,3));
 if(process.env.SHOW){for(const mk of cfg.quiz()){const q=mk();console.log(' -',strip(q.ask),'||',q.opts.map(o=>strip(o.html)+(o.ok?'*':'')).join(' | '),'\n     ',strip(q.explain))}}
}
