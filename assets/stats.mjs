// Google Analytics 4 counts a visit only after the reader allows it, and only on the public site.
// The wording and the bottom of the page match https://www.seorilabs.com/privacy/.
const ID = 'G-0C0XYFQ5Y9', KEY = 'arcade:stats'
let choice, asking, loaded
try { choice = localStorage.getItem(KEY) } catch { /* Ask again next time. */ }
asking = !choice
// Debut Closet fills the screen, so it shows this in its dialogs instead.
export const box = document.createElement('section')
box.id = 'stats'

function count() {
  window['ga-disable-'+ID] = choice!=='yes'
  if (choice!=='yes' || loaded || location.hostname!=='game.seorilabs.com') return
  loaded = true
  window.dataLayer = []
  function gtag() { window.dataLayer.push(arguments) }
  gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'})
  gtag('js',new Date())
  gtag('config',ID,{allow_google_signals:false,allow_ad_personalization_signals:false})
  document.head.append(Object.assign(document.createElement('script'),{async:true,src:'https://www.googletagmanager.com/gtag/js?id='+ID}))
}

export function stats(t) {
  const button = (id,text) => `<button id="stats-${id}" type="button">${text}</button>`
  box.className = asking ? 'ask' : ''
  box.setAttribute('aria-label',t('개인정보 설정','Privacy settings'))
  box.innerHTML = (asking
    ? `<p>${t('방문 통계를 Google Analytics로 모아도 될까요? 광고에는 쓰지 않아요.','May we count visits with Google Analytics? It is never used for ads.')}</p>${button('yes',t('허용','Allow'))}${button('no',t('안 함','No thanks'))}`
    : button('open',t('개인정보 설정','Privacy settings')))
    +`<a href="https://www.seorilabs.com/${t('','en/')}privacy/">${t('개인정보 처리방침','Privacy policy')}</a>`
  box.onclick = ({target}) => {
    if (!target.matches('button')) return
    box.style.minHeight = box.offsetHeight+'px' // Answering at the end of a scrolled page moves nothing.
    asking = target.id==='stats-open'
    if (!asking) {
      choice = target.id.slice(6)
      try { localStorage.setItem(KEY,choice) } catch { /* The choice still holds on this page. */ }
      count()
      // The tag keeps its cookies on all of seorilabs.com. Only saying no here removes them: www asks for itself.
      if (choice==='no') for (const name of ['_ga','_ga_'+ID.slice(2)]) document.cookie = name+'=; Max-Age=0; Path=/; Domain=.seorilabs.com'
    }
    stats(t)
    box.querySelector('button').focus({preventScroll:true})
  }
  if (!box.isConnected) document.body.append(box)
}
count()
