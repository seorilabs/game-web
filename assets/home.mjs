import {cover} from '../src/art.mjs'
import {dayAt} from '../src/puzzle.mjs'
import {language,el,t} from './language.mjs'

el('scene').innerHTML = cover()
language(() => { document.title = t('오늘의 도전','Daily Challenge')+' · Seori Arcade' })
function updateDay() { document.querySelector('time').textContent = dayAt() }
updateDay()
setInterval(updateDay,1000)
window.addEventListener('pageshow',updateDay)
