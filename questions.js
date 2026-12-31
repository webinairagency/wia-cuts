// The native details list is the source for both ways of reading the FAQ.
(() => {
  const faq=document.querySelector('#faq')
  const el=s=>faq.querySelector(s)
  const stage=el('.faq-stage'),inner=el('.faq-inner'),horizon=el('.horizon')
  const source=el('.faq-source'),pairs=el('.faq-pairs'),controls=el('.faq-controls')
  const list=document.getElementById('question-list'),all=el('.faq-all')
  const track=el('.faq-track'),count=el('.faq-count b'),prev=el('.faq-prev'),next=el('.faq-next')
  const cinematic=matchMedia('(prefers-reduced-motion:no-preference) and (min-height:510px)')
  if(!CSS.supports('height:100svh')||!list.showModal)return
  const number=n=>String(n).padStart(2,'0')
  const items=Array.from(source.querySelectorAll('details'))
  const slides=items.map(item=>{
    const pair=document.createElement('div'),question=document.createElement('h3')
    question.append(...Array.from(item.querySelector('summary').childNodes,n=>n.cloneNode(true)))
    pair.className='faq-pair'
    pair.setAttribute('aria-hidden','true')
    pair.append(question,item.querySelector('p').cloneNode(true))
    pairs.append(pair)
    track.append(document.createElement('i'))
    return pair
  })
  const last=slides.length-1
  el('.faq-total').textContent=number(slides.length)
  faq.style.setProperty('--distance',((last+.38)*.56*100).toFixed(2)+'svh')
  let active=-1,step=1,height=0,width=0,enabled=false,frame=0
  function select(index){
    if(index===active)return
    const previous=active
    active=index
    slides.forEach((slide,i)=>{
      const current=i===index
      // Keep unfinished entrances running under the group fade when scrolling fast.
      if(i===previous){
        slide.classList.add('departing')
        setTimeout(()=>slide.classList.remove('departing'),150)
      }
      slide.classList.toggle('is-current',current)
      slide.setAttribute('aria-hidden',String(!current))
      track.children[i].classList.toggle('lit',i<=index)
    })
    prev.setAttribute('aria-disabled',String(index===0))
    next.setAttribute('aria-disabled',String(index===last))
    count.textContent=number(index+1)
  }
  function update(){
    frame=0
    if(!enabled)return
    const y=-faq.getBoundingClientRect().top
    if(y < -height*.58 || y > step*(last+.38)+height*.97)return
    const progress=Math.min(1,Math.max(0,y/(last*step)))
    horizon.style.transform='translate3d(0,'+(-.6-3.7*progress)+'%,0) scale('+(1.06+.036*progress)+')'
    select(Math.min(last,Math.max(0,Math.floor(y/step+.5))))
  }
  function schedule(){
    if(enabled&&!frame)frame=requestAnimationFrame(update)
  }
  function measure(){
    width=innerWidth
    enabled=cinematic.matches
    // Check every slide with the current font size. Never clip text at high zoom.
    if(enabled){
      if(source.parentElement!==list)list.append(source)
      all.hidden=pairs.hidden=controls.hidden=false
      faq.classList.add('in-orbit')
      const text=[controls,...pairs.querySelectorAll('h3,p')]
      if(inner.scrollHeight>stage.offsetHeight+1||text.some(node=>node.scrollWidth>node.clientWidth+1))enabled=false
    }
    if(!enabled){
      if(list.open)list.close()
      if(source.parentElement!==inner)inner.append(source)
      all.hidden=pairs.hidden=controls.hidden=true
      faq.classList.remove('in-orbit')
      horizon.style.removeProperty('transform')
      return
    }
    height=stage.offsetHeight
    step=(faq.offsetHeight-height)/(last+.38)
    update()
  }
  function go(index){
    if(!enabled||index<0||index>last)return
    const top=faq.getBoundingClientRect().top+scrollY+step*index
    window.scrollTo({top,behavior:'instant'})
    update()
  }
  prev.onclick=()=>go(active-1)
  next.onclick=()=>go(active+1)
  all.onclick=()=>{
    items.forEach((item,i)=>item.open=(i===Math.max(0,active)))
    list.showModal()
    list.scrollTop=0
    const current=items[Math.max(0,active)]
    if(current.getBoundingClientRect().bottom>list.getBoundingClientRect().bottom)
      list.scrollTop=current.offsetTop-list.querySelector('.dialog-heading').offsetHeight
  }
  stage.addEventListener('keydown',e=>{
    if(!enabled||e.altKey||e.ctrlKey||e.metaKey)return
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault()
      go(active+(e.key==='ArrowRight'?1:-1))
    }
  })
  window.addEventListener('scroll',schedule,{passive:true})
  window.addEventListener('pageshow',measure)
  window.addEventListener('resize',()=>{
    if(width!==innerWidth||!enabled||height!==stage.offsetHeight)measure()
  })
  cinematic.addEventListener('change',measure)
  measure()
  document.fonts.ready.then(measure)
})()
