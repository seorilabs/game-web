// Korean particles follow the last sound of the word before them.
const closed=word=>(word.charCodeAt(word.length-1)-0xac00)%28>0
export const subject=word=>word+(closed(word)?'이':'가')
export const object=word=>word+(closed(word)?'을':'를')
