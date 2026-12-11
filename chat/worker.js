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
  constructor(ctx) { this.ctx = ctx; }
  async fetch(req) {
    const url = new URL(req.url);
    const peers = this.ctx.getWebSockets().filter(s => s.readyState === 1);
    if (url.pathname === "/connect") {
      if (peers.length >= 300) return fail(503);
      const {0:client,1:socket} = new WebSocketPair();
      this.ctx.acceptWebSocket(socket);
      socket.serializeAttachment({id:crypto.randomUUID(), named:url.searchParams.get("v")==="2", page:url.searchParams.get("page")?.slice(0,120) || "/", messages:[], last:0});
      return new Response(null,{status:101,webSocket:client});
    }
    if (req.method === "GET") return Response.json(peers.map(s=>s.deserializeAttachment()),{headers:{"Cache-Control":"no-store"}});
    if (Number(req.headers.get("Content-Length")) > 8192) return fail(413);
    const data = await req.json().catch(()=>null);
    const peer = peers.find(s=>s.deserializeAttachment().id === data?.id);
    if (!peer) return fail(410);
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
  webSocketMessage(s,input) {
    let name;
    if (s.deserializeAttachment().named) {
      let data;
      try { data=typeof input==="string" && input.length<=5000 && JSON.parse(input); } catch {}
      name=data?.name;
      input=data?.text;
    }
    if (!this.message(s,"Visitor",input,name)) s.send(JSON.stringify({error:"Please wait a moment or shorten your message."}));
  }
  webSocketClose(s,code){s.close(code===1000?1000:1001);}
}
