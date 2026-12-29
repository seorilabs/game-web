import {valid,legal,lords,roster} from './army.mjs'

export const key='seori:three-kingdoms:v1'
const issue=code=>{throw Error(code)}
function decode(raw){
 const data=JSON.parse(raw)
 const {game,best,last}=data
 if(data.version!==1||!Number.isSafeInteger(data.revision)||data.revision<1||
    !Number.isInteger(best)||best<0||best>35||
    !['sound','reduced','intro'].every(k=>typeof data[k]==='boolean')||
    ![1,2].includes(data.speed)||!(game===null||valid(game))||
    !(last===null||Array.isArray(last)&&lords.some(lord=>legal({lord,stage:8},last))))issue('damaged')
 if(game&&['result','end'].includes(game.phase)){
  const {first,won,top}=game.outcome
  if(top&&(!Object.hasOwn(roster,top.id)||!Number.isInteger(top.damage)))issue('damaged')
  if(first&&(typeof first.id!=='string'||!Object.hasOwn(roster,first.id)||first.by!==null&&(typeof first.by!=='string'||!Object.hasOwn(roster,first.by))))issue('damaged')
  if(!Number.isInteger(game.income)||game.income<0||game.income>3||game.phase==='end'&&won!==(game.hearts>0))issue('damaged')
 }
 return data
}

export function openSave(storage,reduced){
 let raw=null,problem='',data={version:1,revision:0,best:0,game:null,last:null,sound:true,reduced,speed:1,intro:false}
 try{raw=storage().getItem(key)}catch{problem='blocked'}
 if(raw!==null)try{data=decode(raw)}catch{problem='damaged'}
 function save(){
  if(problem)return
  try{
   if(storage().getItem(key)!==raw){problem='conflict';return}
   data.revision++
   const next=JSON.stringify(data)
   storage().setItem(key,next)
   raw=next
  }catch{problem='blocked'}
 }
 return {data,save,get problem(){return problem}}
}
