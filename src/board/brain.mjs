// Runs in a Web Worker, so looking ahead never freezes the board.
import {replay} from './save.mjs'

onmessage=async({data:{id,game,round,level}})=>{
  const [rules,{think}]=await Promise.all([import(`./${game}/rules.mjs`),import(`./${game}/engine.mjs`)])
  postMessage({id,move:think(replay(rules,round),level)})
}
// A failed import or search has to reach the page, which offers to try again.
onunhandledrejection=({reason})=>{ throw reason }
