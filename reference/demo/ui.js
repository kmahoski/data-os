const icons={
overview:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
table:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2Z M3 9h18M3 15h18M9 9v12M15 9v12',
stats:'M19 7V4H5l8 8-8 8h14v-3',
charts:'M4 20V11M10 20V4M16 20v-7M22 20V8',
network:'M12 6a2.5 2.5 0 1 0 0-5 2.5 2.5 0 1 0 0 5ZM5 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 1 0 0 5Zm14 0a2.5 2.5 0 1 0 0-5 2.5 2.5 0 1 0 0 5ZM10.8 5.8 6.2 15.2M13.2 5.8l4.6 9.4M7.5 17.5h9',
plus:'M12 5v14M5 12h14',minus:'M5 12h14',close:'M6 6l12 12M6 18 18 6',
search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
up:'M6 15l6-6 6 6',down:'M6 9l6 6 6-6',right:'M9 6l6 6-6 6',prev:'M15 6l-6 6 6 6',
import:'M12 16V3M7 8l5-5 5 5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
export:'M12 3v13M7 11l5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
filter:'M4 6h6M14 6h6M4 12h10M18 12h2M4 18h2M10 18h10M14 6a2 2 0 1 0-4 0 2 2 0 1 0 4 0M18 12a2 2 0 1 0-4 0 2 2 0 1 0 4 0M10 18a2 2 0 1 0-4 0 2 2 0 1 0 4 0',
file:'M13 2H6q-2 0-2 2v16q0 2 2 2h12q2 0 2-2V9z M13 2v7h7M8 13h8v5H8zM12 13v5',
db:'M3 6c0-5 18-5 18 0s-18 5-18 0v12c0 5 18 5 18 0V6M3 12c0 5 18 5 18 0',
panel:'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM9 4v16',
list:'M3 6h18M3 12h18M3 18h18',
help:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0ZM9.5 9a2.6 2.6 0 1 1 4 2.2q-1.5.8-1.5 2.3M12 17h.01',
settings:'M10 2h4l.6 2.5 2.3 1.3 2.5-.7 2 3.5-1.9 1.8v3.2l1.9 1.8-2 3.5-2.5-.7-2.3 1.3L14 22h-4l-.6-2.5-2.3-1.3-2.5.7-2-3.5 1.9-1.8v-3.2L2.6 8.6l2-3.5 2.5.7 2.3-1.3ZM15.5 12a3.5 3.5 0 1 0-7 0 3.5 3.5 0 1 0 7 0Z',
rows:'M4 3h16q1.5 0 1.5 1.5v2Q21.5 8 20 8H4Q2.5 8 2.5 6.5v-2Q2.5 3 4 3zM3 12h18M3 16h18M3 20h18',
columns:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM9 3v18M15 3v18',
missing:'M11 4 2 19q-.5 1.5 1.5 1.5h17q2 0 1.5-1.5L13 4q-1-2-2 0ZM12 9v5M12 17h.01',
copy:'M9 9h12v12H9zM5 15H3V3h12v2',
expand:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4M16 3v4',
check:'M4 12l5 5L20 6',hash:'M4 9h16M3 15h16M10 3 6 21M18 3l-4 18',
box:'M3 6h18v12H3zM8 12h.01M12 12h4', trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
info:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0ZM12 11v6M12 7v.01',
shield:'M12 2 4 5v6q0 7 8 11 8-4 8-11V5ZM8.5 11.5l2.5 2.4 4.5-4.5',
sort:'M8 4v16M5 7l3-3 3 3M16 20V4M13 17l3 3 3-3',
reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',
trend:'M3 18l5-6 4 3 8-10',
dot:'M20 12a8 8 0 1 0-16 0 8 8 0 1 0 16 0Z',
plane:'M21 3q-2-1-4 1l-4 4-9-1-2 2 8 4-4 5-3-.2-1 1.5 4 1 1 3 1.5-1V19l4.5-5 4 8 2-2-1-9 4-5q1-2-1-3Z',
};
const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>Array.from(p.querySelectorAll(s));
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(k,n=18)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]||''}"/></svg>`;
const num=(v,p=2)=>v==null||!Number.isFinite(v)?'—':Math.abs(v)>1e9||(v!==0&&Math.abs(v)<.001)?v.toExponential(2):v.toLocaleString('en-US',{maximumFractionDigits:p});
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const act=(a,txt,ic='',cls='btn',extra='')=>`<button class="${cls}" data-a="${a}" ${extra}>${ic?icon(ic,17):''}${txt}</button>`;
const ib=(a,ic,label,extra='')=>act(a,'',ic,'ib',`aria-label="${esc(label)}" title="${esc(label)}" ${extra}`);
const choices=(list,v)=>list.map(t=>{let [k,s]=Array.isArray(t)?t:[t,t];return `<option value="${esc(k)}" ${String(k)===String(v)?'selected':''}>${esc(s)}</option>`}).join('');
const sel=(id,list,v,label,cls='')=>`<select id="${id}" aria-label="${esc(label)}" class="${cls}">${choices(list,v)}</select>`;
const field=(name,content)=>`<label class="field"><span>${esc(name)}</span>${content}</label>`;
const empty=(msg='No matching rows')=>`<div class="empty">${icon('table',24)}<span>${esc(msg)}</span></div>`;
const kind=t=>`<span class="type ${t}">${t==='date'?icon('calendar',14):t==='numeric'?icon('hash',14):t==='boolean'?icon('check',14):'<b>Aa</b>'}${cap(t)}</span>`;
const palette=['#0aab88','#8b70e5','#f0a23c','#448fea','#dc648f','#569d58','#9f7758','#657088'];
const legend=items=>`<div class="legend">${items.map(([s,col])=>`<span><i style="background:${col}"></i>${esc(s)}</span>`).join('')}</div>`;
function showTip(e,t){
 const el=$('#tip');el.textContent=t;el.hidden=false;
 const b=el.getBoundingClientRect();
 el.style.left=Math.max(3,Math.min(innerWidth-b.width-6,e.clientX+12))+'px';
 el.style.top=Math.max(3,(e.clientY-b.height-16>0?e.clientY-b.height-16:e.clientY+16))+'px';
}
function hideTip(){ $('#tip').hidden=true; }
let nt;
function notify(s){const m=$('#notice');m.textContent=s;m.hidden=false;clearTimeout(nt);nt=setTimeout(()=>m.hidden=true,3200);}
function download(file,content,mime='text/csv'){
 const a=document.createElement('a');a.download=file;a.href=URL.createObjectURL(new Blob([content],{type:mime}));document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000);
}
function dialog(title,content,footer='',cls=''){
 const d=$('#modal'); d.className=cls;d.innerHTML=`<div class="dhead"><h2 id="dia-title">${title}</h2>${ib('close','close','Close')}</div><div class="dbody">${content}</div>${footer?'<div class="dfoot">'+footer+'</div>':''}`;if(!d.open)d.showModal();
 const first=$('[autofocus]',d);if(first)first.focus();
}
const closeDialog=()=>$('#modal').close();

