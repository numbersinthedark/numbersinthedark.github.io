// Numbers In The Dark. Only public routes and fixed interaction labels.
(()=>{
  if(location.origin!=='https://numbersinthedark.github.io'||window.top!==window.self)return
  const site='numbers-in-the-dark'
  if(!site)return
  const endpoint='https://'+site+'.goatcounter.com/count'
  const tracker=document.createElement('script')
  window.goatcounter={no_onload:true,endpoint}
  tracker.src='/count-v2.js'
  tracker.integrity='sha384-BVtYiYOQtyrztK7WmwQC3op1w1spd0/O3dIq8N/mZf3f8FcbxiwCXvMp8Uruqn4j'
  tracker.referrerPolicy='no-referrer'
  tracker.dataset.goatcounter=endpoint
  const pending=[]
  function count(hit){
    if(typeof window.goatcounter.count==='function')window.goatcounter.count(hit)
    else if(pending.length<64)pending.push(hit)
  }
  tracker.onload=()=>{for(const hit of pending.splice(0))count(hit)}
  document.head.append(tracker)
  const landing=document.getElementById('landing')
  const article=landing?null:document.querySelector('article')
  let path='',seen=new Set(),seconds=0,lastActive=Date.now()
  function readCampaign(search){
    const params=new URLSearchParams(search)
    const tag=name=>{
      const value=params.get(name)||''
      return /^[a-zA-Z0-9][a-zA-Z0-9 _-]{0,63}$/.test(value)?value:''
    }
    const name=tag('utm_campaign')||tag('campaign')
    if(!name)return ''
    const source=tag('utm_source')||tag('source')||tag('src')||tag('ref')
    const clean=new URLSearchParams({utm_campaign:name})
    if(source)clean.set('utm_source',source)
    return '?'+clean.toString()
  }
  function page(){
    const next=landing?(location.hash==='#author'?'/about/':'/'):location.pathname.replace(/index\.html$/,'')
    if(path===next)return
    let referrer=path
    if(!referrer&&document.referrer){
      try{referrer=new URL(document.referrer).origin}catch{}
    }
    const campaignTags=path?'':readCampaign(location.search)
    path=next
    seen.clear()
    count({path,title:document.title,referrer,campaignTags})
  }
  page()
  window.addEventListener('hashchange',page)
  function event(label){
    if(seen.has(label))return
    seen.add(label)
    count({event:true,path:path+' · '+label,title:label,referrer:path})
  }
  document.addEventListener('toggle',e=>{
    const el=e.target
    if(!el.open||!el.matches('details'))return
    if(el.matches('.entry'))event('Expand '+el.querySelector('a[href*="posts/"]').pathname.replace(/index\.html$/,''))
    else if(article)event('Deep dive '+(Array.from(article.querySelectorAll('details')).indexOf(el)+1))
  },true)
  document.addEventListener('click',e=>{
    const link=e.target.closest('a,button')
    if(!link)return
    if(link.matches('[data-subscribe]'))event('Subscribe click')
    if(link.hostname==='patreon.com')event('Patreon click')
    if(link.hostname==='github.com')event('GitHub click')
    if(link.pathname?.toLowerCase().endsWith('.pdf'))event('PDF click')
  },true)
  if(!article)return
  article.querySelectorAll('video').forEach((video,i)=>{
    video.addEventListener('playing',()=>event('Video '+(i+1)+' started'))
    video.addEventListener('ended',()=>event('Video '+(i+1)+' ended'))
  })
  let scheduled=false
  function activity(){lastActive=Date.now()}
  for(const type of ['pointerdown','keydown','touchstart','wheel'])window.addEventListener(type,activity,{passive:true})
  window.addEventListener('scroll',()=>{
    activity()
    if(scheduled||document.readyState!=='complete')return
    scheduled=true
    requestAnimationFrame(()=>{
      scheduled=false
      const {top,height}=article.getBoundingClientRect()
      if(height<=innerHeight||document.hidden)return
      for(const p of [25,50,75,100])if(innerHeight-top+2>=height*p/100)event('Reached '+p+'%')
    })
  },{passive:true})
  setInterval(()=>{
    if(document.hidden||!document.hasFocus()||Date.now()-lastActive>60000)return
    seconds++
    if([30,120,300].includes(seconds))event('Active '+seconds+'s')
  },1000)
})()
