import {cover} from '../src/art.mjs'
import {dayAt} from '../src/puzzle.mjs'
import {language,el,t} from './language.mjs'

el('scene').innerHTML = cover()
language(() => { document.title = 'Seori Arcade · '+t('매일의 퍼즐과 미니게임','Daily Puzzle and Mini Games') })
function updateDay() { document.querySelector('time').textContent = dayAt() }
updateDay()
setInterval(updateDay,1000)
window.addEventListener('pageshow',updateDay)
