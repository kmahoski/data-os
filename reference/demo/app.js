const pages={overview:'Overview',table:'Data table',stats:'Statistics',charts:'Visualizations',network:'Graph explorer'};
const data=[...samples], cache=new Map();
let D,F,R,S,G,graphView,ro,view='overview',missing,dupes,db,initial=true;
let prefs={precision:2,size:15};try{Object.assign(prefs,JSON.parse(localStorage.getItem('reference-v1-prefs')||'{}'))}catch{}
function loadLocal(){
 if(!window.indexedDB)return;
 const req=indexedDB.open('ReferenceDataset-1',1);
 req.onupgradeneeded=()=>req.result.createObjectStore('datasets',{keyPath:'id'});
 req.onsuccess=()=>{db=req.result;const q=db.transaction('datasets').objectStore('datasets').getAll();q.onsuccess=()=>{data.push(...q.result.filter(d=>!data.some(f=>f.id===d.id)));if(initial&&data.length>3){try{const id=localStorage.getItem('reference-last');if(data.find(x=>x.id===id))return activate(id)}catch{}}nav();};};
}
function save(d,del=false){return new Promise(resolve=>{if(!db)return resolve(false);try{const tx=db.transaction('datasets','readwrite');tx.oncomplete=()=>resolve(true);tx.onabort=()=>resolve(false);const store=tx.objectStore('datasets');if(del)store.delete(d.id);else store.put(d);}catch{resolve(false)}})}
function activate(id){
 D=data.find(x=>x.id===id)||data[0];
 if(!cache.has(D.id)){
  let cols=Engine.profile(D.headers,D.rows), pair=D.pair;
  if(!pair){
   const match=re=>cols.findIndex(f=>re.test(f.name.trim()));
   let i=match(/^(source|src|from|origin|node_?1|start)$/i),j=match(/^(target|dst|to|destination|node_?2|end)$/i);
   if(i<0||j<0){i=0;j=1}else D.graph=true;
   pair=[i,j];
  }
  const nums=cols.filter(f=>f.type==='numeric').map(f=>f.index);
  cache.set(D.id,{base:cols,types:cols.map(f=>f.type),pair:[...pair],rules:[],period:'Weekly',col:nums[0]??0,sort:-1,asc:true,q:'',page:0,selected:null,labels:true,bins:15,chart:nums.length>1?'scatter':nums.length?'hist':'bar',x:nums[0]??0,y:nums[1]??0,group:D.id==='iris'?4:-1});
 }
 S=cache.get(D.id);recalc();go('overview');
 if(!initial)try{localStorage.setItem('reference-last',id)}catch{}
}
function satisfies(row,r){
 if(r.node)return r.pair.some(i=>String(row[i]??'').trim()===r.v);
 const raw=row[r.i],v=r.v;if(r.op==='missing')return Engine.blank(raw);if(r.op==='present')return !Engine.blank(raw);if(Engine.blank(raw))return false;
 if(r.op==='contains')return String(raw).toLowerCase().includes(v.toLowerCase());
 const t=S.types[r.i],conv=x=>t==='numeric'?Engine.num(x):t==='date'?Date.parse(x):String(x);
 const a=conv(raw),b=conv(v);if(a===null||b===null||Number.isNaN(a)||Number.isNaN(b))return false;
 return ({eq:a===b,neq:a!==b,gt:a>b,lt:a<b,ge:a>=b,le:a<=b})[r.op];
}
function recalc(){
 R=S.rules.length?D.rows.filter(row=>S.rules.every(r=>satisfies(row,r))):D.rows;
 F=R===D.rows&&S.base.every((f,i)=>f.type===S.types[i])?S.base:Engine.profile(D.headers,R,S.types);
 missing=F.reduce((s,f)=>s+f.missing,0);
 dupes=R.length-new Set(R.map(row=>JSON.stringify(row))).size;
 G=null;S.page=0;
}
function graph(){
 if(!G)G=Net.build(R,...S.pair,knownMap()?D.map:undefined);
 return G;
}
function knownMap(){return !!D.map&&S.pair.every(i=>D.pair.includes(i))}
const datasetIcon=d=>d.id==='research'||(d.user&&d.graph)?'network':'table';
function nav(){
 $('#sidebar').innerHTML=`<button class="logo" data-a="go:overview"><img src="mark.svg" alt="" width="33" height="33">Data OS</button>
 <div class="rail"><div class="eyebrow">Workspace</div><nav>${Object.entries(pages).map(([k,name])=>act('go:'+k,name,k,'nav '+(k===view?'active':''),k===view?'aria-current="page"':'')).join('')}</nav>
 <div class="rule"></div><div class="eyebrow">Datasets ${ib('import','plus','Add dataset')}</div>
 <div class="dsets">${data.map(d=>act('ds:'+d.id,'<span>'+esc(d.name)+'</span>'+(d===D?'<i></i>':''),datasetIcon(d),'nav dataset '+(d===D?'current':''),'title="'+esc(d.name)+'"')).join('')}</div></div>
 <div class="bottom">${act('help','Help & shortcuts','help','nav')}${act('settings','Settings','settings','nav')}
 <button class="user" data-a="settings"><span class="avatar">DO</span><span>My workspace<small>Local storage</small></span></button></div>`;
 $('#top').innerHTML=`<div class="inline crumb">${ib('menu','panel','Toggle navigation')}<span class="divider"></span><span class="pre">Workspace</span><span class="pre slash">/</span><strong>${pages[view]}</strong></div>
 <div class="inline headtools">${act('search','<span>Search</span><kbd>⌘ K</kbd>','search','searchbtn','aria-label="Search workspace"')}${act('import','<span>Import data</span>','import','btn primary','aria-label="Import data"')}</div>`;
}
function go(where){view=where;document.body.classList.remove('open');render();window.scrollTo(0,0);}
const titles=()=>`<div class="heading"><div class="dtitle"><div class="inline"><h1><button data-a="switch">${esc(D.name)} ${icon('down',21)}</button></h1>${D.user?'':'<span class="sample">Sample</span>'}</div>
 <div class="meta">${icon('file',15)} <span>${esc(D.file)}</span><span class="dot">·</span><button data-a="info">${D.user?'Imported locally':D.id==='iris'?'Fisher, 1936':'Synthetic data'} ${icon('info',14)}</button></div></div>
 <div class="inline acts">${act('filter',S.rules.length?'Filters ('+S.rules.length+')':'Filters','filter','btn '+(S.rules.length?'green':''))}${act('export','Export '+icon('down',14),'export','btn')}</div></div>
 ${S.rules.length?`<div class="chips">${S.rules.map((r,i)=>act('drop:'+i,esc(short(r.title,55))+icon('close',14),'','chip')).join('')}${act('clear','Clear all','','link')}<small>${num(R.length)} of ${num(D.rows.length)} rows</small></div>`:''}`;
function render(){
 hideTip();ro?.disconnect();graphView?.destroy();graphView=null;nav();
 document.title=D.name+' · '+pages[view]+' — Data OS';
 $('#content').innerHTML=titles()+(!R.length?`<section class="card blank">${empty('No records match these filters.')}${act('clear','Clear all filters','','btn')}</section>`:({overview,table,stats,charts,network})[view]());
 if(!R.length)return;
 if($('#net')){
   graphView=Net.draw($('#net'),graph(),{compact:view==='overview',labels:view==='overview'||S.labels,selected:view==='overview'?null:S.selected,onSelect:n=>{S.selected=n.id;if(view==='overview')go('network');else inspect();}});
   if(view==='network')inspect();
 }
 if($('#plot')){ro=new ResizeObserver(paint);ro.observe($('#plot'));paint()}
 if(view==='table')grid();
}
function cards(items){return '<div class="metrics">'+items.map(([name,v,ic,c,side])=>`<div class="card metric"><div class="tile ${c}">${icon(ic,22)}</div><div><div class="label">${name}</div><div class="value">${v}${side!=null?'<small>'+side+'</small>':''}</div></div></div>`).join('')+'</div>'}
const fullName=(f)=>[f.index,f.name];
const cols=t=>F.filter(f=>!t||f.type===t).map(fullName);
const periods=()=>sel('period',['Daily','Weekly','Monthly'],S.period,'Time interval','compact');
function getMain(){
 let dt=F.find(f=>f.type==='date'&&f.valid);
 const n=F.filter(f=>f.type==='numeric'&&f.valid);
 if(dt)return {chart:'time',x:dt.index};
 if(n.length>1)return {chart:'scatter',x:n[0].index,y:n[1].index,group:F.find(f=>f.type==='categorical'&&f.unique<=6)?.index??-1};
 if(n.length)return {chart:'hist',x:n[0].index};
 return {chart:'bar',x:0};
}
const fieldLegend=k=>{const f=F[k];if(!f)return '';const keys=f.freq.slice(0,6).map(([s],i)=>[short(s,18),palette[i]]);if(f.unique>6||f.missing)keys.push(['Other / blank','#95a1ad']);return legend(keys)};
function plotInfo(opt){
 const f=F[opt.x],f2=F[opt.y];
 switch(opt.chart){
 case 'time':return D.id==='flights'&&opt.x===0?['Flight volume',legend([['Total flights',palette[0]],['On time',palette[1]]])]:['Rows over time',esc(f.name)];
 case 'hist':return ['Distribution of '+esc(f.name),'Frequency · '+num(f.valid)+' values'];
 case 'bar':return [esc(f.name)+' frequencies','Most common values by row count'];
 case 'scatter':return [esc(f.name)+' vs. '+esc(f2.name),fieldLegend(opt.group)||'Pearson r = '+num(Engine.correlation(R,f.index,f2.index),3)];
 }
}
function paint(){
 const el=$('#plot');if(!el||!el.clientWidth)return;
 const o=view==='overview'?getMain():view==='stats'?{chart:F[S.col].type==='numeric'?'hist':'bar',x:S.col}:S;
 const f=F[o.x];
 if(o.chart==='time')plotTime(el,R,f,S.period,D.id==='flights'&&o.x===0);
 else if(o.chart==='scatter')plotScatter(el,R,f,F[o.y],F[o.group]);
 else plotBar(el,R,f,o.chart==='hist',S.bins);
}
function overview(){
 const pct=n=>num(n*100/(R.length*F.length))+'%';
 const o=getMain(),[title,sub]=plotInfo(o);
 const left=`<div class="card chart"><div class="chartbar"><h2>${title}</h2><div class="inline">${o.chart==='time'?periods():''}${ib('full','expand','Open visualization')}</div></div><div class="sub">${sub}</div><div id="plot"></div></div>`;
 let right='';
 if(D.graph&&F.length>=2){
 const g=graph();
 right=`<div class="card chart"><div class="chartbar"><h2>${D.id==='flights'&&knownMap()?'Route network':'Network overview'}</h2>${ib('go:network','expand','Open graph explorer')}</div><div class="sub">${num(g.nodes.length)} nodes <span class="dot">·</span> ${num(g.edges.length)} edges${g.displayed<g.nodes.length?' · Top '+g.displayed+' shown':''}</div><div id="net"></div>
 ${knownMap()?legend(D.regions.map((s,i)=>[s,Net.colors[i]])):''}</div>`;
 }else{
 const f=F.find(f=>f.type==='categorical'||f.type==='boolean')||F[o.x];right=`<div class="card chart"><div class="chartbar"><h2>${esc(f.name)}</h2>${ib('field:'+f.index,'expand','Inspect column')}</div><div class="sub">${num(f.unique)} unique values</div>${freq(f,5)}</div>`;
 }
 return cards([['Total rows',num(R.length),'rows','mint'],['Columns',num(F.length),'columns','blue'],['Missing values',num(missing),'missing','amber',pct(missing)],['Duplicate rows',num(dupes),'copy','purple',num(dupes/R.length*100)+'%']])+
 `<div class="panels">${left}${right}</div><section class="card"><div class="sectionbar"><h2>Column profiles</h2>${act('go:table','View data table','table','btn compact')}</div>
 <div class="scroller"><table class="profiles"><thead><tr><th>Column name</th><th>Data type</th><th>Unique</th><th>Missing</th><th>Distribution</th><th aria-label="Action"></th></tr></thead>
 <tbody>${F.map(f=>`<tr data-a="field:${f.index}"><td><button class="name" data-a="field:${f.index}">${esc(f.name)}</button></td><td>${kind(f.type)}</td><td>${num(f.unique)}</td><td>${num(f.missing)} <span class="faint">(${num(f.missing/R.length*100,1)}%)</span></td><td>${spark(f,R)}</td><td>${icon('right',16)}</td></tr>`).join('')}</tbody></table></div></section>`;
}
function table(){return `<section class="card"><div class="sectionbar"><h2>Data table</h2><label class="miniinput">${icon('search',16)}<input id="q" placeholder="Find in rows" aria-label="Find in rows" value="${esc(S.q)}"></label></div><div id="grid"></div></section>`;}
function grid(){
 const v=S.q.trim().toLowerCase(),r=v?R.filter(row=>row.some(x=>String(x).toLowerCase().includes(v))):[...R],j=S.sort;
 if(j>=0){
 const cmp=new Intl.Collator('en',{numeric:true});const getter=x=>F[j].type==='numeric'?Engine.num(x[j]):F[j].type==='date'?Date.parse(x[j]):String(x[j]);
 r.sort((a,b)=>{if(Engine.blank(a[j])||Engine.blank(b[j]))return +Engine.blank(a[j])-+Engine.blank(b[j]);let x=getter(a),y=getter(b);return (S.asc?1:-1)*(typeof x==='number'?x-y:cmp.compare(x,y));});
 }
 const size=prefs.size,start=S.page*size;
 $('#grid').innerHTML=`<div class="scroller"><table class="raw"><thead><tr><th>#</th>${F.map((f,i)=>`<th>${act('sort:'+i,esc(f.name)+icon(j===i?(S.asc?'up':'down'):'sort',14),'','sort')}</th>`).join('')}</tr></thead>
 <tbody>${r.slice(start,start+size).map((row,i)=>`<tr><td>${num(i+1+start)}</td>${row.map(x=>`<td title="${esc(x)}">${Engine.blank(x)?'<span class="faint">—</span>':esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${!r.length?empty():''}
 <div class="pages"><span>${r.length?num(start+1)+'–'+num(Math.min(r.length,start+size)):'0'} of ${num(r.length)} rows</span><div class="inline">${ib('prev','prev','Previous page',start?'':'disabled')}${ib('next','right','Next page',start+size<r.length?'':'disabled')}</div></div>`;
}
function freq(f,k=8){
 return '<div class="bars">'+(f.freq.slice(0,k).map(([s,n],i)=>`<button class="freq" data-a="freq:${f.index}:${i}" title="Filter by ${esc(s)}"><span>${esc(s)}</span><b>${num(n)} · ${num(n/f.count*100,1)}%</b><i><em style="width:${n/f.freq[0][1]*100}%;background:${palette[i%8]}"></em></i></button>`).join('')||empty('No nonmissing values.'))+'</div>';
}
function grouped(f){
 const options=F.filter(x=>x.index!==f.index&&['categorical','boolean','text'].includes(x.type)&&x.count);
 if(!options.length||f.type!=='numeric')return '';
 const g=options.find(x=>x.index===S.breakdown)||options.find(x=>x.unique<=15)||options[0];
 const groups=new Map(g.freq.slice(0,25).map(([s])=>[s,[]]));
 for(const row of R)groups.get(String(row[g.index]))?.push([row[f.index]]);
 const decimals=v=>num(v,prefs.precision);
 return `<section class="card grouped"><div class="sectionbar"><h2>${esc(f.name)} by group</h2><div class="inline">Group by ${sel('breakdown',options.map(fullName),g.index,'Group by','compact')}</div></div>
 <div class="scroller"><table><thead><tr><th>${esc(g.name)}</th><th>Valid</th><th>Mean</th><th>Median</th><th>Sample SD</th><th>Minimum</th><th>Maximum</th></tr></thead>
 <tbody>${Array.from(groups,([s,rows],j)=>{const p=Engine.profile([f.name],rows,['numeric'])[0];return '<tr><td>'+act('freq:'+g.index+':'+j,esc(s),'','', 'title="Filter by '+esc(s)+'"')+'</td><td>'+num(p.valid)+'</td>'+[p.mean,p.median,p.sd,p.min,p.max].map(v=>'<td>'+decimals(v)+'</td>').join('')+'</tr>'}).join('')}</tbody></table></div><p class="note">${g.unique>25?'Showing the 25 most frequent groups. ':''}Select a group to filter all views. Summaries use valid measurements with a nonmissing group.</p></section>`;
}
function stats(){
 const f=F[S.col],numeric=f.type==='numeric',ns=F.filter(f=>f.type==='numeric').slice(0,10);
 const vals=[['Valid',num(f.valid)],['Missing',num(f.missing)],['Unique',num(f.unique)]];
 if(numeric)vals.push(...[['Mean',f.mean],['Sample SD',f.sd],['Minimum',f.min],['First quartile',f.q1],['Median',f.median],['Third quartile',f.q3],['Maximum',f.max]].map(([k,v])=>[k,num(v,prefs.precision)]));
 else if(f.type==='date')vals.push(['Earliest',esc(f.min)],['Latest',esc(f.max)]);
 else vals.push(['Most frequent',esc(f.freq[0]?.[0]??'—')],['Frequency',num(f.freq[0]?.[1])]);
 return `<section class="card pad"><div class="controls">${field('Column',sel('col',cols(),S.col,'Column'))}${field('Interpret as',sel('type',['numeric','categorical','boolean','date','text'].map(t=>[t,cap(t)]),f.type,'Data type'))}${f.type!==S.base[S.col].type?act('infer','Reset type','reset'):''}</div>
 ${f.invalid?'<p class="warning">'+num(f.invalid)+' incompatible values. Numeric and date statistics exclude invalid values.</p>':''}
 <div class="statflex"><div class="info">${vals.map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join('')}</div><div class="chart"><div class="chartbar"><h2>${numeric?'Distribution':'Top frequencies'}</h2>${ib('columnChart','expand','Open in visualizations')}</div><div id="plot"></div></div></div></section>
 ${grouped(f)}
 ${ns.length>1?`<section class="card"><div class="sectionbar"><h2>Pearson correlation</h2></div><div class="scroller"><table class="corr"><thead><tr><th></th>${ns.map(n=>'<th>'+esc(n.name)+'</th>').join('')}</tr></thead>
 <tbody>${ns.map(n=>'<tr><th>'+esc(n.name)+'</th>'+ns.map(m=>{const c=Engine.correlation(R,n.index,m.index);return '<td><button data-a="corr:'+n.index+':'+m.index+'" style="background:'+(c===null?'#f7f7f7':c>=0?'rgba(28,185,150,'+(.05+c*.49)+')':'rgba(241,166,61,'+(.05-c*.55)+')')+'">'+num(c,3)+'</button></td>'}).join('')+'</tr>').join('')}</tbody></table></div><p class="note">Pairwise complete values · Select a cell to inspect the scatter plot. A dash means the correlation is undefined.${cols('numeric').length>10?' Showing the first ten numeric columns.':''}</p></section>`:''}
 <section class="card pad"><h2>Most frequent values</h2>${freq(f)}<p class="note">Select a value to filter the dataset. Percentages exclude missing cells.</p></section>`;
}

function charts(){
 const ns=cols('numeric'),dt=cols('date');
 const types=[['bar','Bar chart'],...(ns.length?[['hist','Histogram'],['scatter','Scatter plot']]:[]),...(dt.length?[['time','Time series']]:[])];
 if(!types.some(([k])=>k===S.chart))S.chart='bar';
 const scatter=S.chart==='scatter',time=S.chart==='time',hist=S.chart==='hist';
 const xs=hist||scatter?ns:time?dt:cols();
 if(!xs.some(([i])=>i===S.x))S.x=xs[0][0];
 if(scatter&&!ns.some(([i])=>i===S.y))S.y=(ns[1]||ns[0])[0];
 const [title,sub]=plotInfo(S);
 return `<section class="card pad"><div class="controls">${field('Visualization',sel('chart',types,S.chart,'Chart'))}${field(scatter?'X axis':'Column',sel('x',xs,S.x,'Field'))}
 ${scatter?field('Y axis',sel('y',ns,S.y,'Y axis'))+field('Color by',sel('group',[[-1,'None'],...cols()],S.group,'Group')):time?field('Interval',periods()):hist?field('Bins',sel('bins',[5,10,15,20,30,50],S.bins,'Bins')):''}</div>
 <div class="chart big"><div class="chartbar"><h2>${title}</h2>${ib('svg','export','Save SVG')}</div><div class="sub">${sub}</div><div id="plot"></div></div>
 <p class="note">${scatter?'X = '+esc(F[S.x].name)+' · Y = '+esc(F[S.y].name)+' · Pearson r = '+num(Engine.correlation(R,S.x,S.y),3)+(R.length>3500?' · Plot shows at most 3,500 evenly sampled complete pairs. Correlation uses all complete pairs.':''):time?'Record counts for observed periods.'+(S.period==='Weekly'?' Weeks start on Wednesday.'+(D.id==='flights'&&S.x===0?' The last interval includes December 31.':''):''):hist?'Each bar counts values in an equal-width interval. The last interval includes the maximum.':'Counts for the most frequent nonmissing values.'}</p></section>`;
}
function network(){
 if(F.length<2)return '<div class="card blank">'+empty('A network requires two columns for the source and target.')+'</div>';
 const g=graph();
 if(!g.nodes.some(n=>n.id===S.selected))S.selected=null;
 return `<section class="card pad"><div class="controls">${field('Source',sel('src',cols(),S.pair[0],'Source column'))}${field('Target',sel('dst',cols(),S.pair[1],'Target column'))}<label class="check"><input type="checkbox" id="labels" ${S.labels?'checked':''}> Show labels</label></div>
 <div class="numbers">${[['Nodes',num(g.nodes.length)],['Edges',num(g.edges.length)],['Density',num(g.density*100)+'%'],['Components',num(g.components)]].map(([s,n])=>'<div>'+s+'<b>'+n+'</b></div>').join('')}</div>
 <div class="graphgrid"><div class="scene"><div id="net"></div><div class="zoom">${ib('in','plus','Zoom in')}${ib('out','minus','Zoom out')}${ib('reset','reset','Reset view')}</div>${knownMap()?legend(D.regions.map((s,i)=>[s,Net.colors[i]])):''}</div>
 <div class="inspector"><label class="miniinput">${icon('search',16)}<input type="search" id="nodeq" placeholder="Find a node" aria-label="Find a node"></label><div id="nodeinfo"></div></div></div>
 <p class="note">Undirected network · Repeated pairs count as one edge. Degree counts unique neighbors. ${num(g.skipped)} rows with blank endpoints or self-loops excluded. ${knownMap()?'Colors indicate '+(D.id==='flights'?'airport region.':'research field.'):'Colors indicate approximate groups of connected nodes.'} ${g.displayed<g.nodes.length||g.visibleEdges<g.edges.length?'Showing '+num(g.displayed)+' nodes and '+num(g.visibleEdges)+' links. Metrics cover the complete graph.':''}</p></section>`;
}
function inspect(){
 const g=graph(),q=$('#nodeq').value.trim().toLowerCase(),k=g.nodes.find(n=>n.id===S.selected);
 const nodeList=items=>items.slice(0,50).map(n=>`<button class="nline" data-a="node:${n.index}"><span>${esc(n.id)}</span><b>${num(n.degree)}</b></button>`).join('')||'<p class="note">No nodes found.</p>';
 const nodes=g.nodes.map((n,i)=>({index:i,id:n.id,degree:n.degree})).sort((a,b)=>b.degree-a.degree);
 const nb=new Set(k?.neighbors||[]);
 $('#nodeinfo').innerHTML=k&&!q?`<div class="chartbar"><h2>${esc(k.id)}</h2>${ib('unselect','close','Clear node')}</div>
 <p>${num(k.degree)} neighbors · ${num(k.frequency)} rows</p>${!k.visible?'<p>Outside the visible subset</p>':''}${act('incident','Show related rows','table','btn compact')}<div class="nhead">Neighbors <span>Degree</span></div>${nodeList(nodes.filter(n=>nb.has(n.id)))}`:
 '<div class="nhead">'+(q?'Results':'Top nodes')+'<span>Degree</span></div>'+nodeList(nodes.filter(n=>n.id.toLowerCase().includes(q)));
}
function showData(){
 dialog('Datasets',data.map(d=>act('ds:'+d.id,'<span>'+esc(d.name)+'<small>'+num(d.rows.length)+' rows · '+num(d.headers.length)+' columns</small></span>'+(D===d?icon('check'):''),datasetIcon(d),'option')).join(''),act('import','Import data','import','btn primary'));
}
function info(){
 dialog('About this dataset',`<h3>${esc(D.file)}</h3><p>${esc(D.info||'This dataset was imported on this device. Analysis runs in the browser.')}</p><p>${num(D.rows.length)} rows · ${num(F.length)} columns</p>${D.graph?'<p>Network columns · '+esc(D.headers[S.pair[0]])+' and '+esc(D.headers[S.pair[1]])+'</p>':''}`,D.user?act('delete','Remove dataset','trash','btn danger'):act('close','Done','','btn primary'));
}
const ops={eq:'is',neq:'is not',contains:'contains',gt:'>',lt:'<',ge:'≥',le:'≤',missing:'is missing',present:'is present'};
function filter(i){
 const opts=cols(),v=i??(F.find(f=>f.type==='categorical'&&f.unique<25)?.index??0);
 dialog('Filter dataset',`<p>Apply a condition to every view of ${esc(D.name)}.</p><div class="stack">${field('Column',sel('fc',opts,v,'Column'))}<div id="opArea"></div><div id="valArea"></div><div id="matches" role="status"></div></div>`,act('close','Cancel')+act('apply','Apply filter','','btn primary'));filterCol();
}
function filterCol(){
 const f=F[+$('#fc').value],k=['numeric','date'].includes(f.type);
 $('#opArea').innerHTML=field('Condition',sel('op',Object.entries(ops).filter(([t])=>k?t!=='contains':!['gt','ge','lt','le'].includes(t)),'eq','Condition'));filterValue();
}
function filterValue(){
 const f=F[+$('#fc').value],o=$('#op').value;
 $('#valArea').innerHTML=['missing','present'].includes(o)?'':field('Value',f.freq.length>0&&f.unique<=500&&['eq','neq'].includes(o)?sel('val',f.freq.map(([s])=>[s,s]),null,'Value'):`<input id="val" type="${f.type==='numeric'?'number':f.type==='date'?'date':'text'}" placeholder="Enter a value" step="any">`);countRows();
}
function filterRule(){
 const i=+$('#fc').value,op=$('#op').value,v=$('#val')?.value??'';
 return {i,op,v,title:[F[i].name,ops[op],v].join(' ')};
}
function countRows(){
 const r=filterRule(),bad=$('#val')&&!r.v.trim();
 $('#matches').textContent=bad?'Choose a value.':num(R.filter(row=>satisfies(row,r)).length)+' rows match';
 $('[data-a="apply"]').disabled=!!bad;
}
const addRule=r=>{S.rules.push(r);S.q='';recalc();render();};
function showImport(){
 dialog('Import data',`<div class="drop" id="drop">${icon('import',26)}<b>Drop a CSV, TSV or JSON file here</b>${act('pick','Choose file')}<input hidden type="file" id="file" accept=".csv,.tsv,.json,.txt"></div>
 <p>Or paste a table with headers or a JSON edge list.</p>
 <textarea id="paste" aria-label="Paste data" spellcheck="false" placeholder="source,target,weight&#10;A,B,3&#10;A,C,7"></textarea>
 <div id="verdict" role="status"></div><p class="note">Processed on this device. Up to 25,000 rows, 100 columns, 400,000 cells and 10 MB. Graph JSON imports links only.</p>`,act('close','Cancel')+act('load','Import data','import','btn primary'));
 const drop=$('#drop');drop.ondragover=e=>{e.preventDefault();drop.classList.add('drag')};drop.ondragleave=()=>drop.classList.remove('drag');drop.ondrop=e=>{e.preventDefault();drop.classList.remove('drag');ingest(e.dataTransfer.files[0])};
}
async function ingest(file){
 const feedback=$('#verdict'),btn=$('[data-a="load"]');if(!feedback||btn.disabled)return; btn.disabled=true;
 try{
 if(file?.size>10000000)throw Error('Files must be smaller than 10 MB.');
 const text=file?await file.text():$('#paste').value;
 if(!feedback.isConnected||!$('#modal').open)return;
 if(text.length>10000000)throw Error('Data exceeds the size limit.');
 const parsed=Engine.parse(text,file&&!/\.csv$/i.test(file.name)?file.name.split('.').pop():'auto');
 const fileName=file?.name||'pasted_data.'+parsed.format;let s=fileName.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ').trim()||'Imported data';
 let name=s,t=2;while(data.some(x=>x.name===name))name=s+' ('+(t++)+')';
 const d={...parsed,name,file:fileName,id:'user'+Date.now(),user:true};
 data.push(d);closeDialog();activate(d.id);const saved=await save(d);notify(num(d.rows.length)+' rows imported'+(saved?' · Saved locally':' · Available for this session only'));
 }catch(e){feedback.textContent=e.message;feedback.className='warning'}finally{btn.disabled=false}
}
function exportMenu(){
 const option=(action,title,desc,ic)=>act(action,'<span>'+title+'<small>'+desc+'</small></span>',ic,'option');
 dialog('Export',`<p>${num(R.length)} filtered rows in ${esc(D.name)}. Table search and sorting do not change exports.</p>${option('csv','Dataset · CSV','Current filters, original row order','table')}${option('profile','Column profiles · CSV','Types, counts and descriptive statistics','stats')}${F.length>1?option('edges','Edge list · CSV',esc(D.headers[S.pair[0]])+' / '+esc(D.headers[S.pair[1]])+' and frequency','network'):''}${$('#plot svg')?option('svg','Chart · SVG','Current plot and labels','charts'):''}`);
}
function exportFile(which){
 closeDialog();const file=D.name.replace(/[^\w.-]+/g,'_');
 if(which==='svg'){
  const el=$('#plot svg');if(!el)return;
  const svg=el.cloneNode(true);$('.pointer',svg)?.remove();const w=el.clientWidth,h=el.clientHeight;
  const title=view==='stats'?F[S.col].name+' · '+(F[S.col].type==='numeric'?'Distribution':'Top frequencies'):$('#plot').closest('.chart').querySelector('h2').textContent;const sub=$('#plot').closest('.chart').querySelector('.sub');
  const labels=sub?Array.from(sub.querySelectorAll('.legend span')):[];
  const label=sub?sub.textContent:'';
  const legendSvg=labels.length?labels.map((n,i)=>{const width=w/Math.min(labels.length,4),xx=16+(i%4)*width,yy=43+Math.floor(i/4)*19;return '<circle cx="'+xx+'" cy="'+yy+'" r="4" fill="'+n.querySelector('i').style.backgroundColor+'"/>'+tick(xx+9,yy+4,short(n.textContent,Math.floor((width-12)/7)),'start')}).join(''):tick(16,46,short(label,w/7),'start');
  const xml=`<svg xmlns="http://www.w3.org/2000/svg" width="${w+24}" height="${h+105}"><rect width="100%" height="100%" fill="white"/><text x="16" y="24" font-family="sans-serif" font-size="16">${esc(short(title,w/10))}</text>${legendSvg}<g transform="translate(12 75)">${svg.innerHTML}</g></svg>`;
  download(file+'.svg',xml,'image/svg+xml');return;
 }
 let headers=D.headers,rows=R;
 if(which==='profile'){headers=['name','type','count','unique','missing','invalid','mean','sd','min','q1','median','q3','max'];rows=F.map(f=>headers.map(k=>f[k]));}
 if(which==='edges'){headers=['source','target','frequency'];rows=graph().edges.map(e=>[e.source,e.target,e.count])}
 download(file+(which==='csv'?'':'_'+which)+'.csv',Engine.csv(headers,rows));
}

function search(){
 dialog('Search workspace','<label class="miniinput">'+icon('search')+'<input id="query" autofocus aria-label="Search" placeholder="Pages, datasets and columns"></label><div id="hits"></div>');results();
}
function results(){
 const q=$('#query').value.toLowerCase().trim(),choices=[...Object.keys(pages).map(k=>[pages[k],k,'go:'+k]),...data.map(d=>[d.name,datasetIcon(d),'ds:'+d.id]),...F.map(f=>[f.name,'columns','field:'+f.index])];
 $('#hits').innerHTML=choices.filter(([s])=>s.toLowerCase().includes(q)).map(([s,ic,a])=>act(a,esc(s),ic,'option')).join('')||empty('No results');
}
function settings(){
 dialog('Workspace settings',`<div class="stack">${field('Decimal places in statistics',sel('precision',[1,2,3,4,5,6],prefs.precision,'Decimal places'))}${field('Rows per page',sel('size',[10,15,25,50,100],prefs.size,'Rows per page'))}</div><p>Imported datasets stay in this browser when local storage is available. Filters, type overrides and chart choices last for this session. Export to keep a copy.</p><h3>Manage datasets</h3>${data.map(d=>act('manage:'+d.id,esc(d.name),datasetIcon(d),'option')).join('')}`,act('close','Done','','btn primary'));
}
function help(){
 dialog('Help & shortcuts',`<h3>Explore a dataset</h3><p>Select a column in Overview for descriptive statistics and type overrides. Choose a correlation cell to plot a pair. Filters carry across every view.</p><h3>Build a network</h3><p>Set source and target in Graph explorer. Select a node to see its neighbors and open the rows linking them. Use the arrow keys to move between visible nodes.</p><p>CSV and TSV files need a header row. JSON accepts records or a links or edges array. Standalone nodes and separate node attributes are omitted.</p><h3>Shortcuts</h3><p>⌘ K or Ctrl K · Search pages, datasets and columns<br>Esc · Close a dialog or mobile navigation</p><p class="note">Data stays on this device. Use Settings to manage imports.</p>`,act('close','Done','','btn primary'));
}
function setting(k,v){prefs[k]=+v;try{localStorage.setItem('reference-v1-prefs',JSON.stringify(prefs))}catch{}S.page=0;render()}
function typeChange(t){S.types[S.col]=t;recalc();render();}
function pairChange(index,val){
 const temp=S.pair[index];if(S.pair[1-index]===val)S.pair[1-index]=temp;S.pair[index]=val;S.selected=null;G=null;D.graph=true;render();
}
document.addEventListener('change',e=>{
 const {id,value:v}=e.target;
 if(['chart','period','bins','col','x','y','group','breakdown'].includes(id)){
 S[id]=['period','chart'].includes(id)?v:+v;render();$('#'+id)?.focus({preventScroll:true});return;
 }
 switch(id){
 case 'type':typeChange(v);break;
 case 'src':case 'dst':pairChange(id==='src'?0:1,+v);break;
 case 'labels':S.labels=e.target.checked;render();break;
 case 'fc':filterCol();break;case 'op':filterValue();break;case 'val':countRows();break;
 case 'file':if(e.target.files[0])ingest(e.target.files[0]);break;
 case 'precision':case 'size':setting(id,v);break;
 }
});
document.addEventListener('input',e=>{switch(e.target.id){
case 'q':S.q=e.target.value;S.page=0;grid();break;case 'nodeq':inspect();break;case 'query':results();break;case 'val':countRows();break;}});
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search()}
 if(e.key==='Escape')document.body.classList.remove('open');
 if(e.key==='Enter'&&e.target.id==='query')$('#hits button')?.click();
 if(e.key==='Enter'&&e.target.id==='val'&&e.target.tagName==='INPUT')$('[data-a="apply"]')?.click();
});
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal'){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog()}});
document.addEventListener('click',async e=>{
 const target=e.target.closest('[data-a]');if(!target)return;
 const [a,v,w]=target.dataset.a.split(':'),i=+v,k=+w;
 if(['ds','go','field','manage'].includes(a))closeDialog();
 switch(a){
 case 'menu':document.body.classList.toggle(matchMedia('(max-width: 900px)').matches?'open':'collapsed');break;
 case 'go':go(v);break;
 case 'ds':activate(v);break;
 case 'switch':showData();break;
 case 'stats':go('stats');break;
 case 'field':S.col=i;go('stats');break;
 case 'full':Object.assign(S,getMain());go('charts');break;
 case 'columnChart':S.x=S.col;S.chart=F[S.col].type==='numeric'?'hist':'bar';go('charts');break;
 case 'corr':S.x=i;S.y=k;S.chart='scatter';S.group=-1;go('charts');break;
 case 'infer':typeChange(S.base[S.col].type);break;
 case 'sort':S.asc=S.sort!==i||!S.asc;S.sort=i;S.page=0;grid();break;
 case 'prev':case 'next':S.page+=a==='prev'?-1:1;grid();break;
 case 'csv':case 'profile':case 'edges':case 'svg':exportFile(a);break;
 case 'export':exportMenu();break;
 case 'filter':filter();break;
 case 'apply':{const r=filterRule();closeDialog();addRule(r);break}
 case 'clear':S.rules=[];recalc();render();break;
 case 'drop':S.rules.splice(i,1);recalc();render();break;
 case 'freq':{const b=F[i].freq[k][0];addRule({i,op:'eq',v:b,title:F[i].name+' is '+b});window.scrollTo(0,0);break}
 case 'in':case 'out':graphView.zoom(a==='in'?1.33:1/1.33);break;
 case 'reset':graphView.reset();break;
 case 'node':case 'unselect':S.selected=a==='node'?graph().nodes[i].id:null;graphView.select(S.selected);$('#nodeq').value='';inspect();$('#nodeinfo').scrollTop=0;break;
 case 'incident':S.rules.push({node:true,pair:[...S.pair],v:S.selected,title:'Connected to '+S.selected});S.q='';recalc();go('table');break;
 case 'import':showImport();break;case 'pick':$('#file').click();break;case 'load':ingest();break;
 case 'info':info();break;case 'manage':activate(v);info();break;
 case 'delete':dialog('Remove dataset?',`<p>Remove ${esc(D.name)} and its rows from this browser? The original file will be unaffected.</p>`,act('close','Cancel')+act('confirm','Remove','trash','btn danger'));break;
 case 'confirm':{if(!D.user)return;const d=D;closeDialog();data.splice(data.indexOf(d),1);cache.delete(d.id);activate('flights');const removed=await save(d,true);notify(removed?'Dataset removed':'Removed for this session. Local storage unavailable.');break}
 case 'search':search();break;case 'settings':settings();break;case 'help':help();break;
 case 'close':closeDialog();break;
 }
});
activate('flights');
try{loadLocal()}catch{}
document.addEventListener('pointerdown',()=>initial=false,{once:true});

