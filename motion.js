// An interruptible identity reveal. The logo lands on the real header link.
(() => {
  const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
  const root=document.documentElement, stage=$('#opener'), headerMark=$('header .logo'), signature=$('.signature')
  const hero=$('.hero'), scene=$('.scene'), cursor=$('.ruler i'), stars=$('.stars')
  let opening=!!root.classList.contains('opening'), finishTimer, dockTimer
  const openingEffects=[]
  const animate=(el,keyframes,options)=>{
    if(!motion.matches||!el.animate)return
    const anim=el.animate(keyframes,options)
    openingEffects.push(anim)
    return anim
  }
  const rnd=n=>(Math.sin(n*83.392)*13187.527%1+1)%1
  for(let i=0;i<75;i++){
    const star=document.createElement('i'),width=(rnd(i+73)*1.65+.6).toFixed(2)+'px'
    Object.assign(star.style,{left:rnd(i+11)*99+'%',top:rnd(i+152)*72+'%',width,height:width,opacity:rnd(i+450)*.6+.4})
    stars.append(star)
  }
  function enterHero(){
    if(!motion.matches||scrollY>10)return
    const els=all('.intro .eyebrow,.intro h1 span,.intro h1 em,.intro p,.intro-actions')
    els.forEach((el,i)=>animate(el,[
      {opacity:0,transform:'translateY('+(i===1||i===2?27:13)+'px)'},
      {opacity:1,transform:'none'}],{duration:640,delay:i*68,easing:ease,fill:'backwards'}))
    animate(scene,[{scale:'1.085'},{scale:'1'}],{duration:1750,easing:ease})
    animate(cursor,[{translate:'-55vw'},{translate:'0'}],{duration:1140,easing:ease})
  }
  function finish(){
    clearTimeout(dockTimer);clearTimeout(finishTimer)
    opening=false
    root.classList.remove('opening')
    stage.hidden=true
    for(const a of stage.getAnimations?.({subtree:true})||[])a.cancel()
  }
  function interrupt(){
    if(opening)finish()
    for(const a of openingEffects.splice(0))a.cancel()
  }
  function dock(){
    if(!opening||!motion.matches||scrollY>5)return finish()
    const first=signature.getBoundingClientRect(),last=headerMark.getBoundingClientRect()
    const scale=last.width/first.width
    const x=last.left-first.left,y=last.top-first.top+(last.height-first.height*scale)/2
    enterHero()
    animate($('.open-sky'),[{opacity:1},{opacity:0}],{duration:560,easing:'ease-in-out',fill:'forwards'})
    animate(signature,[
      {transform:'translate3d(0,0,0) scale(1)',opacity:1},
      {transform:'translate3d('+x+'px,'+y+'px,0) scale('+scale+')',opacity:1}
    ],{duration:630,easing:'cubic-bezier(.71,.01,.22,1)',fill:'forwards'})
    animate($('#skip-intro'),[{opacity:1},{opacity:0}],{duration:130,fill:'forwards'})
    finishTimer=setTimeout(finish,635)
  }
  function start(){
    interrupt()
    if(!motion.matches||!stage.animate||scrollY>5)return
    opening=true;root.classList.add('opening');stage.hidden=false
    dockTimer=setTimeout(dock,1190)
  }
  if(opening && stage.animate && scrollY<6)dockTimer=setTimeout(dock,1190)
  else finish()
  for(const name of ['wheel','touchmove','keydown','resize','hashchange','pagehide']){
    window.addEventListener(name,()=>{if(opening)interrupt()},{passive:true})
  }
  document.addEventListener('pointerdown',e=>{if(!opening && openingEffects.length && e.target.closest('a,button'))interrupt()})
  $('#skip-intro').onclick=interrupt
  stage.addEventListener('click',interrupt)
  headerMark.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||scrollY>5||!motion.matches||!stage.animate)return
    e.preventDefault()
    start()
  })
  motion.addEventListener('change',interrupt)

  // Precise scroll movement for the scene, timeline, process and end frame.
  const progress=(x,start,end)=>Math.max(0,Math.min(1,(x-start)/(end-start)))
  const steps=all('.steps article'),track=$('.tracks'),end=$('footer')
  const moon=$('.moon'),astronaut=$('.astronaut')
  const pointer=matchMedia('(hover:hover) and (pointer:fine)')
  function drift(x,y){
    moon.style.translate=(-5*x)+'px '+(-3*y)+'px'
    astronaut.style.translate=(10*x)+'px '+(6*y)+'px'
  }
  hero.addEventListener('pointermove',e=>{
    if(!motion.matches||!pointer.matches||e.pointerType==='touch')return
    const rect=hero.getBoundingClientRect()
    drift(2*(e.clientX-rect.left)/rect.width-1,2*(e.clientY-rect.top)/rect.height-1)
  },{passive:true})
  hero.addEventListener('pointerleave',()=>drift(0,0))
  const inView=new Set()
  let frame=0
  function tick(){
    frame=0
    if(!motion.matches)return
    const vh=innerHeight
    const reads=[]
    inView.forEach(el=>reads.push([el,el.getBoundingClientRect()]))
    for(const [el,r] of reads){
      if(el===hero){
        const travel=progress(-r.top,0,r.height)
        // The moon recedes behind the foreground as the viewer passes the astronaut.
        moon.style.transform='translate3d('+(-travel*1.6)+'%,'+(travel*r.height*.33)+'px,0) scale('+(1.018+travel*.1)+')'
        astronaut.style.transform='translate3d('+(travel*1.25)+'%,'+(travel*r.height*.042)+'px,0) scale('+(1+travel*.055)+')'
        stars.style.transform='translate3d(0,'+travel*23+'%,0)'
        cursor.style.transform='translate3d('+(67+travel*32)+'vw,0,0)'
      }else if(el===track){
        const p=progress(r.top,vh*.94,-r.height*.4)
        el.querySelector('i').style.transform='translateX('+(-97+p*94)+'%)'
      }else if(el===end){
        end.style.backgroundPosition='0 0,0 0,center '+(39+22*progress(r.top,vh,vh-r.height))+'%'
      }else{
        const i=innerWidth>820?steps.indexOf(el):0
        el.style.setProperty('--draw',progress(r.top,vh*(.95-i*.08),vh*(.71-i*.08)))
      }
    }
  }
  const paint=()=>{if(!frame&&inView.size&&motion.matches)frame=requestAnimationFrame(tick)}
  window.addEventListener('scroll',()=>{
    if(opening&&scrollY>5)interrupt()
    paint()
  },{passive:true})
  window.addEventListener('resize',paint)
  if(!('IntersectionObserver' in window))return
  const parts=new IntersectionObserver(list=>{
    for(const {isIntersecting,target} of list)isIntersecting?inView.add(target):inView.delete(target)
    paint()
  },{rootMargin:'120px 0px'})
  ;[hero,track,...steps,end].forEach(n=>parts.observe(n))
  const entrances=new IntersectionObserver(items=>{
    let order=0
    for(const {target:el,isIntersecting,boundingClientRect:r} of items){
      if(!isIntersecting)continue
      entrances.unobserve(el)
      if(!motion.matches||r.top<0||el.matches(':focus-within')||!el.animate)continue
      const offset=Math.min(order++,4)*53
      if(el.matches('.project')){
        const thumb=el.querySelector('.thumb')
        effects.set(thumb,thumb.animate([{clipPath:'inset(0 0 47% 0 round 12px)',transform:'translateY(16px)',opacity:.14},
          {clipPath:'inset(0 0 0 0 round 12px)',transform:'none',opacity:1}],{duration:650,delay:offset,easing:ease,fill:'backwards'}))
        enter(el.querySelector('strong'),offset+70)
        enter(el.querySelector('.cat'),offset+90)
      }else if(el.matches('.ig-profile')){
        el.querySelectorAll('img').forEach((picture,i)=>enter(picture,i*73,670))
        enter(el.querySelector('.ig-caption'),180)
      }else enter(el,offset,575)
    }
  },{rootMargin:'0px 0px -4% 0px'})
  const targets=all('.work-heading,.project,.service-lead,.chapters article,.process .eyebrow,.process h2,.steps article,footer h2,footer .reach,.ig-profile,footer .base')
  targets.forEach(el=>{if(el.getBoundingClientRect().top>innerHeight*.87)entrances.observe(el)})
  motion.addEventListener('change',()=>{
    if(motion.matches){paint();return}
    for(const el of [scene,astronaut,moon,stars,cursor,track.querySelector('i'),end,...steps])el.removeAttribute('style')
    for(const el of all('body *'))effects.get(el)?.cancel()
  })
})()
