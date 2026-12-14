(() => {
  const contact = new URL("../../index.html#page8", document.currentScript.src);
  const skins={chewy:"chewy.webp",robot:"robo-chewy.webp",corgi:"corgi.png"};
  // Keep the original sprite compatible with the shared nine-pose animator.
  const skin=/(?:^|\/)tech(?:\/|$)/.test(location.pathname)?"robot":"chewy";
  const host = document.createElement("div");
  host.id = "jb-chat-pet";
  host.dataset.skin = skin;
  document.body.append(host);
  const ui = host.attachShadow({mode:"open"});
  ui.innerHTML = `<style>
  :host{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(66px,env(safe-area-inset-bottom));z-index:9500;color:#20241f;font:15px/1.45 system-ui;text-align:left;letter-spacing:normal}
  *{box-sizing:border-box}[hidden]{display:none!important}button,input{font:inherit}button{cursor:pointer}
  article{width:min(320px,calc(100vw - 32px));max-height:60dvh;overflow:auto;margin-bottom:8px;padding:14px;background:#fff;border:1px solid #c5ceb9;border-radius:8px;box-shadow:0 6px 24px #0003}
  header,footer,form{display:flex;align-items:center;gap:8px}header{justify-content:space-between}button:not(#pet){border:0;background:#e8efdf;color:#23321c;padding:8px;border-radius:4px}#log{max-height:24dvh;overflow:auto;overflow-wrap:anywhere}p{margin:10px 0;white-space:pre-wrap}a{color:#375728}input{min-width:0;width:100%;padding:7px}form,footer{margin-top:8px}small{display:block;color:#56614f}
  article{width:min(350px,calc(100vw - 32px));border:1px solid #c8d3ce;border-radius:8px;padding:18px;box-shadow:0 12px 42px #121c2638;background:#fafcfb}header{margin:-18px -18px 14px;padding:14px 18px;background:var(--accent,#80a655);color:var(--ink,#111)}header strong{font-size:18px}header #hide{color:inherit;background:transparent;font-size:22px;padding:0 6px}#state{display:block;color:inherit;font-size:12px}label{font-size:12px;font-weight:600;color:#505e58}input{border:1px solid #bdcbc3;background:white;border-radius:5px;padding:9px 10px;color:#202923}input:focus-visible,button:focus-visible,a:focus-visible{outline:2px solid #34816f;outline-offset:2px}#log{display:flex;flex-direction:column;gap:6px}#log:not(:empty){margin:12px 0}#log p{align-self:flex-start;margin:0;padding:8px 12px;background:#e3eee9;border-radius:8px;max-width:90%}#log p.mine{align-self:flex-end;background:#324b53;color:white}form button{background:var(--accent,#80a655);color:var(--ink,#111)}form button:disabled{opacity:.55}footer{justify-content:flex-end;font-size:13px}#activity{margin-top:8px}#activity:not(:empty)::before{content:"";display:inline-block;width:7px;height:7px;margin-right:6px;border-radius:50%;background:#548c78;animation:pulse 1s ease-in-out infinite alternate}@keyframes pulse{to{opacity:.25}}
  #pet{display:block;float:right;width:72px;height:60px;padding:0;border:0;background:transparent;filter:drop-shadow(0 2px 2px #1116)}
  #dog{display:block;width:100%;height:100%;background-image:url("${new URL(skins[skin],document.currentScript.src).href}");background-size:900% 100%;background-repeat:no-repeat;background-position:12.5% 0;image-rendering:pixelated;transform-origin:50% 98%}
  #pet{position:relative}#pet::after{content:"Hi, I'm Chewy!";position:absolute;right:0;bottom:100%;padding:5px 9px;border-radius:5px;background:#24322c;color:white;font:13px/1.4 system-ui;white-space:nowrap;pointer-events:none;opacity:0}
  :host([data-skin="chewy"]) #dog{filter:saturate(.17) brightness(.83) contrast(.96)}
  #pet[aria-expanded="false"]:is(:hover,:focus-visible)::after{opacity:1}
  @media(prefers-reduced-motion:reduce){#activity:not(:empty)::before{animation:none}}
  </style>
  <article hidden aria-label="Visitor chat"><header><div><strong>JB Bo</strong><small id="state"></small></div><button id="hide" aria-label="Dismiss chat" title="Dismiss chat">&times;</button></header><label for="visitor-name">Your name (optional)</label><input id="visitor-name" maxlength="48" autocomplete="given-name" placeholder="First name or nickname"><div id="log" role="log" aria-live="polite"></div><small id="activity" role="status"></small><form><input maxlength="360" aria-label="Your message" placeholder="Your message" required><button>Send</button></form><footer><a id="email">Email JB</a></footer></article>
  <button id="pet" aria-label="Hi, I'm Chewy! Open chat with JB Bo" aria-expanded="false"><span id="dog" aria-hidden="true"></span></button>`;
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
  const dog=q("#dog");
  const actions=["front","look","scratch","lie","belly","back"];
  const between=(low,high)=>low+(high-low)*Math.random();
  let position=0,direction=1,target=0,action="front",age=0,hold=1000,mirror=1,previous=0,lastPose="front";
  function startWalk(){
    if(position===0)direction=1;
    if(position===1)direction=-1;
    const edge=direction===1?1:0, distance=Math.abs(edge-position);
    target=distance<0.38?edge:position+direction*between(0.18,Math.min(distance-0.12,0.48));
    action="walk";age=0;
  }
  function stop(){
    const choices=actions.filter(pose=>pose!==lastPose);
    action=lastPose=choices[Math.floor(Math.random()*choices.length)];
    age=0;hold=between(1500,action==="lie"||action==="belly"?3800:2600);
    mirror=Math.random()<0.5?-1:1;
  }
  function animate(now){
    const rest=motion.matches||!panel.hidden;
    const dt=!previous||rest||document.hidden||pet.matches(":hover,:focus-visible")?0:Math.min(now-previous,60);
    previous=now;age+=dt;
    if(!rest&&action==="walk"){
      const step=dt/(1000*(parseFloat(pet.style.getPropertyValue("--duration"))||5));
      if(Math.abs(target-position)<=step){position=target;stop()}else position+=direction*step;
    }else if(!rest&&age>=hold)startWalk();
    let frame=1,lift=0,angle=0,flip=1;
    if(!rest){
      flip=mirror;
      if(action==="walk"){
        const stride=Math.floor(age/145)%4;
        frame=[8,2,2,8][stride];lift=[0,-1,-3,-1][stride];flip=direction;
      }else if(action==="look")frame=0;
      else if(action==="back")frame=6;
      else if(action==="lie")frame=age<240?5:4;
      else if(action==="belly")frame=age<240||age>hold-240?5:7;
      else if(action==="scratch"){
        frame=0;
        const beat=Math.sin(age/65);
        if(age%850<560){angle=beat*6;lift=-Math.abs(beat)*2}
      }
    }
    dog.style.backgroundPosition=(frame*12.5)+"% 0";
    dog.style.transform="translateY("+lift+"px) scaleX("+flip+") rotate("+angle+"deg)";
    const dx=parseFloat(pet.style.getPropertyValue("--travel"))||0;
    pet.style.transform="translateX("+(rest?0:dx*position)+"px)";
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
      fetch("https://formsubmit.co/ajax/jbo11.usa@gmail.com",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({_subject:"New visitor chat on JB Bo",_captcha:"false",Name:m.name,"First message":m.text,"Reply in operator console":"https://jbbo.pages.dev/admin","Visitor session":m.session}),signal:AbortSignal.timeout(15000)})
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
