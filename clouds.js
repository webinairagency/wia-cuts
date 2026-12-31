/* The whole comparison uses native document scrolling, including reverse scroll. */
(() => {
  const scene = document.getElementById('services')
  const get = selector => scene.querySelector(selector)
  const stage = get('.cloud-stage')
  const panel = get('.comparison')
  const buttons = Array.from(scene.querySelectorAll('.feature-index button'))
  const pairs = Array.from(scene.querySelectorAll('.style-content > div'))
  const flight = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 550px) and (min-width: 310px)')
  const backdrop = get('.daylight'), far = get('.cloud-far'), near = get('.cloud-near'), mist = get('.haze')
  const clamp = n => Math.max(0, Math.min(1, n))
  const curve = (a,b,x) => {
    const t = clamp((x-a)/(b-a))
    return t*t*(3-2*t)
  }

  // Both clips share a seven-second timeline. Only play the silent proxies in view.
  const twins=get('.twins'), clips=Array.from(get('.twins').querySelectorAll('video'))
  const together=get('#sync-play'), note=get('#preview-note')
  const noMotion=matchMedia('(prefers-reduced-motion:reduce)')
  const canAuto=()=>!noMotion.matches&&!navigator.connection?.saveData
  const mediaLabels={play:'Play both', pause:'Pause both',replay:'Replay both'}
  let visible=false,running=false,manual=false,loaded=false,timer=0,token=0,fail=false,finished=false
  together.hidden=false
  function label(key){
    together.querySelector('span').textContent=mediaLabels[key]
    together.querySelector('use').setAttribute('href',key==='pause'?'#pause':'#play')
  }
  function ensureMedia(){
    if(loaded)return
    loaded=true
    for(const clip of clips){
      clip.muted=true
      clip.src=clip.parentNode.dataset.cut+'-loop.mp4'
      clip.preload='auto'
    }
  }
  function pausePair(){
    token++
    clearTimeout(timer)
    running=false
    for(const clip of clips)clip.pause()
    label(finished?'replay':'play')
  }
  function canRun(){return !document.hidden && !document.querySelector('dialog[open]') && !fail}
  function startPair(cue=null){
    if(!canRun())return
    ensureMedia()
    if(finished && cue===null)cue=0
    finished=false
    const own=++token
    running=true
    label('pause')
    if(cue!==null){
      twins.style.setProperty('--playhead',String(cue/7))
      for(const v of clips)v.currentTime=cue
    }
    Promise.all(clips.map(v=>v.play())).catch(err=>{
      if(own!==token)return
      pausePair()
      if(err.name==='NotAllowedError')manual=true
    })
  }
  for(const clip of clips){
    clip.addEventListener('ended',()=>{finished=true;pausePair()})
    clip.addEventListener('error',()=>{
      fail=true;pausePair()
      together.hidden=true
      note.classList.remove('sr')
      note.textContent='Previews unavailable. Select a video to open the full player.'
    })
  }
  clips[0].addEventListener('timeupdate',()=>{
    const [a,b]=clips
    if(!running || b.readyState<2 || b.seeking || a.seeking)return
    if(Math.abs(a.currentTime-b.currentTime)>.11)b.currentTime=a.currentTime
    twins.style.setProperty('--playhead',String(clamp(a.currentTime/7)))
  })
  together.addEventListener('click',()=>{
    clearTimeout(timer)
    manual=true
    if(running)pausePair()
    else startPair()
  })
  function autoPair(){
    if(visible&&canAuto()&&canRun()&&!manual&&!finished&&!running)startPair()
  }
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting&&canAuto())ensureMedia()
    },{rootMargin:'360px 0px'}).observe(twins)
    new IntersectionObserver(([entry])=>{
      visible=entry.intersectionRatio>.72
      if(!visible)pausePair()
      else autoPair()
    },{threshold:[0,.73]}).observe(twins)
  }
  document.addEventListener('visibilitychange',()=>document.hidden?pausePair():autoPair())
  new MutationObserver(()=>{if(!canRun())pausePair(); else autoPair()})
    .observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']})
  noMotion.addEventListener('change',()=>noMotion.matches?pausePair():autoPair())
  // Jump to the part of the cut explained by a chapter once scrolling settles.
  function cueFeature(index){
    clearTimeout(timer)
    if(index>=5||manual||!canAuto()||!visible)return
    timer=setTimeout(()=>{
      if(visible&&!manual&&canAuto())startPair([0,1.93,3.12,.38,0][index])
    },260)
  }

  // Motion cues mirror the editing decision described in each chapter.
  function cueArt(look,premium) {
    const blue='#046ba9',aqua='#4db7ed',ink='#0a4772'
    const svg=(drawing)=>'<svg viewBox="0 0 192 54" fill="none" aria-hidden="true">'+drawing+'</svg>'
    if(look==='pacing'){
      const clips=premium?[[4,31],[38,14],[55,38],[96,17],[116,29],[148,40]]:[[4,55],[62,82],[147,41]]
      return svg(clips.map(([x,w],i)=>'<rect class="segment" x="'+x+'" width="'+w+'" y="17" height="20" rx="3" fill="'+[blue,aqua,ink][i%3]+'"/>').join('')+
        (premium?'<rect x="38" y="6" width="34" height="8" rx="2" fill="#34b8ef"/><rect x="100" y="6" width="61" height="8" rx="2" fill="#007fbe"/>':'')+
        '<rect x="4" y="40" width="184" height="6" rx="2" fill="#75caff"/><path class="scrub" d="M95 1h10v7l-4 3v41h-2V11l-4-3Z" fill="'+ink+'"/>')
    }
    if(look==='sound'){
      let bars=''
      for(let i=0;i<46;i++){
        const h=(.13+.72*Math.abs(Math.cos(i*.31)))*(.6+.4*Math.cos(i*5.4))*24
        const bar=(x,y,h,color)=>'<path class="bar" style="--del:'+i*7+'ms" d="M'+x+' '+(y-h)+'v'+2*h+'" stroke="'+color+'" stroke-width="2.8" stroke-linecap="round"/>'
        bars+=bar(6+i*4,premium?19:27,h*.8,blue)
        if(premium)bars+=bar(6+i*4,43,2+7*Math.pow(Math.sin(i/8),12),aqua)
      }
      return svg(bars)
    }
    if(look==='colour'){
      const swatches=premium?['#061729','#004574','#339aab','#f5b273','#df7137']:['#0a2039','#15476b','#3376a1','#7bb1d2','#c9e8fb']
      return svg(swatches.map((c,i)=>'<rect class="bar" x="'+(9+35*i)+'" y="9" width="31" height="36" rx="5" fill="'+c+'" style="--del:'+i*62+'ms"/>').join(''))
    }
    if(look==='graphics'){
      if(!premium)return '<span class="brand-sample"><img src="cloud.png" alt="">WIA CUTS</span>'
      return svg('<g stroke="'+blue+'" stroke-width="2"><path d="M36 17V5h15m90 0h15v12m0 20v12h-15m-90 0H36V37"/><circle cx="96" cy="27" r="21" fill="#a2ddfd"/><ellipse class="orbital" cx="96" cy="27" rx="42" ry="11" transform="rotate(-14 96 27)" pathLength="1"/></g>')
    }
    return '<span class="title-sample">a single <span>frame.</span></span>'
  }
  scene.querySelectorAll('.feature-pair').forEach(pair=>pair.querySelectorAll('.feature').forEach((item,i)=>{
    const art=document.createElement('div')
    art.className='cue-art'
    art.setAttribute('aria-hidden','true')
    art.innerHTML=cueArt(pair.dataset.look,i===1)
    item.prepend(art)
  }))

  let offscreen=false, active=-1, frame=0, enabled=false, height=0, step=0, last=0
  function select(index) {
    if(index===active)return
    if(enabled && active!==-1)cueFeature(index)
    active=index
    pairs.forEach((pair,i)=>{
      pair.classList.toggle('is-current',i===index)
      pair.setAttribute('aria-hidden',String(i!==index))
      buttons[i].setAttribute('aria-pressed',String(i===index))
    })
    scene.classList.toggle('overview',index===pairs.length-1)
  }

  function paint(){
    frame=0
    if(!enabled)return
    const top=scene.getBoundingClientRect().top
    const y=-top
    // Each cloud bank passes the viewer on a different plane.
    const approach=clamp(1+Math.min(y,last-y)/height)
    const progress=clamp(y/last)
    const entering=y<0
    const leaving=y>last
    const clear=curve(.52,.82,approach)
    const cover=curve(.02,.26,approach)
    const bloom=curve(.47,.79,approach)
    const dissolve=curve(.68,1,approach)
    const index=Math.max(0,Math.min(pairs.length-1,Math.floor(y/step+.5)))
    if(approach===0 && offscreen && active===index)return
    offscreen=approach===0
    select(index)
    const light=50+(leaving?1:-1)*50*(1-curve(.54,.99,approach))
    backdrop.style.maskPosition=mist.style.maskPosition='50% '+light+'%'
    panel.style.opacity=curve(.68,.95,approach)
    panel.style.transform='translate3d(0,'+((1-dissolve)*18)+'px,0)'
    scene.classList.toggle('in-cloud',approach<.71)
    backdrop.style.opacity=clear
    backdrop.style.transform='scale('+(1.12-.085*dissolve-.035*progress)+')'
    mist.style.opacity=bloom*(1-dissolve)*.69
    far.style.opacity=cover*(1-dissolve)
    near.style.opacity=cover*(1-dissolve)
    // On exit the two banks clear upwards, revealing the original dark section.
    if(entering||leaving){
      const dir=entering?1:-1
      const drift=1-curve(.06,.71,approach)
      far.style.transform='translate3d('+(7*drift-7)+'%,'+dir*(10*drift-7+15*dissolve)+'%,0) scale(-1,'+dir+')'
      near.style.transform='translate3d('+(-9*drift+5)+'%,'+dir*(4*drift+2+24*dissolve)+'%,0) scaleY('+dir+')'
    }
    panel.style.setProperty('--progress',String(clamp(y/(step*(pairs.length-1)))))
  }

  function schedule(){
    if(enabled&&!frame)frame=requestAnimationFrame(paint)
  }
  function measure(){
    offscreen=false
    enabled=flight.matches
    scene.classList.toggle('cinematic',enabled)
    // Use the compact, complete comparison on short screens or when zoomed.
    if(enabled && panel.scrollHeight>stage.clientHeight+2) {
      enabled=false
      scene.classList.remove('cinematic')
    }
    if(!enabled){
      scene.classList.remove('in-cloud')
      select(pairs.length-1)
      for (const layer of [panel,backdrop,near,far,mist])layer.removeAttribute('style')
      return
    }
    height=stage.offsetHeight
    last=scene.offsetHeight-height
    step=last/(pairs.length-.66)
    paint()
  }
  buttons.forEach((button,index)=>button.addEventListener('click',()=>{
    if(!enabled)return
    const offset=scene.getBoundingClientRect().top+window.scrollY+index*step
    // A direct selection should not flash through the intermediate features.
    window.scrollTo({top:offset,behavior:'instant'})
    paint()
  }))
  panel.addEventListener('focusin',event=>{
    if(enabled && event.target.matches(':focus-visible') && Math.abs(stage.getBoundingClientRect().top)>1){
      window.scrollTo({top:scene.getBoundingClientRect().top+window.scrollY+active*step,behavior:'instant'})
      paint()
    }
  })
  window.addEventListener('scroll',schedule,{passive:true})
  window.addEventListener('pageshow',measure)
  let width=window.innerWidth
  window.addEventListener('resize',()=>{
    if(width!==window.innerWidth || stage.offsetHeight!==height){
      width=window.innerWidth
      measure()
    }
  })
  flight.addEventListener('change',measure)
  measure()
  document.fonts.ready.then(measure)
})()
