// What can lie on top of a part, the cheapest to take off first: [slot, value that clears it, why, button] or a place to go instead.
import {finder} from '../studio/cover.mjs'

const COVERS = [
  ['arm',0,['지금 포즈에 가려져요','This pose hides it'],['팔 내리기','Lower the arms']],
  ['outer',0,['겉옷에 가려져요','The outerwear covers this'],['겉옷 벗기','Take it off']],
  ['hat',0,['모자에 가려져요','The hat covers this'],['모자 벗기','Take the hat off']],
  ['glasses',0,['안경·마스크에 가려져요','The glasses or mask cover this'],['벗기','Take them off']],
  ['pin',0,['머리 장식에 가려져요','The hair pin covers this'],['장식 빼기','Take it off']],
  ['ears',0,['귀·뿔에 가려져요','The ears or horns cover this'],['빼기','Take them off']],
  ['bag',0,['가방에 가려져요','The bag covers this'],['가방 내려놓기','Put it down']],
  ['wing',0,['날개에 가려져요','The wings cover this'],['날개 떼기','Take them off']],
  ['itemR',0,['손에 든 물건에 가려져요','The prop covers this'],['내려놓기','Put it down']],
  ['itemL',0,['손에 든 물건에 가려져요','The prop covers this'],['내려놓기','Put it down']],
  ['neck',0,['목에 두른 것에 가려져요','The neckwear covers this'],['풀기','Take it off']],
  ['belt',0,['허리 장식에 가려져요','The belt covers this'],['풀기','Take it off']],
  ['side',7,['옆머리에 가려져요','The side hair covers this'],['옆머리 넘기기','Tuck it back']],
  ['bangs',0,['앞머리에 가려져요','The fringe covers this'],['앞머리 넘기기','Sweep it back']],
  ['back',14,['뒷머리에 가려져요','The back hair covers this'],['머리 올리기','Put the hair up']],
  ['sleeve',2,['긴소매에 가려져요','The long sleeves cover this'],['반팔로 바꾸기','Wear short sleeves']],
  ['bottom',2,['하의에 가려져요','The bottom covers this'],null,'wear/bottom'],
  ['top',1,['지금 상의에 가려져요','The top covers this'],null,'wear/top'],
  ['shoe',0,['신발에 가려져요','The shoes cover this'],['신발 벗기','Take them off']],
  ['sock',0,['양말에 가려져요','The socks cover this'],['양말 벗기','Take them off']]
]
export const covered = finder(COVERS)
