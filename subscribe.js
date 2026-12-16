(()=>{
 const username='numbersinthedark'
 const nav=document.querySelector('header nav')
 if(!nav||document.querySelector('[data-subscribe]'))return
 const toggle=document.createElement('button')
 toggle.textContent='Subscribe'
 toggle.dataset.subscribe=''
 toggle.setAttribute('aria-haspopup','dialog')
 const panel=document.createElement('dialog')
 panel.id='subscribe-panel'
 panel.setAttribute('aria-labelledby','sub-title')
 const feed='https://numbersinthedark.github.io/feed.xml'
 panel.innerHTML=`<button aria-label="Close" class="dismiss">×</button>
 <h2 id="sub-title">Numbers In The Dark</h2>
 ${username?`<p>Get an email whenever I publish a new essay.</p>
 <form method="post" action="https://buttondown.com/api/emails/embed-subscribe/${username}">
 <label for="sub-address">Email address</label>
 <input type="email" name="email" id="sub-address" autocomplete="email" required>
 <button type="submit">Sign me up</button></form>
 <small>Email via Buttondown · Unsubscribe anytime</small>`:''}
 <p><a href="${feed}">${username?'Or subscribe via RSS':'Subscribe via RSS'}</a></p>
 <button class="copy">Copy feed link</button>`
 const css=document.createElement('style')
 css.textContent='#subscribe-panel{width:min(440px,92vw);padding:32px;color:#111;background:white;font:18px/1.45 S,Arial}#subscribe-panel h2{font:32px/1 J,Arial;margin:8px 0 24px;padding-bottom:18px;border-bottom:2px solid}#subscribe-panel .dismiss{position:absolute;right:12px;top:0;font-size:26px}#subscribe-panel input{box-sizing:border-box;width:100%;font:inherit;padding:10px;border:1px solid;margin:6px 0 15px}#subscribe-panel [type=submit]{background:black;color:white;padding:10px;width:100%;margin-bottom:10px}#subscribe-panel a{text-decoration:underline}#subscribe-panel .copy{font-size:15px}#subscribe-panel p{margin:20px 0 5px}header nav{row-gap:4px}'
 document.head.append(css)
 document.body.append(panel)
 nav.insertBefore(toggle,nav.querySelector('a[href*="patreon.com"]'))
 toggle.onclick=()=>panel.showModal()
 panel.querySelector('.dismiss').onclick=()=>panel.close()
 panel.querySelector('.copy').onclick=async e=>{
 const btn=e.currentTarget
 try{await navigator.clipboard.writeText(feed);btn.textContent='Copied'}catch{btn.textContent=feed}
 }
})()
