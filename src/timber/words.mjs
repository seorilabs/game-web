// Every sentence the round says. t picks Korean or English.
export const GRIP=[['헐거워요','Loose'],['보통이에요','Snug'],['빡빡해요','Tight']]
export const grip=(b,t)=>t(...GRIP[b.grip])
export const steady=(danger,t)=>danger<.35?t('튼튼해요','Steady'):danger<.7?t('조심하세요','Careful'):t('위험해요','Risky')
export const blocks=(n,t)=>t(`${n}개`,`${n} block${n===1?'':'s'}`)
export const floor=(n,t)=>t(`${n}층`,`${n} floors`)
export const player=(n,t)=>t(`${n+1}번`,`Player ${n+1}`)
export const SIDES=[['왼쪽','Left'],['가운데','Middle'],['오른쪽','Right']]

export function hint({phase,picked,why,players,turn,moved,first},t){
  const who=players>1?player(turn,t)+t(' 차례. ',': '):''
  if(phase==='pull') return t('곧게 천천히 끌어요. 옆으로 흔들리면 탑도 흔들려요.','Pull straight and slowly. A shaky hand shakes the tower.')
  if(phase==='carry') return t('맨 위 빈자리를 눌러 올리세요.','Tap a free place on top.')
  if(phase==='settle') return t('탑이 멈추기를 기다려요…','Waiting for the tower to settle…')
  if(phase==='fall'||phase==='over') return t('와르르!','Down it goes!')
  if(why) return t('맨 위쪽 블록은 뺄 수 없어요. 더 아래에서 고르세요.','Blocks at the very top stay put. Pick one lower down.')
  if(picked) return t(`${picked.level+1}층 블록, ${grip(picked,t)}. 나온 끝을 잡고 끌거나 ‘빼기’를 누르세요.`,
    `Floor ${picked.level+1}, ${grip(picked,t).toLowerCase()}. Drag its end, or press Pull out.`)
  if(first) return who+t('블록을 눌러 헐거운지 확인하고, 끝을 잡고 끌어 빼세요.','Tap a block to feel how loose it is, then drag its end to pull it out.')
  return who+t(`${moved}개 옮겼어요. 다음 블록을 고르세요.`,`${blocks(moved,t)} moved. Pick the next one.`)
}
export function result({players,turn,moved,record,best},t){
  if(players>1) return {title:t(`${2-turn}번이 이겼어요!`,`Player ${2-turn} wins!`),big:t(`${turn+1}번이 무너뜨렸어요`,`Player ${turn+1} brought it down`),
    small:t(`둘이 함께 ${moved}개를 옮겼어요.`,`You moved ${blocks(moved,t)} together.`)}
  return {title:record?t('새 기록!','New best!'):t('와르르!','Down it goes!'),big:t(`${moved}개 옮겼어요`,`${blocks(moved,t)} moved`),
    small:t(`최고 기록 ${best}개`,`Best ${best}`)}
}
