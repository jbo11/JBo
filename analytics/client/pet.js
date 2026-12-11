(() => {
  const contact = new URL("../../index.html#page8", document.currentScript.src);
  const host = document.createElement("div");
  host.id = "jb-chat-pet";
  document.body.append(host);
  const ui = host.attachShadow({mode:"open"});
  ui.innerHTML = `<style>
  :host{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(66px,env(safe-area-inset-bottom));z-index:9500;color:#20241f;font:15px/1.45 system-ui;text-align:left;letter-spacing:normal}
  *{box-sizing:border-box}[hidden]{display:none!important}button,input{font:inherit}button{cursor:pointer}
  #pet{display:block;float:right;width:54px;height:54px;padding:3px;background:#222722;border:1px solid #a2bd82;border-radius:50%;box-shadow:0 3px 12px #0005}
  #pet{padding:0;overflow:hidden;transition:transform 1.7s ease-in-out;transform:translate(var(--walk-x,0px),var(--walk-y,0px))}
  svg{width:100%;height:100%;display:block}.eyes{transform-box:fill-box;transform-origin:center;animation:blink 4.7s infinite}.gaze{animation:gaze 9s steps(1) infinite}.grin{animation:smile 7s steps(1) infinite}
  @keyframes blink{0%,91%,96%,100%{transform:scaleY(1)}94%{transform:scaleY(.08)}}@keyframes gaze{35%{transform:translateX(1px)}68%{transform:translateX(-1px)}}@keyframes smile{0%,70%{opacity:0}71%,99%{opacity:1}}
  @media(prefers-reduced-motion:reduce){#pet{transform:none;transition:none}.eyes,.gaze,.grin{animation:none}}
  article{width:min(320px,calc(100vw - 32px));max-height:60dvh;overflow:auto;margin-bottom:8px;padding:14px;background:#fff;border:1px solid #c5ceb9;border-radius:8px;box-shadow:0 6px 24px #0003}
  header,footer,form{display:flex;align-items:center;gap:8px}header{justify-content:space-between}button:not(#pet){border:0;background:#e8efdf;color:#23321c;padding:8px;border-radius:4px}#log{max-height:24dvh;overflow:auto;overflow-wrap:anywhere}p{margin:10px 0;white-space:pre-wrap}a{color:#375728}input{min-width:0;width:100%;padding:7px}form,footer{margin-top:8px}small{display:block;color:#56614f}
  article{width:min(350px,calc(100vw - 32px));border:1px solid #c8d3ce;border-radius:8px;padding:18px;box-shadow:0 12px 42px #121c2638;background:#fafcfb}header{margin:-18px -18px 14px;padding:14px 18px;background:var(--accent,#80a655);color:var(--ink,#111)}header strong{font-size:18px}header #hide{color:inherit;background:transparent;font-size:22px;padding:0 6px}#state{display:block;color:inherit;font-size:12px}label{font-size:12px;font-weight:600;color:#505e58}input{border:1px solid #bdcbc3;background:white;border-radius:5px;padding:9px 10px;color:#202923}input:focus-visible,button:focus-visible,a:focus-visible{outline:2px solid #34816f;outline-offset:2px}#log{display:flex;flex-direction:column;gap:6px}#log:not(:empty){margin:12px 0}#log p{align-self:flex-start;margin:0;padding:8px 12px;background:#e3eee9;border-radius:8px;max-width:90%}#log p.mine{align-self:flex-end;background:#324b53;color:white}form button{background:var(--accent,#80a655);color:var(--ink,#111)}form button:disabled{opacity:.55}footer{justify-content:flex-end;font-size:13px}#activity{margin-top:8px}#activity:not(:empty)::before{content:"";display:inline-block;width:7px;height:7px;margin-right:6px;border-radius:50%;background:#548c78;animation:pulse 1s ease-in-out infinite alternate}@keyframes pulse{to{opacity:.25}}
  #pet{width:57px;height:103px;overflow:visible;border:none;background:transparent;box-shadow:none;filter:drop-shadow(0 2px 2px #1116)}@media(prefers-reduced-motion:reduce){#activity:not(:empty)::before{animation:none}}
  #pet{transition:none;transform:none;animation:patrol var(--duration,5s) linear infinite alternate}
  @keyframes patrol{from{transform:translateX(0)}to{transform:translateX(var(--travel,0px))}}
  .leg{transform-box:fill-box;transform-origin:center top;animation:stride .52s ease-in-out infinite alternate}.rear{animation-direction:alternate-reverse}
  @keyframes stride{from{transform:rotate(-10deg) translateY(-1px)}to{transform:rotate(10deg)}}
  #pet:is(:hover,:focus-visible),#pet:is(:hover,:focus-visible) .leg{animation-play-state:paused}
  article:not([hidden])~#pet,article:not([hidden])~#pet .leg{animation:none}
  @media(prefers-reduced-motion:reduce){#pet,.leg{animation:none}}
  #pet{animation:none}.profile{display:none}.leg{animation:none}
  #pet.walk .profile{display:block}#pet.walk .front-body,#pet.walk:not(.glance) .front-head,#pet.glance .profile-head{display:none}
  #pet.right .profile{transform:translateX(48px) scaleX(-1)}
  #pet.walk .profile .leg{animation:stride .26s ease-in-out infinite alternate}#pet.walk .profile .rear{animation-direction:alternate-reverse}
  #pet:is(:hover,:focus-visible) .profile .leg{animation-play-state:paused}
  </style>
  <article hidden aria-label="Visitor chat"><header><div><strong>JB Bo</strong><small id="state"></small></div><button id="hide" aria-label="Dismiss chat" title="Dismiss chat">&times;</button></header><label for="visitor-name">Your name (optional)</label><input id="visitor-name" maxlength="48" autocomplete="given-name" placeholder="First name or nickname"><div id="log" role="log" aria-live="polite"></div><small id="activity" role="status"></small><form><input maxlength="360" aria-label="Your message" placeholder="Your message" required><button>Send</button></form><footer><a id="email">Email JB</a></footer></article>
  <button id="pet" aria-label="Open chat with JB Bo" aria-expanded="false" title="Chat with JB Bo"><svg viewBox="0 0 48 96" shape-rendering="crispEdges" aria-hidden="true">
  <g class="front-body"><g class="leg rear"><path fill="#17191e" d="M24 55h13l-2 33H26z"/><path fill="#303339" d="M27 59h6l-2 23h-2z"/><path fill="#eceae2" stroke="#5b6270" d="m26 87 9-1 5 5v2H27z"/></g>
  <g class="leg"><path fill="#202226" d="M11 55h14l-3 33-9 1z"/><path fill="#35373a" d="m14 59 7 1-4 24h-2z"/><path fill="#eceae2" stroke="#5b6270" d="m13 87 9-1-1 7H9v-3z"/></g>
  <path fill="#3c506c" stroke="#253244" d="m14 28 8-3h6l9 4 6 20-5 7-4-2 2 6-25 1 1-7-4 2-5-6 5-17z"/>
  <path fill="#e3eced" d="m19 29 5 3 5-4 1 33-12-1z"/><path fill="#ce733a" d="m20 35 4-2 2 4-5 2zm5 12 4 1-1 5-4-2zm-6 9 3-2 2 3-4 2z"/><path fill="#50698b" d="m15 29 5-2-2 12-4-5zm15-1 4 3-2 7-3-3zM8 43l3-9 2 1-3 10zm26-4 5 1-1 4-4 1z"/>
  <path fill="#d39a76" d="m8 50 4-2 3 5-4 3zm27-1 4 1-2 5-4-2z"/>
  </g><g class="profile">
  <g class="leg rear"><path fill="#14171a" d="M22 54h7l-1 33h-6z"/><path fill="#ddd" d="M22 86h7v7H17v-4h5z"/></g>
  <g class="leg"><path fill="#272a30" d="M20 54h8l-2 34h-7z"/><path fill="#fff" stroke="#616977" d="M19 87h8v6H14v-4h5z"/></g>
  <path fill="#405875" stroke="#233149" d="m21 27 7-1 5 7 1 18-3 10-15-1 1-22z"/><path fill="#ecddd0" d="m18 34 3-3-3 25-2 2z"/><path fill="#607998" d="m25 31 5 2-1 16-6 7-3-3 5-8z"/><path fill="#d39873" d="m21 51 4 3-3 5-4-3z"/>
  <g class="profile-head"><path fill="#d79b73" d="M16 8h15v13l-4 2v5l-6 2v-5h-5v-5h-4l3-5z"/><path fill="#1d1a19" d="M15 13V6h3V3l3 2V1l4 3 3-2 2 4 3-1v12l-4 4-2-8-4-3-6 3z"/><path fill="#36271e" d="M16 14h4v2h-4zm-1 6h4v1h-4z"/></g>
  </g><g class="front-head" transform="translate(8 -1) scale(.68)"><path fill="#955e46" d="M18 32h13v8l-6 5-7-5z"/>
  <path fill="#c88860" d="M10 16h28v6h2v7h-3v4h-3v4h-5v2h-9v-2h-5v-4h-3v-5H9v-7h1z"/>
  <path fill="#e4a97c" d="M14 16h20v4h2v9h-3v4h-4v2H19v-2h-3v-4h-2z"/>
  <path fill="#171819" d="M9 23V12h2V7h3v3h2V4h3v4h2V2h3v5h3V3h3v5h4V5h2v6h3v12h-3v-6h-4v-3H19v2h-5v3h-2v5z"/>
  <path fill="#443930" d="M14 12V9h2v3zm6-2V6h2v4zm7 1V8h3v3z"/>
  <path fill="#513629" d="M15 20h7v2h-7zm12 0h7v2h-7z"/><g class="eyes"><path fill="#ffe7c7" d="M16 23h6v2h-6zm11 0h6v2h-6z"/><path class="gaze" fill="#372a23" d="M18 23h3v2h-3zm11 0h3v2h-3z"/></g>
  <path fill="#b87554" d="M24 24h2v4h2v1h-5v-2h1z"/><path fill="#935d4b" d="M18 31h3v1h8v-1h3v2h-3v1h-8v-1h-3z"/><path class="grin" fill="#ffdfbb" d="M20 31h10v2H20z"/>
  <path fill="#514942" d="M18 35h2v1h-2zm5 2h4v1h-4zm7-2h2v1h-2z"/></g></svg></button>`;
  const q=s=>ui.querySelector(s), panel=q("article"), pet=q("#pet"), input=q("form input"), form=q("form"), state=q("#state");
  let socket,timer,delay=1500,active=true;
  const send=form.querySelector("button"), motion=matchMedia("(prefers-reduced-motion: reduce)");
  function show(open){panel.hidden=!open;pet.setAttribute("aria-expanded",String(open));if(open){pet.style.removeProperty("--walk-x");pet.style.removeProperty("--walk-y")}else pet.focus()}
  const nav=document.querySelector(".social-nav");
  function alignWalk(){
    const box=nav?.getBoundingClientRect();
    const visible=box?.width>0;
    host.style.right=visible?Math.max(8,innerWidth-box.right)+"px":"";
    host.style.bottom=visible?Math.max(8,innerHeight-box.top+5)+"px":"";
    const distance=Math.max(0,(visible?box.width:Math.min(180,innerWidth-32))-pet.offsetWidth);
    pet.style.setProperty("--travel",-distance+"px");
    pet.style.setProperty("--duration",Math.max(3,distance/38)+"s");
  }
  let elapsed=0,previous=0;
  function animate(now){
    const rest=motion.matches||!panel.hidden;
    if(rest)elapsed=0;
    else if(previous&&!document.hidden&&!pet.matches(":hover,:focus-visible"))elapsed+=Math.min(now-previous,60);
    previous=now;
    const leg=parseFloat(pet.style.getPropertyValue("--duration"))*1000||5000;
    const half=leg+1100,clock=elapsed%(2*half),right=clock>=half;
    const t=Math.max(0,Math.min(1,((clock%half)-1100)/leg));
    const walk=!rest&&t>0&&t<1;
    pet.classList.toggle("walk",walk);pet.classList.toggle("right",right);
    pet.classList.toggle("glance",walk&&t>.44&&t<.57);
    const dx=parseFloat(pet.style.getPropertyValue("--travel"))||0;
    pet.style.transform="translateX("+dx*(right?1-t:t)+"px)";
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
  function contrast(){
    const a=getComputedStyle(host).getPropertyValue("--accent").trim()||"#80a655";
    const ctx=document.createElement("canvas").getContext("2d");ctx.fillStyle=a;ctx.fillRect(0,0,1,1);
    const rgb=Array.from(ctx.getImageData(0,0,1,1).data.slice(0,3),v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4);
    host.style.setProperty("--ink",rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722>.179?"#000":"#fff");
  }
  contrast();new MutationObserver(contrast).observe(document.documentElement,{attributes:true,attributeFilter:["style","class"]});
  alignWalk();window.addEventListener("resize",alignWalk);
  if(nav)new ResizeObserver(alignWalk).observe(nav);
  q("#email").href=contact.href;
  q("#email").onclick=e=>{const link=document.querySelector('a[data-label="Contact"][href="#page8"]');if(link){e.preventDefault();show(false);link.click();document.querySelector(".page-contact input")?.focus({preventScroll:true})}};
  pet.onclick=()=>show(panel.hidden);q("#hide").onclick=()=>show(false);
  let onlineUntil=0,typingUntil=0,waiting=false;
  function indicators(){
    if(socket?.readyState!==1)return;
    const online=Date.now()<onlineUntil;
    state.textContent=online?"JB is online":"JB is away from chat";
    const message=online&&Date.now()<typingUntil?"JB is typing...":waiting?(online?"Waiting for JB to reply":"Thanks for saying hi! Keep this tab open to see JB\x27s reply if he joins."):"";
    if(q("#activity").textContent!==message)q("#activity").textContent=message;
  }
  setInterval(indicators,1000);
  function connect(){
    if(!active)return;
    socket=new WebSocket("wss://jbbo-pet-chat.expose-pinas.workers.dev/connect?v=2&signals=1&page="+encodeURIComponent(location.pathname));
    socket.onopen=()=>{delay=1500;indicators();send.disabled=false};
    socket.onmessage=e=>{const m=JSON.parse(e.data);if(m.type==="notifyStart"){const peer=e.currentTarget;
      fetch("https://formsubmit.co/ajax/jbo11.usa@gmail.com",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({_subject:"New visitor chat on JB Bo",_captcha:"false",Name:m.name,"First message":m.text,"Reply in operator console":"https://jbbo-pet-chat.expose-pinas.workers.dev/admin","Visitor session":m.session}),signal:AbortSignal.timeout(15000)})
        .then(async r=>{if(r.ok&&String((await r.json()).success)==="true"&&peer.readyState===1)peer.send(JSON.stringify({type:"mailAccepted"}))}).catch(()=>{});return}
      if(m.type==="presence"){onlineUntil=m.until;indicators();return}if(m.type==="typing"){typingUntil=m.until;indicators();return}if(m.error){q("#activity").textContent=m.error;return}waiting=m.from==="Visitor";typingUntil=0;indicators();const p=document.createElement("p");p.className=waiting?"mine":"";p.textContent=(m.from==="Visitor"?"You: ":"JB: ")+m.text;
      const log=q("#log");log.append(p);if(log.children.length>40)log.firstChild.remove();log.scrollTop=log.scrollHeight;if(m.from==="JB Bo")show(true)};
    socket.onclose=()=>{onlineUntil=typingUntil=0;waiting=false;q("#activity").textContent="";state.textContent="Chat unavailable. You can still email JB.";send.disabled=true;if(active){clearTimeout(timer);timer=setTimeout(connect,delay);delay=Math.min(delay*2,60000)}};
  }
  form.onsubmit=e=>{e.preventDefault();if(!input.value.trim()||socket?.readyState!==1)return;socket.send(JSON.stringify({browserMail:true,name:q("#visitor-name").value.trim(),text:input.value.trim()}));input.value=""};
  // Let the site's full-page keyboard navigation ignore chat typing.
  ui.addEventListener("keydown",e=>{e.stopPropagation();if(e.key==="Escape")show(false)});
  ui.addEventListener("wheel",e=>e.stopPropagation());ui.addEventListener("touchstart",e=>e.stopPropagation());ui.addEventListener("touchend",e=>e.stopPropagation());
  state.textContent="Connecting...";send.disabled=true;connect();
  window.addEventListener("pagehide",()=>{active=false;clearTimeout(timer);if(socket){socket.onclose=null;socket.close()}});
  window.addEventListener("pageshow",e=>{if(e.persisted){active=true;connect()}});
})();
