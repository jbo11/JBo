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
  </style>
  <article hidden aria-label="Visitor chat"><header><strong>JB Bo</strong><button id="hide">Dismiss</button></header><small id="state"></small><label for="visitor-name">Your name (optional)</label><input id="visitor-name" maxlength="48" autocomplete="given-name" placeholder="First name or nickname"><div id="log" role="log" aria-live="polite"></div><form><input maxlength="360" aria-label="Your message" placeholder="Your message" required><button>Send</button></form><footer><a id="email">Email JB</a></footer></article>
  <button id="pet" aria-label="Open chat with JB Bo" aria-expanded="false" title="Chat with JB Bo"><svg viewBox="0 0 48 48" shape-rendering="crispEdges" aria-hidden="true">
  <path fill="#39483f" d="M0 0h48v48H0z"/><path fill="#20232a" d="M3 48v-6h5v-3h9v-4h14v4h9v3h5v6z"/><path fill="#955e46" d="M18 32h13v8l-6 5-7-5z"/>
  <path fill="#c88860" d="M10 16h28v6h2v7h-3v4h-3v4h-5v2h-9v-2h-5v-4h-3v-5H9v-7h1z"/>
  <path fill="#e4a97c" d="M14 16h20v4h2v9h-3v4h-4v2H19v-2h-3v-4h-2z"/>
  <path fill="#171819" d="M9 23V12h2V7h3v3h2V4h3v4h2V2h3v5h3V3h3v5h4V5h2v6h3v12h-3v-6h-4v-3H19v2h-5v3h-2v5z"/>
  <path fill="#443930" d="M14 12V9h2v3zm6-2V6h2v4zm7 1V8h3v3z"/>
  <path fill="#513629" d="M15 20h7v2h-7zm12 0h7v2h-7z"/><g class="eyes"><path fill="#ffe7c7" d="M16 23h6v2h-6zm11 0h6v2h-6z"/><path class="gaze" fill="#372a23" d="M18 23h3v2h-3zm11 0h3v2h-3z"/></g>
  <path fill="#b87554" d="M24 24h2v4h2v1h-5v-2h1z"/><path fill="#935d4b" d="M18 31h3v1h8v-1h3v2h-3v1h-8v-1h-3z"/><path class="grin" fill="#ffdfbb" d="M20 31h10v2H20z"/>
  <path fill="#514942" d="M18 35h2v1h-2zm5 2h4v1h-4zm7-2h2v1h-2z"/><path fill="#46515b" d="m9 41 8-3 6 9-8-5-2 4zm30 0-7-3-6 9 8-5 2 4z"/></svg></button>`;
  const q=s=>ui.querySelector(s), panel=q("article"), pet=q("#pet"), input=q("form input"), form=q("form"), state=q("#state");
  let socket,timer,delay=1500,active=true;
  const send=form.querySelector("button"), motion=matchMedia("(prefers-reduced-motion: reduce)");
  function show(open){panel.hidden=!open;pet.setAttribute("aria-expanded",String(open));if(open){pet.style.removeProperty("--walk-x");pet.style.removeProperty("--walk-y")}else pet.focus()}
  setInterval(()=>{if(!active||document.hidden||!panel.hidden||motion.matches||pet.matches(":hover,:focus"))return;
    pet.style.setProperty("--walk-x",-Math.round(Math.random()*Math.min(innerWidth*.18,108))+"px");
    pet.style.setProperty("--walk-y",-Math.round(Math.random()*38)+"px")},5200);
  q("#email").href=contact.href;
  q("#email").onclick=e=>{const link=document.querySelector('a[data-label="Contact"][href="#page8"]');if(link){e.preventDefault();show(false);link.click();document.querySelector(".page-contact input")?.focus({preventScroll:true})}};
  pet.onclick=()=>show(panel.hidden);q("#hide").onclick=()=>show(false);
  function connect(){
    if(!active)return;
    socket=new WebSocket("wss://jbbo-pet-chat.expose-pinas.workers.dev/connect?v=2&page="+encodeURIComponent(location.pathname));
    socket.onopen=()=>{delay=1500;state.textContent="Live chat connected";send.disabled=false};
    socket.onmessage=e=>{const m=JSON.parse(e.data);if(m.error){state.textContent=m.error;return}const p=document.createElement("p");p.textContent=(m.from==="Visitor"?"You: ":"JB: ")+m.text;
      const log=q("#log");log.append(p);if(log.children.length>40)log.firstChild.remove();log.scrollTop=log.scrollHeight;if(m.from==="JB Bo")show(true)};
    socket.onclose=()=>{state.textContent="Chat unavailable. You can still email JB.";send.disabled=true;if(active){clearTimeout(timer);timer=setTimeout(connect,delay);delay=Math.min(delay*2,60000)}};
  }
  form.onsubmit=e=>{e.preventDefault();if(!input.value.trim()||socket?.readyState!==1)return;socket.send(JSON.stringify({name:q("#visitor-name").value.trim(),text:input.value.trim()}));input.value=""};
  // Let the site's full-page keyboard navigation ignore chat typing.
  ui.addEventListener("keydown",e=>{e.stopPropagation();if(e.key==="Escape")show(false)});
  ui.addEventListener("wheel",e=>e.stopPropagation());ui.addEventListener("touchstart",e=>e.stopPropagation());ui.addEventListener("touchend",e=>e.stopPropagation());
  state.textContent="Connecting...";send.disabled=true;connect();
  window.addEventListener("pagehide",()=>{active=false;clearTimeout(timer);if(socket){socket.onclose=null;socket.close()}});
  window.addEventListener("pageshow",e=>{if(e.persisted){active=true;connect()}});
})();
