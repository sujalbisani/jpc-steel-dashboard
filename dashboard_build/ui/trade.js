/* ---------- Trade by product: index, overview, product page ---------- */
const GN={Flat:'Flat products',Coated:'Coated (GP / GC / PPGL)',Long:'Long and semis'};
const LM=M.length-1;   /* index of the newest trade month */
const net=p=>sum(p.export)-sum(p.import);
function tIndex(){let h=`<button data-act="open" data-k="" aria-current="${st.t.sel==null}">All products</button>`;
 for(const g of ['Flat','Coated','Long']){h+=`<h4>${GN[g]}</h4>`;P.forEach((p,i)=>{if(p.group===g)h+=`<button data-act="open" data-k="${i}" aria-current="${st.t.sel===i}">${esc(p.name)}</button>`})}
 return `<div class="idx" role="navigation" aria-label="Products">${h}</div>`}

function overview(){
 const fl=st.t.ov,key=p=>Math.max(sum(p.import),sum(p.export)),mx=Math.max(...P.map(key));
 const ord=P.map((p,i)=>[p,i]).sort((a,b)=>key(b[0])-key(a[0]));
 const bars=ord.map(([p,i])=>{const I=sum(p.import),E=sum(p.export),n=E-I;
  return `<button class="div" data-act="open" data-k="${i}" aria-label="Open ${esc(p.name)}"><span>${esc(p.name)}</span><span class="ax"><i style="right:50%;width:${I/mx*50}%;background:var(--imp)" data-tip="${esc(p.name)} imports ${M[0]}–${M[LM]}: ${f1(I)}"></i><i style="left:50%;width:${E/mx*50}%;background:var(--exp)" data-tip="${esc(p.name)} exports ${M[0]}–${M[LM]}: ${f1(E)}"></i></span><span class="n ${n>=0?'up':'dn'}">${sgm(n,2)}</span></button>`}).join('');
 let rows='';for(const g of ['Flat','Coated','Long']){rows+=`<tr class="grp"><td colspan="${M.length+2}">${GN[g]}</td></tr>`;
  P.forEach((p,i)=>{if(p.group!==g)return;rows+=`<tr class="hit" data-act="open" data-k="${i}"><td>${esc(p.name)}</td>`+p[fl].map((v,j)=>`<td class="num">${j===LM?'<b>'+fmt1(v)+'</b>':fmt1(v)}</td>`).join('')+`<td class="num"><b>${fmt1(sum(p[fl]))}</b></td></tr>`})}
 return `<section class="sec"><h2>Imports and exports by product</h2><p class="note">${M[0]}–${M[LM]} 2026, million tonnes (Mt). Imports run left, exports right; the figure at the end is net exports. Click a product to open it.</p>
 <div class="leg"><span><i style="background:var(--imp)"></i>Imports</span><span><i style="background:var(--exp)"></i>Exports</span></div>${bars}</section>
 <section class="sec"><h3>Month by month</h3><div class="ctl" style="margin-top:8px">${seg('ov',[['import','Imports'],['export','Exports']],fl,'Flow')}</div>
 <div class="scroll"><table><thead><tr><th class="l">Product</th>${M.map(m=>`<th>${m}</th>`).join('')}<th>${M[0]}–${M[LM]}</th></tr></thead><tbody>${rows}</tbody></table></div>
 <p class="caveat"><b>Note.</b> GP/GC includes galvalume (BGL). PPGL/PPGI is the colour-coated line. JPC does not report TMT separately, so Bars &amp; Rods stands in for it.</p></section>`}

function colChart(p){const W=640,H=250,l=46,b=28,t=18,n=M.length,mx=Math.max(...p.import,...p.export,1),step=[5,10,20,25,50,100,200,250,500,1000,2000].find(k=>mx/k<=5)||5000,nice=Math.ceil(mx/step)*step;
 const y=v=>t+(H-t-b)*(1-v/nice),gw=(W-l-8)/n;let s=`<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Monthly imports and exports of ${esc(p.name)}">`;
 for(let v=0;v<=nice+1e-6;v+=step){s+=`<line x1="${l}" x2="${W-8}" y1="${y(v)}" y2="${y(v)}" stroke="var(--rule-soft)"/><text x="${l-8}" y="${y(v)+4}" text-anchor="end">${mt(v,step<50?3:2)}</text>`}
 M.forEach((m,i)=>{const x0=l+i*gw+gw*.12,bw=gw*.36;
  [['import','--imp',0],['export','--exp',1]].forEach(([k,c,j])=>{const v=p[k][i],h=y(0)-y(v);
   s+=`<rect x="${x0+j*(bw+2)}" y="${y(v)}" width="${bw}" height="${Math.max(h,0)}" fill="var(${c})" data-tip="${m} ${k}: ${f1(v)}"/><text ${i===LM?'class="v"':''} x="${x0+j*(bw+2)+bw/2}" y="${y(v)-5}" text-anchor="middle">${f1(v)}</text>`});
  s+=`<text ${i===LM?'class="v"':''} x="${l+i*gw+gw/2}" y="${H-9}" text-anchor="middle">${m}</text>`});
 return s+'</svg>'}

function countryPanel(p){const fl=st.t.flow,src=p[fl+'_countries'],per=st.t.cper;
 const ctl=`<div class="ctl" style="margin-top:10px">${seg('cf',[['import','Import'],['export','Export']],fl,'Flow')}${seg('cp',M.map((m,i)=>[i,m]).concat([['cum',M[0]+'–'+M[LM]]]),per,'Period')}</div>`;
 if(!src)return `<div><h3>Country wise</h3><p class="note">JPC does not publish a country split for this item.</p></div>`;
 let ent=Object.entries(src).map(([n,a])=>[n,per==='cum'?sum(a):a[+per]]).filter(e=>e[1]>0.05);
 const oth=ent.filter(e=>e[0]==='Others');ent=ent.filter(e=>e[0]!=='Others').sort((a,b)=>b[1]-a[1]);
 const top=ent.slice(0,12),rest=sum(ent.slice(12).map(e=>e[1]))+sum(oth.map(e=>e[1]));if(rest>0.05)top.push(['Others',rest]);
 const total=sum(ent.map(e=>e[1]))+sum(oth.map(e=>e[1]));
 return `<div><h3>${fl==='import'?'Imports from':'Exports to'}, by country</h3><p class="note">Total ${f1(total)}${p.country_note?'. '+esc(p.country_note):''}</p>${ctl}${top.length?rankRows(top,fl==='import'?'--imp':'--exp'):'<p class="empty">No trade recorded for this period.</p>'}</div>`}

const PK={"HR Plate":["HR Plate (plate mill)","HR Plate (HSM)"],"GP/GC (incl. BGL)":["GP/GC (incl. BGL)","Galvalume (BGL)"],"TMT / Bars & Rods":["TMT / Bars & Rods","Rebars (TMT)","Wire Rods","Plain Rounds"]};
function prodVal(S,q,per){
 if(per==='cum'){const r=S[ISSUE];return r&&r.cum[q]!=null?r.cum[q]:null}
 const rm=rmOf(per),i=RM.indexOf(rm),a=S[rm]&&S[rm].cum[q],p=i>0&&S[RM[i-1]]?S[RM[i-1]].cum[q]:null;
 if(a!=null&&p!=null)return a-p;const m=S[rm]&&S[rm].mon&&S[rm].mon[q];return m==null?null:m}
function prodPanel(p){const keys=(PK[p.name]||[p.name]).filter(k=>D.production[k]);
 if(!keys.length)return `<div><h3>Producer wise</h3><p class="note">JPC does not publish a producer split for this item.</p></div>`;
 const per=st.t.pper,opts=[['cum',PL[CUM]]].concat(PM.slice().reverse().map(m=>[m[1],m[1]]));
 let h=`<div><h3>Producer wise</h3><p class="note">Production, Mt. Plant-wise totals reported by JPC.</p><div class="ctl" style="margin-top:10px">${seg('pp',opts,per,'Period')}</div>`;
 keys.forEach(k=>{const S=D.production[k];let ent=D.producers.map(q=>[en(q),prodVal(S,q,per)]).filter(e=>e[1]!=null).sort((a,b)=>b[1]-a[1]);const tot=sum(ent.map(e=>e[1]));
  h+=`<h4 style="font:600 14px var(--sans);margin:14px 0 4px">${esc(k)}${ent.length?', total '+f1(tot):''}</h4>`+(ent.length?rankRows(ent,'--ink2'):'<p class="note">Not published for this period.</p>')});
 return h+'</div>'}

function detail(p){const I=sum(p.import),E=sum(p.export),n=E-I,li=LM,lab=M[li];
 return `${st.t.from==='flow'?'<button class="back" data-act="backflow">← Back to steel flow</button>':''}<section class="sec"><h2>${esc(p.name)}</h2>
 <div class="ledger"><div><span><i style="background:var(--imp)"></i>Imports, ${lab}</span><b>${f1(p.import[li])}</b></div><div><span><i style="background:var(--exp)"></i>Exports, ${lab}</span><b>${f1(p.export[li])}</b></div><div><span>Imports, ${M[0]}–${lab}</span><b>${f1(I)}</b></div><div><span>Exports, ${M[0]}–${lab}</span><b>${f1(E)}</b></div><div><span>Net exports, ${M[0]}–${lab}</span><b class="${n>=0?'up':'dn'}">${sgm(n)}</b></div></div></section>
 <section class="sec"><h3>Month by month</h3><div class="leg"><span><i style="background:var(--imp)"></i>Imports</span><span><i style="background:var(--exp)"></i>Exports</span></div>${colChart(p)}</section>
 <section class="sec"><div class="row2e">${countryPanel(p)}${prodPanel(p)}</div></section>`}

R.trade=function(){return `<div class="tl">${tIndex()}<div>${st.t.sel==null?overview():detail(P[st.t.sel])}</div></div>`};
R.trade.wire=function(act,k){
 if(act==='open'){st.t.sel=k===''?null:+k;st.t.from=null;st.t.cper='cum';st.t.pper='cum';history.replaceState(null,'',hashOf());scrollTo(0,0);return true}
 if(act==='ov'){st.t.ov=k;return true}
 if(act==='cf'){st.t.flow=k;return true}
 if(act==='cp'){st.t.cper=k;return true}
 if(act==='pp'){st.t.pper=k;return true}
 if(act==='backflow'){st.t.from=null;go('flow');return false}};
function drillTo(name,per){const i=P.findIndex(p=>p.name===name);if(i<0)return;
 const isM=kind(per)==='mon';st.t.sel=i;st.t.from='flow';st.t.cper=isM?String(tradeIdx(PL[per])):'cum';st.t.pper=isM?PL[per]:'cum';go('trade')}
