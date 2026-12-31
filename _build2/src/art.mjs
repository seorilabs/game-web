export function duckIcon(big){
 return `<g stroke="#775632" stroke-linejoin="round" stroke-width="1.5" transform="scale(${big?'-1.05 1.05':'.92'})"><path d="M-23 -1Q-17 1 -11 -4Q-6 -11 3 -6Q10 -9 18 -5Q26 12 5 16Q-20 20 -23 -1Z" fill="${big?'#fff8db':'#ffc047'}"/><path fill="${big?'#ffedbc':'#ffdb63'}" d="M-16 4Q-14 16 2 10Q8 7 2 4Q-3 2 -16 4Z"/>
 <path d="M6 -15L0 -21Q7 -22 10 -18Q26 -19 22 -3Q20 6 5 3Q-7 -1 1 -12Z" fill="${big?'#fff9ea':'#ffe46d'}"/><circle cx="14" cy="-10" r="2.5" fill="#493c33" stroke="none"/><circle cx="14.7" cy="-10.8" r=".85" stroke="none" fill="white"/><circle cx="8" cy="-5" r="3" fill="#ffaf79" stroke="none"/><path d="M21 -8Q35 -7 27 -3L20 -3Z" fill="#f68b3b"/></g>`
}

const group = (x,y,s,body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`
const repeat = (n,draw) => Array.from({length:n},(_,i)=>draw(i)).join('')
const heart = '<path d="M0 9 Q-15 -1 -8 -7 Q-4 -10 0 -5 Q5 -11 9 -6 Q14 -1 0 9Z" fill="#f07266" stroke="#fffbde" stroke-width="1.5"/>'
const ripples = '<ellipse cy="12" rx="29" ry="5" fill="#387e79" opacity=".28"/><path d="M-33 12 Q-22 23 18 19 M24 18 l7 -2" fill="none" stroke="#d2f8eb" stroke-width="2" stroke-linecap="round"/>'

export function family() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200" viewBox="0 0 200 100">
    <ellipse cx="100" cy="73" rx="84" ry="16" fill="#a1e4d7"/>
    ${group(62,60,1.15,ripples+duckIcon(false))}${group(138,49,1.55,ripples+duckIcon(true))}
    ${group(93,23,1.25,heart)}</svg>`
}

function pad(x,y,r,lotus=false) {
  const blossom = repeat(6,j=>`<ellipse rx="4" ry="7" cy="-6" fill="${j%2?'#ffebdf':'#ffb6ba'}" transform="rotate(${j*60})"/>`)
  return group(x,y,r/20,`<path d="M0 1L17 -9A20 17 0 1 0 20 2Z" fill="#408d76"/><path d="M0 -2L17 -12A20 17 0 1 0 20 -1Z" fill="#88cd75"/><path d="M-14 2l12 -5 -3 -11 M-2 -3l6 13" stroke="#b7e583" stroke-width="2" fill="none"/>${lotus?group(-3,-6,.96,blossom+'<circle r="4" fill="#ffc258"/>'):''}`)
}

function grass(x,y,s) {
  return group(x,y,s,`<path fill="#418b5a" d="M-11 0Q-12 -13 -23 -23Q-9 -20 -5 -9Q-5 -24 4 -34Q0 -19 4 -7Q8 -21 21 -23Q11 -14 11 0Z"/><path d="M-5 0L-10 -13L0 -4L12 -11L7 0" fill="#80be51"/>`)
}

function bank(y) {
  return `<g transform="translate(0 ${y})">
    <path fill="#548f68" d="M0 -38H400V39 Q350 56 300 39T200 40T100 40T0 40Z"/>
    ${repeat(17,i=>`<circle cx="${i*25}" cy="${i%2?13:18}" r="29" fill="#88bd68"/>`)}
    ${repeat(17,i=>`<circle cx="${i*25}" cy="${i%2?9:13}" r="29" fill="#b7df7a"/>`)}
    ${repeat(9,i=>grass(i*49,26-i%3*5,0.4+i%2*.23)+group(19+i*46,17+i%3*6,.6,'<circle r="8" fill="#fffde0"/><circle r="3.8" fill="#ffb631"/>'))}
    </g>`
}

function water() {
  return `<defs><linearGradient id="water" x2="0" y2="1">
    <stop stop-color="#58b9b6"/><stop offset="1" stop-color="#99e1d7"/></linearGradient></defs>
    <path fill="url(#water)" d="M0 0H400V400H0Z"/>
    ${repeat(44,i=>`<path d="M${(i*79)%397} ${48+(i*107%308)}q5 3 10 0t10 0" fill="none" stroke="#effff5" stroke-width="${1.6+i%2}" opacity=".55" stroke-linecap="round"/>`)}
    ${pad(27,96,17,true)}${pad(43,115,10)}${pad(20,227,11)}${pad(379,189,16)}
    ${pad(373,288,18,true)}${pad(352,308,10)}${pad(27,311,22)}${pad(384,91,9)}`
}

export function cover() {
  return `<svg preserveAspectRatio="xMidYMid slice" viewBox="0 0 400 355" width="400" height="355" xmlns="http://www.w3.org/2000/svg">
    ${water()}
    <path fill="#cbefe9" d="M0 0H400V102H0Z"/>
    <circle cx="289" cy="65" r="37" fill="#ffdf90"/>
    <path fill="#fffdea" d="M25 63q3 -14 22 -14a24 24 0 0 1 46 5q17 -2 22 9Z M310 53q3 -10 13 -9a17 16 0 0 1 33 -3q16 -1 21 12Z"/>
    <path d="M146 35q6 -3 10 4q3 -6 10 -7M175 48q6 -3 10 4q3 -6 10 -7" fill="none" stroke="#68968b" stroke-width="2.5" stroke-linecap="round"/>
    <path fill="#9cd7a2" d="M0 55Q80 101 154 76T286 78T400 52V110H0Z"/>
    ${repeat(17,i=>`<circle cx="${i*25}" cy="${91+Math.sin(i*1.5)*7}" r="${21+i%3}" fill="${i%2?'#6eb382':'#7cbf80'}"/>`)}
    <path d="M0 106Q100 93 203 107T400 101V119H0Z" fill="#bbdf75"/>
    <path d="M0 120H400 M44 128h65 M202 134h34 M260 129h65" stroke="#b6ebc9" stroke-width="4" stroke-linecap="round"/>
    ${pad(67,170,21,true)}${pad(94,185,11)}${pad(230,270,21)}${pad(255,262,12)}
    ${group(282,170,2.34,ripples+duckIcon(true))}
    ${group(202,147,1.6,heart)}
    <g transform="translate(-20 302) rotate(-25)">
      ${repeat(6,i=>`<rect x="${i*28}" y="-30" width="29" height="76" rx="5" fill="#bc7941" stroke="#895b36" stroke-width="3"/><rect x="${i*28}" y="-38" width="28" height="76" rx="5" fill="#ffd78c" stroke="#95613c" stroke-width="2"/><path stroke="#eeb574" stroke-width="4" stroke-linecap="round" d="M${i*28+7} -25v32m10 -8v21"/>`)}
    </g>
    ${group(130,218,2.12,duckIcon(false))}
    ${repeat(11,i=>`<circle cx="${i*40}" cy="${356+Math.sin(i)*14}" r="36" fill="#b3dc73"/>`)}
    ${grass(357,332,1.8)}${grass(321,340,1.1)}${grass(12,323,2)}${pad(300,300,22,true)}
    ${group(64,318,1.2,'<circle r="9" fill="#fffde0"/><circle r="4" fill="#ffb631"/>')}</svg>`
}

export function point(n,i) {
  return [50+(i%n+.5)*300/n,50+(Math.floor(i/n)+.5)*300/n]
}

export function pond({size,start,end}) {
  const x = point(size,end)[0], y = point(size,start)[0]
  return `<svg viewBox="0 0 400 400" aria-hidden="true">${water()}
    ${bank(0)}<g transform="rotate(180 200 200)">${bank(0)}</g>
    ${group(x,28,1.21,duckIcon(true))}
    <path d="M${x} 45v6 M${y} 349v7" stroke="#714531" stroke-width="4" stroke-linecap="round"/>
    ${group(x+34,16,.95,'<g id="heart" visibility="hidden">'+heart+'</g>')}</svg>`
}

export function plank(bend, active, open) {
  const d = bend?'M0 -50V-10Q0 0 10 0H50':'M0 -50V50'
  return `<svg viewBox="-50 -50 100 100" aria-hidden="true"><g fill="none">
    <path d="${d}" stroke="#785536" stroke-width="52"/>
    <path d="${d}" stroke="#b27a46" stroke-width="47"/>
    <path d="${d}" stroke="${active?'#ffe491':'#edbd78'}" stroke-width="41" stroke-dasharray="14 3"/>
    <path d="${d}" stroke="#fff1c2" stroke-width="38" stroke-dasharray="2 15"/>
    ${active?`<path d="${d}" stroke="#744827" stroke-width="5" stroke-linecap="round" stroke-dasharray=".1 12"/>`:''}</g></svg>
    ${open?`<svg class="arrow" viewBox="0 0 40 40" aria-hidden="true">
    <circle cx="20" cy="20" r="18" fill="#fffdf1" stroke="#754824" stroke-width="2.5"/>
    <path d="M28 17A9 9 0 1 0 28 25M28 10v8h-8" fill="none" stroke="#714523" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`:''}`
}
