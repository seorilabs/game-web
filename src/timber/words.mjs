// Every sentence the round says. t picks Korean or English.
export const GRIP=[['헐거워요','Loose'],['보통이에요','Snug'],['빡빡해요','Tight']]
export const grip=(k,t)=>t(...GRIP[k])
// The gauge speaks about the tower as it stands or, once a block is chosen, about pulling that block.
// A worse level shows at once. A better one waits until it is clearly better, so the word does not flicker
// while the tower moves.
const LEVEL=[.4,.75]
export const level=(danger,was=0)=>{ const k=danger<LEVEL[0]?0:danger<LEVEL[1]?1:2;return k<was&&danger>LEVEL[was-1]-.12?was:k }
export function steady(k,about,t){
  return about?t(...[['빼도 괜찮아요','Safe to pull'],['빼면 흔들려요','Pull with care'],['빼면 위험해요','Risky to pull']][k])
    :t(...[['튼튼해요','Steady'],['조심하세요','Careful'],['위험해요','Risky']][k])
}
export const blocks=(n,t)=>t(`${n}개`,`${n} block${n===1?'':'s'}`)
export const floor=(n,t)=>t(`${n}층`,`${n} floors`)
export const player=(n,t)=>t(`${n+1}번`,`Player ${n+1}`)
export const SIDES=[['왼쪽','Left'],['가운데','Middle'],['오른쪽','Right']]
export const DEPTHS=[['뒤쪽','Back'],['가운데','Middle'],['앞쪽','Front']]

export function hint({phase,late,picked,why,players,turn,moved,first},t){
  const who=players>1?player(turn,t)+t(' 차례. ',': '):''
  if(phase==='pull') return late?t('절반 넘게 나왔어요. 이제 손이 마저 빼요.','More than halfway out. The hand finishes the pull.')
    : t('곧게 천천히 끌어요. 옆으로 흔들리면 탑도 흔들려요.','Pull straight and slowly. A shaky hand shakes the tower.')
  if(phase==='carry') return t('맨 위 빈자리를 눌러 올리세요.','Choose a free place on top.')
  if(phase==='settle') return t('탑이 멈추기를 기다려요…','Waiting for the tower to settle…')
  if(phase==='fall') return t('앗!','Oh no!')
  if(phase==='over') return t('끝났어요. 탑을 돌려 볼 수 있어요.','The round is over. You can still turn the tower.')
  if(why) return t('맨 위쪽 블록은 뺄 수 없어요. 더 아래에서 고르세요.','Blocks at the very top stay put. Pick one lower down.')
  if(picked) return t(`${picked.level+1}층 블록, ${grip(picked.grip,t)}. 보이는 끝을 잡고 끌거나 ‘빼기’를 누르세요.`,
    `Floor ${picked.level+1}, ${grip(picked.grip,t).toLowerCase()}. Drag its end, or press Pull out.`)
  if(first) return who+t('블록을 눌러 헐거운지 확인하고, 끝을 잡고 끌어 빼세요.','Choose a block to feel how loose it is, then drag its end to pull it out.')
  return who+t(`${moved}개 옮겼어요. 다음 블록을 고르세요.`,`${blocks(moved,t)} moved. Pick the next one.`)
}
// One or two dropped blocks end the round as well, but nobody would call that a collapse.
export function result({players,turn,moved,fell,record,best,temporary},t){
  const few=fell<4
  if(players>1) return {title:few?t(`${turn+1}번이 다른 블록을 떨어뜨렸어요`,`Player ${turn+1} knocked a block loose`):t(`${turn+1}번이 무너뜨렸어요`,`Player ${turn+1} brought it down`),
    big:t(`${2-turn}번이 이겼어요!`,`Player ${2-turn} wins!`),
    small:t(`둘이 함께 ${moved}개를 옮겼어요.`,`You moved ${blocks(moved,t)} together.`)}
  return {title:few?t('앗, 다른 블록이 제자리에서 떨어졌어요!','Oops, another block came loose!'):t('와르르!','Down it goes!'),
    big:t(`${moved}개 옮겼어요`,`${blocks(moved,t)} moved`),
    small:record?t('새 기록이에요!','A new best!')+(temporary?t(' (지금 탭에서만 보여요)',' (kept in this tab only)'):'')
      :best===null?t('첫 기록에 도전해 보세요.','Your first best is still open.')
      :t(`최고 기록 ${best}개`,`Best ${best}`)+(temporary?t(' (지금 탭에서만 보여요)',' (kept in this tab only)'):'')}
}
