import {el,language,lang,t} from '../../assets/language.mjs'

const base='/assets/amberwatch/amberwatch'
const canvas=el('canvas'), start=el('start'), full=el('full'), bar=el('load')
let loading=false, failed=false, watchdog
const key=path=>'arcade:amberwatch:'+path
const read=path=>{
  try { return localStorage.getItem(key(path)) }
  catch { return null }
}

// A checkpoint is written before combat. Leaving during a wave replays it from preparation.
window.amberwatch={
  get language(){ return lang },
  changeLanguage(){ el('language').click() },
  home(){ location.assign(document.querySelector('.brand').href) },
  read,
  write(path,value,backup){
    try {
      if(backup) localStorage.setItem(key(path+'.prev'),read(path))
      localStorage.setItem(key(path),value)
      return true
    } catch { return false }
  },
  describe(value){
    if(failed) return
    if(loading){
      clearTimeout(watchdog)
      loading=false
      el('board').hidden=true
      document.body.classList.add('playing')
      canvas.focus()
    }
    const s=JSON.parse(value)
    canvas.dataset.state=value
    const team=s.team.map(([,id,n])=>s.names[id]+' × '+n).join(', ')
    const shop=s.shop.filter(id=>id>=0).map(id=>s.names[id]).join(', ')
    canvas.setAttribute('aria-label',t(
      '웨이브 '+s.wave+' / 20. 체력 '+s.hp+'. 꿀 '+s.gold+'. 아군 '+team+'. 상점 '+shop,
      'Wave '+s.wave+' of 20. Health '+s.hp+'. Honey '+s.gold+'. Allies '+team+'. Shop '+shop))
  }
}

function update(){
  if(failed){
    start.textContent=t('다시 열기','Reload')
    el('message').textContent=t('게임을 열 수 없습니다. 인터넷 연결과 WebGL 2 지원 여부를 확인하세요.',
      'Could not start the game. Check your connection and WebGL 2 support.')
  } else if(loading){
    el('message').textContent=t('숲을 불러오는 중…','Loading the forest…')
  } else if(read('user://amberwatch.save') || read('user://amberwatch.save.prev')){
    start.textContent=t('이어하기','Continue')
  }
  if(document.fullscreenElement) full.textContent=t('전체 화면 종료','Exit full screen')
}
language(update)
el('credits').onclick=()=>window.open('/assets/amberwatch/licenses.txt','_blank','noopener')
full.hidden=!document.fullscreenEnabled
full.onclick=async()=>{
  try {
    if(document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch { full.hidden=true }
}
document.addEventListener('fullscreenchange',()=>{
  full.textContent=document.fullscreenElement?t('전체 화면 종료','Exit full screen'):t('전체 화면','Full screen')
})

function fail(){
  clearTimeout(watchdog)
  failed=true
  loading=false
  document.body.classList.remove('playing')
  el('stage').hidden=bar.hidden=true
  el('board').hidden=start.hidden=false
  update()
}
start.onclick=async()=>{
  if(failed) return location.reload()
  if(loading) return
  loading=true
  start.hidden=full.hidden=true
  bar.hidden=false
  update()
  try {
    await new Promise((resolve,reject)=>{
      const script=document.createElement('script')
      script.onload=resolve
      script.onerror=reject
      script.src=base+'.js'
      document.head.append(script)
    })
    if(Engine.getMissingFeatures({threads:false}).length) return fail()
    const engine=new Engine({executable:base,canvas,canvasResizePolicy:2,focusCanvas:true,
      persistentPaths:[],onExit:fail,onProgress:(loaded,total)=>{
        if(total>0) bar.value=loaded/total
      }})
    el('stage').hidden=false
    await engine.startGame()
    if(loading) watchdog=setTimeout(fail,30000)
  } catch { fail() }
}
