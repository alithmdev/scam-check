import { checkMessage, explain, VERDICT } from '../src/core.mjs'
const $ = id => document.getElementById(id)
const el = (tag, words, cls) => { const e = document.createElement(tag); if (words) e.textContent = words; if (cls) e.className = cls; return e }
const EXAMPLE = 'USPS: Your package is on hold due to an incomplete address. Please confirm within 12 hours: https://usps.com-trackhelp.top/us (Reply Y, then exit and reopen the message to activate the link)'
const COLOUR = { strong: 'red', some: 'yellow', none: '' }

function check() {
  const out = $('out'), r = checkMessage($('message').value)
  out.replaceChildren()
  if (r.verdict === 'empty') { out.append(el('p', 'Paste the message first, or try the example.', 'error sum')); $('message').focus(); return }
  const [title, what] = VERDICT[r.verdict], top = el('div', '', 'hit')
  top.append(el('p', title, `big ${COLOUR[r.verdict]}`), el('p', what))
  out.append(el('p', '', 'quiet'), top)
  for (const s of r.signs) { const box = el('div', '', 'hit'); box.append(el('h3', s.title), el('p', s.detail)); out.append(box) }
  if (r.signs.length) {
    const row = el('div', '', 'row'), b = el('button', 'Copy this for family'); b.type = 'button'
    b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(explain(r)); b.textContent = 'Copied. Paste it to them' } catch { b.textContent = 'Your browser didn’t allow copying' }
    })
    row.append(b); top.append(row)
  }
  if (r.links.length) {
    const box = el('div', '', 'hit')
    box.append(el('h3', r.links.length === 1 ? 'Who the link belongs to' : 'Who the links belong to'))
    for (const l of r.links.slice(0, 10)) box.append(el('p', `${l.owner}  (written as ${l.written.length > 90 ? l.written.slice(0, 89) + '…' : l.written})`))
    out.append(box)
  }
}
$('go').addEventListener('click', check)
$('example').addEventListener('click', () => { $('message').value = EXAMPLE; check() })
