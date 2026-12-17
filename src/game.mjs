import {dayAt,selectDay,puzzles,trace,ports} from './puzzle.mjs'
import {pond,point,plank,duckIcon,family} from './art.mjs'
import {openSave,fresh,finish,total} from './storage.mjs'
import {share,result,card} from './share.mjs'
import {el,t,lang,language} from '../assets/language.mjs'

const requested = new URL(location.href).searchParams.get('day')
const day = selectDay(requested, dayAt())
const boards = puzzles(day)
const save = openSave(day,boards)
const field = el('board')
const state = save.state
const count = () => total(Object.values(state.turns))
const scores = () => [...state.scores, count()]
const turns = n => t(n+'회',n+(n===1?' turn':' turns'))
let board, route, walking = false
let imageGeneration = 0

document.querySelector('time').textContent = day
el('notice').hidden = requested===null || requested===day
function checkDay() { el('today').hidden = day===dayAt() }
checkDay()
setInterval(checkDay,1000)
window.addEventListener('pageshow',checkDay)
document.addEventListener('visibilitychange',checkDay)

function persist() {
  save.write()
  el('temporary').hidden = !save.temporary
}

function place([x,y]) {
  return {left:x/4+'%', top:y/4+'%'}
}

function showBoard() {
  board = boards[state.scores.length]
  route = trace(board,state.turns)
  const {size:n,tiles,start} = board
  field.innerHTML = pond(board)
  tiles.forEach((part,i) => {
    if (!part) return
    const cell = document.createElement(part.turnable?'button':'div')
    cell.dataset.index = i
    cell.className = 'tile'
    const [x,y] = point(n,i)
    Object.assign(cell.style,place([x-150/n,y-150/n]),{width:75/n+'%',height:75/n+'%'})
    if (part.turnable) cell.onclick = () => rotate(i)
    else cell.setAttribute('role','img')
    field.append(cell)
  })
  field.insertAdjacentHTML('beforeend',`<div id="chick"><svg viewBox="-32 -32 64 64" aria-hidden="true">${duckIcon(false)}</svg></div>`)
  Object.assign(el('chick').style,place([point(n,start)[0],377]))
  if (route.won) arrive(false)
  else render()
}

function paint() {
  const {size:n,start,end} = board
  field.setAttribute('aria-label',t(
    `아기 오리는 아래 ${start%n+1}열, 엄마는 위 ${end+1}열`,
    `Duckling at bottom column ${start%n+1}, Mom at top column ${end+1}`))
  for (const cell of field.querySelectorAll('.tile')) {
    const i = Number(cell.dataset.index), part = board.tiles[i]
    const active = route.path.includes(i), open = part.turnable && !route.won
    const r = state.turns[i] || 0
    const label = Math.floor(i/n)+1, col = i%n+1
    const sides = ports(part,r).map(p => t(['위','오른쪽','아래','왼쪽'][p],['up','right','down','left'][p]))
    cell.setAttribute('aria-label', t(
      `${label}행 ${col}열, ${sides.join(' · ')}${active?', 연결됨':''}, ${open?'시계 방향으로 돌리기':'고정'}`,
      `Row ${label}, column ${col}, ${sides.join(' and ')}${active?', connected':''}, ${open?'rotate clockwise':'fixed'}`))
    if (part.turnable) cell.setAttribute('aria-disabled', String(!open))
    const key = [active,open].join('-')
    if (key!==cell.dataset.state) {
      // Keep the rotating SVG alive when the connected highlight changes.
      const tmp = document.createElement('div')
      tmp.innerHTML = plank(part.bend,active,open)
      if (cell.firstChild) {
        cell.firstChild.replaceChildren(...tmp.firstChild.childNodes)
        cell.querySelector('.arrow')?.remove()
        if (open) cell.append(tmp.lastChild)
      } else cell.append(...tmp.childNodes)
      cell.dataset.state = key
    }
    cell.style.setProperty('--angle',(part.angle+r)*90+'deg')
  }
}

function render() {
  const level = state.scores.length+1
  document.title = t('엄마한테 가자','Duckling Crossing')+' · Seori Arcade'
  const done = level===3 && route.won && !walking
  el('results').hidden = !done
  el('play').hidden = done
  if (done) return showResults()
  el('level').textContent = t('연못 ','Pond ')+level+' / 3'
  el('counter').textContent = t('회전 ','')+turns(count())
  el('next').hidden = walking || !route.won
  el('hint').textContent = walking ? t('엄마한테 가는 중…','On the way to Mom…')
    : route.won ? t('엄마를 만났어요!','Reunited with Mom!')
    : level===3 ? t('두 갈래 중 한 길만 이으면 돼요.','Connect either of the two paths.')
    : t('아기 오리부터 이어진 길에 점이 생겨요.','Dots show the path from the duckling.')
  paint()
}

async function rotate(i) {
  if (walking || route.won) return
  state.turns[i] = (state.turns[i]||0)+1
  route = trace(board,state.turns)
  walking = route.won
  if (walking && state.scores.length===2) state.record = finish(state,count())
  persist()
  render()
  if (!walking) return
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const steps = route.path.map(i => point(board.size,i))
    const x = steps.at(-1)[0]
    const frames = [[steps[0][0],377],...steps,[x+20,39]].map((xy,i)=>({
      ...place(xy), transform:`translate(-50%,-50%) rotate(${i%2?7:-7}deg)`
    }))
    await el('chick').animate(frames,{duration:Math.min(1750,frames.length*155),delay:175}).finished
  }
  arrive(true)
}

function arrive(focus) {
  walking = false
  Object.assign(el('chick').style,place([point(board.size,board.end)[0]+25,39]))
  el('heart').setAttribute('visibility','visible')
  render()
  if (focus) el(state.scores.length===2?'congrats':'next').focus()
}

el('next').onclick = () => {
  if (!route.won || walking || state.scores.length>=2) return
  state.scores.push(count())
  state.turns = {}
  persist()
  showBoard()
  el('level').focus()
}

function showResults() {
  const values = scores()
  el('family').innerHTML = family()
  el('sum').textContent = values.join(' + ')+' = '+turns(total(values))
  for (const id of ['first','best']) el(id).textContent = turns(state.record[id])
  const item = result(lang,day,values,location.href)
  el('text').value = [item.text,item.url].filter(Boolean).join('\n')
  el('copied').textContent = ''
  el('image').hidden = true
  const current = ++imageGeneration
  card(lang,day,values).then(url=>{
    if (current!==imageGeneration) return
    Object.assign(el('image'),{href:url,download:'duckling-'+day+'.png',hidden:false})
  }).catch(()=>{ /* Text sharing still works when canvas export is unavailable. */ })
}

el('restart').onclick = () => {
  el('manual').hidden = true
  Object.assign(state,fresh(state.record))
  persist()
  showBoard()
  el('level').focus()
}

el('share').onclick = () => share(result(lang,day,scores(),location.href), ()=>{
  el('manual').hidden = false
  el('copied').textContent = ''
  el('copy').focus()
})

el('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(el('text').value)
    el('copied').textContent = t('복사했어요.','Copied!')
  } catch {
    el('text').focus()
    el('text').select()
    el('copied').textContent = t('선택한 문구를 직접 복사해 주세요.','Copy the selected text manually.')
  }
}

el('temporary').hidden = !save.temporary
showBoard()
language(render)
