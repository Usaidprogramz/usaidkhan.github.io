import {projects, modules, compareRoutes} from './projects.js'
import {discover, coverFor} from './github.js'

const $ = selector => document.querySelector(selector)
const node = (tag, cls='', text='') => {
  const el = document.createElement(tag)
  el.className = cls
  el.textContent = text
  return el
}
function icon(id) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg')
  const use = document.createElementNS(svg.namespaceURI,'use')
  use.setAttribute('href','#'+id)
  svg.setAttribute('aria-hidden',true)
  svg.append(use)
  return svg
}

function source(project, cls='') {
  const a = node('a', cls, 'View on GitHub')
  a.href = project.url
  a.setAttribute('aria-label','View on GitHub — '+project.title)
  a.prepend(icon('git'))
  return a
}
function tags(project) {
  const list = node('div','tags')
  list.append(...project.tools.map(tool=>node('span','',tool)))
  return list
}
function controls(label, options, onChange) {
  const row = node('div','choice')
  row.setAttribute('role','group')
  row.setAttribute('aria-label',label)
  options.forEach((option,i)=>{
    const button = node('button','',option)
    button.setAttribute('aria-pressed',i===0)
    button.onclick = () => {
      for(const b of row.children) b.setAttribute('aria-pressed', b===button)
      onChange(i)
    }
    row.append(button)
  })
  onChange(0)
  return row
}

function comparison(study) {
  const block = node('div','explore')
  const result = node('div')
  result.setAttribute('aria-live','polite')
  result.setAttribute('aria-atomic','true')
  if (study.sequences) {
    const menu = controls('Exercise',study.sequences.map(x=>x[0]),i=>{
      const sequence = node('ol','sequence')
      sequence.append(...study.sequences[i].slice(1).map(step=>node('li','',step)))
      result.replaceChildren(sequence)
    })
    block.append(menu,result)
    return block
  }
  const bars = node('div','bars')
  const chart = study.labels.map(label=>{
    const bar = node('div')
    const head = node('div','row spread'), value = node('strong')
    head.append(node('span','',label),value)
    const track = node('div','track'), fill = node('span')
    track.append(fill)
    bar.append(head,track)
    bars.append(bar)
    return {value,fill}
  })
  const gap = node('div','gap'), note = node('p','note')
  function setBars(values, max, format) {
    values.forEach((n,index)=>{
      chart[index].value.textContent = format(n)
      chart[index].fill.style.width = (100*n/max)+'%'
    })
  }
  result.append(bars)
  if (study.routes) {
    result.append(gap,note)
    const menu = controls('Route weighting',['Own schedules','Combined mix','Equal weights'],i=>{
      const calculation = compareRoutes(study,i)
      setBars(calculation.rates,100,n=>n.toFixed(2)+'%')
      gap.textContent = 'A ' + (calculation.gap>0 ? 'leads' : 'trails')+' by '+Math.abs(calculation.gap).toFixed(2)+' percentage points.'
      const describe = weights=>study.routes.map((r,k)=>r+' '+(weights[k]*100).toFixed(1)+'%').join(' · ')
      note.textContent = i ? 'Both airlines • '+describe(calculation.weights[0])
        : 'A • '+describe(calculation.weights[0])+'\nB • '+describe(calculation.weights[1])
      note.style.whiteSpace='pre-line'
    })
    block.append(menu,result)
  } else {
    const menu = controls('Compare results',study.comparisons.map(row=>row[0]),i=>{
      const [,a,b,max,unit] = study.comparisons[i]
      setBars([a,b],max,n=>(max===1 ? n.toFixed(3) : n.toLocaleString('en-US'))+unit)
    })
    block.append(menu,result)
  }
  return block
}

const dialog = $('#study')
let opener
function showStudy(project, trigger) {
  const {study} = project
  const body = $('#caseBody')
  const title = node('h2','',project.title)
  title.id='caseTitle'
  body.replaceChildren(node('div','eyebrow',study.label),title,node('p','',study.question),tags(project))
  const detail = (heading,copy)=>body.append(node('h3','',heading),node('p','',copy))
  detail('Data',study.data)
  detail('Approach',study.approach)
  body.append(node('h3','',study.routes ? 'Compare on-time arrivals' : study.sequences ? 'What counts as one rep?' : 'Compare results'),comparison(study))
  detail('Findings',study.finding)
  const [file,width,height,caption] = study.figure
  const figure = node('figure'), zoom = node('button')
  const img = new Image(width,height)
  img.src = 'assets/studies/'+file+'.png'
  img.alt = caption
  zoom.append(img)
  zoom.setAttribute('aria-label','Enlarge original figure')
  zoom.setAttribute('aria-pressed','false')
  zoom.onclick = ()=>{
    const expanded = figure.classList.toggle('expanded')
    zoom.setAttribute('aria-pressed',String(expanded))
    zoom.setAttribute('aria-label',expanded ? 'Fit original figure to screen' : 'Enlarge original figure')
  }
  figure.append(zoom,node('figcaption','',caption+' Select the image to change its size.'))
  body.append(figure)
  detail('Limitations and lessons',study.limits)
  body.append(source(project,'btn fill'))
  opener=trigger
  dialog.showModal()
  dialog.scrollTop=0
}
dialog.querySelector('.dialogHead button').onclick=()=>dialog.close()
dialog.addEventListener('close',()=>opener?.focus({preventScroll:true}))
dialog.addEventListener('click',event=>{
  if(event.target!==dialog) return
  const r=dialog.getBoundingClientRect()
  if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) dialog.close()
})
document.addEventListener('click',event=>{
  const trigger=event.target.closest('[data-study]')
  if(trigger) showStudy(projects.find(p=>p.id===trigger.dataset.study),trigger)
})

function illustration(project) {
  const wrap=node('div','cover')
  function fallback() {
    let seed=0
    for(const c of project.title) seed=(seed*31+c.charCodeAt(0))>>>0
    wrap.style.setProperty('--hue',155+seed%125)
    wrap.replaceChildren(node('div','placeholder',project.title))
  }
  const img = new Image(640,360)
  img.alt = project.alt
  img.decoding='async'
  img.loading='lazy'
  img.onerror=fallback
  if (project.cover) {
    img.src=project.cover
    wrap.append(img)
  } else {
    fallback()
    const observer = new IntersectionObserver(entries=>{
      if(!entries[0].isIntersecting) return
      observer.disconnect()
      coverFor(project).then(src=>{
        if(src){img.src=src;wrap.replaceChildren(img)}
      })
    },{rootMargin:'350px'})
    observer.observe(wrap)
  }
  return wrap
}

function card(project, featured=false) {
  const {title,summary,study} = project
  const article = node('article')
  const copy = node('div','copy'), links = node('div','links')
  copy.append(node('div','meta',study?.label || project.group),
    node(featured?'h3':'h4','',title),node('p','',summary))
  if(project.id==='management'){
    const panel=node('div','modules'), info=node('p')
    info.setAttribute('aria-live','polite')
    panel.append(controls('Choose module',Object.keys(modules),i=>info.textContent=Object.values(modules)[i]),info)
    copy.append(panel)
  }
  copy.append(tags(project))
  if(featured){
    const finding=node('div','finding')
    finding.append(node('strong','',study.metric),node('span','',study.result))
    copy.append(finding)
  }
  if(study){
    const read=node('button',featured?'btn':'textLink','Case study')
    read.setAttribute('aria-label','Case study — '+title)
    read.setAttribute('aria-haspopup','dialog')
    read.dataset.study=project.id
    read.append(icon('arrow'))
    links.append(read)
  }
  links.append(source(project))
  copy.append(links)
  article.append(illustration(project),copy)
  return article
}

export function initGallery(reveal) {
  const featured=projects.filter(p=>p.study)
  const archive=projects.filter(p=>!p.study)
  const gallery=$('#gallery'), search=$('.search input'), more=$('#showMore')
  const categories=['All','Data','AI & ML','C++','Web']
  const narrow=matchMedia('(max-width:760px)')
  const batch=()=>narrow.matches?4:6
  const cache=new Map()
  let selected='All', limit=batch(), collection=[...archive,...featured]
  for(const project of featured) $('#featured').append(card(project,true))
  reveal($('#featured').children)

  function render(reset=false, expand=false) {
    if(reset) limit=batch()
    const query=search.value.trim().toLowerCase()
    const matches=collection.filter(p=>{
      const text=[p.title,p.summary,p.group,p.url,...p.tools,p.study?.label,p.study?.finding,p.id==='management'?Object.keys(modules).join(' '):''].join(' ')
      return (selected==='All'||selected===p.group)&&text.toLowerCase().includes(query)
    })
    const total=matches.length
    const shown=matches.slice(0,limit)
    const oldCount=gallery.childElementCount
    const cards=shown.map(p=>{
      if(!cache.has(p))cache.set(p,card(p))
      return cache.get(p)
    })
    if(expand) gallery.append(...cards.slice(oldCount))
    else gallery.replaceChildren(...cards)
    reveal(cards.slice(expand?oldCount:0))
    const moduleIndex=Object.keys(modules).findIndex(x=>x.toLowerCase().includes(query))
    if(query&&moduleIndex>=0) gallery.querySelectorAll('.modules button')[moduleIndex]?.click()
    $('#count').textContent=(shown.length<total?shown.length+' of ':'')+total+(total===1?' project':' projects')
    $('#empty').hidden=!!total
    more.hidden=shown.length===total
    if(expand && cards[oldCount]){
      cards[oldCount].tabIndex=-1
      cards[oldCount].focus({preventScroll:true})
      cards[oldCount].scrollIntoView({block:'start'})
    }
  }
  function addCategory(name){
    const b=node('button','',name)
    b.setAttribute('aria-pressed',name===selected)
    if(name==='Other')b.dataset.auto='true'
    b.onclick=()=>{
      selected=name
      for(const button of $('#filters').children)button.setAttribute('aria-pressed',button===b)
      render(true)
    }
    $('#filters').append(b)
  }
  categories.forEach(addCategory)
  search.oninput=()=>render(true)
  more.onclick=()=>{limit+=batch();render(false,true)}
  $('#clear').onclick=()=>{search.value='';$('#filters button').click();search.focus()}
  narrow.addEventListener('change',()=>render(true))
  render()
  discover(items=>{
    if(items.some(p=>p.group==='Other')&&!$('#filters [data-auto]')) addCategory('Other')
    for(const key of cache.keys()) if(!projects.includes(key))cache.delete(key)
    collection=[...items,...archive,...featured]
    render()
  })
}
