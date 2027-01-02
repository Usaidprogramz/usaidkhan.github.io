import {initGallery} from './gallery.js'
import {initStats} from './github.js'
const $=s=>document.querySelector(s)
const all=s=>[...document.querySelectorAll(s)]
const compact=matchMedia('(max-width:900px)')
const preference=matchMedia('(prefers-reduced-motion: reduce)')
let paused=false
const handlers=[]
const motion={
  get enabled(){return !paused && !preference.matches},
  onChange(fn){handlers.push(fn)}
}
function playback(button, playing, label){
  const text=(playing?'Pause ':'Play ')+label
  button.setAttribute('aria-label',text)
  button.title=text
  button.querySelector('use').setAttribute('href',playing?'#pause':'#play')
}
function updateMotion(){
  document.documentElement.classList.toggle('paused',!motion.enabled)
  $('#motion').hidden=preference.matches
  playback($('#motion'),motion.enabled,'motion')
  if(!motion.enabled)document.getAnimations().forEach(a=>{if(!a.animationName)a.cancel()})
  handlers.forEach(fn=>fn())
}
preference.addEventListener('change',updateMotion)
$('#motion').onclick=()=>{paused=!paused;updateMotion()}
updateMotion()

const stagger=new WeakMap()
const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    if(!isIntersecting)continue
    observer.unobserve(target)
    if(motion.enabled)target.animate([{opacity:.15,transform:'translateY(16px)'},{opacity:1,transform:'none'}],
      {duration:440,delay:stagger.get(target)||0,easing:'cubic-bezier(.2,.7,.25,1)',fill:'backwards'})
  }
},{threshold:.03})
function reveal(elements) {
  Array.from(elements).forEach((el,i)=>{
    stagger.set(el,el.matches('article')?(i%3)*60:0)
    observer.observe(el)
  })
}

function initNavigation(){
  const toggle=$('#menuToggle')
  function menu(open){
    toggle.setAttribute('aria-expanded',String(open))
    toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation')
    toggle.querySelector('path').setAttribute('d',open?'M5 5l14 14M5 19 19 5':'M3 8h18M3 16h18')
  }
  const isOpen=()=>toggle.getAttribute('aria-expanded')==='true'
  toggle.onclick=()=>menu(!isOpen())
  document.addEventListener('click',e=>{if(isOpen()&&!toggle.contains(e.target))menu(false)})
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&isOpen()){menu(false);toggle.focus()}
  })
  $('nav').addEventListener('focusout',e=>{
    if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))menu(false)
  })
  compact.addEventListener('change',()=>menu(false))
  const links=all('#sections a,.talk').map(a=>[a,$(a.hash)])
  let scheduled=false,current
  function paint(){
    scheduled=false
    const max=Math.max(1,document.documentElement.scrollHeight-innerHeight)
    const progress=Math.min(1,Math.max(0,scrollY/max))
    const threshold=Math.min(205,innerHeight*.35)
    let active
    for(const [link,section] of links){
      if(progress<=.999 && section.getBoundingClientRect().top>threshold)break
      active=link
    }
    if(active!==current){
      current?.removeAttribute('aria-current')
      active?.setAttribute('aria-current','location')
      current=active
    }
    $('.progress').style.transform='scaleX('+progress+')'
  }
  function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(paint)}}
  addEventListener('scroll',schedule,{passive:true})
  new ResizeObserver(schedule).observe(document.body)
  paint()
}

// Keep the existing dot wave behind the mobile portrait. Stop drawing off screen.
function initHero(){
  const canvas=$('.artwork canvas'), ctx=canvas.getContext('2d')
  if(!ctx)return
  const art=$('.artwork')
  let w=0,h=0,time=0,last=0,frame,visible=false,mouseX=-500,mouseY=-500
  function draw(){
    const mobile=innerWidth<=760, base=h*(mobile?.81:.78)
    ctx.clearRect(0,0,w,h)
    for(let j=0;j<26;j++){
      ctx.fillStyle=j%5?'#64fff4':'#9b9eff'
      for(let x=mobile?0:w*.2;x<w;x+=mobile?5:7){
        const u=x/w, f=j/26
        let y=base+h*(.11*Math.sin(u*7+time+f*2)+.064*Math.cos(u*12-time*.7+f)+.22*f-.075)
        const d=(x-mouseX)**2+(y-mouseY)**2
        if(d<14400)y-=14*(1-d/14400)**2
        ctx.globalAlpha=(mobile?.68:Math.min(1,u*u*1.85))*(.26+.56*Math.sin(f*3.14)**2)
        const r=.8+1.35*Math.sin(j*74+x*65)**8
        ctx.fillRect(x,y,r,r)
      }
    }
    for(let i=1;i<125;i++){
      const x=(.5+.5*Math.sin(i*89))*w, y=(.5+.47*Math.cos(i*133))*h+7*Math.sin(time+i)
      if(!mobile&&x<w*.48 || Math.abs(x-w*(mobile?.5:.73))<(mobile?h*.29:w*.13)&&y<base-32)continue
      ctx.globalAlpha=.46+.37*Math.sin(i+time)
      ctx.fillStyle='#77faff'
      ctx.fillRect(x,y,2,2)
      if((mouseX-x)**2+(mouseY-y)**2<11000){
        ctx.strokeStyle='#6ff5ff55';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(mouseX,mouseY);ctx.stroke()
      }
    }
  }
  function loop(now){
    if(now-last>33){last=now;time+=.014;draw()}
    frame=requestAnimationFrame(loop)
  }
  function reset(){
    mouseX=mouseY=-500
    art.style.removeProperty('--dx')
    art.style.removeProperty('--dy')
  }
  function play(){
    cancelAnimationFrame(frame)
    const running=visible&&motion.enabled&&!document.hidden
    $('.orbit').style.animationPlayState=running?'running':'paused'
    if(running)frame=requestAnimationFrame(loop)
    else reset()
  }
  new ResizeObserver(()=>{
    w=canvas.clientWidth;h=canvas.clientHeight
    const scale=Math.min(2,devicePixelRatio)
    canvas.width=w*scale;canvas.height=h*scale
    ctx.scale(scale,scale)
    draw()
  }).observe(canvas)
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;play()}).observe(art)
  document.addEventListener('visibilitychange',play)
  motion.onChange(play)
  art.addEventListener('pointermove',e=>{
    if(!motion.enabled||e.pointerType!=='mouse'||compact.matches)return
    const b=canvas.getBoundingClientRect()
    mouseX=e.clientX-b.left;mouseY=e.clientY-b.top
    art.style.setProperty('--dx',((mouseX/w)-.73)*16+'px')
    art.style.setProperty('--dy',((mouseY/h)-.5)*10+'px')
  })
  art.addEventListener('pointerleave',reset)
}

function initSkills(){
  const groups=[
    ['Programming','Python|SQL|C++','airline','Airline Route Mix','M8 6l-6 6 6 6m8-12 6 6-6 6m-3-15-2 18'],
    ['Data analysis','pandas|NumPy|Excel|Statistics|Web scraping','segments','Segmentation','M3 5h18v14H3zM3 10h18M3 15h18M10 5v14'],
    ['Visualization','Power BI|Tableau|Matplotlib|Seaborn|Data storytelling','airline','Route comparison','M4 21v-8h4v8zm6 0V7h4v14zm6 0V3h4v18z'],
    ['Machine learning & AI','scikit-learn|Feature engineering|Classification|Regression|Computer vision|OpenCV','fraud','Model comparison','M12 6a2 2 0 1 0 0-4 2 2 0 1 0 0 4M4 21a2 2 0 1 0 0-4 2 2 0 1 0 0 4M20 21a2 2 0 1 0 0-4 2 2 0 1 0 0 4M12 6v6H4v5m8-5h8v5'],
    ['Tools','Git|GitHub|Jupyter Notebook|Google Sheets|Report automation','fitvision','FitVision-AI','M6 7a2 2 0 1 0 0-4 2 2 0 1 0 0 4M6 21a2 2 0 1 0 0-4 2 2 0 1 0 0 4M18 7a2 2 0 1 0 0-4 2 2 0 1 0 0 4M6 7v10M18 7q0 7-12 7']
  ]
  for(const [name,skills,id,project,path] of groups){
    const row=document.createElement('div')
    row.className='skillRow'
    row.innerHTML=`<h3><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>${name}</h3>
      <div class="tags">${skills.split('|').map(s=>'<span>'+s+'</span>').join('')}</div>
      <button class="textLink" data-study="${id}" aria-haspopup="dialog">${project} <svg aria-hidden="true"><use href="#arrow"/></svg></button>`
    $('#skillsList').append(row)
  }
}

// Wipe the dark lettering in with the light fill. The real label stays
// readable throughout the transition and is the only accessible name.
function initButtonEffects(){
  for(const button of all('.btn:not(.fill), .controls .round')){
    const face=document.createElement('span')
    face.className='sweep'
    face.setAttribute('aria-hidden','true')
    const caption=button.textContent.trim()
    if(caption)face.dataset.caption=caption
    const icon=button.querySelector('svg')
    if(icon){
      if(button.firstChild===icon)face.classList.add('iconFirst')
      face.append(icon.cloneNode(true))
    }
    button.append(face)
  }
}

// A single pointer listener also covers cards added by search and Show more.
// Keep the hit area still and update the highlight at most once per frame.
function initHighlights(){
  const fine=matchMedia('(hover:hover) and (pointer:fine)')
  let target,x,y,frame
  function paint(){
    frame=null
    if(!target?.isConnected || !motion.enabled)return
    const rect=target.getBoundingClientRect()
    target.style.setProperty('--spot', (x-rect.left)+'px '+(y-rect.top)+'px')
  }
  document.addEventListener('pointermove',event=>{
    if(event.pointerType!=='mouse' || !fine.matches || !motion.enabled)return
    target=event.target.closest('article, .panel')
    if(!target)return
    x=event.clientX
    y=event.clientY
    if(!frame)frame=requestAnimationFrame(paint)
  },{passive:true})
}

// Preserve the three original published quotes.
const testimonials = [
  [
    "Working with Usaid has been a pleasure — his clarity, attention to detail, and ability to turn messy data into clear insights make him a reliable go-to for analysis…",
    "Umar Khan",
    "Data Analyst"
  ],
  [
    "Usaid's structured approach to data, clear communication, and strong analytical skills brought real clarity to our reporting. Would gladly work with him again…",
    "Muhammad Arsalan",
    "ML Engineer"
  ],
  [
    "Usaid streamlined our reporting workflow, saving hours every week. His calm, skill, and reliability under pressure make him a standout data analyst on any team…",
    "Hamdan Ahmad",
    "Project Manager"
  ]
]
function initReviews(){
  const panel=$('.panel'), stack=$('#quotes'), steps=$('#steps'), control=$('#auto')
  const ring=control.querySelector('circle'), study=$('#study')
  const duration=9500
  let current=0, auto=true, visible=false, timer, progress, press=null

  testimonials.forEach(([quote,name],i)=>{
    const text=document.createElement('blockquote')
    text.textContent=quote
    stack.append(text)
    const key=document.createElement('button')
    key.setAttribute('aria-label','Show testimonial from '+name)
    key.setAttribute('aria-controls','quotes')
    key.onclick=()=>move(i-current)
    steps.append(key)
  })

  // Only the playback button changes the visitor's autoplay choice. Never
  // advance behind a dialog, in a background tab or during a press/swipe.
  function canPlay(){
    return auto && motion.enabled && visible && !document.hidden && !study.open && !press
  }
  function stopClock(){
    clearTimeout(timer)
    progress?.cancel()
  }
  function schedule(){
    stopClock()
    control.hidden=!motion.enabled
    playback(control,auto && motion.enabled,'testimonials')
    if(!canPlay())return
    progress=ring.animate([{strokeDashoffset:'100'},{strokeDashoffset:'0'}],duration)
    timer=setTimeout(()=>{
      if(canPlay())move(1,false)
    },duration)
  }
  function move(delta,manual=true){
    current=(current+delta+testimonials.length)%testimonials.length
    const [,name,role]=testimonials[current]
    stack.setAttribute('aria-live',manual?'polite':'off')
    $('#author').textContent=name
    $('#role').textContent=role
    $('#initial').textContent=name.split(' ').map(w=>w[0]).join('')
    $('#counter').textContent=String(current+1).padStart(2,'0')+' / '+String(testimonials.length).padStart(2,'0')
    Array.from(stack.children).forEach((el,i)=>{
      el.setAttribute('aria-hidden',i!==current)
      steps.children[i].setAttribute('aria-current',i===current)
    })
    if(delta && motion.enabled){
      for(const el of [stack.children[current],$('.person')]){
        el.getAnimations().forEach(a=>a.cancel())
        el.animate([{opacity:.2,transform:'translateX('+Math.sign(delta)*14+'px)'},{opacity:1,transform:'none'}],
          {duration:320,easing:'cubic-bezier(.2,.75,.25,1)'})
      }
    }
    // Manual navigation starts a fresh reading interval even at the end of a slide.
    schedule()
  }
  $('#prev').onclick=()=>move(-1)
  $('#next').onclick=()=>move(1)
  control.onclick=()=>{auto=!auto;schedule()}
  panel.onkeydown=e=>{
    if(e.altKey || e.ctrlKey || e.metaKey)return
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault()
      if(!e.repeat)move(e.key==='ArrowRight'?1:-1)
    }else if(e.key==='Enter' && e.repeat)e.preventDefault()
  }

  panel.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0)return
    press={id:e.pointerId,x:e.clientX,y:e.clientY,swipe:e.pointerType==='touch' && !e.target.closest('button')}
    stopClock()
  }
  function release(e){
    if(!press || e.pointerId!==press.id)return
    const {x,y,swipe}=press
    press=null
    const dx=x-e.clientX, dy=y-e.clientY
    if(e.type==='pointerup' && swipe && Math.abs(dx)>45 && Math.abs(dx)>1.3*Math.abs(dy)){
      move(Math.sign(dx))
    }else schedule()
  }
  // A release outside the card must not strand its timer.
  window.addEventListener('pointerup',release,true)
  window.addEventListener('pointercancel',release,true)
  window.addEventListener('blur',()=>{if(press){press=null;schedule()}})
  new IntersectionObserver(([entry])=>{
    const inView=entry.isIntersecting && entry.intersectionRatio>=.25
    if(visible!==inView){visible=inView;schedule()}
  },{threshold:.25}).observe(panel)
  new MutationObserver(schedule).observe(study,{attributeFilter:['open']})
  document.addEventListener('visibilitychange',()=>{press=null;schedule()})
  motion.onChange(schedule)
  move(0,false)
}

function initContact(){
  const email=$('#email'), status=$('#feedback')
  $('#year').textContent=new Date().getFullYear()
  let timer
  $('#copy').onclick=async()=>{
    const address=email.getAttribute('href').slice(7)
    clearTimeout(timer)
    try{
      await navigator.clipboard.writeText(address)
      status.textContent='Email address copied.'
    }catch{
      const range=document.createRange()
      range.selectNodeContents(email.firstChild)
      const selection=window.getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      status.textContent=document.execCommand('copy')?'Email address copied.':'Address selected. Use Copy to save it.'
    }
    timer=setTimeout(()=>status.textContent='',4000)
  }
}
initNavigation()
initHero()
initGallery(reveal)
initButtonEffects()
initHighlights()
initSkills()
initStats(motion)
initReviews()
initContact()
reveal(all('section h2,.timeline>div,.skillRow,.bio,.degree'))

