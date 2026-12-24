// Public discussion service for the separate community database. No original site secrets.
const project = Deno.env.get('SUPABASE_URL');
const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
// API-key authentication for public clients, replacing the legacy JWT gateway.
let publishable=[];
try { publishable=Object.values(JSON.parse(Deno.env.get('SUPABASE_PUBLISHABLE_KEYS')||'{}')).filter(k=>typeof k==='string'&&k.startsWith('sb_publishable_')); } catch {}
const fallback=Deno.env.get('SUPABASE_PUBLISHABLE_KEY'); if(fallback?.startsWith('sb_publishable_'))publishable.push(fallback);
const cors = {'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info','Cache-Control':'no-store','Content-Type':'application/json; charset=utf-8','X-Content-Type-Options':'nosniff'};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:cors});
async function rest(path, body){
  const r=await fetch(`${project}/rest/v1/${path}`, {method:body===undefined?'GET':'POST',headers:{apikey:service,Authorization:`Bearer ${service}`,'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)})});
  if(!r.ok)throw new Error('database request failed');
  return r.json();
}
const clean=(v)=>typeof v==='string'?v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').trim():'';
const validId=(n)=>Number.isSafeInteger(n)&&n>0;
async function ipHash(req){
  const ip=(req.headers.get('cf-connecting-ip')||req.headers.get('x-real-ip')||req.headers.get('x-forwarded-for')||'unknown').split(',')[0].trim().slice(0,128);
  const enc=new TextEncoder();
  const key=await crypto.subtle.importKey('raw',enc.encode(service),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const h=await crypto.subtle.sign('HMAC',key,enc.encode('community:'+ip));
  return [...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('');
}
Deno.serve(async req=>{
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
  if(!project||!service||!publishable.length)return json({error:'unavailable'},503);
  if(!publishable.includes(req.headers.get('apikey')))return json({error:'unauthorized'},401);
  try {
    if(req.method==='GET'){
      const topics=await rest('community_topics?select=id,kind,created_at,display_name,body,answer&status=eq.published&order=created_at.desc&limit=100');
      const ids=topics.map(t=>t.id).filter(validId);
      const comments=ids.length?await rest(`community_comments?select=id,topic_id,parent_id,created_at,display_name,body&status=eq.published&topic_id=in.(${ids.join(',')})&order=created_at.asc&limit=1000`):[];
      const roots=new Map(comments.filter(c=>c.parent_id===null).map(c=>[c.id,c.topic_id]));
      return json({topics,comments:comments.filter(c=>c.parent_id===null||roots.get(c.parent_id)===c.topic_id)});
    }
    if(req.method!=='POST')return json({error:'method'},405);
    const len=Number(req.headers.get('content-length')||0);if(len>16000)return json({error:'invalid'},400);
    // Stream with a hard size cap, not only a client-controlled Content-Length header.
    const reader=req.body?.getReader();if(!reader)return json({error:'invalid'},400);
    const dec=new TextDecoder();let size=0,raw='';
    while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>16000){await reader.cancel();return json({error:'invalid'},400)}raw+=dec.decode(value,{stream:true})}raw+=dec.decode();
    let input;try{input=JSON.parse(raw)}catch{return json({error:'invalid'},400)}
    if(!input||typeof input!=='object'||Array.isArray(input))return json({error:'invalid'},400);
    if(clean(input.website))return json({ok:true});
    const {kind}=input, body=clean(input.body), name=clean(input.display_name),topic=input.topic_id??null,parent=input.parent_id??null;
    if(!['question','prayer','comment'].includes(kind)||input.consent!==true||name.length>60||body.length<(kind==='comment'?2:10)||body.length>(kind==='prayer'?1500:1000))return json({error:'invalid'},400);
    if(kind==='comment'?(!validId(topic)||(parent!==null&&!validId(parent))):(topic!==null||parent!==null))return json({error:'invalid'},400);
    const result=await rest('rpc/community_submit',{p_kind:kind,p_topic:topic,p_parent:parent,p_name:name||null,p_body:body,p_ip:await ipHash(req)});
    if(result==='ok')return json({ok:true});
    if(result==='limited')return json({error:'limited'},429);
    if(result==='missing')return json({error:'missing'},404);
    return json({error:'invalid'},400);
  }catch{return json({error:'unavailable'},503)}
});
