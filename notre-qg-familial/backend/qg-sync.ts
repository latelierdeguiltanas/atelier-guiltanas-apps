// QG encrypted relay. The capability is independent from the client-only AES key.
// No plaintext, no logging of request body, tokens or ciphertext. No general DB access.
const origin='https://latelierdeguiltanas.github.io';
const cors={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'apikey, content-type, x-qg-key','Access-Control-Max-Age':'600','Vary':'Origin','Cache-Control':'no-store'};
const reply=(status:number,obj:unknown)=>new Response(JSON.stringify(obj),{status,headers:{...cors,'Content-Type':'application/json','X-Content-Type-Options':'nosniff'}});
const idOk=(x:unknown)=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
const keyOk=(x:unknown)=>typeof x==='string'&&/^[A-Za-z0-9_-]{43}$/.test(x);
const boxOk=(x:unknown)=>typeof x==='string'&&x.length>=22&&x.length<=4000000&&/^[A-Za-z0-9_-]+$/.test(x);
const ivOk=(x:unknown)=>typeof x==='string'&&/^[A-Za-z0-9_-]{16}$/.test(x);
const hex=async(s:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),n=>n.toString(16).padStart(2,'0')).join('');
Deno.serve(async req=>{
 try{
  const requestOrigin=req.headers.get('origin');
  if(requestOrigin&&requestOrigin!==origin)return reply(403,{error:'origin'});
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
  if(req.method!=='POST')return reply(405,{error:'method'});
  const token=req.headers.get('x-qg-key');
  if(!keyOk(token))return reply(403,{error:'access'});
  if(Number(req.headers.get('content-length')||0)>4100000)return reply(413,{error:'size'});
  const raw=await req.text();if(raw.length>4100000)return reply(413,{error:'size'});
  let body;try{body=JSON.parse(raw)}catch{return reply(400,{error:'json'})}
  if(!idOk(body?.id)||!['read','write'].includes(body?.op))return reply(400,{error:'request'});
  const secret=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),endpoint=Deno.env.get('SUPABASE_URL');
  if(!secret||!endpoint)return reply(503,{error:'unavailable'});
  const hash=await hex(token!);
  const q=new URL(endpoint+'/rest/v1/qg_sync_households');
  q.searchParams.set('id','eq.'+body.id);q.searchParams.set('token_hash','eq.'+hash);
  q.searchParams.set('select','revision,iv,ciphertext,initial_iv,initial_ciphertext,updated_at');
  const headers={apikey:secret,Authorization:'Bearer '+secret,'Content-Type':'application/json',Prefer:'return=representation'};
  if(body.op==='read'){
   const res=await fetch(q,{headers});if(!res.ok)return reply(503,{error:'unavailable'});
   const rows=await res.json();return rows.length===1?reply(200,rows[0]):reply(403,{error:'access'});
  }
  if(!Number.isSafeInteger(body.revision)||body.revision<1||body.revision>=Number.MAX_SAFE_INTEGER||!ivOk(body.iv)||!boxOk(body.ciphertext))return reply(400,{error:'state'});
  q.searchParams.set('revision','eq.'+body.revision);
  const res=await fetch(q,{method:'PATCH',headers,body:JSON.stringify({revision:body.revision+1,iv:body.iv,ciphertext:body.ciphertext,updated_at:new Date().toISOString()})});
  if(!res.ok)return reply(503,{error:'unavailable'});
  const rows=await res.json();
  if(rows.length===1)return reply(200,{revision:rows[0].revision,updated_at:rows[0].updated_at});
  // No matching key OR revision. Both return equivalent failure, no row is overwritten.
  return reply(409,{error:'revision'});
 }catch{return reply(503,{error:'unavailable'})}
});
