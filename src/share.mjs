import {total} from './storage.mjs'
import {family} from './art.mjs'

export function result(lang, day, scores, href) {
  const ko = lang==='ko'
  const sum = total(scores)
  const text = ko
    ? `🐥 엄마한테 가자 · ${day}\n세 가족을 만났어요! ${scores.join('회 + ')}회 = 총 ${sum}회\n같은 연못에 도전해 보세요.`
    : `🐥 Duckling Crossing · ${day}\nThree families reunited! ${scores.join(' + ')} = ${sum} turns\nTry the same ponds!`
  const {origin} = new URL(href)
  const base = {'https://game.seorilabs.com':'/', 'https://seorilabs.github.io':'/game-web/'}[origin]
  return base ? {text, url:origin+base+'play/duckling-crossing/?day='+day} : {text}
}

export async function share(item, fallback) {
  if (navigator.share) {
    try {
      await navigator.share(item)
      return
    } catch (e) {
      if (e.name === 'AbortError') return
    }
  }
  fallback([item.text,item.url].filter(Boolean).join('\n'))
}

export async function card(lang, day, scores) {
  const ko = lang==='ko'
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1080
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#e4f6ed'
  ctx.fillRect(0,0,1080,1080)
  ctx.fillStyle = '#fffef6'
  ctx.beginPath()
  ctx.roundRect(55,55,970,970,64)
  ctx.fill()
  const image = new Image()
  image.src = 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(family())
  await image.decode()
  ctx.drawImage(image,210,215,660,330)
  ctx.textAlign = 'center'
  function line(value,y,size,color='#154746') {
    ctx.font = 'bold '+size+'px system-ui, sans-serif'
    ctx.fillStyle = color
    ctx.fillText(value,540,y,880)
  }
  line('Seori Arcade    /    '+day,162,38,'#26716c')
  line(ko?'엄마한테 가자':'Duckling Crossing',620,75)
  line(ko ? '세 연못 완주!' : 'All three ponds cleared!',710,47,'#26716c')
  line(scores.join(' + ')+' = '+total(scores)+(ko?'회':' turns'),864,86)
  line(ko?'같은 연못에 도전해 보세요.':'Try the same ponds!',955,36,'#26716c')
  return canvas.toDataURL('image/png')
}
