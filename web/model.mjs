export const clean=s=>s.replace(/_/g,' ').replace(/\s+/g,' ').trim()
export const fold=s=>s.normalize('NFKD').toLowerCase().replace(/\p{Mark}/gu,'').replace(/[^\p{Letter}\p{Number}]+/gu,' ').trim()
export const catalogue=rows=>rows.map(([id,raw,date])=>({id,name:clean(raw)||id,text:fold(raw),date,year:date.slice(0,4)}))
export function compare(items,a,b){
 const one=fold(a),two=fold(b)
 const years=new Map(), hits=[]
 let A=0,B=0
 for(const item of items){
  if(!years.has(item.year))years.set(item.year,{year:item.year,total:0,a:0,b:0})
  const bin=years.get(item.year)
  bin.total++
  const left=!!one&&item.text.includes(one),right=!!two&&item.text.includes(two)
  if(left){A++;bin.a++}
  if(right){B++;bin.b++}
  if(left||right)hits.push({item,left,right})
 }
 return {A,B,both:A+B-hits.length,hits,bins:[...years.values()].sort((x,y)=>x.year-y.year)}
}
export function filter(hits,side,year){
 return hits.filter(h=>(!year||h.item.year===year)&&(side==='all'||(side==='a'&&h.left)||(side==='b'&&h.right)||(side==='both'&&h.left&&h.right))).map(h=>h.item)
}
export function read(hash,years,defaults=['Team Fortress','Half Life']){
 const p=new URLSearchParams(hash.replace(/^#/,'')),y=p.get('year')
 return {a:(p.get('a')??defaults[0]).trim().slice(0,70),b:(p.get('b')??defaults[1]).trim().slice(0,70),
         year:years.has(y)?y:'',side:['a','b','both'].includes(p.get('side'))?p.get('side'):'all'}
}
export const archive=id=>'https://archive.org/details/'+encodeURIComponent(id)
export function csv(rows){
 const cell=s=>'"'+(/^[\s]*[=+@-]/.test(s)?"'":"")+s.replace(/"/g,'""')+'"'
 return [['title','archive_publication','identifier','archive_record'],...rows.map(r=>[r.name,r.date,r.id,archive(r.id)])].map(r=>r.map(cell).join(',')).join('\r\n')
}
