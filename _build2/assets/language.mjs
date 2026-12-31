import {stats} from './stats.mjs'

export const el = id => document.getElementById(id)
// Each language has its own address (scripts/build.mjs), so the page itself says which one it is in.
export let lang = document.documentElement.lang
export const t = (ko,en) => lang === 'ko' ? ko : en

export function language(update=()=>{}) {
  function render() {
    document.documentElement.lang = lang
    el('language').lang = t('en','ko')
    for (const item of document.querySelectorAll('[data-en]')) {
      const words = item.matches('meta') ? 'content' : 'textContent'
      item.dataset.ko ??= item[words] // Elements a game makes itself start out in Korean.
      item[words] = t(item.dataset.ko,item.dataset.en)
    }
    stats(t)
    update()
  }
  // The round in progress stays: only the words and the address change.
  el('language').onclick = () => {
    lang = t('en','ko')
    try { localStorage.setItem('arcade:lang',lang) } catch { /* The new address still keeps the language. */ }
    const twin = document.querySelector(`link[hreflang="${lang}"]`) // Only published pages have one.
    if (twin) history.replaceState(history.state,'',new URL(twin.href).pathname+location.search+location.hash)
    render()
  }
  render()
}
