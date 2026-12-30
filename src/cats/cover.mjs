// What can lie on top of a part, the cheapest to take off first: [slot, value that clears it, why, button] or a place to go instead.
import {finder} from '../studio/cover.mjs'

const COVERS = [
  ['arm',0,['지금 포즈에 가려져요','This pose hides it'],['앞발 내리기','Lower the paws']],
  ['seat',0,['앉은 곳에 가려져요','The seat covers this'],['내려오기','Step out']],
  ['outer',0,['겉옷에 가려져요','The outerwear covers this'],['겉옷 벗기','Take it off']],
  ['hat',0,['모자에 가려져요','The hat covers this'],['모자 벗기','Take the hat off']],
  ['glasses',0,['안경·마스크에 가려져요','The glasses or mask cover this'],['벗기','Take them off']],
  ['pin',0,['머리 장식에 가려져요','The head pin covers this'],['장식 빼기','Take it off']],
  ['bag',0,['가방이나 튜브에 가려져요','The bag or float covers this'],['내려놓기','Put it down']],
  ['wing',0,['날개에 가려져요','The wings cover this'],['날개 떼기','Take them off']],
  ['itemR',0,['들고 있는 물건에 가려져요','The prop covers this'],['내려놓기','Put it down']],
  ['itemL',0,['들고 있는 물건에 가려져요','The prop covers this'],['내려놓기','Put it down']],
  ['neck',0,['목에 두른 것에 가려져요','The neckwear covers this'],['풀기','Take it off']],
  ['glove',0,['장갑에 가려져요','The mitts cover this'],['장갑 벗기','Take them off']],
  ['tuft',0,['앞머리에 가려져요','The tuft covers this'],['앞머리 넘기기','Sweep it back']],
  ['sleeve',2,['긴소매에 가려져요','The long sleeves cover this'],['반팔로 바꾸기','Wear short sleeves']],
  ['bottom',0,['하의에 가려져요','The bottom covers this'],['하의 벗기','Take it off']],
  ['top',0,['지금 상의에 가려져요','The top covers this'],['상의 벗기','Take it off']],
  ['shoe',0,['신발에 가려져요','The shoes cover this'],['신발 벗기','Take them off']],
  ['sock',0,['양말에 가려져요','The socks cover this'],['양말 벗기','Take them off']],
  ['white',0,['흰 털에 가려져요','The white fur covers this'],['흰 털 없애기','Remove the white fur']],
  ['fur',0,['갈기에 가려져요','The mane covers this'],['짧은 털로','Use short fur']],
  ['tail',0,['지금 꼬리로는 보이지 않아요','This tail hides it'],['물음표 꼬리로','Use the question mark tail']]
]
export const covered = finder(COVERS)
