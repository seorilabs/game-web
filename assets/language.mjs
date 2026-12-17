export const el = id => document.getElementById(id)
export let lang = navigator.language.startsWith('ko') ? 'ko' : 'en'
export const t = (ko,en) => lang === 'ko' ? ko : en
try {
  const saved = localStorage.getItem('arcade:lang')
  if (['ko','en'].includes(saved)) lang = saved
} catch { /* The language can still be changed in this tab. */ }

export function language(update) {
  function render() {
    document.documentElement.lang = lang
    el('language').lang = t('en','ko')
    for (const item of document.querySelectorAll('[data-en]')) {
      item.dataset.ko ??= item.textContent
      item.textContent = t(item.dataset.ko,item.dataset.en)
    }
    update()
  }
  el('language').onclick = () => {
    lang = t('en','ko')
    try { localStorage.setItem('arcade:lang',lang) } catch {}
    render()
  }
  render()
}
