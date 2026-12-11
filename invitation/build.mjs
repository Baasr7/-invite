import {cp, copyFile, mkdir, writeFile} from 'node:fs/promises';
import {render, favicon} from './render.mjs';

await mkdir('dist',{recursive:true});
await cp('static','dist',{recursive:true});
await copyFile('weddingConfig.mjs','dist/weddingConfig.mjs');
const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
if (!process.env.SITE_URL && domain) process.env.SITE_URL = 'https://' + domain;
await writeFile('dist/favicon.svg',favicon);
await writeFile('dist/index.html',render());
