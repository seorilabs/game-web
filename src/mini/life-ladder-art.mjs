// The eleven steps in order, roughly as these kinds of life appeared on Earth, each drawn in a 100 by 100 box.
// Colors rise with the steps, so a tile and its rung on the ladder below the board share one color.
const eye=(x,y,r=3.4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#22303a"/><circle cx="${x+r*.35}" cy="${y-r*.35}" r="${r*.34}" fill="#fff"/>`
const smile=(x,y,w=5,c='#22303a')=>`<path d="M${x-w} ${y}q${w} ${w*.9} ${w*2} 0" stroke="${c}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`

export const kinds=[
  {ko:'세포',en:'cell',many:'cells',color:'#e2f1dc',art:`
    <g stroke="#4fae86" stroke-width="4" stroke-linecap="round"><path d="M50 14V7M74 21l5-6M87 45l8-2M83 69l7 5M62 86l3 8M36 85l-3 8M17 68l-7 4M13 44l-8-3M26 22l-5-6"/></g>
    <path d="M50 13C74 12 90 30 87 52C85 76 65 90 45 87C24 85 10 66 13 45C16 26 30 14 50 13Z" fill="#7fd0a8"/><path d="M50 21C69 20 81 34 79 52C77 71 62 81 46 79C30 77 19 63 21 46C23 31 34 22 50 21Z" fill="#b5ecce"/>
    <circle cx="60" cy="38" r="12" fill="#3f9d78"/><circle cx="63" cy="35" r="4" fill="#8ee0bb"/><circle cx="35" cy="37" r="4" fill="#5fbf95"/><circle cx="68" cy="60" r="3.4" fill="#5fbf95"/>
    ${eye(36,55)}${eye(54,57)}${smile(44,63,4)}`},
  {ko:'해파리',en:'jellyfish',many:'jellyfish',color:'#cbe6f7',art:`
    <g stroke-linecap="round" fill="none" stroke-width="6"><path d="M28 54q-7 12 1 20t-1 16" stroke="#e77fae"/><path d="M43 56q-6 12 1 20t-1 18" stroke="#f5a5c8"/><path d="M58 56q6 12-1 20t1 18" stroke="#f5a5c8"/><path d="M73 54q7 12-1 20t1 16" stroke="#e77fae"/></g>
    <path d="M14 54C12 26 28 10 50 10S88 26 86 54q-6 8-12 0q-6 8-12 0q-6 8-12 0q-6 8-12 0q-6 8-12 0q-6 8-12 0Z" fill="#f38fbb"/><path d="M26 34q5-13 17-15" stroke="#ffd3e5" stroke-width="6" fill="none" stroke-linecap="round"/>
    ${eye(40,41)}${eye(61,41)}${smile(50.5,46,4)}<circle cx="32" cy="47" r="3.5" fill="#ffc2da"/><circle cx="69" cy="47" r="3.5" fill="#ffc2da"/>`},
  {ko:'물고기',en:'fish',many:'fish',color:'#9fd9ea',art:`
    <path d="M70 50L94 28q-6 22 0 44Z" fill="#e8782a"/><path d="M34 30q14-18 32-12l-4 18Z" fill="#e8782a"/><path d="M40 72q8 14 22 12l-2-16Z" fill="#e8782a"/>
    <path d="M6 52C16 28 36 22 52 25C68 28 77 42 80 50C76 62 66 75 50 77C32 79 16 72 6 52Z" fill="#ff9d42"/><path d="M41 26q12 25 0 52q8 1 15-2q10-24 0-50q-8-2-15 0Z" fill="#fff4de"/><path d="M58 47q10-2 14 5q-6 7-14 4Z" fill="#e8782a"/>
    ${eye(24,45,4.4)}<path d="M9 56q7 4 12 1" stroke="#a84a10" stroke-width="2.6" fill="none" stroke-linecap="round"/>`},
  {ko:'개구리',en:'frog',many:'frogs',color:'#fbe39a',art:`
    <ellipse cx="22" cy="80" rx="15" ry="8" fill="#3b8f43"/><ellipse cx="78" cy="80" rx="15" ry="8" fill="#3b8f43"/><path d="M50 32c26 0 34 20 32 36c-2 14-16 20-32 20s-30-6-32-20c-2-16 6-36 32-36Z" fill="#58b455"/>
    <ellipse cx="50" cy="75" rx="21" ry="12" fill="#dff3b4"/><circle cx="29" cy="30" r="15" fill="#58b455"/><circle cx="71" cy="30" r="15" fill="#58b455"/><circle cx="29" cy="28" r="9.5" fill="#fffef2"/><circle cx="71" cy="28" r="9.5" fill="#fffef2"/>${eye(30,29,5)}${eye(70,29,5)}
    <path d="M30 54q20 14 40 0" stroke="#1f5b2b" stroke-width="3.4" fill="none" stroke-linecap="round"/><circle cx="25" cy="55" r="4.5" fill="#ff9f94"/><circle cx="75" cy="55" r="4.5" fill="#ff9f94"/>`},
  {ko:'도마뱀',en:'lizard',many:'lizards',color:'#c9ea9e',art:`
    <g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#1f7f78" stroke-width="7"><path d="M44 32L30 44l-10-2M50 34L62 18l11 0M58 62L44 60l-6-8M60 58L78 60l6 11"/></g>
    <path d="M34 26Q50 34 58 48T62 72Q58 90 40 91Q24 90 26 78Q30 70 38 76" stroke="#2fa79c" stroke-width="13"/><path d="M38 30Q50 38 56 50T58 70" stroke="#f6e27a" stroke-width="3.6" stroke-dasharray="1 9"/></g>
    <path d="M14 12Q30 4 42 18Q48 30 36 36Q20 38 12 26Q8 17 14 12Z" fill="#2fa79c"/>${eye(23,14,3.6)}${eye(38,24,3.6)}<path d="M15 24q4 7 12 8" stroke="#115650" stroke-width="2.6" fill="none" stroke-linecap="round"/>`},
  {ko:'공룡',en:'dinosaur',many:'dinosaurs',color:'#ffc98a',art:`
    <path d="M70 62Q90 60 95 40Q98 74 72 82Z" fill="#6f9e3f"/><g fill="#5c8733"><rect x="36" y="68" width="12" height="24" rx="5"/><rect x="66" y="68" width="12" height="24" rx="5"/></g><path d="M30 26Q36 62 50 62" stroke="#7fb24a" stroke-width="17" fill="none" stroke-linecap="round"/>
    <ellipse cx="56" cy="65" rx="27" ry="19" fill="#7fb24a"/><g fill="#7fb24a"><rect x="29" y="70" width="12" height="23" rx="5"/><rect x="57" y="70" width="12" height="23" rx="5"/></g><path d="M7 22Q8 8 25 8Q40 8 40 21Q40 33 26 33Q8 34 7 22Z" fill="#7fb24a"/>
    <g fill="#d9ec9c"><circle cx="52" cy="56" r="4.5"/><circle cx="66" cy="57" r="3.6"/><circle cx="60" cy="67" r="3.4"/></g>${eye(25,17,3.8)}<path d="M10 25q6 4 13 2" stroke="#36561a" stroke-width="2.6" fill="none" stroke-linecap="round"/>`},
  {ko:'파랑새',en:'bird',many:'birds',color:'#ffe9e0',art:`
    <path d="M62 60L96 74L92 84L58 78Z" fill="#275fae"/><path d="M42 88v8M56 88v8" stroke="#c77a16" stroke-width="4" stroke-linecap="round"/><path d="M16 34C18 14 48 8 58 28C64 40 78 48 80 64C80 84 58 92 42 88C22 84 14 60 16 34Z" fill="#3f86dc"/>
    <path d="M24 52C22 70 34 84 48 82C54 70 44 54 24 52Z" fill="#fff4de"/><path d="M44 48Q72 46 80 72Q56 82 46 66Q41 56 44 48Z" fill="#275fae"/><path d="M18 30L3 38L20 43Z" fill="#f6a723"/><path d="M36 14q-2-10 6-12q1 8 4 11Z" fill="#275fae"/>${eye(32,31,4.4)}`},
  {ko:'원숭이',en:'monkey',many:'monkeys',color:'#a8ddc4',art:`
    <circle cx="15" cy="50" r="13" fill="#8a5a34"/><circle cx="85" cy="50" r="13" fill="#8a5a34"/><circle cx="15" cy="50" r="7" fill="#f1c79a"/><circle cx="85" cy="50" r="7" fill="#f1c79a"/><circle cx="50" cy="49" r="36" fill="#8a5a34"/><path d="M46 15q2-10 12-8q-6 3-4 9Z" fill="#8a5a34"/>
    <path d="M50 38C40 24 22 32 25 50C26 57 30 60 28 66C28 78 38 82 50 82S72 78 72 66C70 60 74 57 75 50C78 32 60 24 50 38Z" fill="#f6d3a9"/>${eye(38,48,4.4)}${eye(62,48,4.4)}<path d="M46 60h8" stroke="#6e4322" stroke-width="3.6" stroke-linecap="round"/><path d="M37 68q13 10 26 0" stroke="#6e4322" stroke-width="3" fill="none" stroke-linecap="round"/>`},
  {ko:'매머드',en:'mammoth',many:'mammoths',color:'#f3a9a0',art:`
    <path d="M88 54q10 6 5 18" stroke="#5f3b22" stroke-width="4" fill="none" stroke-linecap="round"/><g fill="#6a4327"><rect x="46" y="66" width="14" height="26" rx="5"/><rect x="76" y="66" width="14" height="26" rx="5"/></g><path d="M34 44Q48 18 72 26Q94 32 92 62L90 76l-6-5-6 7-7-6-7 7-7-6-7 6-8-7Z" fill="#8f5d38"/><rect x="60" y="72" width="13" height="20" rx="5" fill="#8f5d38"/>
    <path d="M12 42Q12 12 36 12Q58 12 58 40Q58 62 38 62Q12 62 12 42Z" fill="#a56e44"/><path d="M22 20Q26 4 38 6Q52 6 52 20Q44 14 37 20Q30 14 22 20Z" fill="#6a4327"/><path d="M24 48Q16 66 20 80Q23 90 33 88" stroke="#a56e44" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M36 56Q32 76 48 78Q52 78 54 72" stroke="#fffdf0" stroke-width="6.5" fill="none" stroke-linecap="round"/><path d="M52 28q14 4 10 22q-12 2-14-8Z" fill="#7d5030"/>${eye(23,36,3.6)}${eye(39,36,3.6)}`},
  {ko:'사람',en:'human',many:'humans',color:'#b9a3ea',art:`
    <path d="M14 98Q14 72 38 69H62Q86 72 86 98Z" fill="#c98a4b"/><path d="M34 70L70 98H30Q26 80 34 70Z" fill="#a8672f"/><g fill="#7a4920"><circle cx="24" cy="86" r="3.4"/><circle cx="76" cy="84" r="3.4"/><circle cx="66" cy="78" r="2.6"/></g><rect x="41" y="60" width="18" height="16" rx="8" fill="#d99a6c"/>
    <path d="M18 48C12 18 30 5 50 5S88 18 82 48L86 62Q74 66 70 56H30Q26 66 14 62Z" fill="#4a2c1c"/><path d="M27 42Q50 38 60 26Q66 38 74 42C75 60 64 70 50 70S26 60 27 42Z" fill="#efb688"/>${eye(40,47,4)}${eye(61,47,4)}${smile(50.5,57,6,'#8a4a2c')}<circle cx="34" cy="55" r="4" fill="#f2937d"/><circle cx="67" cy="55" r="4" fill="#f2937d"/>
    <path d="M68 17L85 10" stroke="#fffdf0" stroke-width="6" stroke-linecap="round"/><circle cx="87" cy="7" r="4" fill="#fffdf0"/><circle cx="89" cy="12" r="4" fill="#fffdf0"/>`},
  {ko:'우주인',en:'astronaut',many:'astronauts',color:'#27407c',art:`
    <g fill="#fff6b0"><circle cx="10" cy="18" r="2.4"/><circle cx="90" cy="12" r="2"/><circle cx="93" cy="42" r="1.8"/><circle cx="6" cy="52" r="1.8"/></g><rect x="14" y="66" width="72" height="30" rx="12" fill="#a9b7cf"/><path d="M20 100Q20 72 40 70H60Q80 72 80 100Z" fill="#f4f7fc"/><rect x="38" y="78" width="24" height="14" rx="4" fill="#5b7fd0"/><circle cx="45" cy="85" r="3" fill="#ffd955"/><circle cx="55" cy="85" r="3" fill="#ff8a7a"/>
    <circle cx="50" cy="41" r="34" fill="#f4f7fc"/><rect x="11" y="32" width="9" height="20" rx="4" fill="#e8782a"/><rect x="80" y="32" width="9" height="20" rx="4" fill="#e8782a"/><rect x="23" y="20" width="54" height="42" rx="20" fill="#203a78"/><path d="M34 48Q34 30 50 30T66 48Q64 60 50 60T34 48Z" fill="#efb688"/><path d="M33 44Q34 27 50 27T67 44Q56 42 52 35Q46 43 33 44Z" fill="#4a2c1c"/>${eye(43,48,3)}${eye(57,48,3)}${smile(50,53,4,'#8a4a2c')}<path d="M29 36q2-9 10-11" stroke="#9db9f2" stroke-width="4" fill="none" stroke-linecap="round"/>`}
]
