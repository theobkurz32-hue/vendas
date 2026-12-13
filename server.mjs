import http from 'node:http';
import {timingSafeEqual,createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL('./',import.meta.url));
const key=process.env.OPENAI_API_KEY||'';
const password=process.env.OMEGA_STUDIO_PASSWORD||'';
const model='gpt-image-2.6-flare';
const daily=Math.max(1,Math.min(20,Number(process.env.OMEGA_DAILY_REQUESTS)||5));
const allowed='https://theobkurz32-hue.github.io';
const sizes=new Set(['1024x1024','1152x2048','1024x1536','1536x864','1024x1280']);
const ready=()=>Boolean(key&&password.length>=20);
let date='',used=0,busy=false;
function reset(){const d=new Date().toISOString().slice(0,10);if(d!==date){date=d;used=0}}
function auth(req){const a=String(req.headers.authorization||'');return timingSafeEqual(createHash('sha256').update(a).digest(),createHash('sha256').update('Bearer '+password).digest())}
function send(res,code,data){res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data))}
async function readJSON(req){let total=0,parts=[];for await(const c of req){total+=c.length;if(total>12*1024*1024){const e=Error('Arquivo muito grande');e.status=413;throw e}parts.push(c)}try{return JSON.parse(Buffer.concat(parts).toString('utf8'))}catch{const e=Error('JSON inválido');e.status=400;throw e}}
const files=new Map([['/','index.html'],['/index.html','index.html'],['/studio.html','studio.html'],['/studio.js','studio.js'],['/scout.js','scout.js'],['/sw.js','sw.js'],['/manifest.webmanifest','manifest.webmanifest'],['/icon.svg','icon.svg'],['/data/scout.json','data/scout.json'],['/docs/scout.md','docs/scout.md'],['/docs/studio.md','docs/studio.md']]);
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.md':'text/plain; charset=utf-8'};
const server=http.createServer(async(req,res)=>{try{
 const pathname=new URL(req.url,'http://localhost').pathname;const origin=req.headers.origin;
 // Cross-origin access only from the project's GitHub Pages origin; same-origin also works.
 if(origin===allowed){res.setHeader('Access-Control-Allow-Origin',allowed);res.setHeader('Vary','Origin');res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');res.setHeader('Access-Control-Allow-Headers','Authorization, Content-Type')}
 if(req.method==='OPTIONS'&&pathname.startsWith('/api/')){res.writeHead(origin===allowed?204:403);return res.end()}
 if(req.method==='GET'&&pathname==='/health')return send(res,200,{ok:true});
 if(req.method==='GET'&&files.has(pathname)){const f=files.get(pathname),data=await readFile(path.join(root,f));res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','X-Content-Type-Options':'nosniff','Cache-Control':'no-cache','Referrer-Policy':'no-referrer'});return res.end(data)}
 if(req.method!=='POST'||!['/api/test','/api/generate'].includes(pathname))return send(res,404,{error:'Rota não encontrada'});
 if(!ready())return send(res,503,{error:'Servidor sem credenciais configuradas (senha Studio de 20 caracteres ou mais)'});
 if(!auth(req))return send(res,401,{error:'Senha Studio inválida'});
 reset();
 if(pathname==='/api/test')return send(res,200,{ok:true,model,remaining:Math.max(0,daily-used),limitScope:'instância / dia UTC'});
 if(busy)return send(res,429,{error:'Uma geração está em andamento. Não repita a chamada.'});
 if(used>=daily)return send(res,429,{error:'Limite diário desta instância atingido'});
 const b=await readJSON(req);
 if(!b||b.rights!==true||typeof b.product!=='string'||b.product.length>150||!['ad','concept'].includes(b.mode)||typeof b.prompt!=='string'||!b.prompt.trim()||b.prompt.length>6000||!sizes.has(b.size)||!['low','medium','high'].includes(b.quality))return send(res,400,{error:'Campos inválidos ou autorização de uso ausente'});
 const ref=b.reference;
 if(b.mode==='ad'&&!ref)return send(res,400,{error:'Anexe a foto original autorizada'});
 if(ref&&(typeof ref!=='string'||ref.length>11200000||!/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=\r\n]+$/.test(ref)))return send(res,400,{error:'Referência deve ser JPEG, PNG ou WebP de até 8 MB'});
 // Recheck after asynchronous request parsing to avoid parallel requests bypassing the limit.
 reset();if(busy||used>=daily)return send(res,429,{error:'Limite ou geração simultânea'});
 busy=true;used++;
 try{
 const prompt=b.prompt+'\nRestrições obrigatórias: '+(b.mode==='ad'?'preserve as características do produto visíveis na fotografia real; não invente desempenho, acessórios ou certificações.':'marque claramente CONCEITO ILUSTRATIVO; não apresente como foto verificada.')+' Não fabrique descontos, avaliações ou resultados.';
 const payload={model,prompt,size:b.size,quality:b.quality,n:1,output_format:'png',safety_identifier:'omega-studio-single-operator'};
 if(ref)payload.images=[{image_url:ref}];
 const upstream=await fetch('https://api.openai.com/v1/images/'+(ref?'edits':'generations'),{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(210000)});
 const j=await upstream.json().catch(()=>({}));
 if(!upstream.ok){const code=upstream.status;const errors={401:'Chave OpenAI inválida ou revogada',403:'Projeto sem acesso ao modelo; verifique permissões e verificação da organização',429:'Limite ou saldo da API; confira a conta OpenAI',400:'API rejeitou parâmetros ou imagem; confira o arquivo e o modelo'};return send(res,code>=400&&code<500?code:502,{error:errors[code]||'Falha na API de imagens',providerStatus:code})}
 const b64=j.data?.[0]?.b64_json;if(typeof b64!=='string'||!b64.length)return send(res,502,{error:'API não retornou imagem'});
 return send(res,200,{ok:true,b64,model,remaining:Math.max(0,daily-used)});
 }catch{return send(res,502,{error:'Falha ou timeout no provedor. Confira o consumo antes de repetir.'})}finally{busy=false}
 }catch(e){if(!res.headersSent)send(res,e.status||500,{error:e.status?e.message:'Falha interna'});else res.end()}
});
server.requestTimeout=250000;server.headersTimeout=30000;
server.listen(Number(process.env.PORT)||10000,'0.0.0.0');
