const projects = [
  {id:'coffee', name:'Coffee & Sleep', author:'Khaled', category:'Podcast', kind:'podcast', time:'00:28', detail:'A conversation with Dr. Adam Bataineh, cut with Arabic captions and illustrated inserts.'},
  {id:'time', name:'The Value of Time', author:'Abhijit', category:'Motion collage', kind:'motion', time:'00:23', detail:'A countdown moves into a paper collage of clocks, figures and animated type.'},
  {id:'essentials', name:'Motion Essentials', author:'Vamsi', category:'Product animation', kind:'motion', time:'00:07', detail:'Layered notifications and a moving interface illustrate a product workflow.'},
  {id:'history', name:'Milestones', author:'Abhijit', category:'Mini documentary', kind:'short', time:'00:08', detail:'Photographs, pins and animated paper cutouts introduce a business profile.'},
  {id:'value', name:'True Value', author:'Vamsi', category:'Finance short', kind:'short', time:'00:04', detail:'A banknote, coins and a lantern carry a short visual metaphor about value.'},
  {id:'typography', name:'Great Offers', author:'Vamsi', category:'Kinetic typography', kind:'motion short', time:'00:08', detail:'Words and image strips trade places in a vertical typography study.'}
]
const reel = {id:'reel', name:'WIA Cuts Showreel', detail:'A selection of podcast cuts, vertical edits and motion design from our editors’ portfolios.'}
const find = s => document.querySelector(s)
const menu = find('.menu'), nav = find('#nav')
function toggleNav(open) {
  menu.setAttribute('aria-expanded',String(open))
  menu.setAttribute('aria-label',open ? 'Close menu' : 'Open menu')
  nav.classList.toggle('open',open)
}
menu.onclick = () => {
  const opening = !nav.classList.contains('open')
  toggleNav(opening)
  if(opening) nav.querySelector('a').focus({preventScroll:true})
}
document.addEventListener('click', e=>{if (!menu.contains(e.target)) toggleNav(false)})
document.addEventListener('keydown', e=>{
  if(e.key === 'Escape' && nav.classList.contains('open')) {toggleNav(false);menu.focus()}
})
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))toggleNav(false)})
const gallery = find('.projects')
projects.forEach(project=>{
  const card = document.createElement('button')
  card.className='project'
  card.dataset.id=project.id
  card.dataset.kind=project.kind
  card.setAttribute('aria-label','Play '+project.name+' — '+project.category)
  card.innerHTML='<span class="thumb"><img src="'+project.id+'.webp" alt=""><span class="mini"><svg aria-hidden="true"><use href="#play"/></svg></span><span class="duration">'+project.time+'</span></span><strong>'+project.name+'</strong><span class="cat">'+project.category+'</span>'
  gallery.append(card)
})
const motion=window.matchMedia('(prefers-reduced-motion: no-preference)')
const ease='cubic-bezier(.21,.8,.24,1)'
const effects=new WeakMap()
function enter(el,delay=0,duration=510){
  if(!motion.matches || !el.animate || el.matches(':focus-within'))return
  effects.get(el)?.cancel()
  const anim=el.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],
    {duration,delay,easing:ease,fill:'backwards'})
  effects.set(el,anim)
}
const filters = document.querySelectorAll('.filters button')
filters.forEach(b=>b.onclick=()=>{
  if(b.getAttribute('aria-pressed')==='true')return
  filters.forEach(item=>item.setAttribute('aria-pressed',String(item===b)))
  let n=0
  for(const card of gallery.children){
    card.hidden=b.dataset.kind!=='all'&&!card.dataset.kind.split(' ').includes(b.dataset.kind)
    if(!card.hidden){enter(card,n*30,330); n++}
  }
  find('#count').textContent='Showing '+n+(n===1?' video':' videos')
})
const player=find('.player'), video=find('.player video'), errorText=find('.error')
const sound=find('#sound')
function syncSound() {
  const quiet=video.muted||video.volume===0
  sound.classList.toggle('quiet',quiet)
  sound.querySelector('span').textContent=quiet?'Unmute':'Mute'
  sound.setAttribute('aria-label', quiet?'Unmute sound':'Mute sound')
}
sound.onclick=()=>{
  if(video.volume===0){video.volume=1;video.muted=false}
  else video.muted=!video.muted
  syncSound()
}
video.addEventListener('volumechange',syncSound)
video.addEventListener('playing',()=>{errorText.hidden=true})
document.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{
  find('.cut-switch').hidden=true; player.classList.remove('demo')
  const item=b.dataset.id==='reel'?reel:projects.find(p=>p.id===b.dataset.id)
  find('#videoTitle').textContent=item.name
  find('#credit').textContent=item.author?item.category+' · From '+item.author+'’s portfolio':'Featuring work from Khaled, Abhijit and Vamsi'
  find('#description').textContent=item.detail
  video.setAttribute('aria-label',item.name)
  errorText.textContent='This preview couldn’t load. Check your connection and reopen the video.'
  errorText.hidden=true
  video.classList.toggle('wide-video', ['reel','time','essentials'].includes(item.id))
  player.showModal()
  video.src=item.id+'-sound.mp4'
  video.muted=false
  if(video.volume===0)video.volume=1
  syncSound()
  video.play().catch(err=>{
    if(!player.open||err.name==='AbortError')return
    if(err.name==='NotAllowedError')errorText.textContent='Tap Play in the video controls to start with sound.'
    errorText.hidden=false
  })
})
video.addEventListener('error',()=>{if(player.open)errorText.hidden=false})
player.onclose=()=>{video.pause();video.removeAttribute('src');video.load()}
document.querySelectorAll('dialog').forEach(d=>{
  d.querySelector('.dismiss').onclick=()=>d.close()
  d.addEventListener('click',e=>{
    if(e.target!==d)return
    const rect=d.getBoundingClientRect()
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)d.close()
  })
})
document.querySelectorAll('[data-talk]').forEach(b=>b.onclick=()=>find('.contact').showModal())
find('form').onsubmit=e=>{
  e.preventDefault()
  const data=new FormData(e.target)
  const message=encodeURIComponent('Hi WIA Cuts,\n\nI’d like a quote for the following project.\nVideo type: '+data.get('type')+'\nQuantity: '+data.get('quantity')+'\n\n'+data.get('brief').trim()+'\n\nCould you confirm pricing and availability?')
  if(e.submitter?.value==='mail') location.href='mailto:webinair.agency@gmail.com?subject=WIA%20Cuts%20project%20enquiry&body='+message
  else window.open('https://wa.me/916380604946?text='+message,'_blank','noopener,noreferrer')
}

// One accessible player for both versions. A switch preserves playhead, pause and volume.
// Hold the outgoing frame while the alternate media seeks to the current time.
const coverFrame=find('#hold-frame')
let freezeId=0
function uncover(){
  ++freezeId
  coverFrame.getAnimations?.().forEach(a=>a.cancel())
  coverFrame.hidden=true
}
function holdEdit(){
  const id=++freezeId
  if(video.readyState>=2 && video.videoWidth && coverFrame.hidden){
    coverFrame.width=video.videoWidth
    coverFrame.height=video.videoHeight
    coverFrame.getContext('2d')?.drawImage(video,0,0)
    coverFrame.hidden=false
  }
  const reveal=()=>{
    if(id!==freezeId || coverFrame.hidden)return
    if(!motion.matches||!coverFrame.animate){uncover();return}
    const blend=coverFrame.animate([{opacity:1},{opacity:0}],{duration:155,easing:'ease-in-out'})
    blend.onfinish=()=>{if(id===freezeId)uncover()}
  }
  video.addEventListener('loadeddata',()=>{
    if(id!==freezeId)return
    const ready=()=>requestAnimationFrame(()=>requestAnimationFrame(reveal))
    if(video.seeking)video.addEventListener('seeked',ready,{once:true})
    else ready()
  },{once:true})
  setTimeout(()=>{if(id===freezeId)uncover()},2400)
}
video.addEventListener('error',uncover)
player.addEventListener('close',uncover)

const switcher=find('.cut-switch')
const editInfo={
  standard:'Straight cuts, steady subtitles and a clear voice over each shot.',
  premium:'A faster opening, moving type, warm highlights and sound effects.'
}
function playEdit(key,changing=false){
  const start=changing && !video.ended ? video.currentTime : 0
  const paused=changing && video.paused && !video.ended && errorText.hidden
  const type=key==='standard'?'Standard':'Premium'
  const title='A Single Frame'
  const mute=changing && video.muted
  find('#videoTitle').textContent=title
  find('#credit').textContent='WIA Cuts · Edit comparison · 00:07'
  find('#description').textContent=editInfo[key]
  switcher.hidden=false
  for(const b of switcher.children)b.setAttribute('aria-pressed',String(b.dataset.version===key))
  video.setAttribute('aria-label',title+' — '+type+' edit')
  video.classList.add('wide-video')
  player.classList.add('demo')
  errorText.textContent='This preview couldn’t load. Check your connection and reopen the video.'
  errorText.hidden=true
  if(!player.open)player.showModal()
  if(changing)holdEdit()
  video.preload='auto'
  video.src=key+'.mp4'
  video.muted=mute
  if(start>0)video.currentTime=start
  if(!changing && video.volume===0)video.volume=1
  syncSound()
  if(!paused)video.play().catch(err=>{
    if(!player.open||err.name==='AbortError')return
    if(err.name==='NotAllowedError')errorText.textContent='Tap Play in the video controls to start with sound.'
    errorText.hidden=false
  })
}
document.querySelectorAll('[data-cut]').forEach(b=>b.onclick=()=>playEdit(b.dataset.cut))
switcher.querySelectorAll('button').forEach(b=>b.onclick=()=>{
  if(b.getAttribute('aria-pressed')!=='true')playEdit(b.dataset.version,true)
})
// Preview just the focused card. No gallery videos download on touch or data-saving devices.
const hover = matchMedia('(hover:hover) and (pointer:fine)')
let teaser
function resetTeaser(){
  if(!teaser)return
  teaser.pause()
  teaser.removeAttribute('src')
  teaser.load()
  teaser.remove()
  teaser=null
}
for(const card of gallery.children){
  let delay
  const leave=()=>{clearTimeout(delay);if(card.contains(teaser))resetTeaser()}
  const play=()=>{
    clearTimeout(delay)
    if(!motion.matches || !hover.matches || navigator.connection?.saveData)return
    delay=setTimeout(()=>{
      if(document.querySelector('dialog[open]') || card.hidden || document.hidden)return
      resetTeaser()
      const media=document.createElement('video')
      teaser=media
      media.muted=true
      media.playsInline=true
      media.setAttribute('aria-hidden','true')
      media.disablePictureInPicture=true
      media.onplaying=()=>media.classList.add('playing')
      media.ontimeupdate=()=>{if(media.currentTime>=4.3)leave()}
      media.onended=leave
      card.querySelector('.thumb').append(media)
      media.src=card.dataset.id+'-sound.mp4'
      media.play().catch(()=>{if(teaser===media)leave()})
    },240)
  }
  card.addEventListener('pointerenter',play)
  card.addEventListener('pointerleave',leave)
  card.addEventListener('focus',()=>{if(card.matches(':focus-visible'))play()})
  card.addEventListener('blur',leave)
  card.addEventListener('click',leave)
}
document.addEventListener('visibilitychange',resetTeaser)
motion.addEventListener('change',resetTeaser)
