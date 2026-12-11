import consoleHtml from "./console.html";

const sites = new Set(["https://jbbo.pages.dev", "https://jbo11.github.io"]);
const fail = (status) => new Response(null, {status});
export default {
  async fetch(req, env) {
    const {origin, pathname} = new URL(req.url);
    if (pathname === "/admin" && req.method === "GET") {
      return new Response(consoleHtml, {headers: {"Content-Type":"text/html;charset=utf-8","Cache-Control":"no-store","X-Frame-Options":"DENY","Referrer-Policy":"no-referrer"}});
    }
    if (pathname === "/connect") {
      if (!sites.has(req.headers.get("Origin")) || req.headers.get("Upgrade")?.toLowerCase() !== "websocket") return fail(403);
    } else if (pathname === "/operator" && ["GET","POST"].includes(req.method)) {
      if (!env.ADMIN_KEY || req.headers.get("Authorization") !== "Bearer " + env.ADMIN_KEY) return fail(401);
      if (req.method === "POST" && req.headers.get("Origin") !== origin) return fail(403);
    } else return fail(404);
    return env.CHAT.getByName("portfolio").fetch(req);
  }
};

export class Lobby {
  constructor(ctx,env) { this.ctx = ctx; this.env=env; }
  async fetch(req) {
    const url = new URL(req.url);
    const peers = this.ctx.getWebSockets().filter(s => s.readyState === 1);
    if (url.pathname === "/connect") {
      if (peers.length >= 300) return fail(503);
      const {0:client,1:socket} = new WebSocketPair();
      const signals=url.searchParams.get("signals")==="1";
      this.ctx.acceptWebSocket(socket,signals?["signals"]:[]);
      socket.serializeAttachment({id:crypto.randomUUID(), named:url.searchParams.get("v")==="2", page:url.searchParams.get("page")?.slice(0,120) || "/", messages:[], last:0});
      if(signals)socket.send(JSON.stringify({type:"presence",until:this.operatorUntil||0}));
      return new Response(null,{status:101,webSocket:client});
    }
    if (req.method === "GET") {
      this.operatorUntil=Date.now()+15000;
      for(const s of this.ctx.getWebSockets("signals")) if(s.readyState===1)s.send(JSON.stringify({type:"presence",until:this.operatorUntil}));
      return Response.json(peers.map(s=>s.deserializeAttachment()),{headers:{"Cache-Control":"no-store"}});
    }
    if (Number(req.headers.get("Content-Length")) > 8192) return fail(413);
    const data = await req.json().catch(()=>null);
    const peer = peers.find(s=>s.deserializeAttachment().id === data?.id);
    if (!peer) return fail(410);
    if(data.type==="typing"){
      if(this.ctx.getTags(peer).includes("signals"))peer.send(JSON.stringify({type:"typing",until:Date.now()+4000}));
      return Response.json({ok:true});
    }
    return this.message(peer,"JB Bo",data.text) ? Response.json({ok:true}) : fail(400);
  }
  message(s,from,input,name) {
    if (typeof input !== "string" || !input.trim() || input.length>800 || new TextEncoder().encode(JSON.stringify(input)).length>1500) return false;
    const state = s.deserializeAttachment();
    const msg = {from,text:input.trim(),time:Date.now()};
    if (from === "Visitor" && msg.time-state.last<1000) return false;
    if (from === "Visitor") {
      state.last=msg.time;
      if (typeof name === "string") state.name=name.replace(/[\p{Cc}\p{Cf}]/gu,"").trim().slice(0,48);
    }
    state.messages.push(msg);
    // Socket attachments are limited to 2048 bytes, including UTF-8 text.
    while (state.messages.length && new TextEncoder().encode(JSON.stringify(state)).length>1950) state.messages.shift();
    s.serializeAttachment(state);
    s.send(JSON.stringify(msg));
    return true;
  }
  async webSocketMessage(s,input) {
    let name;
    const state=s.deserializeAttachment();
    let data;
    if (typeof input==="string" && input.length<=5000 && input.trimStart().startsWith("{")) {
      try { data=JSON.parse(input); } catch {}
    }
    if(data?.type==="mailAccepted"){
      await this.ctx.storage.delete("mail:"+state.id);
      return;
    }
    if (state.named || (typeof data?.name==="string" && typeof data?.text==="string")) {
      name=data?.name;
      input=data?.text;
    }
    if (!this.message(s,"Visitor",input,name)) {
      s.send(JSON.stringify({error:"Please wait a moment or shorten your message."}));
      return;
    }
    if (!state.last) {
      const updated=s.deserializeAttachment();
      if(await this.notifyStart(updated,input.trim(),data?.browserMail===true) && data?.browserMail===true)
        s.send(JSON.stringify({type:"notifyStart",name:updated.name||"Anonymous visitor",text:input.trim(),session:state.id.slice(0,8)}));
    }
  }
  async notifyStart(state,firstMessage,browserMail) {
    try {
      // Bound inbox volume even if a client repeatedly opens fresh sockets.
      const hour=Math.floor(Date.now()/3600000);
      const allowed=await this.ctx.storage.transaction(async tx=>{
        const old=await tx.get("email-window");
        const count=old?.hour===hour?old.count:0;
        if(count>=60)return false;
        await tx.put("email-window",{hour,count:count+1});
        const now=Date.now();
        const next=now+(browserMail?60000:1000);
        await tx.put("mail:"+state.id,{name:state.name||"Anonymous visitor",firstMessage,id:state.id,created:now,next,attempt:0});
        const alarm=await tx.getAlarm();
        if(alarm==null || alarm>next) await tx.setAlarm(next);
        return true;
      });
      if(!allowed){console.warn("Chat notification hourly limit reached");return}
      return true;
    } catch(error) {console.error("Chat email enqueue failed",error.name);throw error}
  }
  async alarm() {
    const store=this.ctx.storage;
    // Keep a recovery wakeup in case this execution is interrupted.
    await store.setAlarm(Date.now()+60000);
    const jobs=await store.list({prefix:"mail:"});
    let next=Infinity, processed=0;
    for(const [key,job] of jobs){
      const now=Date.now();
      if(now-job.created>=86400000){await store.delete(key);console.warn("Chat email expired");continue}
      if(job.next>now || processed>=4){next=Math.min(next,Math.max(now+1000,job.next));continue}
      processed++;
      let wait=Math.min(3600000,60000*2**Math.min(job.attempt,6));
      try {
      const consoleUrl="https://jbbo-pet-chat.expose-pinas.workers.dev/admin";
      const response=await fetch("https://formsubmit.co/ajax/jbo11.usa@gmail.com",{
        method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json",Referer:consoleUrl},
        body:JSON.stringify({_subject:"New visitor chat on JB Bo",_captcha:"false",Name:job.name,"First message":job.firstMessage,"Reply in operator console":consoleUrl,"Visitor session":job.id.slice(0,8)}),
        signal:AbortSignal.timeout(10000)
      });
      const result=await response.json().catch(()=>null);
      if(!response.ok || String(result?.success)!=="true") {
        const reason=/activat|confirm/i.test(result?.message||"")?"activation":result?"rejected":"non-JSON";
        console.error("Chat email rejected",response.status,reason);
        const after=response.headers.get("retry-after");
        if(after){const ms=/^\d+$/.test(after)?Number(after)*1000:Date.parse(after)-now;if(Number.isFinite(ms))wait=Math.max(wait,ms)}
        if(response.status!==429 && response.status!==408 && response.status<500){await store.delete(key);continue}
      } else {await store.delete(key);console.info("Chat email accepted");continue}
      } catch(error){console.warn("Chat email transient failure",error.name)}
      job.next=Math.min(job.created+86400000,now+wait);
      job.attempt++;
      await store.put(key,job);
      next=Math.min(next,job.next);
    }
    // Include notifications enqueued while a network request was pending.
    await store.transaction(async tx=>{
      const pending=await tx.list({prefix:"mail:"});
      if(!pending.size){await tx.deleteAlarm();return}
      for(const job of pending.values())next=Math.min(next,job.next);
      await tx.setAlarm(Math.max(Date.now()+1000,next));
    });
  }
  webSocketClose(s,code){s.close(code===1000?1000:1001);}
}
