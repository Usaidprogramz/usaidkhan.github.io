import {owner, base, projects} from './projects.js'
// Keep the original case studies and discover additional public work without a token.
const collections=new Map([[1333384371,'Data'],[1355808866,'Data'],[820869530,'C++']])
const original=new Set([1441079279,874333898,1185139546,1343081271])
const skip=/^(?:\..*|assets?|docs?|documentation|src|source|scripts?|notebooks?|examples?|tests?|images?|data|datasets?|shared|common|utils?|build|dist|node_modules|vendor|__pycache__|venv|models?|reports?|results?|outputs?|config|lib|include|public|resources?|templates?)$/i
async function list(path){
 const ctrl=new AbortController(), timer=setTimeout(()=>ctrl.abort(),15000)
 try{
  const r=await fetch('https://api.github.com/'+path,{credentials:'omit',signal:ctrl.signal})
  if(!r.ok)throw Error('GitHub unavailable')
  const items=await r.json()
  if(!Array.isArray(items))throw Error('Expected list')
  return items
 }finally{clearTimeout(timer)}
}
function classify(text,lang,fallback){
 if(/machine[- ]learning|\b(ai|ml|nlp|llm|tensorflow|pytorch|opencv|regression|classification|prediction|clustering)\b|computer vision|deep learning/i.test(text))return 'AI & ML'
 if(/\b(sql|data|analytics|analysis|dashboard|visualization|tableau|pandas|eda)\b|power[- ]?bi/i.test(text))return 'Data'
 if(fallback)return fallback
 if(lang==='C++')return 'C++'
 if(/^(HTML|CSS|PHP|JavaScript|TypeScript|Vue|Svelte)$/i.test(lang)||/\b(react|django|website|web|nextjs)\b/i.test(text))return 'Web'
 return lang==='Jupyter Notebook'?'Data':'Other'
}
function readSummary(markdown){
 const text=markdown.replace(/^\uFEFF/,'').replace(/\r/g,'').replace(/^---\n[\s\S]*?\n---\n/,'')
  .replace(/<!--[\s\S]*?-->/g,'').replace(/^\x60{3}[\s\S]*?^\x60{3}.*$/gm,'')
 const paragraph=text.split(/\n\s*\n/).map(block=>block.split('\n')
  .filter(line=>!/^(\s*$|\s*(?:#|!\[|\[!|<|\||>|---|===))/.test(line))
  .join(' ').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/[*_\x60]/g,'').replace(/\s+/g,' ').trim())
  .find(line=>line.length>=35 && !/^https?:/i.test(line))
 if(!paragraph)return ''
 if(paragraph.length<=200)return paragraph
 const short=paragraph.slice(0,200).match(/^.{40,}[.!?](?=\s)/)
 return short?short[0]:paragraph.slice(0,196).replace(/\s+\S*$/,'')+'…'
}
function techNames(values){
 const tags=new Map()
 for(const name of values.map(s=>s.trim())){
  const key=name.toLowerCase()
  if(/^[a-z][a-z0-9 .+#_-]{0,25}$/i.test(name)&&key!=='data-science-projects'&&!tags.has(key))tags.set(key,name)
  if(tags.size===4)break
 }
 return [...tags.values()]
}
function dependencies(text){
 const names=new Map([['numpy','NumPy'],['matplotlib','Matplotlib'],['scipy','SciPy'],['pandas','pandas'],['seaborn','Seaborn'],['plotly','Plotly'],['scikit-learn','scikit-learn'],['torch','PyTorch'],['xgboost','XGBoost'],['polars','Polars']])
 const libs=text.split(/\r?\n/).map(line=>line.match(/^\s*([a-z][\w.-]*)\s*(?===|~=|>=|<=|$)/i)?.[1]).filter(name=>name&&!/^(pytest|ruff|black|pip|setuptools|wheel)$/i.test(name))
 return techNames(['Python',...libs.map(name=>names.get(name.toLowerCase())||name)])
}
async function photo(src){
 const img=new Image()
 img.crossOrigin='anonymous'
 img.src=src
 await img.decode()
 return img
}
// Compare rendered pixels so renamed copies and resized versions are caught too.
function coverKey(img){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=24
 const ctx=canvas.getContext('2d')
 ctx.imageSmoothingQuality='high'
 ctx.drawImage(img,0,0,24,24)
 return ctx.getImageData(0,0,24,24).data
}
function sameCover(a,b){
 let difference=0
 for(let i=0;i<a.length;i++)difference+=Math.abs(a[i]-b[i])
 return difference/a.length<8
}

const raw = 'https://raw.githubusercontent.com/'+owner+'/'
const known = new Set(projects.map(p=>decodeURIComponent(p.url).toLowerCase().replace('/blob/','/tree/')))
async function readText(url) {
  const request=new AbortController()
  const timer=setTimeout(()=>request.abort(),8000)
  try{
    const response=await fetch(url,{credentials:'omit',signal:request.signal})
    if(!response.ok)throw Error('Source unavailable')
    return await response.text()
  }finally{clearTimeout(timer)}
}
async function entry(repo,folder) {
  const name=encodeURIComponent(repo.name)
  const branch=repo.default_branch.split('/').map(encodeURIComponent).join('/')
  const sub=folder?'/'+encodeURIComponent(folder):''
  const url=base+name+(folder?'/tree/'+branch+sub:'')
  const key=decodeURIComponent(url).toLowerCase()
  if(known.has(key)||[...known].some(k=>k.startsWith(key+'/')))return null
  const title=(folder||repo.name).replace(/[_-]+/g,' ').trim()
  const rawRoot=raw+name+'/'+branch+sub+'/'
  let summary=folder?'Part of my '+repo.name.replace(/[-_]/g,' ')+' collection.':repo.description||'Explore the project files on GitHub.'
  let tools=folder?[repo.name]:[repo.language,...(repo.topics||[]).slice(0,3)].filter(Boolean)
  if(folder&&repo.id===1333384371) {
    const md=await readText(rawRoot+'README.md').catch(()=>'')
    summary=readSummary(md)||summary
    const marker=md.match(/<!--\s*portfolio-tech:\s*([^\r\n<>]+?)\s*-->/i)
    tools=marker ? techNames(marker[1].split(',')) : []
    if(!tools.length) {
      const requirements=await readText(rawRoot+'requirements.txt').catch(()=>'')
      if(requirements)tools=dependencies(requirements)
    }
  }
  const group=classify([title,summary,...tools].join(' '),folder?'':repo.language,collections.get(repo.id))
  return {id:url,title,summary,group,tools,url,rawRoot,alt:title+' project illustration'}
}

const coverCache=new Map(), extras=[]
let reserved
export async function coverFor(p) {
  if(coverCache.has(p.url))return coverCache.get(p.url)
  for(const file of ['portfolio.webp','linkedin.png']){
    try{
      const url=p.rawRoot+file, image=await photo(url)
      const key=coverKey(image)
      // Compare existing thumbnails only when a new project actually has a cover.
      reserved ??= Promise.all(projects.map(p=>photo(p.cover).then(coverKey).catch(()=>null)))
      const originals=await reserved
      if(coverCache.has(p.url))return coverCache.get(p.url)
      if([...originals,...extras].some(other=>other&&sameCover(key,other)))continue
      extras.push(key)
      coverCache.set(p.url,url)
      return url
    }catch{ /* A text cover stays in place for new projects without artwork. */ }
  }
  return null
}

export function discover(update) {
  let busy=false, last=0, signature='[]'
  const notice=document.querySelector('#syncNote')
  const previous=new Map()
  async function refresh(){
    if(busy||document.hidden||Date.now()-last<600000)return
    busy=true
    last=Date.now()
    try{
      const repos=[]
      for(let page=1;;page++){
        const batch=await list('users/'+owner+'/repos?per_page=100&page='+page)
        repos.push(...batch)
        if(batch.length<100)break
      }
      const eligible=repos.filter(r=>r.owner?.login===owner && r.private===false && !r.fork &&
        !original.has(r.id) && r.name.toLowerCase()!==owner.toLowerCase()&&!r.topics?.includes('portfolio-hide'))
      let partial=false
      const groups=await Promise.all(eligible.sort((a,b)=>b.created_at.localeCompare(a.created_at)).map(async repo=>{
        if(!collections.has(repo.id))return [await entry(repo)]
        try{
          const root=await list('repos/'+owner+'/'+encodeURIComponent(repo.name)+'/contents')
          const paths=root.filter(f=>f.type==='dir'&&!skip.test(f.name))
          const items=await Promise.all(paths.map(f=>entry(repo,f.name)))
          previous.set(repo.id,items)
          return items
        }catch{partial=true;return previous.get(repo.id)||[]}
      }))
      const items=[...new Map(groups.flat().filter(Boolean).map(p=>[p.url,p])).values()]
      const key=JSON.stringify(items)
      if(key!==signature){signature=key;update(items)}
      notice.textContent=partial?'More on GitHub ↗':'Browse GitHub ↗'
    }catch{notice.textContent='Latest on GitHub ↗'}
    finally{busy=false}
  }
  document.addEventListener('visibilitychange',refresh)
  window.addEventListener('pageshow',refresh)
  setInterval(refresh,600000)
  refresh()
}

function parseCharts([stats,code]) {
  const parse=s=>new DOMParser().parseFromString(s,'image/svg+xml')
  const a=parse(stats), l=parse(code)
  const numbers=[...a.querySelectorAll('.num')].map(n=>Number(n.textContent.replaceAll(',','')))
  const period=a.querySelector('text[y="395"]')?.textContent
  const languages=[...l.querySelectorAll('circle')].map(c=>[c.nextElementSibling.textContent,c.nextElementSibling.nextElementSibling.textContent,c.getAttribute('fill')])
  if(numbers.length!==4||!numbers.every(Number.isFinite)||!period||!languages.length||!a.querySelector('.snake')||
    languages.some(([,v,c])=>!/^#[a-f0-9]{6}$/i.test(c)||!/^\d+\.\d%$/.test(v)))throw Error('Chart format')
  const chart=stats.replace('viewBox="0 0 1200 435"','viewBox="30 137 1140 213"').replace('width="1200" height="435"','width="1140" height="213"')
  return {chart,period,numbers,languages}
}

export function initStats(motion) {
  const $=s=>document.querySelector(s)
  const strip=$('.ghScroll'), snake=$('#snake')
  let moving=true, chart, seen=false, values=[], frame
  function draw(){
    if(!chart)return
    const playing=moving&&motion.enabled
    const svg=playing?chart:chart.replaceAll('prefers-reduced-motion:no-preference','max-width:0px')
    $('#calendar').src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
    snake.textContent=playing?'Pause snake':'Play snake'
    snake.hidden=!motion.enabled
  }
  snake.onclick=()=>{moving=!moving;draw()}
  function count(animate) {
    const cells=$('#metrics').querySelectorAll('b')
    cancelAnimationFrame(frame)
    const start=performance.now()
    function tick(now){
      const fraction=animate?Math.min(1,(now-start)/690):1
      cells.forEach((cell,i)=>cell.textContent=Math.round(values[i]*(1-(1-fraction)**3)).toLocaleString('en-US'))
      if(fraction<1) frame=requestAnimationFrame(tick)
    }
    tick(start)
  }
  motion.onChange(()=>{draw();count(false)})
  function render(data,saved) {
    chart=data.chart
    values=data.numbers
    $('#period').textContent=(saved?'Saved snapshot · ':'')+data.period
    $('#metrics').replaceChildren(...values.map((n,i)=>{
      const el=document.createElement('div'), b=document.createElement('b')
      el.append(b,['Contributions','Active days','Longest streak (days)','Most in one day'][i])
      return el
    }))
    count(false)
    $('#shares').replaceChildren()
    $('#langs').replaceChildren()
    for(const [label,value,color] of data.languages){
      const bar=document.createElement('span'), row=document.createElement('div'), b=document.createElement('b')
      bar.style.flex=parseFloat(value)
      bar.style.background=color
      row.style.setProperty('--code',color)
      b.textContent=value
      row.append(label,b)
      $('#shares').append(bar)
      $('#langs').append(row)
    }
    draw()
    strip.scrollLeft=strip.scrollWidth
  }
  const load=root=>Promise.all(['activity','languages'].map(n=>readText(root+n+'.svg'))).then(parseCharts)
  const watch=new IntersectionObserver(([e],observer)=>{
    if(!e.isIntersecting)return
    observer.disconnect()
    load(raw+owner+'/main/assets/').then(data=>render(data,false)).catch(async()=>{
      try{render(await load('assets/stats/'),true)}
      catch{$('#period').textContent='Activity unavailable. View the GitHub profile for recent work.';strip.hidden=true;$('.languages').hidden=true}
    }).finally(()=>{if(seen&&chart)count(motion.enabled)})
  },{rootMargin:'600px'})
  watch.observe($('#github'))
  new IntersectionObserver(([e],observer)=>{
    if(!e.isIntersecting)return
    seen=true
    if(chart)count(motion.enabled)
    observer.disconnect()
  }).observe($('#metrics'))
}
