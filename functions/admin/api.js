// Only the production Pages origin may use the server-side Worker credential.
export async function onRequest({request, env}) {
  const origin = "https://jbbo.pages.dev";
  const {method} = request;
  const deny = status => new Response(null, {status, headers: {"Cache-Control":"no-store"}});
  if (new URL(request.url).origin !== origin || !["GET","POST"].includes(method)) return deny(404);
  if (method === "POST" && request.headers.get("Origin") !== origin) return deny(403);
  if (!env.INBOX_PASSWORD || !env.CHAT_OPERATOR_KEY) return deny(503);
  const provided = request.headers.get("Authorization") || "";
  const digest = value => crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  const [a,b] = await Promise.all([digest(provided),digest("Bearer "+env.INBOX_PASSWORD)]);
  if (!crypto.subtle.timingSafeEqual(a,b)) return deny(401);
  const upstream = "https://jbbo-pet-chat.expose-pinas.workers.dev";
  const response = await fetch(upstream+"/operator", {
    method, redirect:"manual",
    headers:{Authorization:"Bearer "+env.CHAT_OPERATOR_KEY,Origin:upstream,"Content-Type":"application/json"},
    body:method==="POST"?request.body:undefined
  });
  return new Response(response.body,{status:response.status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});
}
