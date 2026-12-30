// The body under the clothes: skeleton poses, skin, hands and base inner wear.
import {CX,Strip,shape,stroke,half,through,oval,place,heart} from '../studio/shape.mjs'
import {line,skinShade,lite,mix} from './color.mjs'

// arm: [elbow, wrist] offsets for the right side of the screen. hand: relax, open, fist, peace, point, love, hide
const rest = {p:[[76,460],[86,522]],hand:'relax'}
const A = (ex,ey,wx,wy,hand,extra={}) => ({p:[[ex,ey],[wx,wy]],hand,...extra})
export const ARMS = [
  {name:['편안하게','Relaxed'],r:rest,l:rest},
  {name:['손 인사','Wave'],r:A(106,428,132,350,'open',{front:1}),l:rest},
  {name:['브이','Peace sign'],r:A(106,436,122,356,'peace',{front:1}),l:rest},
  {name:['양손 브이','Double peace'],r:A(106,436,122,356,'peace',{front:1}),l:A(106,436,122,356,'peace',{front:1})},
  {name:['꽃받침','Flower cup'],r:A(104,440,72,352,'cup',{front:1}),l:A(104,440,72,352,'cup',{front:1})},
  {name:['손가락 하트','Finger heart'],r:A(104,444,116,364,'love',{front:1}),l:rest},
  {name:['손하트','Hand heart'],r:A(92,458,26,446,'curve',{front:1}),l:A(92,458,26,446,'curve',{front:1}),heart:1},
  {name:['한 손 허리','Hand on hip'],r:A(106,452,56,494,'hide'),l:rest},
  {name:['양손 허리','Hands on hips'],r:A(106,452,56,494,'hide'),l:A(106,452,56,494,'hide')},
  {name:['노래하기','Singing'],r:A(100,446,56,374,'fist',{front:1,tilt:-32}),l:rest},
  {name:['노래하며 손 뻗기','Sing and reach'],r:A(100,446,56,374,'fist',{front:1,tilt:-32}),l:A(108,414,146,356,'open',{front:1})},
  {name:['만세','Hooray'],r:A(108,398,134,322,'open',{front:1}),l:A(108,398,134,322,'open',{front:1})},
  {name:['응원하기','Cheer'],r:A(108,404,130,332,'fist',{front:1,tilt:12}),l:A(104,446,92,384,'fist',{front:1,tilt:-8})},
  {name:['뒷짐','Hands behind'],r:A(80,454,46,506,'hide',{behind:1}),l:A(80,454,46,506,'hide',{behind:1})},
  {name:['콕 가리키기','Pointing'],r:A(108,420,146,358,'point',{front:1}),l:A(106,452,56,494,'hide')},
  {name:['치마 잡기','Curtsy'],r:A(88,456,104,520,'relax',{turn:-22}),l:A(88,456,104,520,'relax',{turn:-22})},
  {name:['춤추기','Dance'],r:A(108,404,132,328,'open',{front:1}),l:A(108,440,150,486,'open',{front:1})},
  {name:['엄지 척','Thumbs up'],r:A(102,450,104,376,'thumb',{front:1}),l:rest}
]
// leg: [knee, ankle, foot turn]
const stand=[[27,670],[27,790],0]
export const LEGS = [
  {name:['바르게','Straight'],r:stand,l:stand},
  {name:['무릎 모으기','Knees in'],r:[[17,672],[31,790],8],l:[[17,672],[31,790],8]},
  {name:['벌려 서기','Wide'],r:[[40,668],[54,788],-6],l:[[40,668],[54,788],-6]},
  {name:['다리 꼬기','Crossed'],r:[[20,672],[-6,790],6],l:[[26,670],[20,786],0]},
  {name:['한 발 들기','One foot up'],r:[[46,656],[78,740],-46],l:[[22,670],[16,790],0]},
  {name:['옆으로 스텝','Side step'],r:[[56,660],[88,772],-26],l:[[24,670],[24,790],0]}
]
export const TILTS = [
  {name:['똑바로','Upright'],a:0},{name:['오른쪽 갸웃','Tilt right'],a:7},{name:['왼쪽 갸웃','Tilt left'],a:-7},
  {name:['많이 오른쪽','Far right'],a:13},{name:['많이 왼쪽','Far left'],a:-13}
]

export function skeleton(look) {
  const pose=ARMS[look.arm], legs=LEGS[look.leg], limb={}
  for (const s of [1,-1]) {
    const a=s>0?pose.r:pose.l, l=s>0?legs.r:legs.l
    const x=o=>CX+s*o, [[ex,ey],[wx,wy]]=a.p, up=Math.hypot(ex-49,ey-398), low=Math.hypot(wx-ex,wy-ey)
    limb[s]={
      ...a,s,
      // Where the elbow sits along the arm, and how far it is bent: 1 is straight, -1 folded flat.
      elbow:up/(up+low),bend:((ex-49)*(wx-ex)+(ey-398)*(wy-ey))/(up*low),
      strip:new Strip([[x(49),398],[x(a.p[0][0]),a.p[0][1]],[x(a.p[1][0]),a.p[1][1]]]),
      leg:new Strip([[x(27),548],[x(l[0][0]),l[0][1]],[x(l[1][0]),l[1][1]]]),
      foot:{x:x(l[1][0]),y:l[1][1],turn:s*l[2]}
    }
  }
  return {pose,1:limb[1],[-1]:limb[-1]}
}

export const TORSO = half([['M',0,326],['L',17,326],['C',17,372,20,378,36,383],['C',54,388,60,396,57,414],['C',54,432,46,446,42,476],['C',40,500,56,520,57,556],['L',57,566],['Q',28,572,0,574]])

const HANDS = {
  relax:()=>`M-9 -3C-13 6 -13 18 -7 25C-2 30 7 29 10 21C12 13 11 4 9 -3Z`,
  fist:()=>`M-11 -3C-16 6 -15 20 -5 23C5 25 15 20 14 9C14 3 12 0 10 -3Z`,
  open:()=>`M-9 -3C-13 5 -16 8 -20 12C-23 15 -20 20 -16 18L-12 15C-14 24 -15 31 -11 33C-8 34 -6 30 -5 24C-4 33 -3 38 1 38C5 38 5 32 4 24C7 31 9 34 12 33C16 31 13 24 11 17C12 10 11 3 9 -3Z`,
  peace:()=>`M-10 -3C-14 4 -14 12 -11 17C-15 27 -21 36 -17 39C-12 41 -7 31 -3 22C-1 32 1 41 6 40C11 39 8 28 7 19C13 16 13 6 9 -3Z`,
  point:()=>`M-10 -3C-15 5 -15 17 -7 20C-6 30 -5 39 0 39C5 39 5 29 5 20C13 18 14 7 9 -3Z`,
  love:()=>`M-10 -3C-15 6 -14 18 -6 21C-9 28 -5 33 -1 29C3 35 9 31 6 23C14 20 14 7 9 -3Z`,
  thumb:()=>`M-11 -3C-16 4 -16 16 -9 19C-10 28 -9 35 -4 35C1 35 1 27 1 21C12 22 15 12 13 5C12 1 11 -1 9 -3Z`,
  cup:()=>`M-9 -3C-15 5 -17 15 -13 21C-7 27 6 25 11 17C14 10 12 3 9 -3Z`,
  curve:()=>`M-9 -3C-13 4 -12 13 -5 17C4 20 16 14 15 7C14 1 11 -1 9 -3Z`
}

export function hand(arm, skin, glove, holding) {
  if (arm.hand==='hide') return ''
  const kind=holding?'fist':arm.hand
  const e=arm.strip.at(1), c=glove??skin, turn=e.angle-90+(arm.turn??0)*arm.s
  const inner=shape(HANDS[kind](),c,line(c),2.4)
    +(kind==='fist'||kind==='thumb'?stroke('M-8 9Q0 12 9 7M-6 16Q1 19 9 14',glove?line(c):skinShade(skin),1.6):'')
    +(kind==='open'||kind==='peace'?stroke('M-7 12Q0 16 8 11',glove?line(c):skinShade(skin),1.6):'')
  const love=kind==='love' ? shape(heart(e.x+e.dx*46,e.y+e.dy*46,8),'#ff4f7d','#b3123c',2) : ''
  return place(inner,e.x,e.y,turn,[arm.s*-1,1])+love
}

// Bare arms have no seam line, so they melt into the shoulder.
export function armSkin(arm, skin) {
  const {strip:k,s}=arm, edge=line(skin), a=k.setIn(s,t=>15-4.6*t,1,[CX+s*56,391],[CX+s*53,427])
  return shape(a.d,skin)+stroke(through(a.out),edge,2.4)+stroke(through(a.inn),edge,2.4)
    +stroke(through([.5,.65,.8,.95].map(t=>k.side(t,s*6.5))),skinShade(skin),5,' opacity=".4"')
}

// Repainted over a short sleeve when the arm folds up in front of it, so the hand never floats.
export function forearm(arm, skin) {
  const k=arm.strip, edge=line(skin), at=s=>[.56,.67,.78,.89,1].map(t=>k.side(t,s*(15-4.6*t))), a=at(1), b=at(-1)
  return shape(through(a)+'L'+through(b.slice().reverse()).slice(1)+'Z',skin)+stroke(through(a),edge,2.4)+stroke(through(b),edge,2.4)
}

// Two hands meeting in a heart, with the gap between them filled.
export function heartHands(skin, glove) {
  const c=glove??skin, e=glove?line(c):skinShade(skin)
  return shape(heart(CX,432,34),c,line(c),2.4)+shape(heart(CX,431,18),'#ff4f7d','#b3123c',2)+stroke('M300 409V419M300 449V461',line(c),2)
    +stroke('M275 414Q280 407 287 408M325 414Q320 407 313 408M284 450Q279 446 276 440M316 450Q321 446 324 440',e,1.6)
}

export function legSkin(leg, skin) {
  return shape(leg.leg.path(t=>25-10*t-3*Math.sin(t*Math.PI),-.02,1.02),skin,line(skin),2.4)
    +oval(leg.leg.at(.5).x,leg.leg.at(.5).y+2,8,5,skinShade(skin),' opacity=".45"')
}

export function barefoot(foot, s, skin) {
  return place(shape('M-13 -6C-15 10 -19 20 -15 28C-10 35 12 35 17 28C20 20 14 8 13 -6Z',skin,line(skin),2.4)
    +stroke('M-8 30Q-8 26 -6 25M-1 32Q-1 28 1 27M6 31Q6 27 8 27',skinShade(skin),1.6),foot.x,foot.y,foot.turn,[s,1])
}

export function torso(skin) {
  return shape(TORSO,skin,line(skin),2.4)
    +shape(half([['M',0,328],['L',16,328],['C',16,366,14,374,0,379]]),skinShade(skin),null,0,' opacity=".55"')
    +stroke('M276 392Q288 396 296 394M324 392Q312 396 304 394',skinShade(skin),2,' opacity=".8"')
}

// Plain inner wear keeps every combination presentable when nothing else is worn.
export function inner(top,bottom) {
  const c='#f4f0f6', e='#a89db0', trim='#d8cfe0'
  return (bottom?shape(half([['M',0,500],['L',46,500],['C',54,520,58,540,58,566],['L',56,600],['L',6,604],['L',0,578]]),c,e,2.2)+stroke('M254 508H346',trim,3):'')
    +(top?shape(half([['M',0,410],['L',26,406],['L',34,384],['L',44,386],['L',47,416],['C',52,424,46,446,42,470],['C',43,488,46,504,49,516],['L',0,520]]),c,e,2.2)+stroke('M253 509Q300 514 347 509',trim,3):'')
}
