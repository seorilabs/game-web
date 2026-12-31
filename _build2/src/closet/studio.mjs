// The studio screen: stage on one side, parts on the other. State is one immutable show object, so undo is a list of shows.
// Every dress-up game opens this same screen with its own figure, parts, concepts and words. See app.mjs for what a game brings.
// A game may also bring told(key, before, next): what to say when a pick changed something else.
// An item with custom:'preset' brings its own list of {name, look} to put on at once.
import {el,t,lang,language} from '../../assets/language.mjs'
import {box as statsBox} from '../../assets/stats.mjs'
import {fabric} from './fabric.mjs'
import {prepare,ready,small} from './backdrops.mjs'
import {swatches} from './catalogue.mjs'
import {MAX_MEMBERS,NAME_MAX,letters,cleanName} from './state.mjs'
import {colorNames} from './color.mjs'
import {dayNumber,met} from './concepts.mjs'
import {sheet} from './camera.mjs'
import {covered} from './cover.mjs'
import {vault,LOOK_MAX} from './vault.mjs'
import {ICONS} from './icons.mjs'

export function studio(game) {
  const {doll,SCENES,PATTERNS,collections,TABS,ZOOMS,colorsOf,matters,hidden,GROUPS,SCHEMES,OUTFITS,CONCEPTS,conceptOf}=game
  const {choose,hides,tint,wearOutfit,shuffle,freshShow,encode,decode,compose,cardSvg,cardPng,paperPng,footOf,changed}=game
  // Words that name who is being dressed differ between games. An entry is [Korean, English] or a function that makes one.
  const words=(k,...v)=>{ const w=game.words[k]; return typeof w==='function'?w(...v):w }, say=(k,...v)=>t(...words(k,...v))
  const box=(()=>{ try { localStorage.getItem('x'); return localStorage } catch { return {getItem:()=>null,setItem(){ throw 0 }} } })()
  const store=vault(box,game.store), calm=matchMedia('(prefers-reduced-motion:reduce)')
  let saved=store.start()
  let show=saved.show, locks=new Set((saved?.locks??[]).filter(k=>k in GROUPS)), picked=saved?.concept, stamps=store.stamps()
  let past=[], future=[], tab='wear', subs={...game.subs}, paint={}, close=true, together=false
  let uid=0, warned=false, lastEdit={key:'',at:0}

  const n=t, name=o=>t(...o.name), esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`)
  const src=svg=>'data:image/svg+xml,'+encodeURIComponent(svg)
  const me=()=>show.members[show.at], look=()=>me().look
  const callName=(m,i)=>m.name||say('member',i+1)
  const item=()=>TABS.find(x=>x.id===tab).items.find(x=>x.key===subs[tab])
  const h=(tag,props={},html)=>{ const e=document.createElement(tag); for (const [k,v] of Object.entries(props)) if (k in e&&k!=='list') e[k]=v; else e.setAttribute(k,v); if (html!=null) e.innerHTML=html; return e }
  // Keyboard and screen-reader users keep their place: redrawing returns focus to the same control, or to the one now standing there.
  const mark=e=>e.id||e.dataset.f||e.dataset.tab||e.dataset.sub||e.getAttribute('aria-label')||e.textContent
  const controls=box=>[...box.querySelectorAll('button,input,textarea')].filter(e=>!e.disabled&&!e.hidden)
  let typing=false
  for (const [k,v] of [['keydown',true],['pointerdown',false]]) addEventListener(k,()=>{ typing=v },true)
  const focusOn=e=>e?.focus({preventScroll:true,focusVisible:typing})
  function redraw(box, nodes) {
    const a=document.activeElement, was=box.contains(a)&&a!==box, at=was?controls(box).indexOf(a):-1, key=was&&mark(a)
    box.replaceChildren(...nodes)
    if (!was) return
    const list=controls(box); focusOn(list.find(e=>mark(e)===key)??list[Math.max(0,Math.min(at,list.length-1))])
  }
  const lost=()=>!document.activeElement||document.activeElement===document.body
  const focusList=()=>focusOn(el('subs').querySelector('[aria-current]')), focusMember=()=>focusOn(el('members').querySelector('[aria-current]'))
  // Switched off for now, but still there to hear about: a disabled button would drop focus.
  const off=(b,v)=>b.setAttribute('aria-disabled',v), isOff=b=>b.getAttribute('aria-disabled')==='true'
  const iconButton=(id,icon,ko,en,cls='tool')=>`<button type="button" id="${id}" class="${cls}" data-ko-label="${ko}" data-en-label="${en}">${ICONS[icon]}</button>`

  el('studio').innerHTML=`
  <section id="stage">
    <div id="view"></div>
    <button type="button" id="concept"></button>
    <div id="members"></div>
    <button id="solo" class="solo" type="button" data-ko-label="${words('create')[0]}" data-en-label="${words('create')[1]}" hidden>${ICONS.plus}<span data-en="${words('fresh')[1]}">${words('fresh')[0]}</span></button>
    <div id="tools">${iconButton('mix-all','mix','전부 섞기','Shuffle everything','tool big')}${iconButton('undo','undo','되돌리기','Undo')}${iconButton('redo','redo','다시 하기','Redo')}${iconButton('zoom','zoom','가까이 보기','Zoom')}${iconButton('together','group',...words('seeGroup'))}</div>
  </section>
  <section id="panel">
    <nav id="tabs"></nav>
    <div id="subrow"><div id="subs"></div>${iconButton('mix-tab','mix','이 탭만 섞기','Shuffle this tab','tool flat')}${iconButton('lock','unlock','섞을 때 이 탭 지키기','Keep this tab when shuffling','tool flat')}</div>
    <div id="colors"></div>
    <p id="hint" aria-live="polite" hidden></p>
    <div id="grid"></div>
  </section>
  <dialog id="dialog" aria-labelledby="dialog-title"></dialog>
  <div id="toast" role="status"></div>
  <i id="ruler" aria-hidden="true">가</i>`

  // Held by reference: it moves into an open dialog to stay above it, and dialogs redraw their children.
  const toastBox=el('toast')

  // ---------- state ----------
  function commit(next, key='') {
    // Choosing what is already on is not a step to undo.
    if (JSON.stringify(next)===JSON.stringify(show)) return
    const now=Date.now()
    // Dragging inside the color picker is one step, not a hundred.
    if (!key||key!==lastEdit.key||now-lastEdit.at>900) { past.push(show); if (past.length>80) past.shift() }
    lastEdit={key,at:now}; future=[]; show=next; paintAll()
  }
  function step(from,to) {
    if (!from.length) return
    to.push(show); show=from.pop(); lastEdit={key:'',at:0}; paintAll()
  }
  const setLook=(next,key)=>commit({...show,members:show.members.map((m,i)=>i===show.at?{...m,look:next}:m)},key)
  const setMember=patch=>commit({...show,members:show.members.map((m,i)=>i===show.at?{...m,...patch}:m)})
  let pending=0
  function keep() {
    clearTimeout(pending); pending=0
    Object.assign(saved,{show,locks:[...locks],concept:picked})
    const result=store.save(saved)
    if (result==='conflict') {
      follow()
      toast(n('다른 창에서 먼저 바꾼 내용을 불러왔어요.','Loaded a newer change from another tab.'))
    } else if (!result) warnStorage()
  }
  function loadTeam(record, at, all=false) {
    saved=record
    show=at==null?record.show:{...record.show,at}
    locks=new Set((record.locks??[]).filter(k=>k in GROUPS)); picked=record.concept
    past=[]; future=[]; lastEdit={key:'',at:0}; together=all; viewNow=null
    toastBox.classList.remove('on'); toastBox.replaceChildren()
  }
  function visit(record, at, all=false) {
    if (pending) keep()
    const latest=store.get(record.id)
    if (!latest||latest.raw!==record.raw) return library()
    if (saved.id!==latest.id) loadTeam(latest,at,all)
    else { if (at!=null) show={...show,at}; together=all; viewNow=null }
    el('dialog').close()
    if (at!=null) keep()
    else if (!store.select(saved.id)) warnStorage()
    draw(); focusMember()
  }
  function createTeam(next, all=false, concept=null) {
    if (pending) keep()
    const number=store.teams().reduce((m,v)=>Math.max(m,v.number||0),0)+1
    loadTeam({id:crypto.randomUUID(),number,show:next,concept},null,all)
    el('dialog').close(); tab='wear'; subs.wear='set'; close=true
    keep(); draw(); focusMember()
    if (!store.unsaved(saved.id)) toast(say('newStage'))
  }
  function newSolo() {
    const next=shuffle(freshShow(),game.newcomer)
    const outfit=OUTFITS[Math.floor(Math.random()*OUTFITS.length)]
    Object.assign(next.members[0].look,outfit.look)
    createTeam(next)
  }
  // Follow edits to our team only. A tab editing another team keeps its own selection.
  function follow() {
    if (pending||store.raw(saved.id)===(saved.raw??null)) return false
    const other=store.get(saved.id)
    if (!other) {
      const next=store.start()
      loadTeam(next)
      if (el('dialog').open) {
        if (document.activeElement?.type==='text') document.activeElement.onchange=null
        el('dialog').close()
      }
      toast(say('changedElsewhere'))
    } else {
      if (JSON.stringify(other.show)!==JSON.stringify(show)) { past.push(show); if (past.length>80) past.shift(); lastEdit={key:'',at:0}; future=[] }
      show=other.show; saved=other; locks=new Set(other.locks.filter(k=>k in GROUPS)); picked=other.concept
    }
    draw(); return true
  }
  function catchUp(changed) {
    const current=follow()
    stamps={...stamps,...store.stamps()}; drawConcept()
    if (!el('dialog').open) return
    if (current&&document.activeElement?.type==='text') {
      // Never apply a name typed for one member to a different member selected in another tab.
      document.activeElement.onchange=null
      toast(say('loadedElsewhere'))
    }
    if (current||changed&&el('find-team')&&document.activeElement!==el('find-team')) reopen?.()
  }
  addEventListener('storage',e=>{ if (e.key?.startsWith(game.store.prefix)) catchUp(true) })
  function warnStorage() { if (!warned||store.unsaved(saved.id)&&!saved.raw&&!el('toast').classList.contains('on')) { warned=true; toast(n('이 브라우저에는 저장되지 않아요. 카드나 링크로 간직해 주세요.','This browser is not saving. Keep your look as a card or link.')) } }
  addEventListener('pagehide',()=>{ if (pending) keep() })
  const goal=()=>picked?.day===dayNumber()?CONCEPTS.find(c=>c.id===picked.id):conceptOf(dayNumber())

  let toastTimer=0
  function toast(text, action, run) {
    const box=toastBox; box.replaceChildren(h('span',{textContent:text}))
    if (action) box.append(h('button',{type:'button',textContent:action,onclick:()=>{ box.classList.remove('on'); box.replaceChildren(); run(); if (!el('dialog').open) focusMember(); else if (lost()) focusOn(controls(el('dialog'))[0]) }}))
    const host=el('dialog').open?el('dialog'):el('studio')
    if (box.parentNode!==host) host.append(box)
    box.classList.add('on'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>box.classList.remove('on'),action?6000:3200)
  }

  // ---------- stage ----------
  let frame={w:600,h:900,at:[]}, viewNow=null, tween=0
  let waiting
  const retry=run=>toast(n('배경을 불러오지 못했어요.','Could not load the backdrop.'),n('다시 시도','Retry'),run)
  function drawStage() {
    const art=SCENES[show.set.scene].art
    if (!ready(art)&&waiting!==art) {
      waiting=art
      prepare(art).then(()=>{
        if (SCENES[show.set.scene].art===art) { drawStage(); gridState=''; drawGrid() }
      },()=>{ if (SCENES[show.set.scene].art===art) retry(drawStage) }).finally(()=>{ if (waiting===art) waiting=null })
    }
    const box=el('view').getBoundingClientRect(), ratio=Math.max(.3,box.width/Math.max(1,box.height)), solo=!together||show.members.length<2
    const base=solo?900:1080, w=Math.max(solo?600:900,base*ratio), hh=w/ratio
    const made=compose(show,{w,h:hh,id:'v',all:!solo,side:solo?0:w*64/Math.max(1,box.width)})
    frame={w,h:hh,at:made.at,solo}
    const arrow=solo?'':made.at.filter(p=>p.i===show.at).map(p=>`<path d="M${p.x+282*p.s} ${p.y+game.figure.arrow*p.s}h${36*p.s}l${-18*p.s} ${22*p.s}Z" fill="#fff" stroke="${game.figure.mark}" stroke-width="5" stroke-linejoin="round"/>`).join('')
    el('view').innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" role="img" preserveAspectRatio="xMidYMid slice">${made.svg}${arrow}</svg>`
    el('view').firstChild.setAttribute('aria-label',solo?n(`${callName(me(),show.at)}의 전신`,`${callName(me(),show.at)}, full look`):say('stageOf',show.members.length))
    setView(viewNow??target())
  }
  function target() {
    const area=close&&frame.solo?ZOOMS[item().zoom??TABS.find(x=>x.id===tab).zoom]:null, z=typeof area==='function'?area(look()):area
    if (!z) return [0,0,frame.w,frame.h]
    const p=frame.at[0], ratio=frame.w/frame.h, high=Math.min(frame.h,Math.max(z[2],z[3]/ratio)*p.s), wide=high*ratio
    return [Math.max(0,Math.min(frame.w-wide,p.x+z[0]*p.s-wide/2)),Math.max(-40*p.s,Math.min(frame.h-high,p.y+z[1]*p.s-high/2)),wide,high]
  }
  const setView=v=>{ viewNow=v; el('view').firstChild?.setAttribute('viewBox',v.map(x=>x.toFixed(1)).join(' ')) }
  function moveView(instant) {
    cancelAnimationFrame(tween)
    const from=viewNow, to=target()
    if (!from||instant||calm.matches) return setView(to)
    const t0=performance.now(), go=now=>{ const k=Math.max(0,Math.min(1,(now-t0)/260)), e=1-(1-k)**3; setView(from.map((x,i)=>x+(to[i]-x)*e)); if (k<1) tween=requestAnimationFrame(go) }
    tween=requestAnimationFrame(go)
  }
  // Tapping the character opens the matching parts. In a group shot it picks the member.
  el('view').onclick=e=>{
    const r=el('view').getBoundingClientRect(), [x,y,w,hh]=viewNow, k=Math.max(r.width/w,r.height/hh), px=x+w/2+(e.clientX-r.left-r.width/2)/k, py=y+hh/2+(e.clientY-r.top-r.height/2)/k
    const hits=frame.at.map(p=>({p,fx:(px-p.x)/p.s,fy:(py-p.y)/p.s})).filter(o=>game.figure.inside(o.fx,o.fy)).reverse()
    if (!hits.length) return goTo('stage/scene')
    const {p,fx,fy}=hits[0]
    if (!frame.solo) { if (p.i!==show.at) { show={...show,at:p.i}; paintAll() } return }
    goTo(game.figure.part(fx,fy,look()))
  }

  // ---------- panel ----------
  const strip=(m,id)=>{ const [x,y,size]=game.figure.portrait; return sheet(size,size,`<g transform="translate(${-x} ${-y})">${doll({...m.look,...game.figure.plain},{id})}</g>`) }
  function drawMembers() {
    const row=el('members'), list=[]
    show.members.forEach((m,i)=>{
      const on=i===show.at, b=h('button',{type:'button',className:'avatar',onclick:()=>{ if (on) return memberDialog(); show={...show,at:i}; paintAll() }},`<img alt="" src="${src(strip(m,'a'))}">${on?ICONS.edit:''}`); b.dataset.f='m'+i
      b.setAttribute('aria-label',on?n(`${callName(m,i)}, 편집`,`${callName(m,i)}, edit`):n(`${callName(m,i)} 꾸미기`,`Style ${callName(m,i)}`)); if (on) b.setAttribute('aria-current','true')
      list.push(b)
    })
    if (show.members.length<MAX_MEMBERS) list.push(h('button',{type:'button',className:'avatar add',id:'add',ariaLabel:say('add'),onclick:addMember},ICONS.plus))
    el('solo').hidden=show.members.length<MAX_MEMBERS
    el('solo').querySelector('span').textContent=say('fresh')
    row.classList.toggle('full',!el('solo').hidden)
    redraw(row,list); row.querySelector('[aria-current]').scrollIntoView({block:'nearest'})
  }
  function addMember() {
    let next={...show,at:show.members.length,members:[...show.members,{name:'',look:look()}]}
    next=shuffle(next,[...game.newcomer,'wear','feet'])
    commit(next); if (lost()) focusMember(); toast(say('added'))
  }
  function goTo(path) {
    const [a,b]=path.split('/'); tab=a; if (b) subs[a]=b
    el('dialog').close?.(); drawPanel(true); moveView()
  }
  function drawTabs() {
    el('tabs').setAttribute('aria-label',n('꾸미기','Parts'))
    redraw(el('tabs'),TABS.map(x=>{ const b=h('button',{type:'button',onclick:()=>goTo(x.id)},`${ICONS[x.id]}<span>${name(x)}</span>${locks.has(x.id)?`<i>${ICONS.lock}</i>`:''}`); b.dataset.tab=x.id; if (x.id===tab) b.setAttribute('aria-current','true'); return b }))
    const now=TABS.find(x=>x.id===tab), row=el('subs')
    redraw(row,now.items.map(x=>{ const b=h('button',{type:'button',textContent:name(x),onclick:()=>goTo(tab+'/'+x.key)}); b.dataset.sub=x.key; if (x.key===subs[tab]) b.setAttribute('aria-current','true'); return b }))
    const on=row.querySelector('[aria-current]'); row.scrollTo({left:on.offsetLeft-row.clientWidth/2+on.offsetWidth/2})
    const locked=locks.has(tab); el('lock').innerHTML=ICONS[locked?'lock':'unlock']; el('lock').setAttribute('aria-pressed',locked)
  }

  const valueOf=k=>k in show.set?show.set[k]:look()[k]
  const put=(keys,v,key)=>keys[0] in show.set?commit({...show,set:{...show.set,...Object.fromEntries(keys.map(k=>[k,v]))}},key):setLook({...look(),...Object.fromEntries(keys.map(k=>[k,v]))},key)
  let theme=-1
  function themes(row) {
    row.hidden=false
    const filters=h('div',{className:'themes'})
    ;[n('전체','All'),...collections.map(name)].forEach((label,i)=>{
      const b=button(label,'',()=>{ theme=i-1; drawColors(); drawGrid(true) })
      b.dataset.theme=i-1; b.setAttribute('aria-pressed',theme===i-1); filters.append(b)
    })
    // A theme may be no more than a way to sort the outfits.
    const parts=collections[theme]?.parts?.length, more=button(n(`파츠 ${parts}종`,`${parts} parts`),'soft',themeDialog)
    more.id='theme-more'
    redraw(row,parts?[filters,more]:[filters])
    const active=filters.children[theme+1]
    filters.scrollLeft=active.offsetLeft-(filters.clientWidth-active.offsetWidth)/2
  }
  function themeDialog() {
    reopen=themeDialog
    const collection=collections[theme], parts=h('div',{className:'collection'})
    const items=TABS.flatMap(t=>t.items)
    for (const [key,k] of [...collection.parts.slice(-3),...collection.parts.slice(0,-3)]) {
      const pattern=key==='topP', it=items.find(x=>x.key===key)
      const b=button(name(pattern?PATTERNS[k]:it.list[k]),'part',()=>{
        el('dialog').close()
        if (pattern) setLook({...look(),topP:k})
        else pick(it,k)
        const cover=hidden(pattern?items.find(x=>x.key==='top'):it,look())
        if (cover&&key!=='bottom') showHint(cover,false)
        if (key==='frame') toast(n('완성에서 테두리를 확인하세요.','See the frame in Finish.'))
      })
      b.dataset.slot=key; b.setAttribute('aria-pressed',valueOf(key)===k)
      const img=h('img',{alt:''})
      if (pattern) {
        const f=fabric('sample',k,look().topA,look().topB,PATTERNS)
        img.src=src(sheet(100,100,`<defs>${f.def}</defs><rect width="100" height="100" fill="${f.fill}"/>`))
        b.ariaLabel=n('상의 무늬 ','Top pattern ')+b.textContent
      } else img.src=thumbnail(it,k)
      b.prepend(img); parts.append(b)
    }
    sheetOf(name(collection),[parts],'wide')
  }
  let colorShape='', dragging=false
  function drawColors(fresh) {
    const it=item(), row=el('colors'), list=colorsOf(it,show), targets=[...list.map(c=>({c,key:c[0],keys:c[3]??[c[0]],name:c[1]})),...(it.pattern&&matters(show,[it.pattern],[1,2])?[{key:it.pattern,name:['무늬','Pattern'],print:true}]:[])]
    // The row keeps its place when there is nothing to color, so the parts below never jump.
    if (it.custom==='outfit') return themes(row)
    row.hidden=!colorsOf(it).length
    if (!targets.length) { colorShape=''; return row.replaceChildren(h('p',{textContent:n('색을 바꿀 수 있는 파츠를 고르면 여기에 색이 나와요.','Colors show up here once a part can be recolored.')})) }
    const id=tab+'/'+it.key, chosen=targets.find(x=>x.key===paint[id])??targets[0], [a,b]=['A','B'].map(x=>it.pattern?look()[it.pattern.slice(0,-1)+x]:'')
    // Replacing the input would shut the browser's open color picker, so only the paint around it follows.
    if (dragging) { for (const x of targets) if (!x.print) row.querySelector(`[data-f="t${x.key}"] .drop`).style.background=valueOf(x.key); for (const b of row.querySelectorAll('.swatches button')) b.setAttribute('aria-pressed',b.dataset.f===valueOf(chosen.key)); return }
    const shape=[id,chosen.key,lang].join(), keepScroll=!fresh&&shape===colorShape?row.querySelector('.swatches')?.scrollLeft:0
    colorShape=shape
    const print=(k,uidv)=>{ const f=fabric(uidv,k,a,b,PATTERNS); return `<svg viewBox="0 0 44 44" aria-hidden="true"><defs>${f.def}</defs><rect width="44" height="44" fill="${PATTERNS[k].blend||PATTERNS[k].split?`url(#${uidv})`:f.fill}"/></svg>` }
    const pick=h('div',{className:'targets'}), sw=h('div',{className:'swatches'})
    for (const x of targets) {
      const btn=h('button',{type:'button',onclick:()=>{ paint[id]=x.key; drawColors() }},(x.print?`<i class="drop">${print(look()[x.key],'t'+(++uid))}</i>`:`<i class="drop" style="background:${valueOf(x.key)}"></i>`)+`<span>${t(...x.name)}</span>`)
      btn.dataset.f='t'+x.key; btn.setAttribute('aria-pressed',x===chosen); pick.append(btn)
    }
    if (chosen.print) PATTERNS.forEach((p,k)=>{ const btn=h('button',{type:'button',className:'swatch print',ariaLabel:name(p),title:name(p),onclick:()=>putOn(chosen.key,k)},print(k,'w'+(++uid))); btn.dataset.f='p'+k; btn.setAttribute('aria-pressed',look()[chosen.key]===k); sw.append(btn) })
    else {
      const now=valueOf(chosen.key), own=h('label',{className:'swatch own',title:n('직접 고르기','Pick any color')},ICONS.plus), input=h('input',{type:'color',value:now,ariaLabel:n('직접 고르기','Pick any color')})
      input.dataset.f='own'; input.oninput=()=>{ dragging=true; try { put(chosen.keys,input.value.toLowerCase(),'color:'+chosen.key) } finally { dragging=false } }; input.onchange=()=>drawColors(); own.append(input); sw.append(own)
      const full=[...new Set([...swatches(chosen.c),...swatches([])])], names=colorNames(full)
      full.forEach((c,k)=>{ const btn=h('button',{type:'button',className:'swatch',ariaLabel:`${t(...chosen.name)}: ${t(...names[k])}`,title:t(...names[k]),onclick:()=>put(chosen.keys,c)}); btn.style.background=c; btn.dataset.f=c; btn.setAttribute('aria-pressed',c===now); sw.append(btn) })
    }
    redraw(row,[pick,sw])
    if (keepScroll) sw.scrollLeft=keepScroll
    else { const on=sw.querySelector('[aria-pressed="true"]'); if (on) sw.scrollLeft=on.offsetLeft-sw.clientWidth/2+20 }
  }
  let hintKey='', hintFound=null, hintItem=''
  function drawHint() {
    const it=item(), known=it.key==='formation'&&show.members.length<2?{text:words('formation'),add:true}:hidden(it,look()), same=it.key===hintItem, shapes=Object.values(look()).filter(v=>typeof v==='number'), key=known?'':[it.key,...shapes].join()
    if (known||!same) hintFound=null
    showHint(known??hintFound,same); hintItem=it.key
    if (key===hintKey) return
    // The last answer stays up until the new one is measured, so the line does not blink.
    hintKey=key; if (key) covered(it,look(),changed,game.covers).catch(()=>null).then(w=>{ if (hintKey===key) showHint(hintFound=w,same) })
  }
  // steady: the parts stay under the finger while the line above them comes or goes.
  function showHint(w, steady) {
    const p=el('hint'), held=p.contains(document.activeElement), grid=el('grid'), y=grid.offsetTop; p.hidden=!w
    p.replaceChildren(...(w?[h('span',{textContent:t(...w.text)}),h('button',{type:'button',textContent:w.add?say('add'):w.clear?t(...w.action):n('고르러 가기','Go'),onclick:()=>{ if (w.add) addMember(); else if (w.clear) setLook(choose(look(),w.clear,w.value??(w.clear==='top'?1:0))); else goTo(w.go) }})]:[]))
    if (steady&&grid.offsetTop!==y) grid.scrollTop+=grid.offsetTop-y
    if (held&&lost()) { const b=p.querySelector('button'); if (b) focusOn(b); else focusList() }
  }

  // Thumbnails are pictures of the player's own character, drawn only when they scroll into view.
  let gridKey='', gridState='', seen
  function thumbnail(it,k) {
    const art=it.key==='scene'&&SCENES[k].art
    return art?small(art):src(thumb(it,k))
  }
  function thumb(it,k) {
    const l=look(), figure=v=>sheet(it.box[2],it.box[3],`<g transform="translate(${-it.box[0]} ${-it.box[1]})">${doll(v,{id:'g'})}</g>`)
    if (it.custom==='outfit') return figure({...l,...OUTFITS[k].look,...it.hide})
    if (it.custom==='preset') return figure({...l,...it.list[k].look,...it.hide})
    if (it.custom==='scheme') return figure({...paintOf(it)(l,listOf(it)[k].c),...it.hide})
    if (it.box) return figure({...choose(l,it.key,k),...it.hide,[it.key]:k})
    const s={...show.set,[it.key]:k}
    if (it.key==='scene') return sheet(480,480,SCENES[k].f(480,480,s.sceneA,s.sceneB,'g'))
    if (it.key==='formation') return sheet(720,560,compose({...show,set:s,members:show.members.length>1?show.members:Array(5).fill(show.members[0])},{w:720,h:560,id:'g',all:true}).svg)
    if (it.key==='frame') return sheet(432,667,compose({...show,set:s},{w:432,h:667,id:'g',frame:true,foot:footOf(show,'card')}).svg)
    return sheet(480,480,compose({...show,set:s},{w:480,h:480,id:'g'}).svg)
  }
  // An item may bring its own color sets and its own way to paint them on.
  const listOf=it=>it.custom==='outfit'?OUTFITS:it.custom==='scheme'?it.list??SCHEMES:it.list, paintOf=it=>it.paint??tint
  function current(it) {
    if (it.custom==='outfit'||it.custom==='preset') return listOf(it).findIndex(o=>Object.entries(o.look).every(([k,v])=>look()[k]===v))
    if (it.custom==='scheme') return listOf(it).findIndex(s=>JSON.stringify(paintOf(it)(look(),s.c))===JSON.stringify(look()))
    return valueOf(it.key)
  }
  function pick(it,k) {
    if (it.custom==='outfit'||it.custom==='preset') return setLook({...look(),...listOf(it)[k].look})
    if (it.custom==='scheme') return setLook(paintOf(it)(look(),listOf(it)[k].c))
    if (it.key in show.set) { if (it.key==='formation'&&show.members.length>1&&!together) { together=true; viewNow=null } return commit({...show,set:{...show.set,[it.key]:k}}) }
    putOn(it.key,k)
  }
  const usual=(key,was,now)=>key==='bottom'&&now.top!==was.top?['하의가 보이게 티셔츠로 갈아입었어요.','Changed into a tee so the bottom shows.']
    :key==='arm'?hides(now)&&!hides(was)&&['이 포즈에서는 손에 든 물건이 가려져요.','This pose hides what the hand is holding.']
    :now.arm!==was.arm&&['물건이 보이게 팔을 내렸어요.','Lowered the arms so the prop shows.']
  function putOn(key,k) {
    const next=choose(look(),key,k), told=(game.told??usual)(key,look(),next)
    if (told) toast(t(...told))
    setLook(next)
  }
  function drawGrid(fresh) {
    const it=item(), key=[tab,it.key,lang,it.custom==='outfit'?theme:''].join(), grid=el('grid'), state=it.box&&!it.custom?JSON.stringify({...look(),[it.key]:0}):JSON.stringify([show.set,look(),show.members.length,show.group,me().name])
    if (key!==gridKey) {
      gridKey=key; gridState=''
      grid.setAttribute('aria-label',name(it)); grid.setAttribute('role','group'); grid.dataset.kind=it.key
      grid.replaceChildren(...listOf(it).map((o,k)=>{ const b=h('button',{type:'button',className:'part',onclick:()=>pick(it,k)},(o.none?ICONS.none:'<img alt="">')+`<span>${name(o)}</span>`+(it.custom==='scheme'?`<i class="four">${o.c.map(c=>`<b style="background:${c}"></b>`).join('')}</i>`:'')); b.dataset.k=k; return b }).filter(b=>it.custom!=='outfit'||theme<0||collections[theme].outfits.includes(+b.dataset.k)))
      watch()
      if (fresh) grid.scrollTop=0
    }
    const now=current(it)
    for (const b of grid.children) b.setAttribute('aria-pressed',+b.dataset.k===now)
    if (state!==gridState) { gridState=state; for (const b of grid.children) if (b.shown) fill(b) }
  }
  // Whatever scrolls the parts decides which of them are in view: the list, the whole panel or the page.
  function watch() {
    seen?.disconnect()
    seen=new IntersectionObserver(list=>{ for (const e of list) { e.target.shown=e.isIntersecting; if (e.isIntersecting) fill(e.target) } },{root:flow==='page'?null:el(flow||'grid'),rootMargin:'160px'})
    for (const b of el('grid').children) seen.observe(b)
  }
  let queue=new Set(), drain=0
  function fill(b) { queue.add(b); drain||=requestAnimationFrame(work) }
  function work() {
    const end=performance.now()+10, it=item(); drain=0
    for (const b of queue) {
      queue.delete(b)
      const img=b.querySelector('img')
      if (b.isConnected&&img&&b.stamp!==gridState) { img.src=thumbnail(it,+b.dataset.k); b.stamp=gridState }
      if (performance.now()>end) break
    }
    if (queue.size) drain=requestAnimationFrame(work)
  }
  function drawPanel(fresh) { drawTabs(); drawColors(fresh); drawHint(); drawGrid(fresh); drawTools() }
  function drawTools() {
    off(el('undo'),!past.length); off(el('redo'),!future.length)
    el('zoom').innerHTML=ICONS[close?'full':'zoom']; el('zoom').setAttribute('aria-pressed',close); el('zoom').hidden=together
    el('together').hidden=show.members.length<2; el('together').setAttribute('aria-pressed',together)
  }

  // ---------- concept ----------
  function drawConcept() {
    // A picked concept lasts until the day turns over, and its end is said out loud.
    if (picked&&picked.day!==dayNumber()) { picked=null; keep(); toast(say('newDay',...goal().name)) }
    const c=goal(), ok=met(c,look(),show.set), count=ok.filter(Boolean).length, b=el('concept')
    const kind=c===conceptOf(dayNumber())?say('today'):say('picked')
    b.innerHTML=`${ICONS.star}<span><small>${kind}</small> ${name(c)}</span> <b>${count}/4</b>`; b.dataset.done=count===4
    if (count===4&&!(c.id in stamps)) {
      stamps={...store.stamps(),...stamps,[c.id]:dayNumber()}; if (!store.keepStamps(stamps)) warnStorage()
      cheer(); toast(n(`‘${name(c)}’ 스탬프를 받았어요!`,`You earned the “${name(c)}” stamp!`),n('보기','See'),conceptDialog)
    }
  }
  function cheer() {
    if (calm.matches) return
    const c=['#ff5f94','#ffc21f','#8a63f0','#2fb7c4'], layer=h('div',{className:'cheer',ariaHidden:'true'},[...Array(28).keys()].map(i=>`<i style="left:${(i*37)%100}%;background:${c[i%4]};animation-delay:${(i%7)*.08}s;--r:${i*47}deg"></i>`).join(''))
    el('stage').append(layer); setTimeout(()=>layer.remove(),2400)
  }

  // ---------- dialogs ----------
  function sheetOf(title, nodes, cls='') {
    const d=el('dialog'), shut=h('button',{type:'button',className:'tool flat',id:'dialog-close',ariaLabel:n('닫기','Close'),onclick:()=>d.close()},ICONS.close)
    const head=h('div',{className:'dialog-head'}); head.append(h('h2',{id:'dialog-title',textContent:title}),shut)
    d.className=cls; redraw(d,[head,...nodes,...(toastBox.parentNode===d?[toastBox]:[])])
    if (!d.open) { opener=mark(document.activeElement??document.body); d.showModal() }
    d.scrollTop=0
  }
  el('dialog').onclick=e=>{ if (e.target===el('dialog')) { const r=el('dialog').getBoundingClientRect(); if (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) el('dialog').close() } }
  el('dialog').onclose=()=>{
    portraits?.disconnect(); el('studio').append(toastBox); reopen=null; el('print')?.remove(); for (const u of urls) URL.revokeObjectURL(u); urls=[]
    // A friend's link stays in the address until it has been answered, so a reload asks again.
    if (asked&&location.hash===asked) history.replaceState(null,'',location.pathname+location.search)
    asked=''
    // Leaving a name field first saves the name, which redraws the members.
    if (el('dialog').contains(document.activeElement)) document.activeElement.blur()
    if (lost()) { const b=/^m\d$/.test(opener)?null:controls(document.body).find(e=>mark(e)===opener); if (b) focusOn(b); else focusMember() }
  }
  let reopen=null, urls=[], opener='', asked=''
  const button=(text,cls,onclick)=>h('button',{type:'button',className:cls,textContent:text,onclick})
  // Counts characters as a person does, so an emoji is one. Text still being composed is left alone until it settles.
  // Safari sends no change event after a script shortens the text, so a cut name is saved right away.
  const field=(ko,en,value,change)=>{
    const l=h('label',{className:'field'}), i=h('input',{type:'text',value,autocomplete:'off',spellcheck:false}), left=h('em')
    const typed=()=>letters(i.value.trimStart()), count=()=>{ left.textContent=`${Math.min(NAME_MAX,typed().length)}/${NAME_MAX}` }, cut=()=>{ if (typed().length>NAME_MAX) { i.value=typed().slice(0,NAME_MAX).join(''); change(cleanName(i.value)) } count() }
    i.oninput=e=>e.isComposing?count():cut(); i.addEventListener('compositionend',cut); i.onchange=()=>{ i.value=cleanName(i.value); count(); change(i.value) }
    count(); const top=h('span',{textContent:n(ko,en)}); top.append(left); l.append(top,i); return l
  }

  function conceptDialog() {
    reopen=conceptDialog
    const c=goal(), ok=met(c,look(),show.set), today=conceptOf(dayNumber()), list=h('ul',{className:'wishes'})
    c.wishes.forEach((w,i)=>{ const li=h('li'); li.dataset.ok=ok[i]; li.append(h('i',{},ok[i]?ICONS.check:''),h('span',{textContent:t(...w.text)})); if (ok[i]) li.append(h('em',{textContent:n('완료','Done')})); else li.append(button(n('고르기','Choose'),'soft',()=>{ close=true; goTo(w.go); focusList() })); list.append(li) })
    const album=h('div',{className:'album'})
    for (const x of CONCEPTS) { const b=h('button',{type:'button',onclick:()=>{ picked=x.id===today.id?null:{id:x.id,day:dayNumber()}; keep(); drawConcept(); conceptDialog() }},`<i>${x.id in stamps?ICONS.star:''}</i><span>${name(x)}</span>`); b.dataset.f='c'+x.id; b.dataset.got=x.id in stamps; b.setAttribute('aria-pressed',x===c); b.setAttribute('aria-label',name(x)+(x.id in stamps?n(', 스탬프 받음',', stamped'):'')); album.append(b) }
    sheetOf(c===today?say('today'):say('chosen'),[h('p',{className:'big',textContent:name(c)}),h('p',{textContent:t(...c.story)}),list,
      h('h3',{textContent:n(`스탬프 ${Object.keys(stamps).length}/${CONCEPTS.length}`,`Stamps ${Object.keys(stamps).length}/${CONCEPTS.length}`)}),h('p',{className:'muted',textContent:say('album')}),album])
  }

  function memberDialog() {
    reopen=memberDialog
    const count=show.members.length, move=d=>{ const m=[...show.members], j=show.at+d; if (!m[j]) return; [m[show.at],m[j]]=[m[j],m[show.at]]; commit({...show,at:j,members:m}); memberDialog() }
    const order=h('div',{className:'row two'}), left=button(n('← 왼쪽 자리로','← Move left'),'soft',()=>move(-1)), right=button(n('오른쪽 자리로 →','Move right →'),'soft',()=>move(1))
    left.id='move-left'; right.id='move-right'; off(left,!show.at); off(right,show.at===count-1); order.append(left,right)
    const copy=button(say('copyMember'),'soft',()=>{ commit({...show,at:count,members:[...show.members,{...me(),name:''}]}); el('dialog').close() }); copy.disabled=count>=MAX_MEMBERS
    const match=button(n('이 옷을 모두에게 입히기','Dress everyone in this outfit'),'soft',()=>{ const from=look(); commit({...show,members:show.members.map((m,i)=>i===show.at?m:{...m,look:wearOutfit(m.look,from)})}); together=true; viewNow=null; paintAll(); el('dialog').close() }); match.disabled=count<2
    const out=button(say('removeMember'),'soft danger',()=>{ const who=callName(me(),show.at), before=show; commit({...show,at:Math.max(0,show.at-1),members:show.members.filter((_,i)=>i!==show.at)}); el('dialog').close(); toast(say('removed',who),n('되돌리기','Undo'),()=>commit(before)) }); out.disabled=count<2
    sheetOf(callName(me(),show.at),[field(...words('memberName'),me().name,v=>setMember({name:v})),field(...words('groupName'),show.group,v=>commit({...show,group:v})),
      h('p',{className:'muted',textContent:n(`이름은 ${NAME_MAX}자까지 쓸 수 있고 카드에 들어가요.`,`Names can be ${NAME_MAX} characters long and appear on the card.`)}),...(count>1?[order,match]:[]),copy,...(count>1?[out]:[])])
  }

  const shelf=(p,cls='')=>`<img alt="" class="${cls}" src="${src(sheet(520,860,`<g transform="translate(${game.figure.shelf})">${doll(p.look,{id:'k'})}</g>`))}">`
  // The people view is an index of the same stages, never a second set of editable copies.
  const groupName=team=>team.show.group||(team.show.members.length===1&&team.show.members[0].name)||say('group',team.number)
  function libraryTabs(active) {
    const tabs=h('div',{className:'kinds'})
    for (const [k,label] of [['groups',say('groups')],['people',say('people')],['looks',n('옷장','Looks')]]) {
      const b=button(label,'',()=>{ if (k==='looks') closetDialog(); else library(k); focusOn(el('library-'+k)) })
      b.id='library-'+k; b.setAttribute('aria-pressed',k===active); tabs.append(b)
    }
    return tabs
  }
  let portraits
  function library(mode='groups',query='') {
    if (pending) keep()
    const all=store.teams(), people=mode==='people', grid=h('div',{className:people?'roster':'teams'})
    const counts=new Map()
    for (const row of all) counts.set(groupName(row),(counts.get(groupName(row))??0)+1)
    const add=button('＋ '+say('create'),'pop wide',newSolo)
    add.id='new-solo'
    const search=h('input',{type:'search',id:'find-team',value:query,placeholder:say('find')})
    search.setAttribute('aria-label',search.placeholder)
    const find=h('label',{className:'field'}); find.append(search)
    const note=h('p',{className:'muted',textContent:all.some(row=>store.unsaved(row.id))?say('onlyHere'):say('savedHere')})
    const empty=h('div',{className:'empty'}); empty.append(h('p',{textContent:n('일치하는 이름이 없어요.','No matches.')}),button(n('검색어 지우기','Clear search'),'soft',()=>{ search.value=''; render(); search.focus() }))
    reopen=()=>library(mode,search.value)
    const render=()=>{
      grid.replaceChildren()
      portraits?.disconnect()
      portraits=new IntersectionObserver((list,observer)=>{
        for (const e of list) if (e.isIntersecting) {
          const b=e.target
          for (const m of b.faces) b.append(h('img',{alt:'',src:src(strip(m,'p'))}))
          observer.unobserve(b)
        }
      },{root:el('dialog'),rootMargin:'120px'})
      const filter=search.value.trim().normalize().toLowerCase()
      const matches=text=>text.normalize().toLowerCase().includes(filter)
      for (const row of all) {
        const base=groupName(row), title=counts.get(base)>1?base+' #'+row.number:base
        const members=row.show.members, active=row.id===saved.id
        const card=(label,small,faces,cls,run)=>{
          const b=button('',cls,run), group=h('span',{className:'faces'})
          group.faces=faces; portraits.observe(group)
          const lines=h('span',{className:'team-label'}); lines.append(h('b',{textContent:label}),h('small',{textContent:small}))
          b.append(group,lines); return b
        }
        if (people) {
          members.forEach((m,i)=>{
            if (!matches(title)&&!matches(callName(m,i))) return
            const same=members.some((other,j)=>j!==i&&callName(m,i)===callName(other,j))
            const b=card(callName(m,i),same?title+' · '+(i+1):title,[m],'person',()=>personDialog(row,i,search.value,title))
            b.dataset.f=row.id+'-'+i; grid.append(b)
          })
        } else if (matches(title)||members.some((m,i)=>matches(callName(m,i)))) {
          const line=h('div',{className:'team-row'}), count=members.length
          let summary=count===1?say('solo'):say('count',count)
          if (count===1&&members[0].name&&members[0].name!==title) summary+=' · '+members[0].name
          if (active) summary+=' · '+n('꾸미는 중','Editing')
          if (store.unsaved(row.id)) summary+=' · '+n('이 창에만 보관','This tab only')
          const b=card(title,summary,members,'team-open',()=>visit(row,null,count>1))
          b.dataset.f=row.id; if (active) b.setAttribute('aria-current','true')
          line.append(b)
          if (all.length>1) line.append(h('button',{type:'button',className:'remove-team tool flat',ariaLabel:title+n(' 삭제',' Delete'),onclick:()=>removeDialog(row,search.value,title)},ICONS.close))
          grid.append(line)
        }
      }
      empty.hidden=!!grid.childElementCount
    }
    search.oninput=render
    sheetOf(say('studio'),[libraryTabs(mode),add,note,find,grid,empty,statsBox],'wide')
    render()
  }
  function appendCopy(member) {
    if (show.members.length>=MAX_MEMBERS) return library()
    commit({...show,at:show.members.length,members:[...show.members,member]})
    together=true; viewNow=null; el('dialog').close(); draw(); focusMember()
  }
  // Keep the portrait in view on touch. Keyboard users need to see what Enter will do.
  function focusAction(action) {
    focusOn(action)
    if (typing) action.scrollIntoView({block:'nearest'})
  }
  function personDialog(team,i,q,title) {
    const m=team.show.members[i], full=show.members.length>=MAX_MEMBERS
    reopen=()=>library('people',q)
    const open=button(n('원본 꾸미기','Edit original'),'soft',()=>visit(team,i))
    const join=button(say('copyHere'),'pop wide',()=>appendCopy(m))
    join.disabled=full; join.id='copy-here'
    const solo=button(say('copySolo'),'soft',()=>createTeam({...freshShow(),members:[m],set:team.show.set}))
    solo.id='copy-solo'
    const back=button('← '+say('backToPeople'),'soft',()=>{library('people',q); el('dialog').querySelectorAll('.person').forEach(b=>{if(b.dataset.f===team.id+'-'+i)b.focus()})})
    const tip=full?say('full'):say('copies')
    sheetOf(callName(m,i),[h('b',{textContent:title}),h('div',{className:'look-one'},shelf(m)),h('p',{className:'muted',textContent:tip}),join,solo,open,back])
    focusAction(full?solo:join)
  }
  function removeDialog(team,q,title) {
    const count=team.show.members.length
    reopen=()=>library('groups',q)
    const cancel=button(n('취소','Cancel'),'soft',reopen); cancel.id='cancel-remove'
    const confirm=button(n('삭제','Delete'),'pop',()=>{
      if (!store.remove(team)) { library(); return toast(say('notDeleted')) }
      if (team.id===saved.id) { loadTeam(store.start()); store.select(saved.id); draw() }
      library()
      toast(say('deleted'),n('되돌리기','Undo'),()=>{
        const ok=store.save(team); store.select(saved.id)
        if (el('dialog').open) library()
        if (ok!==true) warnStorage()
      })
    }); confirm.id='confirm-remove'
    const acts=h('div',{className:'acts'}); acts.append(cancel,confirm)
    sheetOf(say('deleteAsk'),[h('p',{textContent:say('deleteWhat',title,count)}),acts])
    focusAction(cancel)
  }
  const titleOf=p=>p.name||n('이름 없음','No name')
  let shelfAt=0
  function closetDialog(back) {
    reopen=()=>closetDialog()
    const looks=store.looks(), grid=h('div',{className:'looks'}), add=button(n('지금 룩 넣기','Keep this look'),'pop wide',()=>{
      if (!store.keepLooks([{id:Date.now().toString(36),name:me().name,look:look()},...store.looks()])) return toast(n('이 브라우저에 저장할 수 없어요.','This browser cannot save looks.'))
      closetDialog(); toast(n('옷장에 넣었어요.','Kept in your closet.')) })
    add.disabled=looks.length>=LOOK_MAX
    for (const p of looks) { const b=h('button',{type:'button',onclick:()=>{ shelfAt=el('dialog').scrollTop; lookDialog(p) }},`${shelf(p)}<span>${esc(titleOf(p))}</span>`); b.dataset.f='k'+p.id; grid.append(b) }
    sheetOf(say('studio'),[libraryTabs('looks'),h('p',{className:'muted',textContent:n(`마음에 든 룩을 ${LOOK_MAX}벌까지 이 브라우저에 보관해요. (${looks.length}/${LOOK_MAX})`,`Keep up to ${LOOK_MAX} looks in this browser. (${looks.length}/${LOOK_MAX})`)}),add,looks.length?grid:h('p',{className:'empty',textContent:n('아직 비어 있어요. 첫 룩을 넣어 보세요!','Still empty. Keep your first look!')}),statsBox],'wide')
    if (back) { el('dialog').scrollTop=shelfAt; focusOn(controls(grid).find(e=>e.dataset.f==='k'+back)??add) }
  }
  // One look by itself, so what can be done with it is always in view.
  function lookDialog(p) {
    reopen=()=>lookDialog(p)
    const acts=h('div',{className:'acts'}), wear=button(n('그대로 입기','Wear it all'),'pop',()=>{ setLook(p.look); el('dialog').close() })
    acts.append(wear,button(n('옷만 입기','Clothes only'),'soft',()=>{ setLook(wearOutfit(look(),p.look)); el('dialog').close() }))
    const gone=button(n('버리기','Throw out'),'soft danger',()=>{ const at=store.looks().findIndex(x=>x.id===p.id); store.keepLooks(store.looks().filter(x=>x.id!==p.id)); closetDialog(true)
      toast(n('옷장에서 뺐어요.','Removed from your closet.'),n('되돌리기','Undo'),()=>{ const now=store.looks(); now.splice(Math.max(0,at),0,p); store.keepLooks(now); closetDialog(p.id) }) })
    const more=h('div',{className:'row two'}); more.append(button(n('← 옷장으로','← Back to closet'),'soft',()=>closetDialog(p.id)),gone)
    sheetOf(titleOf(p),[h('div',{className:'look-one'},shelf(p)),acts,more],'wide'); focusOn(wear)
  }

  const KINDS=[['card','포토카드','Photo card'],['poster',...words('poster')],['paper','종이인형','Paper doll'],['cut','배경 없이','Cut-out']]
  let kind='card', shot=0
  const paperWords=()=>({title:say('paper'),how:n('회색 선을 따라 오리고, 옷 위쪽의 흰 탭을 어깨 뒤로 접어 입혀 주세요.','Cut along the gray lines, then fold the white tabs over the shoulders.')})
  let made={key:'',png:null}
  const makePng=async()=>{ const key=JSON.stringify([kind,lang,show]); if (made.key!==key) made={key,png:await (kind==='paper'?paperPng(show,paperWords()):cardPng(show,kind))}; return made.png }
  const fileName=()=>`${game.id}-${kind}-${(kind==='poster'?show.group:me().name).replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'')||'look'}.png`
  function preview(pic,record,format) {
    const art=format!=='cut'&&SCENES[record.set.scene].art
    if (ready(art)) { pic.src=src(cardSvg(record,format)); return }
    pic.alt=n('배경을 불러오는 중…','Loading backdrop…')
    prepare(art).then(()=>{
      if (pic.isConnected) pic.src=src(cardSvg(record,format))
    },()=>{
      if (!pic.isConnected) return
      pic.alt=n('배경을 불러오지 못했어요.','Backdrop unavailable.')
      retry(()=>preview(pic,record,format))
    })
  }
  function finishDialog() {
    reopen=finishDialog; el('print')?.remove()
    if (kind==='poster'&&show.members.length<2) kind='card'
    const pickRow=h('div',{className:'kinds'}), pic=h('img',{className:'preview '+kind,alt:n(`${KINDS.find(k=>k[0]===kind)[1]} 미리보기`,`${KINDS.find(k=>k[0]===kind)[2]} preview`)}), my=++shot
    for (const [k,ko,en] of KINDS) { const b=button(n(ko,en),'',()=>{ kind=k; finishDialog() }); b.setAttribute('aria-pressed',k===kind); if (k==='poster'&&show.members.length<2) { b.disabled=true; b.title=say('posterNeeds') } pickRow.append(b) }
    // The sheet takes a moment to draw, so its place says so until then.
    const note=s=>{ pic.src=src(sheet(1654,2339,`<text x="827" y="1180" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="650" font-size="96" fill="#8a4a70">${s}</text>`)) }
    const refresh=()=>{ if (kind==='paper') { if (pic.src) pic.classList.add('busy'); else note(n('도안을 만드는 중…','Making the sheet…')); makePng().then(b=>{ if (my!==shot) return; const u=URL.createObjectURL(b); urls.push(u); pic.src=u; pic.classList.remove('busy') },()=>{ failed(); if (my===shot&&!pic.classList.contains('busy')) note(n('도안을 만들지 못했어요','Could not make the sheet')) }) } else preview(pic,show,kind) }
    const failed=()=>toast(n('이미지를 만들지 못했어요. 다시 눌러 주세요.','Could not make the picture. Please try again.'))
    const busy=async(b,run)=>{ if (isOff(b)) return; off(b,true); try { await run() } catch { failed() } finally { off(b,false) } }
    const save=button(n('이미지 저장','Save picture'),'pop',()=>busy(save,async()=>{ const u=URL.createObjectURL(await makePng()); h('a',{href:u,download:fileName()}).click(); setTimeout(()=>URL.revokeObjectURL(u),8000); toast(n('이미지를 저장했어요.','Picture saved.')) })); save.id='save'
    const send=button(n('공유','Share'),'soft',()=>busy(send,async()=>{ const file=new File([await makePng()],fileName(),{type:'image/png'}); if (!navigator.canShare?.({files:[file]})) return copyLink()
      // A slow phone can use up the tap while the picture is made. It is kept, so a second tap opens the sheet at once.
      try { await navigator.share({files:[file],title:say('title')}) } catch (e) { if (e?.name!=='AbortError') toast(n('공유 창이 열리지 않았어요. 한 번 더 누르거나 이미지를 저장해 주세요.','The share sheet did not open. Tap again or save the picture.')) } })); send.id='share'; send.hidden=!navigator.share
    const link=button(n('링크 복사','Copy link'),'soft',()=>copyLink()); link.id='link'
    const print=button(n('인쇄','Print'),'soft',()=>busy(print,async()=>{ const u=URL.createObjectURL(await makePng()), page=h('img',{id:'print',alt:'',src:u}); urls.push(u); await page.decode(); el('print')?.remove(); document.body.append(page); window.print() })); print.id='print-paper'; print.hidden=kind==='cut'
    const acts=h('div',{className:'acts'}); acts.append(save,send,link,print)
    const names=h('div',{className:'names'}); names.append(field(...words('memberName'),me().name,v=>{ setMember({name:v}); refresh() }),field(...words('groupName'),show.group,v=>{ commit({...show,group:v}); refresh() }))
    sheetOf(say('ready'),[pickRow,pic,names,acts,h('p',{className:'muted',textContent:n('링크를 받은 친구는 같은 룩을 열어 이어서 꾸밀 수 있어요. 링크에는 룩과 이름이 들어가요.','Friends who open the link can keep styling the same look. The link holds the look and names.')}),statsBox],'wide')
    refresh()
  }
  async function copyLink() {
    const url=location.origin+location.pathname+'#c='+encode({...show,members:kind==='poster'?show.members:[me()]})
    try { await navigator.clipboard.writeText(url); toast(n('링크를 복사했어요.','Link copied.')) }
    catch { const d=el('dialog'); d.querySelector('.manual')?.remove(); const l=h('label',{className:'field manual'}), a=h('textarea',{readOnly:true,rows:3,value:url}); l.append(h('span',{textContent:n('아래 링크를 길게 눌러 복사하세요.','Press and hold to copy this link.')}),a); d.querySelector('.acts').after(l); a.focus(); a.select() }
  }

  // Nothing of one's own on stage yet, so a friend's look can simply take the place of the starting one.
  const untouched=()=>!past.length&&JSON.stringify(show)===JSON.stringify(freshShow())&&store.teams().length===1
  function guestDialog(guest) {
    reopen=()=>guestDialog(guest)
    const many=guest.members.length>1, full=show.members.length>=MAX_MEMBERS, who=many?guest.group||say('guests',guest.members.length):guest.members[0].name||n('친구의 룩','A friend’s look')
    const join=!many&&!full&&!untouched()
    const text=join?say('joinHow'):say('newHow')
    const go=button(join?say('join'):n('이어서 꾸미기','Keep styling'),'pop',()=>{
      if (join&&show.members.length<MAX_MEMBERS) appendCopy(guest.members[0])
      else if (untouched()) { commit(guest); together=many; viewNow=null; el('dialog').close(); paintAll() }
      else createTeam(guest,many,picked)
    })
    const acts=h('div',{className:'acts'}); acts.append(go)
    if (join) acts.append(button(say('startSolo'),'soft',()=>createTeam(guest,false,picked)))
    acts.append(button(n('구경만 하기','Just looking'),'soft',()=>el('dialog').close())); go.id='bring'
    const pic=h('img',{className:'preview '+(many?'poster':'card'),alt:n('받은 룩','The look you received')})
    sheetOf(n('친구가 룩을 보냈어요','A friend sent you a look'),[h('p',{className:'big',textContent:who}),pic,h('p',{className:'muted',textContent:!untouched()?text:n('이 룩에서 시작해 볼까요?','Start from this look?')}),acts],'wide')
    preview(pic,guest,many?'poster':'card')
  }
  function readLink() {
    const code=location.hash.match(/^#c=(.*)$/)?.[1]; if (code==null) return
    const guest=decode(code)
    if (guest) { asked=location.hash; return guestDialog(guest) }
    history.replaceState(null,'',location.pathname+location.search); toast(n('링크가 잘렸거나 이 게임의 링크가 아니에요.','This link is broken or belongs to another game.'))
  }

  // ---------- wiring ----------
  function draw() {
    if (show.members.length<2) together=false
    drawStage(); moveView(); drawMembers(); drawPanel(); drawConcept()
  }
  function paintAll() { draw(); clearTimeout(pending); pending=setTimeout(keep,250) }
  // Large text or a short screen can leave no room for the parts list. Then the page scrolls instead of the list.
  let flow='', wasWide=0
  const beside=matchMedia('(min-width:680px) and (orientation:landscape),(min-width:980px)')
  function fit() {
    const rem=el('ruler').offsetHeight, side=beside.matches, tall=id=>el(id).offsetHeight
    const rest=innerHeight-document.querySelector('.bar').offsetHeight-(side?0:Math.max(248,innerHeight*.42))-tall('tabs')-tall('subrow')-Math.max(52,rem*3.2)-rem*3.4
    // A phone's address bar comes and goes while the page scrolls, so leaving takes more room than entering.
    const next=rest>=rem*6+(flow&&wasWide===innerWidth?100:0)?'':side?'panel':'page'; wasWide=innerWidth
    if (next!==flow) { flow=next; document.body.classList.toggle('flow',!!flow); watch() }
  }
  el('undo').onclick=()=>step(past,future)
  el('redo').onclick=()=>step(future,past)
  el('zoom').onclick=()=>{ close=!close; drawTools(); moveView() }
  el('together').onclick=()=>{ together=!together; viewNow=null; paintAll() }
  el('mix-all').onclick=()=>{ const g=Object.keys(GROUPS).filter(k=>!locks.has(k)); if (!g.length) return toast(n('모든 탭이 잠겨 있어요.','Every tab is locked.')); commit(shuffle(show,g)) }
  const lock=()=>{ locks.has(tab)?locks.delete(tab):locks.add(tab); drawTabs(); keep(); toast(locks.has(tab)?n('섞어도 이 탭은 그대로예요.','Shuffling now leaves this tab alone.'):n('이제 이 탭도 함께 섞여요.','This tab shuffles again.')) }
  el('lock').onclick=lock
  el('mix-tab').onclick=()=>locks.has(tab)?toast(n('잠근 탭이라 섞지 않았어요.','This tab is locked, so nothing changed.'),n('잠금 풀기','Unlock'),()=>{ lock(); focusOn(el('mix-tab')) }):commit(shuffle(show,[tab]))
  el('concept').onclick=conceptDialog
  el('closet').onclick=()=>library()
  el('solo').onclick=newSolo
  el('finish').onclick=finishDialog
  addEventListener('hashchange',readLink)
  addEventListener('keydown',e=>{ if (!(e.ctrlKey||e.metaKey)||e.key.toLowerCase()!=='z'||el('dialog').open||/^(INPUT|TEXTAREA)$/.test(e.target.tagName)&&e.target.type!=='color') return; e.preventDefault(); e.shiftKey?step(future,past):step(past,future) })
  let size=''
  new ResizeObserver(([e])=>{ const s=Math.round(e.contentRect.width)+'x'+Math.round(e.contentRect.height); if (s!==size) { size=s; viewNow=null; drawStage() } }).observe(el('view'))
  const sizes=new ResizeObserver(()=>requestAnimationFrame(fit)); for (const e of [document.documentElement,el('ruler'),document.querySelector('.bar'),el('tabs')]) sizes.observe(e)
  addEventListener('resize',fit)
  document.addEventListener('visibilitychange',()=>{ if (!document.hidden) catchUp(false); else if (pending) keep() })
  addEventListener('pageshow',e=>{ if (e.persisted) catchUp(false) })
  // Printing from the browser menu gives the photo card, drawn in place because nothing may load by then.
  addEventListener('beforeprint',()=>{ if (!el('print')) document.body.append(h('div',{id:'print',className:'menu'},cardSvg(show,'card'))) })
  addEventListener('afterprint',()=>document.querySelector('#print.menu')?.remove())
  // The daily concept turns over at midnight UTC even if nobody touches the page.
  const midnight=()=>setTimeout(()=>{ drawConcept(); if (reopen===conceptDialog) conceptDialog(); midnight() },864e5-Date.now()%864e5+300)
  midnight()
  language(()=>{
    for (const b of document.querySelectorAll('[data-ko-label]')) { const s=n(b.dataset.koLabel,b.dataset.enLabel); b.setAttribute('aria-label',s); b.title=s }
    el('closet').textContent=say('studio')
    el('stage').setAttribute('aria-label',say('stage')); el('panel').setAttribute('aria-label',n('꾸미기','Parts')); el('members').setAttribute('aria-label',say('members'))
    draw(); if (!saved.raw&&!store.unsaved(saved.id)) keep(); reopen?.()
  })
  readLink()
}
