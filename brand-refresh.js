/* Presentation only. Keep finance records, account privacy and backup behavior intact. */
(() => {
 const artwork='<img class="brand-art" src="faru-lifestyle-logo.webp" alt="Faru Lifestyle" width="76" height="76"><span class="brand-word">Faru Lifestyle<span class="brand-sub">FINANCE</span></span>';
 document.querySelectorAll('.brand,.mobile-brand').forEach(el=>{el.classList.add('brand-refresh');el.innerHTML=artwork;el.setAttribute('aria-label','Faru Lifestyle home')});
 const svg=path=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
 const shortcuts=[
 ['accounts','<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h3"/>','Accounts','Balances & transfers'],
 ['savings','<path d="M5 10a7 7 0 0 1 12-4l3-1v5l2 2v4h-3l-2 4h-3v-3H9v3H6l-2-6H2v-4h3Z"/><path d="M10 7h4M16 10h.01"/>','Savings','Make room to grow'],
 ['travel','<path d="m21 3-6 18-4-8-8-4 18-6ZM11 13l5-5"/>','Travel','Every trip, every cost'],
 ['reports','<path d="M4 20V4M4 20h16M9 16v-5M14 16V7M19 16v-8"/>','Reports','See the bigger picture']
 ];
 const content=document.getElementById('content');
 function refresh(){
  const current=location.hash.slice(1)||'overview';
  if(current==='overview'){
   const heading=document.getElementById('heading');
   const space=document.querySelector('#spaces .selected')?.dataset.space;
   if(heading) heading.textContent=space==='Faru Lifestyle'?'Faru Lifestyle.':space==='VeyruKeyolhu'?'VeyruKeyolhu.':'Your money, in focus.';
   const eyebrow=document.querySelector('.eyebrow');
   if(eyebrow&&space!=='VeyruKeyolhu')eyebrow.textContent='LIFE, BUSINESS & EVERYTHING BETWEEN';
   if(!content.querySelector('.faru-shortcuts')){
    const strip=document.createElement('section');strip.className='faru-shortcuts';strip.setAttribute('aria-label','Quick access');
    shortcuts.forEach(([target,path,label,description])=>{const button=document.createElement('button');button.type='button';button.innerHTML=svg(path)+`<span>${label}<small>${description}</small></span>`;button.addEventListener('click',()=>go(target));strip.append(button)});
    const metrics=content.querySelector('.metrics');if(metrics)metrics.after(strip);else content.prepend(strip);
   }
  }
  document.querySelectorAll('button,a').forEach(el=>{for(const node of el.childNodes){if(node.nodeType===Node.TEXT_NODE&&/[↗↓]/.test(node.textContent))node.textContent=node.textContent.replace(/[↗↓]/g,'').trim()}});
  // Keep any active example-data warning, but never offer an Explore demo action.
  document.querySelectorAll('[onclick="startDemo()"]')?.forEach(el=>el.remove());
 }
 let pending=false;
 new MutationObserver(()=>{if(pending)return;pending=true;queueMicrotask(()=>{pending=false;refresh()})}).observe(content,{childList:true});
 refresh();
})();
