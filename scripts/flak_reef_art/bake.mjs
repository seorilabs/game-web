// Draws assets/flak-reef/*.webp from models.mjs in headless Chromium.
//   npm install three@0.180.0        (in any folder outside this repository)
//   THREE=<that folder>/node_modules/three node scripts/flak_reef_art/bake.mjs [name ...]
// Playwright has to be resolvable, for example through NODE_PATH.
import {createServer} from 'node:http'
import {createRequire} from 'node:module'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {join,extname} from 'node:path'
import {fileURLToPath} from 'node:url'
const {chromium}=createRequire(import.meta.url)('playwright')
const root=fileURLToPath(new URL('../..',import.meta.url)),three=process.env.THREE,out=process.env.OUT??join(root,'assets/flak-reef')
if(!three)throw Error('Set THREE to the folder of the three package')
const kinds=['gun','pulse','missile','cryo','radar','rail'],foes=['ray','needle','jelly','polyp','shell','squid','eel','lantern','whale']
const all=['base',...kinds.map(k=>'head-'+k),...foes.map(k=>'foe-'+k),'robot','missile','clouds','cover',...[0,1,2].flatMap(i=>[`deck-${i}-wide`,`deck-${i}-tall`])]
const names=process.argv.slice(2).length?process.argv.slice(2):all
const server=createServer(async(q,r)=>{
  const path=decodeURIComponent(q.url.split('?')[0])
  try{const data=await readFile(path.startsWith('/three/')?join(three,path.slice(7)):join(root,path));r.setHeader('content-type',{'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript'}[extname(path)]??'application/octet-stream');r.end(data)}
  catch{r.statusCode=404;r.end()}
}).listen(0,'127.0.0.1')
await new Promise(done=>server.once('listening',done))
await mkdir(out,{recursive:true})
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
const queue=[...names]
await Promise.all([0,1].map(async()=>{
  const page=await browser.newPage();page.on('pageerror',e=>console.error(String(e)));page.on('console',m=>m.type()==='error'&&console.error(m.text()))
  await page.goto(`http://127.0.0.1:${server.address().port}/scripts/flak_reef_art/page.html`);await page.waitForFunction('window.ready')
  for(let name;name=queue.shift();){
    const data=Buffer.from((await page.evaluate(n=>window.bake(n),name)).split(',')[1],'base64')
    await writeFile(join(out,name+'.webp'),data);console.log(name,Math.round(data.length/1024)+'KB')
  }
}))
await browser.close();server.close()
