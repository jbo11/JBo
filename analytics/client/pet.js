(() => {
  const host = document.createElement("div");
  host.id = "jb-chat-pet";
  document.body.append(host);
  const ui = host.attachShadow({mode:"open"});
  ui.innerHTML = `<style>
  :host{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(66px,env(safe-area-inset-bottom));z-index:9500;color:#20241f;font:15px/1.45 system-ui;text-align:left;letter-spacing:normal}
  *{box-sizing:border-box}[hidden]{display:none!important}button,input{font:inherit}button{cursor:pointer}
  #pet{display:block;float:right;width:54px;height:54px;padding:3px;background:#222722;border:1px solid #a2bd82;border-radius:50%;box-shadow:0 3px 12px #0005}
  svg{width:100%;height:100%}.eyes{transform-origin:50% 50%;animation:blink 5s infinite}@keyframes blink{0%,93%,98%,100%{transform:scaleY(1)}95%{transform:scaleY(.14)}}@media(prefers-reduced-motion:reduce){.eyes{animation:none}}
  article{width:min(320px,calc(100vw - 32px));max-height:60dvh;overflow:auto;margin-bottom:8px;padding:14px;background:#fff;border:1px solid #c5ceb9;border-radius:8px;box-shadow:0 6px 24px #0003}
  header,footer,form{display:flex;align-items:center;gap:8px}header{justify-content:space-between}button:not(#pet){border:0;background:#e8efdf;color:#23321c;padding:8px;border-radius:4px}#log{max-height:24dvh;overflow:auto;overflow-wrap:anywhere}p{margin:10px 0;white-space:pre-wrap}a{color:#375728}input{min-width:0;width:100%;padding:7px}form,footer{margin-top:8px}small{display:block;color:#56614f}
  </style>
  <article hidden aria-label="Visitor chat"><header><strong>JB Bo</strong><button id="hide">Dismiss</button></header><small id="state"></small><div id="log" role="log" aria-live="polite"></div><footer><button id="reply">Reply</button><a href="mailto:jbo11.usa@gmail.com">Email JB</a></footer>
  <form hidden><input maxlength="360" aria-label="Your message" placeholder="Your message" required><button>Send</button></form></article>
  <button id="pet" aria-label="Open chat with JB Bo" aria-expanded="false" title="Chat with JB Bo"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#add38a" d="M24 15C12 15 8 22 8 31c0 5 3 7 7 7h18c5 0 8-3 7-8-1-9-6-15-16-15Z"/><path fill="#f4bf76" d="m14 37-3 5h8l2-5m7 0 2 5h8l-4-6"/><path fill="#80bdab" d="M24 17C15 16 13 9 14 6c8 0 12 4 10 11Z"/><path fill="#d2e8a4" d="M24 16c-1-7 5-11 11-11-1 6-4 11-11 11Z"/><g class="eyes" fill="#242921"><circle cx="18" cy="26" r="2"/><circle cx="31" cy="26" r="2"/></g><path fill="none" stroke="#435038" stroke-width="1.7" stroke-linecap="round" d="M22 30q2 3 5 0"/></svg></button>`;
  const q=s=>ui.querySelector(s), panel=q("article"), pet=q("#pet"), input=q("input"), form=q("form"), state=q("#state");
  let socket,timer,delay=1500,active=true;
  function show(open){panel.hidden=!open;pet.setAttribute("aria-expanded",String(open));if(!open){form.hidden=true;pet.focus()}}
  pet.onclick=()=>show(panel.hidden);q("#hide").onclick=()=>show(false);
  q("#reply").onclick=()=>{form.hidden=false;input.focus()};
  function connect(){
    if(!active)return;
    socket=new WebSocket("wss://jbbo-pet-chat.expose-pinas.workers.dev/connect?page="+encodeURIComponent(location.pathname));
    socket.onopen=()=>{delay=1500;state.textContent="Live chat connected";q("#reply").disabled=false};
    socket.onmessage=e=>{const m=JSON.parse(e.data);if(m.error){state.textContent=m.error;return}const p=document.createElement("p");p.textContent=(m.from==="Visitor"?"You: ":"JB: ")+m.text;
      const log=q("#log");log.append(p);if(log.children.length>40)log.firstChild.remove();log.scrollTop=log.scrollHeight;if(m.from==="JB Bo")show(true)};
    socket.onclose=()=>{state.textContent="Chat unavailable. You can still email JB.";q("#reply").disabled=true;if(active){clearTimeout(timer);timer=setTimeout(connect,delay);delay=Math.min(delay*2,60000)}};
  }
  form.onsubmit=e=>{e.preventDefault();if(!input.value.trim()||socket?.readyState!==1)return;socket.send(input.value.trim());input.value=""};
  // Let the site's full-page keyboard navigation ignore chat typing.
  ui.addEventListener("keydown",e=>{e.stopPropagation();if(e.key==="Escape")show(false)});
  ui.addEventListener("wheel",e=>e.stopPropagation());ui.addEventListener("touchstart",e=>e.stopPropagation());ui.addEventListener("touchend",e=>e.stopPropagation());
  state.textContent="Connecting...";q("#reply").disabled=true;connect();
  window.addEventListener("pagehide",()=>{active=false;clearTimeout(timer);if(socket){socket.onclose=null;socket.close()}});
  window.addEventListener("pageshow",e=>{if(e.persisted){active=true;connect()}});
})();
