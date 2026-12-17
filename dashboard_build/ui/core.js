/* ---------- core: data, helpers, state ---------- */
const D=__DATA__,F=D.flow,P=D.products,M=D.months,$=(s,r)=>(r||document).querySelector(s);
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const LS={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const sum=a=>a.reduce((x,y)=>x+y,0);
/* all volumes are held in '000 t and shown in million tonnes (Mt); capacity and annualised figures are Mt a year (mtpa) */
const mt=(n,d)=>n==null?'–':(n/1000).toLocaleString('en-IN',{minimumFractionDigits:d==null?3:d,maximumFractionDigits:d==null?3:d});
const f0=n=>mt(n),f1=n=>mt(n),fmt1=n=>mt(n);
const sgm=(n,d)=>n==null?'–':(n<0?'−':n>0?'+':'')+mt(Math.abs(n),d);
const f2=n=>n==null?'–':(n/1000).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
const sg=(n,d)=>(n<0?'−':n>0?'+':'')+Math.abs(n).toLocaleString('en-IN',{maximumFractionDigits:d||0,minimumFractionDigits:d||0});
const pc=(a,b,d)=>b>0?(a/b*100).toLocaleString('en-IN',{maximumFractionDigits:d==null?1:d,minimumFractionDigits:d==null?1:d})+'%':'–';
const kr=(a,b)=>b>0&&a<=b*1.0005?pc(a,b):(b>0?'>100%':'–');
const MONTHS_ALL=['January','February','March','April','May','June','July','August','September','October','November','December'];

/* periods: F.periods = [key, label, 'cum'|'mon', months covered], newest first */
const PM=F.periods.filter(p=>p[2]==='mon'),PC=F.periods.filter(p=>p[2]==='cum');
const LATEST=PM[0][0],CUM=PC[0][0],PL=Object.fromEntries(F.periods.map(p=>[p[0],p[1]]));
const PN=Object.fromEntries(F.periods.map(p=>[p[0],p[3]]));
const prevOf=k=>{const i=PM.findIndex(p=>p[0]===k);if(i>=0)return PM[i+1]?PM[i+1][0]:null;const j=PC.findIndex(p=>p[0]===k);return j>=0&&PC[j+1]?PC[j+1][0]:null};
/* report months, oldest first ("May 2026" ...) */
const RM=Object.keys(D.production.HRC).sort((a,b)=>{const p=s=>{const[m,y]=s.split(' ');return +y*12+MONTHS_ALL.indexOf(m)};return p(a)-p(b)});
const ISSUE=RM[RM.length-1];
const fullM=l=>MONTHS_ALL.find(m=>m.startsWith(l))||l;
const rmOf=label=>RM.find(r=>r.startsWith(label));
const tradeIdx=label=>M.indexOf(label);

/* entities */
const ENT_ORDER=['JSW Group','TSL Group','AM/NS (ESSAR)','SAIL','JSL(JSPL)','NSL','RINL','The Remaining Producers'];
const ENTN={'All India':'All India','JSW Group':'JSW group','TSL Group':'Tata Steel group','AM/NS (ESSAR)':'AM/NS India','SAIL':'SAIL','JSL(JSPL)':'JSL (JSPL)','NSL':'NSL (NMDC Steel)','RINL':'RINL','The Remaining Producers':'All other producers'};
const en=e=>ENTN[e]||e;
const V=(e,item,per)=>{const x=F.v[e]&&F.v[e][per];return x&&x[item]!=null?x[item]:null};

/* tooltip */
const tip=$('#tip');
document.addEventListener('mousemove',e=>{const t=e.target.closest&&e.target.closest('[data-tip]');if(!t){tip.style.display='none';return}
 tip.textContent=t.dataset.tip;tip.style.display='block';tip.style.left=Math.min(e.clientX+12,innerWidth-260)+'px';tip.style.top=(e.clientY+16)+'px'});

/* ui helpers */
function seg(act,opts,cur,label){return `<div class="seg" role="group" aria-label="${esc(label||act)}">`+opts.map(([k,l])=>`<button data-act="${act}" data-k="${esc(k)}" aria-pressed="${String(cur)===String(k)}">${l}</button>`).join('')+'</div>'}
function dcell(v,base,unit){if(v==null||base==null||base===0)return '<td class="num mute">–</td>';
 const d=v-base,p=d/base*100,cls=Math.abs(p)<0.5?'mute':d>0?'up':'dn';return `<td class="num ${cls}">${sgm(d)} <span class="sub">${sg(p,1)}%</span></td>`}
function rankRows(entries,color){const mx=Math.max(...entries.map(e=>e[1]),1);
 return entries.map(([n,v])=>`<div class="rk" data-tip="${esc(n)}: ${f1(v)}"><span class="l">${esc(n)}</span><div class="t"><div class="f" style="width:${Math.max(v,0)/mx*100}%;background:var(${color})"></div></div><span class="v">${f1(v)}</span></div>`).join('')}
function niceMax(mx){const e=Math.pow(10,Math.floor(Math.log10(mx||1)));return [1,2,2.5,5,10].map(k=>k*e).find(v=>v>=mx)||mx}

/* state + routing */
const st={view:'compete',c:{prod:'gpgc',per:LATEST,hl:null},t:{sel:null,flow:'import',cper:'cum',pper:'cum',ov:'import',from:null},f:{per:CUM,ent:'All India'}};
const VIEWS=[['compete','Competitors'],['trade','Trade by product'],['flow','Steel flow'],['capacity','Capacity']].concat(typeof PRIVATE!=='undefined'&&PRIVATE?[['util','Utilisation (internal)']]:[]);
const R={};   /* view renderers, filled by the view modules */
function hashOf(){return st.view==='trade'&&st.t.sel!=null?'#trade/'+st.t.sel:'#'+st.view}
function fromHash(){const h=location.hash.slice(1).split('/');if(VIEWS.some(v=>v[0]===h[0])){st.view=h[0];if(h[0]==='trade'){st.t.sel=h[1]!=null&&P[+h[1]]?+h[1]:null}}}
function go(view,opts){st.view=view;if(opts)Object.assign(st.t,opts);history.replaceState(null,'',hashOf());render();scrollTo(0,0)}
function tabs(){$('#tabs').innerHTML=VIEWS.map(([k,l])=>`<button data-view="${k}" ${st.view===k?'aria-current="page"':''}>${l}</button>`).join('')}
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('button[data-view]');if(b){st.t.from=null;go(b.dataset.view,b.dataset.view==='trade'?{sel:null}:null)}});
