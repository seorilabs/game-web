import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,mkdtempSync,readFileSync,readdirSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {build} from '../scripts/build.mjs'

const SITE='https://game.seorilabs.com'
const out=mkdtempSync(join(tmpdir(),'game-web-'))
build(out)
process.on('exit',()=>rmSync(out,{recursive:true}))
const read=path=>readFileSync(join(out,path),'utf8')
const games=readdirSync(new URL('../play',import.meta.url),{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name)
const paths=['',...games.map(id=>`play/${id}/`)]
const pages=paths.flatMap(path=>[['en',path],['ko','ko/'+path]].map(([lang,url])=>({lang,path,url,html:read(url+'index.html')})))
const one=(html,pattern)=>{ const all=[...html.matchAll(pattern)]; assert.equal(all.length,1,String(pattern)); return all[0][1] }
const title=html=>one(html,/<title[^>]*>([^<]*)<\/title>/g)
const meta=(html,name)=>one(html,new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`,'g'))
const link=(html,rel)=>one(html,new RegExp(`<link rel="${rel}" href="([^"]*)"`,'g'))
const hangul=/[가-힣]/

test('build: every page is published in English and in Korean at its own address',()=>{
  assert.ok(games.length>=17)
  for(const {lang,path,url,html} of pages){
    assert.equal(one(html,/<html lang="(\w+)"/g),lang,url)
    assert.equal(link(html,'canonical'),`${SITE}/${url}`)
    for(const [tag,to] of [['en',path],['ko','ko/'+path],['x-default',path]]) assert.ok(html.includes(`<link rel="alternate" hreflang="${tag}" href="${SITE}/${to}">`),url+tag)
  }
})

test('build: words outside the language button match the page language without running scripts',()=>{
  for(const {lang,url,html} of pages){
    const seen=html.slice(html.indexOf('<body')).replace(/<button id="language".*?<\/button>/s,'').replace(/<(style|script|noscript).*?<\/\1>/gs,'').replace(/<[^>]*>/g,' ')
    if(lang==='en') assert.doesNotMatch(seen,hangul,url)
    else assert.match(html,/<h1[^>]*>[^<]*[가-힣]/,url)
    assert.match(html,lang==='en'?/<button id="language"[^>]* lang="ko"[^>]*>한국어</:/<button id="language"[^>]* lang="en"[^>]*>E/,url)
  }
})

test('build: titles and descriptions are written for search in each language',()=>{
  for(const lang of ['en','ko']){
    const all=pages.filter(p=>p.lang===lang)
    for(const get of [title,html=>meta(html,'description')]) assert.equal(new Set(all.map(p=>get(p.html))).size,all.length,'unique per page')
    for(const {url,html} of all){
      const [name,about]=[title(html),meta(html,'description')]
      assert.equal(hangul.test(name),lang==='ko',url); assert.equal(hangul.test(about),lang==='ko',url)
      // The kind of game follows its own name, so people who do not know the name can find it.
      assert.match(name,url.includes('play/')?/^.+ - .+ \| Seori Arcade$/:/^Seori Arcade - .+$/,url)
      assert.ok(name.length<=(lang==='ko'?45:65),name)
      assert.ok(about.length>=(lang==='ko'?40:80)&&about.length<=(lang==='ko'?110:170),`${url} ${about.length}`)
      assert.equal(meta(html,'og:title'),name); assert.equal(meta(html,'og:description'),about); assert.equal(meta(html,'og:url'),`${SITE}/${url}`)
    }
  }
})

test('build: every page has a share picture of the right size',()=>{
  for(const {path,html} of pages){
    const image=meta(html,'og:image'); assert.equal(image,`${SITE}/assets/share/${path.split('/')[1]??'home'}.png`)
    const png=readFileSync(join(out,image.slice(SITE.length)))
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1200,630],image)
    assert.ok(png.length<300_000,image+' '+png.length)
  }
})

test('build: only English addresses send Korean readers on, and every local link works',()=>{
  for(const {lang,url,html} of pages){
    assert.equal(html.includes('location.replace'),lang==='en',url)
    for(const [,ref] of html.matchAll(/(?:href|src)="([^"#?]+)/g)){
      const to=new URL(ref,`${SITE}/${url}`); if(to.origin!==SITE) assert.fail(ref)
      assert.ok(existsSync(join(out,to.pathname,to.pathname.endsWith('/')?'index.html':'')),url+' '+ref)
    }
    for(const [,ref] of html.matchAll(/<a [^>]*href="([^"]*)"/g)) assert.equal(new URL(ref,`${SITE}/${url}`).pathname.startsWith('/ko/'),lang==='ko',url+' '+ref)
  }
})

test('build: the site map lists every address and robots.txt points to it',()=>{
  const map=read('sitemap.xml')
  assert.deepEqual([...map.matchAll(/<loc>([^<]*)<\/loc>/g)].map(m=>m[1]).sort(),pages.map(p=>`${SITE}/${p.url}`).sort())
  assert.equal(map.match(/hreflang="ko"/g).length,pages.length)
  assert.match(read('robots.txt'),new RegExp(`^User-agent: \\*\\nAllow: /\\n\\nSitemap: ${SITE}/sitemap.xml\\n$`))
  assert.ok(existsSync(join(out,'404.html')))
  for(const hidden of ['tests','docs','scripts','README.md']) assert.ok(!existsSync(join(out,hidden)),hidden)
})
