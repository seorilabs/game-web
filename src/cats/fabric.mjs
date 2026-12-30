// Cloth patterns: the shared ones by number, then the ones only cats would order. Append-only.
import {PATTERNS as P} from '../studio/patterns.mjs'
import {weave} from '../studio/fabric.mjs'
import {dot,oval,shape,stroke,star} from '../studio/shape.mjs'
import {mix,shade} from '../studio/color.mjs'

const N = (ko,en,size,f) => ({name:[ko,en],size,f})
const paw=(x,y,s,c)=>oval(x,y+3*s,4.6*s,3.8*s,c)+oval(x-5.4*s,y-2*s,1.8*s,2.3*s,c)+oval(x-2*s,y-5*s,1.9*s,2.5*s,c)+oval(x+2*s,y-5*s,1.9*s,2.5*s,c)+oval(x+5.4*s,y-2*s,1.8*s,2.3*s,c)
const fish=(x,y,k,c)=>`<path d="M${x-9*k} ${y}C${x-5*k} ${y-6*k} ${x+4*k} ${y-6*k} ${x+8*k} ${y}L${x+13*k} ${y-4*k}V${y+4*k}L${x+8*k} ${y}C${x+4*k} ${y+6*k} ${x-5*k} ${y+6*k} ${x-9*k} ${y}Z" fill="${c}"/>`
export const PATTERNS = [
  ...[...Array(32).keys()].map(i=>P[i]),
  N('발바닥','Paw prints',[40,40],(a,b)=>paw(11,12,1,b)+paw(30,31,1,mix(b,a,.3))),
  N('물고기 떼','Fish school',[46,34],(a,b)=>fish(13,9,1,b)+fish(34,26,1,mix(b,a,.3))),
  N('생선 뼈','Fishbones',[50,40],(a,b)=>[[14,11],[38,31]].map(([x,y])=>stroke(`M${x-9} ${y}H${x+7}M${x-3} ${y-4}V${y+4}M${x+1} ${y-4}V${y+4}M${x+5} ${y-4}V${y+4}`,b,1.8)+dot(x-11,y,3.2,b)+shape(`M${x+7} ${y}L${x+12} ${y-4}V${y+4}Z`,b)).join('')),
  N('고양이 얼굴','Cat faces',[44,44],(a,b)=>[[12,13],[34,35]].map(([x,y])=>`<path d="M${x-8} ${y-1}L${x-7} ${y-9}L${x-2} ${y-5}H${x+2}L${x+7} ${y-9}L${x+8} ${y-1}C${x+9} ${y+6} ${x+4} ${y+8} ${x} ${y+8}C${x-4} ${y+8} ${x-9} ${y+6} ${x-8} ${y-1}Z" fill="${b}"/>`+dot(x-3,y+1,1.1,a)+dot(x+3,y+1,1.1,a)).join('')),
  N('털실 뭉치','Yarn balls',[48,48],(a,b)=>[[13,13],[37,36]].map(([x,y])=>dot(x,y,8,b)+stroke(`M${x-7} ${y-3}Q${x} ${y-7} ${x+7} ${y-3}M${x-8} ${y+2}Q${x} ${y-2} ${x+8} ${y+2}M${x-5} ${y+6}Q${x} ${y+3} ${x+5} ${y+6}`,a,1.3)+stroke(`M${x+7} ${y+4}q6 4 2 9`,b,1.6)).join('')),
  N('우유와 쿠키','Milk and cookies',[46,46],(a,b)=>dot(12,12,7,b)+[[9,10],[14,9],[12,15]].map(([x,y])=>dot(x,y,1.3,shade(b,.5))).join('')+`<path d="M30 26h8v5c4 2 4 4 4 6v6h-16v-6c0-2 0-4 4-6Z" fill="${mix(b,'#ffffff',.5)}" stroke="${b}" stroke-width="1.6"/>`),
  N('파도 무늬','Seigaiha',[32,16],(a,b)=>[[0,16],[16,8],[32,16],[0,0],[32,0],[16,24]].map(([x,y])=>[8,5,2].map(r=>`<circle cx="${x}" cy="${y}" r="${r*1.8}" fill="${a}" stroke="${b}" stroke-width="1.5"/>`).join('')).join('')),
  N('생쥐','Little mice',[46,38],(a,b)=>[[12,12],[35,29]].map(([x,y])=>`<path d="M${x-7} ${y+4}C${x-7} ${y-4} ${x+5} ${y-5} ${x+7} ${y+4}Z" fill="${b}"/>`+dot(x-3,y-3,2.6,b)+stroke(`M${x+7} ${y+3}q5 1 4-5`,b,1.5)).join(''))
]
export const fabric=weave(PATTERNS)
