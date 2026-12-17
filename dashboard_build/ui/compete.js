/* ---------- Competitors: briefing, share matrix, product league table, share trend ---------- */
const CI=[['gpgc','GP / GC incl. galvalume','GP/GC','Coated'],['galv','Galvalume (BGL)','BGL','Coated'],['cc','Colour coated (PPGI / PPGL)','PPGL/PPGI','Coated'],
 ['hr','HR coil','HR coil','Flat'],['cr','CR coil / sheets','CR','Flat'],['hrs','HR sheets','HR sheets','Flat'],['pm','Plates, plate mill','Plates','Flat'],['pipes','Pipes, large dia.','Pipes','Flat'],
 ['rebar','Rebars (TMT)','Rebars','Long'],['bars','Bars & rods (all)','Bars & rods','Long'],['struct','Structurals','Structurals','Long'],['rly','Railway materials','Railway','Long'],['wire','Wire rods','Wire rods','Long'],
 ['crude','Crude steel','Crude steel','Steel'],['fin','Finished steel','Finished','Steel']];
const CNAME=Object.fromEntries(CI.map(c=>[c[0],c[1]])),CSHORT=Object.fromEntries(CI.map(c=>[c[0],c[2]]));
const MXCOLS=['gpgc','galv','cc','cr','hr','pipes','rebar','crude'];
const CGROUP={Coated:'Coated flat',Flat:'Other flat',Long:'Long',Steel:'Steel'};
const kind=p=>F.periods.find(q=>q[0]===p)[2];
const leaders=(item,per)=>ENT_ORDER.map(e=>[e,V(e,item,per)]).filter(x=>x[1]!=null&&x[1]>0).sort((a,b)=>b[1]-a[1]);

function briefing(){
 const per=LATEST,prev=prevOf(per),lab=PL[per],pl=prev?PL[prev]:null,out=[];
 for(const item of ['gpgc','galv','cc','hr']){
  const L=leaders(item,per),A=V('All India',item,per);if(!L.length||!A)continue;
  const [e,v]=L[0],pv=prev?V(e,item,prev):null,d=pv?(v/pv-1)*100:null,s=L[1];
  out.push(`<li><button data-act="brief" data-k="${item}"><b class="k">${CNAME[item]}, ${lab}</b>${en(e)} led with <b>${f0(v)}&nbsp;Mt</b>, ${pc(v,A,0)} of India${d!=null?`, <span class="${d>0?'up':'dn'}">${sg(d,1)}%</span> on ${pl}`:''}.${s?` ${en(s[0])} next at ${f0(s[1])} Mt.`:''}</button></li>`)}
 let best=null;
 if(prev)for(const item of ['gpgc','galv','cc'])for(const e of ENT_ORDER){const a=V(e,item,per),b=V(e,item,prev);if(a==null||b==null||b<20)continue;const d=a-b;if(!best||Math.abs(d)>Math.abs(best.d))best={e,item,d,p:d/b*100,a}}
 if(best)out.push(`<li><button data-act="brief" data-k="${best.item}"><b class="k">Biggest coated move, ${lab} on ${pl}</b>${en(best.e)}, ${CNAME[best.item]}: <b class="${best.d>0?'up':'dn'}">${sgm(best.d)} Mt</b> (${sg(best.p,1)}%) to ${f0(best.a)} Mt.</button></li>`);
 return out.join('')}

function lede(){const per=LATEST,prev=prevOf(per),L=leaders('gpgc',per),A=V('All India','gpgc',per);if(!L.length||!A)return '';
 const pa=prev?V('All India','gpgc',prev):null;
 return `In ${fullM(PL[per])}, <b>${en(L[0][0])}</b> made ${pc(L[0][1],A,0)} of India’s GP/GC. India’s total was <b>${f0(A)}&nbsp;Mt</b>${pa?`, ${sg((A/pa-1)*100,1)}% on ${fullM(PL[prev])}`:''}.`}

function matrix(){
 const per=st.c.per,prev=prevOf(per),cum=kind(per)==='cum';
 const hd=MXCOLS.map(c=>`<th class="c"><button data-act="prod" data-k="${c}" aria-pressed="${st.c.prod===c}" data-tip="Open ${esc(CNAME[c])} below">${CSHORT[c]}</button></th>`).join('');
 const top={};MXCOLS.forEach(c=>{const L=leaders(c,per);top[c]=L.length?L[0][0]:null});
 const rows=ENT_ORDER.map(e=>`<tr><td>${en(e)}</td>`+MXCOLS.map(c=>{const v=V(e,c,per),A=V('All India',c,per);
   if(v==null||!A)return '<td class="c mute">–</td>';const s=v/A*100;
   return `<td class="c${top[c]===e&&v>0?' top':''}" style="background:color-mix(in srgb,var(--hl) ${Math.round(s*.45)}%,transparent)" data-tip="${esc(en(e))}, ${esc(CNAME[c])}: ${f0(v)} Mt"><b>${v>0?s.toFixed(0)+'%':'–'}</b><span>${v>0?f0(v)+' Mt':''}</span></td>`}).join('')+'</tr>').join('');
 const tot=`<tr class="tot"><td>India, Mt</td>`+MXCOLS.map(c=>{const A=V('All India',c,per),pa=prev&&!cum?V('All India',c,prev):null;
   return `<td class="c"><b>${f0(A)}</b>${pa?`<span class="${A>=pa?'up':'dn'}">${sg((A/pa-1)*100,1)}%</span>`:'<span>&nbsp;</span>'}</td>`}).join('')+'</tr>';
 return `<div class="scroll"><table class="mx"><thead><tr><th class="l">Share of India’s output</th>${hd}</tr></thead><tbody>${rows}${tot}</tbody></table></div>`}

function shareSeries(item){const ks=PM.map(p=>p[0]).reverse();return ks.map(k=>{const A=V('All India',item,k);return [k,Object.fromEntries(ENT_ORDER.map(e=>{const v=V(e,item,k);return [e,v==null||!A?null:v/A*100]}))]})}
function trend(item){
 const S=shareSeries(item),W=460,H=300,l=36,r=146,t=14,b=28,n=S.length;
 const all=S.flatMap(s=>Object.values(s[1]).filter(v=>v!=null));const mx=niceMax(Math.max(...all,5));
 const x=i=>l+i*(W-l-r)/(n-1),y=v=>t+(H-t-b)*(1-v/mx);
 const lastK=S[n-1][0],lead=leaders(item,lastK)[0],hl=st.c.hl||null,mainE=hl||(lead&&lead[0]);
 let s=`<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Share of India by producer, month by month, ${esc(CNAME[item])}">`;
 const stp=mx<=30?5:mx<=60?10:20;for(let v=0;v<=mx+1e-6;v+=stp){s+=`<line x1="${l}" x2="${W-r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--rule-soft)"/><text x="${l-8}" y="${y(v)+4}" text-anchor="end">${v}%</text>`}
 S.forEach((q,i)=>{s+=`<text x="${x(i)}" y="${H-8}" text-anchor="middle">${PL[q[0]]}</text>`});
 const labs=[];
 ENT_ORDER.filter(e=>e!==mainE).concat(mainE?[mainE]:[]).forEach(e=>{const pts=S.map((q,i)=>q[1][e]==null?null:[x(i),y(q[1][e]),q[1][e]]);if(pts.some(p=>p==null))return;
  const on=e===mainE;
  s+=`<polyline fill="none" stroke="${on?(hl?'var(--hl)':'var(--ink)'):'var(--ink3)'}" stroke-opacity="${on?1:.55}" stroke-width="${on?3:1.5}" stroke-linejoin="round" points="${pts.map(p=>p[0]+','+p[1]).join(' ')}"/>`;
  pts.forEach((p,i)=>{s+=`<circle cx="${p[0]}" cy="${p[1]}" r="${on?4:2.5}" fill="${on?(hl?'var(--hl)':'var(--ink)'):'var(--paper)'}" stroke="${on?'var(--paper)':'var(--ink3)'}" data-tip="${esc(en(e))}, ${PL[S[i][0]]}: ${p[2].toFixed(1)}% of India"/>`});
  const lp=pts[n-1];if(lp[2]>=2||on)labs.push({e,y:lp[1],on,v:lp[2]})});
 labs.sort((a,b)=>a.y-b.y);for(let i=1;i<labs.length;i++)if(labs[i].y-labs[i-1].y<14)labs[i].y=labs[i-1].y+14;
 labs.forEach(q=>{s+=`<text x="${W-r+10}" y="${q.y+4}" ${q.on?'class="v"':''}>${esc(en(q.e))} ${q.v.toFixed(0)}%</text>`});
 return s+'</svg>'}

function league(item){
 const per=st.c.per,prev=prevOf(per),cum=kind(per)==='cum',A=V('All India',item,per),pA=prev?V('All India',item,prev):null,cA=V('All India',item,CUM);
 const L=leaders(item,per);if(!L.length||!A)return '<p class="empty">JPC does not report this item for the period.</p>';
 const mx=L[0][1];
 const body=L.map(([e,v],i)=>{const share=v/A*100,pv=prev?V(e,item,prev):null,ps=pv!=null&&pA?pv/pA*100:null,cv=V(e,item,CUM);
  const dsh=ps!=null?share-ps:null;
  return `<tr class="hit${st.c.hl===e?' on':''}" data-act="hl" data-k="${esc(e)}"><td>${en(e)}</td><td class="bartd"><div class="hb${st.c.hl===e?' hl':''}"><span>${f0(v)}</span><i style="width:${v/mx*100}%"></i></div></td><td class="num">${pc(v,A,1)}</td>`
   +(cum?'':dcell(v,pv))
   +(dsh!=null?`<td class="num ${Math.abs(dsh)<.05?'mute':dsh>0?'up':'dn'}">${sg(dsh,1)}</td>`:'<td class="num mute">–</td>')
   +(cum?'':`<td class="num">${f0(cv)}</td><td class="num">${cv!=null&&cA?pc(cv,cA,1):'–'}</td>`)+'</tr>'}).join('');
 const miss=ENT_ORDER.filter(e=>!L.some(x=>x[0]===e)).map(en);
 return `<div class="scroll"><table><thead><tr><th class="l">Producer</th><th class="l">${PL[per]}, Mt</th><th>Share</th>${cum?'':`<th>vs ${PL[prev]}</th>`}<th>Share chg, pts</th>${cum?'':`<th>${PL[CUM]}, Mt</th><th>Share</th>`}</tr></thead><tbody>${body}<tr class="tot"><td>India</td><td class="l">${f0(A)}</td><td class="num">100%</td>${cum?'':dcell(A,pA)}<td></td>${cum?'':`<td class="num">${f0(cA)}</td><td></td>`}</tr></tbody></table></div>`
  +(miss.length?`<p class="note" style="margin-top:8px">No ${esc(CNAME[item])} reported for ${miss.map(esc).join(', ')} in this period.</p>`:'')}

R.compete=function(){
 const item=st.c.prod,per=st.c.per,perOpts=PM.concat(PC.slice(0,1)).map(p=>[p[0],p[1]]);
 const groups=['Coated','Flat','Long','Steel'].map(g=>`<div><span>${CGROUP[g]}</span>${CI.filter(c=>c[3]===g).map(c=>`<button data-act="prod" data-k="${c[0]}" aria-pressed="${item===c[0]}">${c[2]}</button>`).join('')}</div>`).join('');
 const trendNote=`Month by month share of India’s ${CNAME[item]}. Click a producer in the table to follow it.`;
 return `<section class="sec"><h2>Who made what in ${fullM(PL[LATEST])}</h2><p class="lede">${lede()}</p>
 <div class="row2" style="margin-top:26px"><div><h3>Briefing</h3><ul class="brief">${briefing()}</ul></div>
 <div><div class="ctl" style="margin-top:0"><span class="l">Period</span>${seg('per',perOpts,per,'Period')}</div>${matrix()}
 <p class="note" style="margin-top:8px">Share of India’s output, Mt below. Underlined is the leader of each column. Click a column heading to open that product.</p></div></div></section>
 <section class="sec" id="focus"><h2>${CNAME[item]}, producer by producer</h2>
 <div class="pick" role="group" aria-label="Product">${groups}</div>
 <div class="ctl"><span class="l">Period</span>${seg('per',perOpts,per,'Period')}</div>
 <div class="row2l"><div>${league(item)}</div><div><h3>Share of India, ${PL[PM[PM.length-1][0]]} to ${PL[LATEST]}</h3><p class="note">${trendNote}</p>${trend(item)}</div></div>
 <details><summary>How to read this</summary><ul class="notes"><li><b>Source:</b> JPC Monthly Report, Chapter 5 producer-wise tables. “Others” are all producers JPC does not name; Evonith is among them.</li><li><b>Single months</b> are the difference between consecutive April-to-date reports, so JPC’s later revisions are included. April and May alone are not published by producer; they appear only inside the Apr–Sep total.</li><li><b>Galvalume</b> comes from JPC’s GP/GC and colour-coated bifurcation table. It is part of GP/GC, not additional to it.</li><li><b>Share</b> is the producer’s output divided by India’s total for the same item and period.</li></ul></details></section>`};
R.compete.wire=function(act,k){
 if(act==='per'){st.c.per=k;return true}
 if(act==='prod'||act==='brief'){st.c.prod=k;if(act==='brief')st.c.per=LATEST;return true}
 if(act==='hl'){st.c.hl=st.c.hl===k?null:k;return true}};
