// node scripts/build.mjs <folder>: writes the published site, English at / and Korean at /ko/.
import {cpSync,mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'

const SITE='https://game.seorilabs.com'
const root=fileURLToPath(new URL('..',import.meta.url))
const quote=text=>text.replaceAll('"','&quot;')
const address=(lang,path)=>SITE+(lang==='ko'?'/ko/':'/')+path

// Old links and saved choices keep working: readers who chose Korean, or whose browser is Korean, move from an
// English address to its Korean one. Korean addresses never move anyone, so search engines can read both.
const REDIRECT=`<script>{let s;try{s=localStorage.getItem('arcade:lang')}catch{}if((s||navigator.language).startsWith('ko'))location.replace('/ko'+location.pathname+location.search+location.hash)}</script>`

function page(source,lang,path){
  const en=lang==='en'
  let words=0
  const html=source
    .replace('<html lang="ko">',`<html lang="${lang}">`)
    .replace(/(<button id="language"[^>]*) lang="en"/,`$1 lang="${en?'ko':'en'}"`)
    .replace(/<meta name="description" content="([^"]*)" data-en="([^"]*)">/,(_,ko,other)=>{
      words++
      return `<meta name="description" content="${en?other:ko}" data-ko="${ko}" data-en="${other}">`
    })
    .replace(/<(\w+)([^>]*) data-en="([^"]*)"([^>]*)>([^<]*)<\/\1>/g,(_,tag,before,other,after,ko)=>{
      words++
      return `<${tag}${before} data-ko="${quote(ko)}" data-en="${other}"${after}>${en?other:ko}</${tag}>`
    })
    // Files are shared by both languages; links between pages stay relative, so they stay in the page's language.
    .replace(/(href|src)="(?:\.\.\/)*((?:assets|src)\/[^"]*)"/g,'$1="/$2"')
  if(words!==source.split(' data-en=').length-1) throw Error(`${path||'home'}: data-en is only for elements that hold plain text`)
  const title=html.match(/<title[^>]*>([^<]*)</)[1],about=html.match(/<meta name="description" content="([^"]*)"/)[1]
  const head=[`<link rel="canonical" href="${address(lang,path)}">`,
    ...[['en','en'],['ko','ko'],['x-default','en']].map(([tag,to])=>`<link rel="alternate" hreflang="${tag}" href="${address(to,path)}">`),
    ...Object.entries({type:'website',site_name:'Seori Arcade',locale:en?'en_US':'ko_KR',url:address(lang,path),title:quote(title),description:about,
      image:`${SITE}/assets/share/${path.split('/')[1]??'home'}.png`,'image:width':1200,'image:height':630}).map(([key,value])=>`<meta property="og:${key}" content="${value}">`),
    '<meta name="twitter:card" content="summary_large_image">']
  return html.replace('<meta charset="utf-8">',`<meta charset="utf-8">${en?'\n'+REDIRECT:''}`).replace('</head>',head.join('\n')+'\n</head>')
}

export function build(out){
  const games=readdirSync(join(root,'play'),{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>`play/${d.name}/`).sort()
  const paths=['',...games]
  for(const path of paths){
    const source=readFileSync(join(root,path,'index.html'),'utf8')
    for(const lang of ['en','ko']){
      const file=join(out,lang==='ko'?'ko':'',path,'index.html')
      mkdirSync(dirname(file),{recursive:true})
      writeFileSync(file,page(source,lang,path))
    }
  }
  for(const shared of ['404.html','assets','src']) cpSync(join(root,shared),join(out,shared),{recursive:true})
  // Publish only the single-threaded runtime files. Game data loads on Play.
  for(const ext of ['js','wasm','audio.worklet.js','audio.position.worklet.js']){
    const data=readFileSync(join(root,'vendor/godot/4.7.2','godot.'+ext+'.gz'))
    writeFileSync(join(out,'assets/amberwatch/amberwatch.'+ext),gunzipSync(data))
  }
  const links=path=>['en','ko'].map(lang=>`<xhtml:link rel="alternate" hreflang="${lang}" href="${address(lang,path)}"/>`).join('')
  writeFileSync(join(out,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${paths.flatMap(path=>['en','ko'].map(lang=>`<url><loc>${address(lang,path)}</loc>${links(path)}</url>`)).join('\n')}
</urlset>
`)
  writeFileSync(join(out,'robots.txt'),`User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  if(!process.argv[2]) throw Error('usage: node scripts/build.mjs <folder>')
  build(process.argv[2])
}
