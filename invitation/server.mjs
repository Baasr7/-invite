import http from 'node:http';
import {readFile, mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import cfg from './weddingConfig.mjs';
import {handleRsvp} from './lib/rsvp.mjs';
import {render,favicon} from './render.mjs';

const root = dirname(fileURLToPath(import.meta.url));
async function localStore() {
  const database = resolve(process.env.RSVP_DB || resolve(root,'data/replies.sqlite'));
  await mkdir(dirname(database),{recursive:true,mode:0o700});
  const db = new DatabaseSync(database);
  db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS replies (token TEXT PRIMARY KEY, guest TEXT NOT NULL, attendance TEXT NOT NULL, guests INTEGER NOT NULL, events TEXT NOT NULL, received_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)');
  const insert = db.prepare('INSERT INTO replies(token,guest,attendance,guests,events) VALUES(?,?,?,?,?) ON CONFLICT(token) DO NOTHING');
  const lookup = db.prepare('SELECT guest,attendance,guests,events FROM replies WHERE token=?');
  return ({token, guest, attendance, guests, events}) => {
    const result = insert.run(token, guest, attendance, guests, events);
    return result.changes ? null : lookup.get(token);
  };
}
const save = process.env.DATABASE_URL
  ? (await import('./lib/postgres.mjs')).savePostgres
  : await localStore();
const files = new Map([
  ['/gate-leaf.svg',['static/gate-leaf.svg','image/svg+xml']],['/blossom.svg',['static/blossom.svg','image/svg+xml']],
  ['/garden.webp',['static/garden.webp','image/webp']],['/blossom-branch.webp',['static/blossom-branch.webp','image/webp']],
  ['/garden.css',['static/garden.css','text/css']],['/atmosphere.js',['static/atmosphere.js','text/javascript']],
  ['/wedding-music.mp3',['static/wedding-music.mp3','audio/mpeg']],
  ['/invitation.jpg',['static/invitation.jpg','image/jpeg']],['/style.css',['static/style.css','text/css']],['/app.js',['static/app.js','text/javascript']],
  ['/genie.js',['static/genie.js','text/javascript']],['/weddingConfig.mjs',['weddingConfig.mjs','text/javascript']],
  ['/fonts/script.woff',['static/fonts/script.woff','font/woff']],['/fonts/serif.woff',['static/fonts/serif.woff','font/woff']],
  ['/card-flowers.webp',['static/card-flowers.webp','image/webp']]
]);
// The owner-only Cloud preview may also offer the distributable source archive.
if(process.env.PREVIEW_ARCHIVE) files.set('/download/invitation.zip',[resolve(process.env.PREVIEW_ARCHIVE),'application/zip']);
const html = render();
function json(res,code,body) {
  res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});
  res.end(JSON.stringify(body));
}
const server = http.createServer(async (req,res) => {
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
  try {
    const path = new URL(req.url,'http://localhost').pathname;
    if(path===cfg.rsvp.endpoint && req.method==='POST') {
      const request = new Request('http://localhost'+path,{method:'POST',headers:req.headers,body:req,duplex:'half'});
      const result = await handleRsvp(request,save);
      res.writeHead(result.status,Object.fromEntries(result.headers));
      return res.end(await result.text());
    }
    if(!['GET','HEAD'].includes(req.method)) return json(res,405,{message:'Method not supported.'});
    let type,body;
    if(path==='/' || path==='/wedding-invitation') {type='text/html; charset=utf-8';body=html}
    else if(path==='/favicon.svg') {type='image/svg+xml';body=favicon}
    else if(files.has(path)) {
      const [file,mime]=files.get(path);type=mime;body=await readFile(resolve(root,file));
    } else return json(res,404,{message:'Page not found.'});
    if (type==='audio/mpeg') {
      res.setHeader('Accept-Ranges','bytes');
      const range = req.headers.range;
      if (range) {
        const match = /^bytes=(\d*)-(\d*)$/.exec(range);
        const start = match?.[1] ? Number(match[1]) : Math.max(0,body.length-Number(match?.[2]));
        const end = match?.[1] && match[2] ? Math.min(body.length-1,Number(match[2])) : body.length-1;
        if (!match || (!match[1] && !match[2]) || start>end || start>=body.length) {
          res.writeHead(416,{'Content-Range':'bytes */'+body.length});return res.end();
        }
        res.writeHead(206,{'Content-Type':type,'Content-Range':'bytes '+start+'-'+end+'/'+body.length,'Content-Length':end-start+1});
        return res.end(req.method==='HEAD'?undefined:body.subarray(start,end+1));
      }
      res.setHeader('Content-Length',body.length);
    }
    res.writeHead(200,{'Content-Type':type}); res.end(req.method==='HEAD'?undefined:body);
  } catch(err) {
    console.error('Request failed:',err.code || err.name);
    if(!res.headersSent) json(res,503,{message:'The invitation service is temporarily unavailable. Please try again.'});
    else res.end();
  }
});
server.listen(Number(process.env.PORT || 3000),process.env.HOST || '0.0.0.0',()=>console.log('Invitation listening on port',server.address().port));
