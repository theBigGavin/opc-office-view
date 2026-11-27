// opc-office-view — browser half. Pure DOM, no React, no require/import.
// A floating button in the bottom-right corner toggles a draggable panel that
// embeds the office dashboard in an iframe. All strings go through t(key);
// the bilingual dict below is the fallback, a host locale module can override
// it at runtime (see apply / __OPC_OFFICE_VIEW_LOCALE__).

window.__ModuleLoader__.load({
  id: 'opc-office-view',
  factory() {
    const NAME = 'opc-office-view'
    const DEFAULT_URL = 'https://www.hermes.cc.cd/opc/'
    const STORAGE_KEY = 'opc-office-view:url'

    const DICT = {
      zh: {
        'meta.title': 'OPC 透明办公室',
        'meta.description':
          '在 DSH 网页界面里内嵌 OPC（一人公司）透明办公室看板：右下角悬浮按钮，点开是可拖动的浮动面板，地址可以换成自己的。',
        'panel.title': 'OPC 透明办公室 / OPC Transparent Office',
        'panel.open': '打开办公室看板',
        'panel.close': '关闭面板',
        'panel.openInNewTab': '在新标签页打开',
        'panel.urlPlaceholder': '看板地址，留空则用默认地址',
        'panel.fallbackNote':
          '看板页面没能在浏览器里嵌入（可能被对方拒绝被嵌入，或网络不可达）。可以点右上角在新标签页打开。',
      },
      en: {
        'meta.title': 'OPC Transparent Office',
        'meta.description':
          'Embeds the OPC (one-person company) transparent office dashboard inside the DSH web UI: a floating button in the corner opens a draggable panel. The address is yours to change.',
        'panel.title': 'OPC Transparent Office / OPC 透明办公室',
        'panel.open': 'Open the office dashboard',
        'panel.close': 'Close panel',
        'panel.openInNewTab': 'Open in a new tab',
        'panel.urlPlaceholder': 'Dashboard URL, empty restores the default',
        'panel.fallbackNote':
          'The dashboard could not be embedded here (framing refused, or the page is unreachable). Use the button in the top-right to open it in a new tab.',
      },
    }

    // Filled from the host at apply() time when the host ships its own locale
    // module: globalThis.__OPC_OFFICE_VIEW_LOCALE__ = { key: string } or
    // { zh: { key: string }, en: { key: string } }.
    let localePatch = {}
    let forcedLang = null

    function lang() {
      if (forcedLang) return forcedLang
      const nav = typeof navigator === 'object' ? navigator : null
      const tags = (nav && (nav.languages || [nav.language])) || []
      for (const tag of tags) {
        if (typeof tag === 'string' && tag.toLowerCase().startsWith('zh')) return 'zh'
      }
      return 'en'
    }

    function t(key) {
      const idiom = lang()
      const flat = localePatch
      if (typeof flat[key] === 'string') return flat[key]
      const scoped = flat[idiom]
      if (scoped && typeof scoped[key] === 'string') return scoped[key]
      if (DICT[idiom] && typeof DICT[idiom][key] === 'string') return DICT[idiom][key]
      if (typeof DICT.en[key] === 'string') return DICT.en[key]
      return key
    }

    function store() {
      try {
        return typeof localStorage === 'object' ? localStorage : null
      } catch {
        return null // framed / private mode with storage disabled
      }
    }

    function readUrl() {
      const ls = store()
      const saved = ls ? ls.getItem(STORAGE_KEY) : null
      const trimmed = typeof saved === 'string' ? saved.trim() : ''
      return trimmed || DEFAULT_URL
    }

    function saveUrl(value) {
      const ls = store()
      if (!ls) return
      const trimmed = String(value == null ? '' : value).trim()
      if (trimmed) ls.setItem(STORAGE_KEY, trimmed)
      else ls.removeItem(STORAGE_KEY)
    }

    const BUTTON_SVG =
      '<svg viewBox="0 0 64 64" width="26" height="26" aria-hidden="true" focusable="false">' +
      '<rect x="4" y="4" width="56" height="56" rx="14" fill="#0f1115" stroke="#3a4150" stroke-width="2"/>' +
      '<g fill="none" stroke="#c7d0de" stroke-width="2">' +
      '<rect x="14" y="14" width="16" height="16" rx="3"/>' +
      '<rect x="34" y="14" width="16" height="16" rx="3"/>' +
      '<rect x="14" y="34" width="16" height="16" rx="3"/>' +
      '</g>' +
      '<circle cx="42" cy="42" r="5" fill="#5cc8ff"/>' +
      '</svg>'

    const STYLE = `
.ov-root { --ov-bg: #14171c; --ov-bg-soft: #1b1f26; --ov-fg: #e6e9ef; --ov-fg-dim: #9aa4b2;
  --ov-line: rgba(255,255,255,.14); --ov-accent: #5cc8ff; --ov-shadow: 0 18px 48px rgba(0,0,0,.55);
  --ov-radius: 10px; z-index: 60000; color-scheme: dark;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; }
.ov-root *, .ov-root *::before, .ov-root *::after { box-sizing: border-box; }

.ov-fab { position: fixed; right: 24px; bottom: 24px; z-index: 60000;
  width: 52px; height: 52px; padding: 0; display: flex; align-items: center; justify-content: center;
  border-radius: 50%; cursor: pointer; color: var(--ov-fg);
  background: linear-gradient(160deg, #1d222b, #0f1115);
  border: 1px solid var(--ov-line); box-shadow: var(--ov-shadow); }
.ov-fab:hover { border-color: var(--ov-accent); }
.ov-fab:focus-visible { outline: 2px solid var(--ov-accent); outline-offset: 2px; }

.ov-panel { position: fixed; z-index: 60000; display: none; flex-direction: column;
  width: 1100px; height: 700px; max-width: 92vw; max-height: 92vh;
  min-width: 320px; min-height: 200px; overflow: hidden;
  background: var(--ov-bg); color: var(--ov-fg);
  border: 1px solid var(--ov-line); border-radius: var(--ov-radius); box-shadow: var(--ov-shadow); }
.ov-panel[data-open="true"] { display: flex; }

.ov-head { display: flex; align-items: center; gap: 8px; flex: 0 0 auto;
  padding: 8px 10px; background: var(--ov-bg-soft); border-bottom: 1px solid var(--ov-line);
  cursor: move; touch-action: none; user-select: none; }
.ov-title { font-size: 13px; font-weight: 600; white-space: nowrap; overflow: hidden;
  text-overflow: ellipsis; max-width: 34%; }
.ov-url { flex: 1 1 auto; min-width: 90px; font-size: 12px; padding: 5px 8px;
  color: var(--ov-fg); background: #0d1014; border: 1px solid var(--ov-line); border-radius: 6px; }
.ov-url:focus-visible { outline: none; border-color: var(--ov-accent); }
.ov-btn { flex: 0 0 auto; font: inherit; font-size: 12px; line-height: 1; padding: 6px 9px;
  color: var(--ov-fg); background: transparent; border: 1px solid var(--ov-line);
  border-radius: 6px; cursor: pointer; }
.ov-btn:hover { border-color: var(--ov-accent); color: var(--ov-accent); }
.ov-btn:focus-visible { outline: 2px solid var(--ov-accent); outline-offset: 1px; }

.ov-body { position: relative; flex: 1 1 auto; min-height: 0; background: #ffffff; }
.ov-frame { width: 100%; height: 100%; border: 0; display: block; }
.ov-note { position: absolute; left: 0; right: 0; bottom: 0; display: none;
  padding: 8px 12px; font-size: 12px; line-height: 1.5; color: var(--ov-fg);
  background: rgba(20,23,28,.94); border-top: 1px solid var(--ov-line); }
.ov-note[data-show="true"] { display: block; }
`

    // ---- mount / unmount ----------------------------------------------------

    let root = null // single container holding <style>, button and panel
    let open = false
    let state = null // per-mount DOM refs + handlers, for a clean unmount

    function el(tag, cls, attrs) {
      const node = document.createElement(tag)
      if (cls) node.className = cls
      if (attrs) for (const key of Object.keys(attrs)) node.setAttribute(key, attrs[key])
      return node
    }

    function mount() {
      const style = el('style', 'ov-style')
      style.textContent = STYLE

      const button = el('button', 'ov-fab', {
        type: 'button',
        id: 'opc-office-view-fab',
        'aria-label': t('panel.open'),
        title: t('panel.open'),
      })
      button.innerHTML = BUTTON_SVG

      const panel = el('div', 'ov-panel', { id: 'opc-office-view-panel', 'data-open': 'false' })
      const head = el('div', 'ov-head')
      const title = el('span', 'ov-title', { title: t('panel.title') })
      title.textContent = t('panel.title')

      const input = el('input', 'ov-url', {
        type: 'text',
        spellcheck: 'false',
        autocomplete: 'off',
        'aria-label': t('panel.urlPlaceholder'),
        placeholder: t('panel.urlPlaceholder'),
      })
      input.value = readUrl()

      const newTab = el('button', 'ov-btn', {
        type: 'button',
        title: t('panel.openInNewTab'),
        'aria-label': t('panel.openInNewTab'),
      })
      newTab.textContent = '↗'

      const close = el('button', 'ov-btn', {
        type: 'button',
        title: t('panel.close'),
        'aria-label': t('panel.close'),
      })
      close.textContent = '✕'

      head.append(title, input, newTab, close)

      const body = el('div', 'ov-body')
      const frame = el('iframe', 'ov-frame', {
        title: t('panel.title'),
        src: readUrl(),
        allowfullscreen: '',
      })
      const note = el('div', 'ov-note')
      note.textContent = t('panel.fallbackNote')
      body.append(frame, note)

      panel.append(head, body)

      root = el('div', 'ov-root', { id: 'opc-office-view-root' })
      root.append(style, button, panel)
      document.body.appendChild(root)

      // --- behaviour ---------------------------------------------------------

      let noteTimer = 0

      function clearNote() {
        window.clearTimeout(noteTimer)
        noteTimer = 0
        note.removeAttribute('data-show')
      }

      // Best effort: the frame may refuse to fire load at all when the remote
      // page rejects being framed, so show a way out after a grace period.
      function armNote() {
        window.clearTimeout(noteTimer)
        noteTimer = window.setTimeout(() => note.setAttribute('data-show', 'true'), 5000)
      }

      function loadUrl(url) {
        input.value = url
        clearNote()
        armNote()
        frame.setAttribute('src', url)
      }

      function setOpen(next) {
        open = next
        panel.setAttribute('data-open', open ? 'true' : 'false')
        button.setAttribute('aria-expanded', open ? 'true' : 'false')
        if (open) {
          center()
          try {
            frame.focus()
          } catch {}
        }
      }

      function currentSrc() {
        const raw = (frame.getAttribute('src') || DEFAULT_URL).trim()
        return raw || DEFAULT_URL
      }

      function center() {
        // Keep a freshly opened panel inside the viewport on any window size.
        const margin = 16
        const w = panel.offsetWidth || 1100
        const h = panel.offsetHeight || 700
        panel.style.left = `${Math.max(margin, (window.innerWidth - w) / 2)}px`
        panel.style.top = `${Math.max(margin, (window.innerHeight - h) / 2)}px`
      }

      const onFrameLoad = () => {
        window.clearTimeout(noteTimer)
        note.removeAttribute('data-show')
      }

      const onToggle = () => setOpen(!open)

      const onClose = () => setOpen(false)

      const onNewTab = () => {
        const url = currentSrc()
        try {
          window.open(url, '_blank', 'noopener')
        } catch {}
      }

      const commitUrl = () => {
        const typed = String(input.value || '').trim()
        saveUrl(typed)
        loadUrl(typed || DEFAULT_URL)
      }

      const onInputKey = (event) => {
        if (event.key === 'Enter') {
          event.preventDefault()
          commitUrl()
        }
      }

      // Dragging by the header. Pointer events cover mouse and touch; the
      // header opts out of text selection in CSS.
      let drag = null

      const onPointerDown = (event) => {
        if (event.button !== undefined && event.button !== 0) return
        // Only the bare header drags; the input and the buttons keep their own
        // behaviour.
        if (event.target !== head) return
        drag = {
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          baseLeft: panel.offsetLeft,
          baseTop: panel.offsetTop,
        }
        try {
          head.setPointerCapture(event.pointerId)
        } catch {}
        event.preventDefault()
      }

      const onPointerMove = (event) => {
        if (!drag || event.pointerId !== drag.pointerId) return
        const margin = 8
        const nextLeft = drag.baseLeft + (event.clientX - drag.startX)
        const nextTop = drag.baseTop + (event.clientY - drag.startY)
        const maxLeft = Math.max(margin, window.innerWidth - panel.offsetWidth - margin)
        const maxTop = Math.max(margin, window.innerHeight - panel.offsetHeight - margin)
        panel.style.left = `${Math.min(maxLeft, Math.max(margin, nextLeft))}px`
        panel.style.top = `${Math.min(maxTop, Math.max(margin, nextTop))}px`
      }

      const onPointerUp = (event) => {
        if (!drag || event.pointerId !== drag.pointerId) return
        drag = null
        try {
          head.releasePointerCapture(event.pointerId)
        } catch {}
      }

      const onResize = () => {
        if (!open) return
        const margin = 8
        const left = Math.min(
          Math.max(margin, panel.offsetLeft),
          Math.max(margin, window.innerWidth - panel.offsetWidth - margin),
        )
        const top = Math.min(
          Math.max(margin, panel.offsetTop),
          Math.max(margin, window.innerHeight - panel.offsetHeight - margin),
        )
        panel.style.left = `${left}px`
        panel.style.top = `${top}px`
      }

      head.addEventListener('pointerdown', onPointerDown)
      head.addEventListener('pointermove', onPointerMove)
      head.addEventListener('pointerup', onPointerUp)
      head.addEventListener('pointercancel', onPointerUp)
      button.addEventListener('click', onToggle)
      close.addEventListener('click', onClose)
      newTab.addEventListener('click', onNewTab)
      input.addEventListener('change', commitUrl) // fires on blur with a changed value
      input.addEventListener('keydown', onInputKey)
      frame.addEventListener('load', onFrameLoad)
      window.addEventListener('resize', onResize)

      button.setAttribute('aria-expanded', 'false')
      center()
      loadUrl(readUrl())

      state = {
        detach() {
          window.clearTimeout(noteTimer)
          head.removeEventListener('pointerdown', onPointerDown)
          head.removeEventListener('pointermove', onPointerMove)
          head.removeEventListener('pointerup', onPointerUp)
          head.removeEventListener('pointercancel', onPointerUp)
          button.removeEventListener('click', onToggle)
          close.removeEventListener('click', onClose)
          newTab.removeEventListener('click', onNewTab)
          input.removeEventListener('change', commitUrl)
          input.removeEventListener('keydown', onInputKey)
          frame.removeEventListener('load', onFrameLoad)
          window.removeEventListener('resize', onResize)
        },
      }
    }

    function unmount() {
      if (!root) return
      if (state) state.detach()
      state = null
      root.remove()
      root = null
      open = false
    }

    function applyLocalePatch() {
      const injected = globalThis.__OPC_OFFICE_VIEW_LOCALE__
      localePatch = injected && typeof injected === 'object' ? injected : {}
      const forced = globalThis.__OPC_OFFICE_VIEW_LANG__
      forcedLang = typeof forced === 'string' ? forced : null
    }

    return {
      name: NAME,
      inject: [],

      apply(ctx) {
        // Idempotent: a repeated apply (hot reload, re-activation) replaces the
        // previous DOM instead of stacking a second button on top of it.
        applyLocalePatch()
        unmount()
        if (typeof document === 'undefined' || !document.body) {
          if (typeof document !== 'undefined') {
            document.addEventListener('DOMContentLoaded', () => mount(), { once: true })
          }
          return
        }
        mount()
        if (ctx && typeof ctx.effect === 'function') {
          try {
            ctx.effect(() => () => unmount())
          } catch {}
        }
      },

      dispose() {
        unmount()
      },
    }
  },
})
