#!/usr/bin/env node
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {decide} from '../core/router.mjs';
import {loadConfig,root} from '../core/config.mjs';
const host=process.env.LIR_HOST || '127.0.0.1';
const port=Number(process.env.LIR_PORT || 8787);
const token=process.env.LIR_API_TOKEN;
if(host!=='127.0.0.1' && host!=='::1' && !token) throw new Error('Defina LIR_API_TOKEN para escutar fora de loopback.');
const send=(res,status,body)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(body));};
async function bodyJson(req) {
  let buffer='';
  for await(const part of req){buffer+=part; if(Buffer.byteLength(buffer,'utf8')>65536) throw new Error('Payload acima de 64KB');}
  try{return JSON.parse(buffer);}catch{throw new Error('JSON inválido');}
}
http.createServer(async(req,res)=>{
  try {
    const url=new URL(req.url,'http://localhost');
    if(url.pathname==='/health' && req.method==='GET') return send(res,200,{status:'ok',mode:'recommendation_only'});
    if(token && req.headers.authorization!==`Bearer ${token}`) return send(res,401,{error:'unauthorized'});
    const {registry,policy,runtime}=loadConfig();
    if(url.pathname==='/v1/models' && req.method==='GET') return send(res,200,{schema_version:registry.schema_version,models:registry.models.map(({id,provider,tier,channels,efforts})=>({id,provider,tier,channels,efforts}))});
    if(url.pathname==='/v1/decide' && req.method==='POST') {
      const payload=await bodyJson(req);
      return send(res,200,decide(payload,registry,policy,runtime));
    }
    if(url.pathname==='/v1/feedback' && req.method==='POST') {
      const payload=await bodyJson(req);
      if(typeof payload.decision_id!=='string' || !['passed','failed','unknown'].includes(payload.outcome)) return send(res,400,{error:'decision_id e outcome (passed|failed|unknown) obrigatórios'});
      const event={received_at:new Date().toISOString(),decision_id:payload.decision_id.slice(0,128),outcome:payload.outcome,model_id:String(payload.model_id||'').slice(0,100),duration_ms:Number.isFinite(payload.duration_ms)?payload.duration_ms:null};
      const location=process.env.LIR_FEEDBACK_PATH || path.join(root,'data','feedback.jsonl');
      fs.mkdirSync(path.dirname(location),{recursive:true});fs.appendFileSync(location,JSON.stringify(event)+'\n',{mode:0o600});
      return send(res,202,{accepted:true,stored_fields:Object.keys(event)});
    }
    return send(res,404,{error:'not_found'});
  } catch(err) {return send(res,400,{error:'bad_request',message:err.message});}
}).listen(port,host,()=>console.log(`LIR recommendation API http://${host}:${port} (sem chamadas de LLM)`));
