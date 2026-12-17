/* ---------- Capacity: state-wise installed capacity set against JPC output ---------- */
st.k={state:0};
R.capacity=function(){
 const C=D.capacity,c=C[st.k.state]||C[0],AF=12/PN[CUM],ind=item=>{const v=V('All India',item,CUM);return v==null?null:v*AF};
 const mxc=Math.max(...c.rows.map(r=>r[3]));
 let tb='',last='';
 c.rows.forEach(r=>{if(r[0]!==last){tb+=`<tr class="grp"><td colspan="3">${esc(r[0])}</td></tr>`;last=r[0]}
  tb+=`<tr><td>${esc(r[1])}</td><td class="num">${r[2]}</td><td class="bartd"><div class="hb"><span>${mt(r[3],2)}</span><i style="width:${r[3]/mxc*100}%"></i></div></td></tr>`});
 const crude=c.rows.filter(r=>r[0]==='Crude steel'),cs=sum(crude.map(r=>r[3]));
 const cmp=[['Crude steel (BOF + EAF + induction)',cs,'crude'],...c.rows.filter(r=>r[4]&&r[0]!=='Crude steel').map(r=>[r[1],r[3],r[4]])];
 const rows=cmp.map(([n,cap,item])=>{const o=ind(item);return `<tr><td>${esc(n)}</td><td class="num">${mt(cap,2)}</td><td class="num">${o==null?'–':mt(o,2)}</td><td class="num"><b>${o?pc(cap,o,0):'–'}</b></td></tr>`}).join('');
 const ch=c.chain.map(x=>[x[0],x[1],(c.rows.find(r=>r[1]===x[1])||[])[3],ind(x[0])]);
 const chr=ch.slice(1).map((q,i)=>{const p=ch[i];return `<tr><td>${esc(q[1])} per tonne of ${esc(p[1].replace(' products',''))}</td><td class="num"><b>${(q[2]/p[2]).toFixed(2)}</b></td><td class="num">${(q[3]/p[3]).toFixed(2)}</td></tr>`}).join('');
 const g=ch[ch.length-2],cc=ch[ch.length-1];
 const sw=C.length>1?`<div class="ctl"><label class="l" for="cs">State</label><select id="cs">${C.map((x,i)=>`<option value="${i}"${i===st.k.state?' selected':''}>${esc(x.state)}</option>`).join('')}</select></div>`:'';
 return `<section class="sec"><h2>${esc(c.state)}: installed capacity</h2><p class="note">${esc(c.unit)}. ${esc(c.source)}</p>${sw}
 <div class="row2e" style="margin-top:18px"><div><h3>Segment-wise distribution</h3><div class="scroll"><table><thead><tr><th class="l">Segment</th><th>Units</th><th class="l">Capacity, mtpa</th></tr></thead><tbody>${tb}</tbody></table></div></div>
 <div><h3>Against India’s output</h3><p class="note">${esc(c.state)}’s capacity beside what all of India produced in ${PL[CUM]} 2026, scaled to a year (×${AF.toFixed(1)}), from JPC.</p>
 <div class="scroll"><table><thead><tr><th class="l">Segment</th><th>${esc(c.state)} capacity (mtpa)</th><th>India output, annualised (mtpa)</th><th>Capacity ÷ output</th></tr></thead><tbody>${rows}</tbody></table></div>
 <h3 style="margin-top:28px">Weighted to the downstream</h3><p class="note">Capacity at each step per tonne of the step before, against the same ratio in India’s actual output.</p>
 <div class="scroll"><table><thead><tr><th class="l">Step</th><th>${esc(c.state)} capacity, t per t</th><th>India output, t per t</th></tr></thead><tbody>${chr}</tbody></table></div></div></div>
 <p class="caveat"><b>Reading it.</b> ${esc(c.state)}’s GP/GC capacity is ${pc(g[2],g[3],0)} of India’s annualised GP/GC output, and its colour-coated capacity is ${pc(cc[2],cc[3],0)} of India’s colour-coated output. The state holds ${(g[2]/ch[1][2]).toFixed(2)} t of GP/GC capacity per tonne of CR capacity; India’s output ratio is ${(g[3]/ch[1][3]).toFixed(2)}. Capacity is not output: JPC publishes production by producer, not by state, so this shows where capacity is concentrated and cannot give utilisation or a state market share.</p></section>`};
R.capacity.wire=function(){return false};
