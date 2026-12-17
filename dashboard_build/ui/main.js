/* ---------- main: render loop and events ---------- */
function render(){tabs();
 $('#issue').textContent=`${ISSUE} issue · India, FY 2026-27 · provisional · million tonnes (Mt) unless stated`;
 const v=R[st.view];$('#main').innerHTML=v();
 $('#foot').innerHTML=`Source: Joint Plant Committee (JPC) Monthly Report, ${ISSUE}, and earlier monthly and trade reports for April to ${PL[CUM].split('–')[1]||''}. JPC figures are provisional and are revised in later issues; single months here are differences of consecutive April-to-date reports. Estimates are labelled where they appear.`;
 document.title=document.title.split(' · ')[0]+' · '+ISSUE}
document.addEventListener('click',e=>{
 const g=e.target.closest('g[data-go]');if(g){drillTo(g.dataset.go,st.f.per);return}
 const b=e.target.closest('[data-act]');if(!b)return;
 const act=b.dataset.act,k=b.dataset.k,v=R[st.view];if(!v||!v.wire)return;
 const y=scrollY;if(v.wire(act,k)){render();if(act==='brief'||(act==='prod'&&b.closest('table'))){const f=$('#focus');if(f)f.scrollIntoView()}else scrollTo(0,st.view==='trade'&&act==='open'?0:y)}});
document.addEventListener('keydown',e=>{const g=e.target.closest&&e.target.closest('g[data-go]');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();drillTo(g.dataset.go,st.f.per)}});
document.addEventListener('change',e=>{
 if(e.target.id==='fe'){st.f.ent=e.target.value;render()}
 if(e.target.id==='cs'){st.k.state=+e.target.value;render()}});
addEventListener('hashchange',()=>{fromHash();render()});
fromHash();
render();
