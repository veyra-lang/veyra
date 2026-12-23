import {createServer} from 'node:http'
import {readFile,stat,realpath} from 'node:fs/promises'
import {extname,resolve,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
const base=fileURLToPath(new URL('../docs/',import.meta.url))
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.wasm':'application/wasm',
  '.txt':'text/plain; charset=utf-8','.vey':'text/plain; charset=utf-8','.zip':'application/zip','.tgz':'application/gzip','.bin':'application/octet-stream','.xml':'application/xml',
  '.json':'application/json','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.mp4':'video/mp4'}
const port=Number(process.argv[2]||4173)
createServer(async(req,res)=>{
  try {
    if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{'Allow':'GET, HEAD'});res.end();return}
    let path=resolve(base,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname))
    if(path!==resolve(base)&&!path.startsWith(resolve(base)+sep))throw Error()
    if((await stat(path)).isDirectory())path=resolve(path,'index.html')
    path=await realpath(path)
    if(!path.startsWith((await realpath(base))+sep))throw Error()
    const body=await readFile(path)
    res.writeHead(200,{'Content-Type':types[extname(path)]||'application/octet-stream','Cache-Control':'no-store','Content-Length':body.length,'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'})
    res.end(req.method==='HEAD'?undefined:body)
  }catch{res.writeHead(404);res.end('Not found')}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/'))
