// Donnees gardees uniquement dans ce navigateur (localStorage). Rien n'est envoye sur Internet.
{
const KEY='mes-finances-v1',subs=new Set();
let M;try{M=JSON.parse(localStorage.getItem(KEY))||{}}catch{M={}}
const copy=x=>JSON.parse(JSON.stringify(x));
const commit=n=>{localStorage.setItem(KEY,JSON.stringify(n));M=n;for(const f of [...subs])f()};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const doc=p=>({id:p.split('/').pop(),
  async set(d){commit({...M,[p]:copy(d)})},
  async delete(){const n={...M};delete n[p];commit(n)},
  onSnapshot(f){const g=()=>f({exists:p in M,data:()=>copy(M[p])});subs.add(g);queueMicrotask(g);return()=>subs.delete(g)}});
const collection=c=>({doc:i=>doc(c+'/'+(i||uid())),
  onSnapshot(f){const g=()=>f({docs:Object.keys(M).filter(k=>k.startsWith(c+'/')&&!k.slice(c.length+1).includes('/')).map(k=>({id:k.split('/').pop(),data:()=>copy(M[k])}))});subs.add(g);queueMicrotask(g);return()=>subs.delete(g)}});
addEventListener('storage',e=>{if(e.key===KEY){try{M=JSON.parse(e.newValue)||{}}catch{return}for(const f of [...subs])f()}});
const parse=t=>{const j=JSON.parse(t),d=j.data;if(j.app!=='mes-finances'||!d||typeof d!=='object'||!d['fin/app']||Object.entries(d).some(([k,v])=>!/^fin\/app(\/(rec|budgets|tx|goals|months|wishes|chal)\/[\w.:-]+)?$/.test(k)||!v||typeof v!=='object'||Array.isArray(v)))throw 0;return d};
window.Store={
  empty:()=>!M['fin/app'],
  dump:()=>JSON.stringify({app:'mes-finances',version:1,data:M},null,1),
  check(t){try{parse(t);return ''}catch{return 'Ce fichier n\'est pas une sauvegarde de Mes finances.'}},
  load(t){commit(parse(t))},
  fresh(day,keyOf){const n={'fin/app':{startDay:1,start:day,firstKey:day.slice(0,7),reserveRate:0,carRate:0,monthlySave:0,coiffRef:0,carCost:0},'fin/app/goals/voiture':{label:'Ma voiture',base:0,min:0,target:5000,order:1}};
    [['courses','Courses','vital'],['essence','Transport','vital'],['restos','Restos, livraisons, cafés','extra'],['shopping','Shopping','extra'],['divers','Divers','extra']].forEach(([i,label,kind],o)=>n['fin/app/budgets/'+i]={label,kind,limit:0,order:o});commit(n)},
  async save(name,text,type){const f=new File([text],name,{type});
    if(navigator.canShare?.({files:[f]})&&matchMedia('(pointer:coarse)').matches){await navigator.share({files:[f]});return}
    const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}
};
window.claude={use:async n=>n==='db'?{doc,collection}:null};
}
