import {t} from '../../assets/language.mjs'

export function roster(){
  return [
    [t('속사수','Rifle'),t('중거리 연사','Rapid fire')],
    [t('화염수','Flame'),t('근접 부채꼴','Close cone')],
    [t('저격수','Sniper'),t('장거리 관통','Piercing')]
  ]
}
export const bugNames=()=>[t('갈퀴','Claw'),t('돌진','Rush'),t('철갑','Armor'),t('여왕','Queen')]
export function waveText(){
  return [
    [t('중앙 돌파','Center'),t('B에 화염수 둘을 넣어 중앙을 지키세요.','Send both flame troops into B to cover the center.')],
    [t('왼쪽 기습','Ambush'),t('왼쪽에 빠른 무리가 몰립니다.','Runners are closing in on the left.')],
    [t('오른쪽 철갑','Right flank'),t('오른쪽 철갑벌레를 저격수로 노리세요.','Use snipers against armored bugs on the right.')],
    [t('양쪽 협공','Crossfire'),t('중앙에서 양쪽을 지원하세요.','Cover both flanks from the center.')],
    [t('선봉 여왕','Vanguard'),t('중앙의 여왕부터 처치하세요.','Bring down the queen in the center first.')],
    [t('고속 떼몰이','Stampede'),t('화염수를 나눠 배치하세요.','Spread out your flame troops.')],
    [t('강철 행렬','Iron march'),t('왼쪽의 장갑을 뚫을 저격수가 필요합니다.','Send snipers left to pierce the armor.')],
    [t('마지막 승강기','Last lift'),t('양쪽 여왕과 중앙의 떼를 막으세요.','Watch both queens and the rush down the middle.')]
  ]
}
export const helpText=()=>t(
  '여덟 공세 동안 광부들의 승강기를 지키세요. 내구도가 0이 되면 패배합니다. 준비 중에 병사를 뽑고 손상된 벙커를 수리하세요.\n\n병사를 클릭하거나 드래그로 묶으세요. 땅을 우클릭하면 이동하고 적을 우클릭하면 추적합니다. 터치는 병사와 목표를 차례로 탭하세요. 전투 중에는 진입로별 표적도 누를 수 있습니다.\n\n벙커를 우클릭하면 최대 네 명이 들어갑니다. 안에서는 보호받고 사거리가 70 늘어납니다. 선택 해제 후 벙커를 누르고 병사 이름을 누르면 하차합니다. 이탈한 병사는 다음 준비에 돌아옵니다.\n\n더블클릭으로 같은 병종, Shift로 추가 선택, Ctrl과 1~3으로 분대 지정, 숫자로 호출합니다. A는 공격 이동, H는 위치 사수, F는 야외 전체, P는 일시정지입니다. 스페이스로 출전하거나 4초간 집중 사격합니다.\n\n전장에 키보드 초점을 두고 방향키로 조준하세요. Tab으로 병사와 벙커를 순회하고 Enter로 선택, M 또는 A를 누른 뒤 Enter로 명령합니다. Esc로 취소합니다.',
  'Guard the miners’ lift for eight waves. If its integrity drops to zero, you lose. Recruit troops and repair bunkers between waves.\n\nClick or drag to select troops. Right-click the ground to move or an enemy to pursue it. On touchscreens, tap troops, then a destination. During battle, tap a lane’s target to focus fire.\n\nRight-click a bunker to shelter up to four troops and extend range by 70. Clear selection, select the bunker and press a name to unload. Fallen troops return next wave.\n\nDouble-click for one class. Shift adds to selection. Ctrl + 1–3 sets squads, numbers recall them. A advances while firing, H holds, F selects field units and P pauses. Space starts a wave or doubles the firing rate for four seconds.\n\nFocus the field and use arrows to aim. Tab cycles troops and bunkers. Enter selects. Press M or A and then Enter to issue an order. Esc cancels.')
