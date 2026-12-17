/* ---------- Steel flow: crude steel to downstream waterfalls ---------- */
const CLS={part:'Split of the stage total (not a flow step)',tot:'Stage total',sub:'Carried to the next stage',out:'Leaves the chain as a product / sold as is',loss:'Loss or not converted',in:'Added from outside the chain'};
const COL={part:'--imp',tot:'--imp',sub:'--sub',out:'--exp',loss:'--dn',in:'--up'};
function steps(route){
 const e=st.f.ent,p=st.f.per,Vv=F.v[e][p],g=k=>Vv[k]||0,pub=e==='All India'?F.pub[p]:null,T=e==='All India'?F.trade[p]:null,S=[];let run=0;
 const tr=(k,nm)=>{if(T){stp('Imports of '+nm,T[k+'_i'],'in');stp('Exports of '+nm,-T[k+'_e'],'out')}};
 const dom=(nm,a)=>T?'Sold domestically as '+nm+' / stock':a;
 const lvl=(label,v,cls,bal)=>{const d=v-run;
  if(S.length&&bal&&Math.abs(d)>3)S.push({label:d<0?bal[0]:bal[1],cls:d<0?'loss':'in',a:run,b:v,v:d,bal:true});
  S.push({label,cls,a:0,b:v,v});run=v};
 const part=(label,v)=>S.push({label,cls:'part',a:0,b:v,v,part:true});
 const stp=(label,d,cls)=>{S.push({label,cls:cls||(d<0?'out':'in'),a:run,b:run+d,v:d});run+=d};
 const trans=(lo,hi,d)=>d<=0?lo:hi;
 lvl('Crude steel',g('crude'),'tot');
 lvl('Finished steel (all grades)',g('fin'),'tot',['Yield loss, semis sold, stock change','Bought-in semis / stock draw']);
 if(route==='flat'){
  stp('Long products',-g('nonflat'));
  stp('Alloy & stainless flat',-(g('alloy_flat')+g('ss_flat')));
  stp('Plate-mill plates',-g('pm'));
  lvl('HR coil / strip',g('hr'),'tot',['Other flat not in HR coil','Other flat, unallocated']);
  const hf=pub&&pub.hrfeed!=null?pub.hrfeed:g('hrs')+g('hsm')+g('pipes')+g('cr');
  tr('hr','HR coil');
  stp(trans(dom('HR coil','HR sold as HR / not processed'),'Bought-in HR (not own production)',hf-run),hf-run);
  lvl('HR fed to downstream',hf,'sub');
  stp('HR sheets',-g('hrs'));stp('HSM plates',-g('hsm'));stp('Large-dia pipes',-g('pipes'));
  lvl('CR coil / sheets',g('cr'),'tot',['Processing loss / unaccounted','Bought-in HR / stock draw']);
  const cf=pub&&pub.crfeed!=null?pub.crfeed:g('gpgc')+g('elec')+g('tin')+g('tfs')+g('tmbp');
  tr('cr','CR');
  stp(trans(dom('CR','CR sold as CR / not processed'),'Bought-in CR',cf-run),cf-run);
  lvl('CR fed to downstream',cf,'sub');
  stp('Electrical steel',-g('elec'));stp('Tin plate, TFS & TMBP',-(g('tin')+g('tfs')+g('tmbp')));
  lvl('GP / GC incl. galvalume (BGL)',g('gpgc'),'tot',['Processing loss / unaccounted','Other bought-in CR / stock draw']);
  const gf=pub&&pub.gpfeed!=null?pub.gpfeed:g('cc');
  part('· of which GP (zinc-coated)',g('gpgc')-g('galv'));part('· of which bare galvalume (BGL)',g('galv'));
  tr('gp','GP / GC / BGL');
  stp(trans(dom('bare GP / BGL','GP / GC / BGL sold as is'),'Bought-in GP / GC',gf-run),gf-run);
  lvl('Fed to colour coating',gf,'sub');
  lvl('Colour coated (PPGI / PPGL)',g('cc'),'tot',['Processing loss','Bought-in colour coated']);
  const sh=g('gpgc')>0?g('galv')/g('gpgc'):0;
  part('· of which PPGI (estimate)',g('cc')*(1-sh));part('· of which PPGL, pre-painted galvalume (estimate)',g('cc')*sh);
  if(T){tr('cc','colour coated');lvl('Colour coated available in India',run,'tot')}
 }else{
  stp('Flat products',-g('flat'));
  lvl('Long products',g('nonflat'),'tot',['Other','Other']);
  stp('Alloy long',-g('alloy_nf'));stp('Stainless long',-g('ss_nf'));
  lvl('Non-alloy long',g('bars')+g('struct')+g('rly'),'sub',['Unallocated','Unallocated']);
  stp('Angles, channels, beams (structurals)',-g('struct'));stp('Railway materials',-g('rly'));
  lvl('Bars & rods',g('bars'),'tot',['Unallocated','Unallocated']);
  stp('Wire rods',-g('wire'));stp('Plain rounds',-g('plain'));stp('Other bars',-g('others_b'));
  lvl('Rebars (TMT)',g('rebar'),'tot',['Unallocated','Unallocated']);
 }
 return S}
const GO=[[/^Crude steel$/,'Billets / Semis'],[/HR sheets/,'HR Sheet'],[/HSM plates|Plate-mill/,'HR Plate'],[/Large-dia pipes/,'Pipes'],[/Electrical/,'Electrical Sheets'],[/Tin plate/,'Tin Plate'],[/HR coil|HR fed|Bought-in HR/,'HRC'],[/Colour coated|PPGI|PPGL/,'PPGL/PPGI'],[/GP|galvalume|BGL|Fed to colour/i,'GP/GC (incl. BGL)'],[/^CR |CR fed|Imports of CR|Exports of CR|Bought-in CR|CR coil/,'CR Coil'],[/Structurals|structurals/,'Angles & Structurals'],[/Railway/,'Railway Materials'],[/Alloy long|Stainless long/,'Alloy & SS Non-Flat'],[/Bars|Wire rods|Plain rounds|Other bars|Rebars/,'TMT / Bars & Rods']];
const goOf=r=>{if(r.bal)return null;const m=GO.find(q=>q[0].test(r.label));return m?m[1]:null};
function wfSvg(S,aria){
 const W=980,L=305,R=64,rh=28,top=8,n=S.length,H=top+n*rh+26,crude=S[0].v;
 const mx=Math.max(...S.map(s=>Math.max(s.a,s.b)),1),mn=Math.min(0,...S.map(s=>Math.min(s.a,s.b)));
 const x=v=>L+(v-mn)/(mx-mn)*(W-L-R);
 const raw=(mx-mn)/5,e=Math.pow(10,Math.floor(Math.log10(raw))),tk=[1,2,2.5,5,10].map(k=>k*e).find(v=>v>=raw);
 let s=`<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${aria}" style="min-width:680px;display:block">`;
 for(let v=Math.ceil(mn/tk)*tk;v<=mx+1e-6;v+=tk)s+=`<line x1="${x(v)}" x2="${x(v)}" y1="${top}" y2="${H-22}" stroke="var(--rule-soft)"/><text x="${x(v)}" y="${H-8}" text-anchor="middle">${f2(v)}</text>`;
 S.forEach((r,i)=>{const y=top+i*rh+5,h=rh-10,x1=x(Math.min(r.a,r.b)),w=Math.max(x(Math.max(r.a,r.b))-x1,1.5),isT=r.cls==='tot'||r.cls==='sub'||r.cls==='part';
  const tp=isT?`${r.label}: ${f2(r.v)} Mt · ${pc(r.v,crude)} of crude steel`:`${r.label}: ${sg(Math.abs(r.v)<5?0:r.v/1000,2)} Mt · ${pc(Math.abs(r.v),Math.abs(r.a))} of the level before · ${pc(Math.abs(r.v),crude)} of crude steel`;
  let j=i-1;while(j>=0&&S[j].part)j--;
  if(j>=0&&!r.part){const pv=S[j];s+=`<line x1="${x(pv.b)}" x2="${x(pv.b)}" y1="${top+j*rh+5+h}" y2="${y}" stroke="var(--ink3)" stroke-dasharray="2 2"/>`}
  const gt=goOf(r);
  s+=`<g data-tip="${esc(tp)}${gt==null?'':' · click for '+esc(gt)+' detail'}"${gt==null?'':` data-go="${esc(gt)}" tabindex="0" role="link" aria-label="${esc(r.label)}: open ${esc(gt)}"`}><rect class="hov" x="0" y="${y-5}" width="${W}" height="${rh}" fill="transparent"/>`
   +`<text x="${L-8}" y="${y+h/2+4}" text-anchor="end" ${isT?'class="v"':''}>${isT||r.part?'':'↳ '}${esc(r.label)}</text>`
   +`<rect x="${x1}" y="${y}" width="${w}" height="${h}" fill="var(${COL[r.cls]})" ${r.bal?'fill-opacity=".72"':r.part?'fill-opacity=".45"':''}/>`
   +`<text class="v" x="${x(Math.max(r.a,r.b))+6}" y="${y+h/2+4}">${isT?f2(r.v):(Math.abs(r.v)<5?'0.00':(r.v<0?'−':'+')+f2(Math.abs(r.v)))}</text>${gt==null?'':`<text class="lk" x="${W-14}" y="${y+h/2+4}" text-anchor="end">›</text>`}</g>`});
 return s+'</svg>'}
function wfTable(S){const crude=S[0].v;
 return `<details><summary>Show as table</summary><div class="scroll"><table><thead><tr><th class="l">Step</th><th class="l">Type</th><th>Mt</th><th>'000 t</th><th>% of crude</th></tr></thead><tbody>`
 +S.map(r=>{const t=r.cls==='tot'||r.cls==='sub'||r.cls==='part';return `<tr><td>${t?'':'↳ '}${esc(r.label)}</td><td class="l">${CLS[r.cls]}</td><td class="num">${t?f2(r.v):(Math.abs(r.v)<5?'0.00':(r.v<0?'−':'+')+f2(Math.abs(r.v)))}</td><td class="num">${f0(r.v)}</td><td class="num">${pc(Math.abs(r.v),crude)}</td></tr>`}).join('')+`</tbody></table></div></details>`}
R.flow=function(){
 const e=st.f.ent,p=st.f.per,Vv=F.v[e][p],g=k=>Vv[k]||0,pub=e==='All India'?F.pub[p]:null,cr=g('crude');
 const hf=pub&&pub.hrfeed!=null?pub.hrfeed:g('hrs')+g('hsm')+g('pipes')+g('cr'),cf=pub&&pub.crfeed!=null?pub.crfeed:g('gpgc')+g('elec')+g('tin')+g('tfs')+g('tmbp'),gf=pub&&pub.gpfeed!=null?pub.gpfeed:g('cc');
 const est=pub?'':' (est.)',rt=(a,b)=>b>0?Math.min(a/b,1)*100:0;
 const kp=[['Crude steel → HR coil',pc(g('hr'),cr),`${f2(g('hr'))} of ${f2(cr)} Mt`,rt(g('hr'),cr)],['HR fed to downstream'+est,kr(hf,g('hr')),`${f2(hf)} of ${f2(g('hr'))} Mt HR coil`,rt(hf,g('hr'))],['CR fed to downstream'+est,kr(cf,g('cr')),`${f2(cf)} of ${f2(g('cr'))} Mt CR`,rt(cf,g('cr'))],['GP/GC painted into PPGI/PPGL'+est,kr(gf,g('gpgc')),`${f2(gf)} of ${f2(g('gpgc'))} Mt GP/GC`,rt(gf,g('gpgc'))]];
 const opts=F.entities.map(n=>`<option value="${esc(n)}"${n===e?' selected':''}>${esc(en(n))}</option>`).join('');
 const SF=steps('flat'),SL=steps('long'),lg=S=>Object.keys(CLS).filter(k=>S.some(r=>r.cls===k)).map(k=>`<span><i style="background:var(${COL[k]})"></i>${CLS[k]}</span>`).join('');
 return `<section class="sec"><h2>Steel flow: from crude steel to downstream</h2><p class="note">Where the steel goes, stage by stage, in million tonnes. ${esc(en(e))}, ${PL[p]}${kind(p)==='cum'?' (April to date)':' (single month)'}.</p>
 <div class="ctl"><span class="l">Period</span>${seg('fper',PC.map(q=>[q[0],q[1]]),p,'Cumulative period')}${seg('fper',PM.map(q=>[q[0],q[1]]),p,'Single month')}<label class="l" for="fe">Producer</label><select id="fe">${opts}</select></div>
 <div class="ledger">${kp.map(k=>`<div><span>${k[0]}</span><b>${k[1]}</b><div class="meter"><i style="width:${k[3]}%"></i></div><span>${k[2]}</span></div>`).join('')}</div></section>
 <section class="sec"><h3>Flat products</h3><p class="note">Crude steel down to HR coil, then each downstream stage. Blue is what a stage produced, teal what moved on to the next stage, the rest are exits. Rows marked › open that product with its country and producer detail.</p>
  <div class="leg">${lg(SF)}</div><div class="scroll">${wfSvg(SF,'Waterfall of flat steel from crude steel to colour coated')}</div>${wfTable(SF)}</section>
 <section class="sec"><h3>Long products</h3><p class="note">Crude steel down to rebars. Angles and structurals, rails, wire rods and the rest are grouped as long products.</p>
  <div class="leg">${lg(SL)}</div><div class="scroll">${wfSvg(SL,'Waterfall of long steel from crude steel to rebars')}</div>${wfTable(SL)}</section>
 <details><summary>How to read this</summary><ul class="notes">
  <li><b>All India:</b> “HR / CR / GP-GC fed to downstream” are JPC’s own <i>consumed for downstream</i> figures (Chapter 5). For a single producer JPC publishes no such number, so it is estimated as the output of the next stage taken 1:1 (no yield loss).</li>
  <li><b>“&gt;100%”</b> above means the producer processes more than it makes at the stage before, so it buys coil.</li>
  <li><b>Balancing bars</b> (red or green) make each stage tie to reported production. Red is yield loss, stock build or unaccounted material. Green is material from outside the chain: imports, bought-in coil or stock draw.</li>
  <li><b>Galvalume:</b> JPC publishes GP (zinc) and bare galvalume separately; they appear as “of which” rows. JPC does <i>not</i> publish PPGL vs PPGI, so those two rows are an <b>estimate</b>: colour-coated output split in the ratio of galvalume to total GP/GC output.</li>
  <li><b>Imports and exports</b> (All India only) come from JPC trade tables for HR coil, CR, GP/GC/BGL and colour coated. JPC publishes no producer-wise trade, so a single producer has no import/export bars.</li>
  <li><b>Colour coated:</b> JPC’s GP/GC-consumed-for-downstream equals colour-coated output exactly, so that step has no loss.</li>
  <li><b>Alloy and stainless flat</b> come out before HR coil because JPC’s HR coil line is non-alloy only.</li>
  <li><b>Periods:</b> April-only and May-only figures are not available because JPC prints the April category tables as images. Single months are the difference between consecutive April-to-date reports, so JPC’s later revisions are already included.</li></ul></details>`};
R.flow.wire=function(act,k){if(act==='fper'){st.f.per=k;return true}};
