import {cover} from '../src/art.mjs'
import {dayAt} from '../src/puzzle.mjs'
import {language,el} from './language.mjs'

el('scene').innerHTML = cover()
language()
function updateDay() { document.querySelector('time').textContent = dayAt() }
updateDay()
setInterval(updateDay,1000)
window.addEventListener('pageshow',updateDay)
