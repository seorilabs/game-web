import {t} from '../../assets/language.mjs'
import {sites,roster} from './army.mjs'
export const name=id=>t(roster[id][0],roster[id][1])
export const place=stage=>t(sites[stage-1],['Zhuo','Sishui Pass','Hefei','Dingjun','Changban','Red Cliffs','Guandu','Hulao Pass'][stage-1])
export const bondName=id=>({
 liu:t('도원결의','Peach Garden Oath'),cao:t('철벽','Iron Wall'),sun:t('화공','Fire Attack')
})[id]
export const tactic=id=>({
 liu:t('유비 바로 앞 양쪽 대각선에 관우와 장비를 두면 셋이 보호막 12를 얻어요.','Place Guan Yu and Zhang Fei diagonally ahead of Liu Bei for 12 shield each.'),
 cao:t('조조 바로 앞에 하후돈을 두면 두 사람의 첫 피해가 10 줄어요.','Place Xiahou Dun directly ahead of Cao Cao. Both block 10 on the first hit.'),
 sun:t('황개를 주유와 같은 열 앞쪽에 두면 첫 불길이 두 번 더 타올라요.','Place Huang Gai ahead of Zhou Yu in the same column. The first fire burns twice more.')
})[id]
const skills={
 liu:['세 턴마다 체력 비율이 가장 낮은 아군을 8 회복합니다.','Heals the most injured ally for 8 every third turn.'],
 guan:['세 번째 공격마다 표적 양옆에도 7 피해를 줍니다.','Every third swing deals 7 to both sides of the target.'],
 zhang:['처음 맞붙은 적을 두 턴 도발합니다.','Taunts adjacent enemies for two turns on first contact.'],
 zhao:['가까운 쪽 후열을 추격합니다. 첫 공격에 피해 +10.','Pursues the near flank. First strike deals 10 extra.'],
 cao:['세 번째 공격마다 같은 줄 아군의 다음 공격을 3 높입니다.','Every third hit gives his row +3 on their next attack.'],
 dun:['공격자에게 3씩 반격합니다. 조조 앞에서 철벽을 만듭니다.','Returns 3 damage to each attacker. Guards Cao Cao.'],
 liao:['세 번째 공격마다 표적 뒤까지 9 피해를 줍니다.','Every third hit pierces the unit behind for 9.'],
 xun:['두 번째 공격마다 약한 적을 노려 4 피해를 더 줍니다.','Every other shot finds the weakest foe and adds 4 damage.'],
 foot:['길을 막고 방패로 첫 피해를 10 줄입니다.','Blocks the path and absorbs 10 on first contact.'],
 bow:['다섯 칸까지 활을 쏩니다. 보병 뒤에 두세요.','Shoots up to five tiles. Place behind the front line.'],
 cross:['세 발 연사 후 한 턴 쉽니다. 보병 바로 뒤에선 처음 두 턴 대기 사격합니다.','Fires three bolts, then rests a turn. Holds for two turns directly behind infantry.'],
 horse:['한 번에 두 칸씩 달려 가까운 쪽 후열을 노립니다.','Rides two tiles at a time to reach the enemy back line.'],
 sun:['출진할 때 인접한 아군의 첫 피해를 6 줄입니다.','Adjacent allies block 6 on their first hit.'],
 zhou:['세 번째 공격마다 표적과 양옆을 불태웁니다. 피해 +6.','Every third hit burns the target and both sides for 6.'],
 gai:['체력이 절반 이하라면 공격이 6 오릅니다.','Gains 6 attack at half health or below.'],
 xiang:['두 번째 공격마다 화살 한 발을 더 쏩니다. 피해 +5.','Every other shot adds a second arrow for 5.'],
 dong:['여포와 화웅에게 보호막 12를 줍니다.','Grants 12 shield to Lü Bu and Hua Xiong.'],
 lu:['세 번째 공격마다 표적과 양옆에 추가 피해 8.','Every third swing deals 8 extra to the target and its sides.'],
 hua:['첫 공격으로 표적의 보호막을 없앱니다.','Shatters the target’s shield on first contact.'],
 li:['두 번째 공격마다 적의 다음 이동을 막습니다.','Every other hit stops movement for a turn.'],
 zhuge:['네 번째 공격마다 적 전체에 추가 피해 5.','Every fourth attack hits all foes for 5 extra.'],
 huang:['다섯 칸 이상 떨어진 적에게 추가 피해 3.','Deals 3 extra at five or more tiles.'],
 ma:['두 칸 달린 직후 공격에 추가 피해 6.','Deals 6 extra after a two-tile charge.'],
 xu:['체력이 절반 이하라면 매 턴 피해 3 감소.','Blocks 3 per turn at half health or below.'],
 dian:['세 번째 공격마다 보호막 8을 얻습니다.','Gains 8 shield every third attack.'],
 yuan:['첫 화살이 표적 양옆에도 5 피해를 줍니다.','The first arrow also hits both sides for 5.'],
 gan:['후열을 급습합니다. 첫 공격에 추가 피해 8.','Attacks the back line. Deals 8 extra on his first hit.'],
 taishi:['맞붙은 적에게 추가 피해 5.','Deals 5 extra at point-blank range.'],
 meng:['세 번째 공격마다 인접한 아군에게 보호막 4.','Every third attack gives adjacent allies 4 shield.']
}
export const skill=id=>t(...skills[id])

const actions={
 guan:['횡베기','Sweep'],zhao:['돌격','Charge'],cao:['호령','Command'],liao:['관통','Pierce'],
 xun:['추격','Pursuit'],cross:['연사','Volley'],zhou:['화공','Fire'],gai:['분투','Fury'],
 xiang:['연사','Double shot'],lu:['무쌍','Rampage'],hua:['파쇄','Shatter'],li:['속박','Snare'],
 zhuge:['동풍','East wind'],huang:['저격','Snipe'],ma:['돌격','Charge'],dian:['방패','Shield'],
 yuan:['기습','Ambush'],gan:['습격','Raid'],taishi:['근사','Close shot'],meng:['호위','Guard']
}
export function attackName(id){return t(...(actions[id]||['강타','Strike']))}
