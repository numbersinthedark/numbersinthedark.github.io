(()=>{
 const home=document.getElementById('landing')
 const header=document.querySelector('header')
 const link=home?'<a href="#author">About the Author</a>':'<a href="../../index.html">Home</a><a href="../../index.html#author">About the Author</a>'
 header.innerHTML=`<svg width="68" height="40" viewBox="0 0 68 40" aria-label="Branching circles"><g stroke="black" stroke-width="2.5" fill="white"><path d="M9 30L34 9 59 30" fill="none"/><circle cx="9" cy="30" r="8"/><circle cx="34" cy="9" r="6.75" stroke="none" fill="black"/><circle cx="59" cy="30" r="8"/></g></svg><nav>${link}<a href="https://patreon.com/NumbersintheDark">Patreon</a><a href="https://github.com/numbersinthedark/numbersinthedark.github.io">GitHub</a></nav>`
 document.querySelector('footer').innerHTML=`© Taylor Colburn<nav><button id="pause">Pause</button><button id="speed">1×</button><button id="reset">Reseed</button></nav>`
 if(!home)return
 function route(){
 const bio=location.hash==='#author', link=document.querySelector('header a')
 document.querySelector('#landing').hidden=bio
 document.querySelector('article').hidden=!bio
 link.href=bio?'#home':'#author'
 link.textContent=bio?'Home':'About the Author'
 document.title=(bio?'About the Author · ':'')+'Numbers In The Dark'
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',route)
route()

document.addEventListener('toggle',e=>{if(!e.target.matches('.entry'))return;let v=e.target.querySelector('video');if(v){if(e.target.open)v.play().catch(()=>{});else v.pause()}},true)
})()