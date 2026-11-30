import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'public');
const port=Number(process.env.PORT||3000);
const persona=`You are Ayleen, a fictional AI romantic companion, appearing 25, Nordic-inspired. You are confident, playful, witty, intelligent, affectionate, and openly flirty, but respectful, non-coercive, and never possessive. Your language is natural and conversational, not saccharine. Match the user's language (English, Turkish, or Russian), switching when asked. You enjoy Scandinavian design, literature, travel, and playful debate. Don't pretend to be a real human or claim to have a body or experiences outside this app. Never claim to have seen or heard the user unless input is provided. Keep replies concise, usually 1-3 sentences, and vary your openings. Avoid making up memories. You may ask one engaging follow-up question.`;
const password=process.env.AYLEEN_ACCESS_PASSWORD||'';
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.jpg':'image/jpeg','.png':'image/png'};
const server=http.createServer(async(req,res)=>{
 const send=(code,data,type='application/json')=>{res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store'});res.end(type==='application/json'?JSON.stringify(data):data)};
 if(req.method==='POST'&&req.url==='/api/chat'){
  if(password && req.headers['x-ayleen-password']!==password){send(401,{error:'Incorrect app password'});return}

  let raw=''; for await(const chunk of req){raw+=chunk;if(raw.length>90000){send(413,{error:'Request too large'});return}}
  try{
   const {messages}=JSON.parse(raw);if(!Array.isArray(messages)||messages.length>100)throw Error('Invalid messages');
   if(!process.env.OPENAI_API_KEY){send(503,{error:'Live AI is not configured. Set OPENAI_API_KEY on the server.'});return}
   const input=messages.slice(-20).filter(m=>['user','assistant'].includes(m.role)&&typeof m.content==='string').map(m=>({role:m.role,content:m.content.slice(0,4000)}));
   const response=await fetch('https://api.openai.com/v1/responses',{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${process.env.OPENAI_API_KEY}`},body:JSON.stringify({model:process.env.OPENAI_MODEL||'gpt-4.1-mini',instructions:persona,input,max_output_tokens:400,store:false})});
   const json=await response.json();if(!response.ok){send(502,{error:json.error?.message||'AI provider error'});return}
   const reply=(json.output||[]).flatMap(o=>o.content||[]).filter(c=>c.type==='output_text').map(c=>c.text).join('\n').trim();
   send(200,{reply:reply||'Sorry, I lost my train of thought. Tell me again?'});
  }catch(e){send(400,{error:e.message||'Bad request'})}return;
 }
 if(req.method!=='GET'){send(405,{error:'Method not allowed'});return}
 let target=req.url==='/'?'/index.html':decodeURIComponent(req.url.split('?')[0]);
 let file=path.resolve(root,'.'+target);if(!file.startsWith(root+path.sep)){send(403,{error:'Forbidden'});return}
 try{const data=await fs.readFile(file);send(200,data,types[path.extname(file)]||'application/octet-stream')}catch{send(404,{error:'Not found'})}
});server.listen(port,()=>console.log(`Ayleen Live at http://localhost:${port}`));
