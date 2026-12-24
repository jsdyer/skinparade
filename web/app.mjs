import {archive,catalogue,compare,csv,filter,read} from './model.mjs'
const $=id=>document.getElementById(id)
const num=n=>n.toLocaleString('en-CA')
function el(tag,text='',cls=''){
 const node=document.createElement(tag)
 node.textContent=text
 node.className=cls
 return node
}
function button(text,fn,cls=''){
 const b=el('button',text,cls)
 b.type='button'
 b.onclick=fn
 return b
}
async function start(){
 const res=await fetch('./data/skins.json')
 if(!res.ok)throw Error('Index unavailable')
 const {rows,palettes}=await res.json(),items=catalogue(rows)
 const years=new Set(rows.map(r=>r[2].slice(0,4)))
 const {mixes:sets,playlistLimit:limit,pageSize:step,sample:initial}=await (await fetch('./data/settings.json')).json()
 $('limit').textContent=num(limit)
 $('size').textContent=num(items.length)+' '
 $('sampleCount').textContent=Object.keys(palettes).length
 const saved=new Map(),samples=items.filter(i=>Object.hasOwn(palettes,i.id))
 let state,results,shown,page=0
 function updateURL(){
  const p=new URLSearchParams({a:state.a,b:state.b})
  if(state.year)p.set('year',state.year)
  if(state.side!=='all')p.set('side',state.side)
  $('share').href='#'+p
  history.replaceState(null,'','#'+p)
 }
 function select(row){
  if(saved.has(row.id))saved.delete(row.id)
  else if(saved.size<limit)saved.set(row.id,row)
  renderList()
  renderPlaylist()
  sample()
 }
 function action(row){
  const has=saved.has(row.id)
  const b=button(has?'− Remove':'+ Playlist',()=>select(row))
  b.disabled=!has&&saved.size>=limit
  b.setAttribute('aria-label',b.textContent+' · '+row.name)
  return b
 }
 function record(row,index){
  const link=el('a',row.name+' ↗')
  link.href=archive(row.id)
  link.target='_blank'
  link.rel='noreferrer'
  const entry=el('div','','entry')
  entry.append(el('small',String(index+1).padStart(2,'0')),link,el('time',row.date),action(row))
  return entry
 }
 function renderPlaylist(){
  $('saved').replaceChildren(...[...saved.values()].map(record))
  $('count').textContent='('+saved.size+')'
  $('export').disabled=!saved.size
 }
 function renderList(){
  const start=page*step
  $('total').textContent=num(shown.length)+' records · '+(state.year||'All years')
  $('list').replaceChildren(...shown.slice(start,start+step).map((row,i)=>record(row,start+i)))
  if(!shown.length)$('list').append(el('p','No titles in this selection. Try fewer words, another channel or all years.'))
  $('paging').hidden=shown.length<=step
  $('page').textContent=(page+1)+' / '+num(Math.ceil(shown.length/step))
  $('prev').disabled=!page
  $('next').disabled=start+step>=shown.length
  $('shuffle').disabled=shown.length<2
 }
 function refresh(){
  page=0
  shown=filter(results.hits,state.side,state.year)
  $('random').hidden=true
  if($('sort').value==='shuffle')$('sort').value='title'
  const sort=$('sort').value
  if(sort!=='title')shown.sort((x,y)=>x.date.localeCompare(y.date)*(sort==='old'?1:-1))
  for(const b of $('tabs').children)b.setAttribute('aria-pressed',state.side===b.dataset.side)
  renderList()
  updateURL()
 }
 function highlight(){
  for(const bar of $('chart').children)bar.setAttribute('aria-pressed',bar.dataset.year===state.year)
  const bin=results.bins.find(r=>r.year===state.year)
  $('caption').textContent=bin?bin.year+' · A '+num(bin.a)+' / B '+num(bin.b)+' · '+num(bin.total)+' entries archived':'Select a year to see its records below.'
  $('reset').disabled=!bin
  refresh()
 }
 function draw(){
  $('a').value=state.a
  $('b').value=state.b
  results=compare(items,state.a,state.b)
  const {A,B,both,bins}=results
  $('ac').textContent=num(A)
  $('bc').textContent=num(B)
  $('status').textContent=num(results.hits.length)+' unique records · '+num(both)+' in both'
  const max=Math.max(1,...bins.flatMap(y=>[y.a,y.b]))
  $('chart').replaceChildren(...bins.map(bin=>{
   const b=button('',()=>{state.year=state.year===bin.year?'':bin.year;highlight()},'column')
   b.dataset.year=bin.year
   b.title=bin.year+' · A '+num(bin.a)+' / B '+num(bin.b)
   b.setAttribute('aria-label',b.title)
   const bars=el('span','','bars')
   for(const k of ['a','b']){
    const band=el('i','',k)
    band.style.height=bin[k]?(bin[k]*100/max)+'%':'0'
    if(bin[k])band.style.minHeight='2px'
    bars.append(band)
   }
   b.append(el('span',num(bin.a),'left'),el('span',num(bin.b),'right'),bars,el('span',bin.year))
   return b
  }))
  for(const b of $('presets').children)b.setAttribute('aria-pressed',b.dataset.a===state.a&&b.dataset.b===state.b)
  highlight()
 }
 function sample(){
  const row=samples.find(i=>i.id===$('sample').value),palette=palettes[row.id]
  const sum=palette.reduce((s,p)=>s+p[1],0)
  $('original').href=archive(row.id)
  $('original').target='_blank'
  $('original').rel='noreferrer'
  const a=action(row)
  a.id='pick'
  $('pick').replaceWith(a)
  $('paint').replaceChildren(...palette.map(([hex,n])=>{
   const title=hex.toUpperCase()+' · '+(n*100/sum).toFixed(1)+'% of pixels'
   const b=button('',()=>{$('pigment').textContent=title})
   b.title=title
   b.style.backgroundColor=hex
   b.style.flexGrow=n
   b.setAttribute('aria-label',title)
   return b
  }))
  $('pigment').textContent='Top colour '+$('paint').firstChild.title
 }
 for(const [a,b] of sets){
  const preset=button(a+' / '+b,()=>{state={a,b,year:'',side:'all'};draw()})
  preset.dataset.a=a
  preset.dataset.b=b
  $('presets').append(preset)
 }
 for(const [k,v] of Object.entries({all:'Either',a:'Channel A',b:'Channel B',both:'In both'})){
  const t=button(v,()=>{state.side=k;refresh()})
  t.dataset.side=k
  $('tabs').append(t)
 }
 for(const row of samples)$('sample').add(new Option(row.name,row.id))
 $('sample').value=initial
 $('sample').onchange=sample
 $('compare').onsubmit=e=>{
  e.preventDefault()
  state={a:$('a').value.trim(),b:$('b').value.trim(),year:'',side:'all'}
  draw()
 }
 $('sort').onchange=refresh
 $('reset').onclick=()=>{state.year='';highlight()}
 $('shuffle').onclick=()=>{
  for(let i=shown.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[shown[i],shown[j]]=[shown[j],shown[i]]
  }
  page=0
  $('random').hidden=false
  $('sort').value='shuffle'
  renderList()
 }
 for(const [k,d] of [['prev',-1],['next',1]])$(k).onclick=()=>{page+=d;renderList();$('records').scrollIntoView()}
 $('export').onclick=()=>{
  const link=el('a')
  link.download='skin-parade.csv'
  link.href=URL.createObjectURL(new Blob([csv([...saved.values()])],{type:'text/csv;charset=utf-8'}))
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),2500)
 }
 const hash=()=>{
  if(state&&!new URLSearchParams(location.hash.slice(1)).has('a'))return
  state=read(location.hash,years,sets[0])
  draw()
 }
 addEventListener('hashchange',hash)
 sample()
 renderPlaylist()
 hash()
}
start().catch(e=>{$('status').textContent='Could not open this edition. Reload to try again.';console.error(e)})
