// Looks at a message or a link and names the warning signs of a scam, in plain words.
// Pure functions: no network, no AI, nothing leaves the device. It never opens a link.
// It can find warning signs. It can never prove that something is safe, and it never says so.

// Two-part endings, so that "royalmail.co.uk" counts as one name and "co.uk" doesn't.
const TWO_PART = new Set(['co.uk', 'org.uk', 'gov.uk', 'ac.uk', 'me.uk', 'com.au', 'net.au', 'org.au', 'gov.au', 'co.nz', 'govt.nz', 'co.za', 'com.br', 'com.mx', 'co.in', 'gov.in', 'co.jp', 'com.sg', 'com.my', 'com.tr', 'com.sa', 'gov.sa', 'com.eg', 'com.iq', 'gov.iq', 'co.il', 'co.kr', 'com.hk', 'com.cn', 'com.ph', 'com.pk', 'com.ng', 'com.co', 'com.ar'])

// Names that scams borrow most, and the addresses that really belong to them.
const BRANDS = [
  ['USPS', /usps|us-?postal/, ['usps.com', 'usps.gov']], ['UPS', /(?:^|[^a-z])ups(?:[^a-z]|$)/, ['ups.com']], ['FedEx', /fedex/, ['fedex.com']], ['DHL', /(?:^|[^a-z])dhl/, ['dhl.com', 'dhl.de', 'dhl.co.uk']],
  ['Royal Mail', /royal-?mail/, ['royalmail.com']], ['Evri', /(?:^|[^a-z])evri(?:[^a-z]|$)/, ['evri.com']], ['Amazon', /amazon|amzn/, ['amazon.com', 'amazon.co.uk', 'amazon.ca', 'amazon.de', 'amazon.com.au', 'amazon.fr', 'amazon.es', 'amazon.it', 'amazon.in', 'amzn.to', 'amzn.com', 'amazonaws.com', 'aboutamazon.com']],
  ['PayPal', /paypal/, ['paypal.com', 'paypal.me']], ['Apple', /(?:^|[^a-z])apple(?:[^a-z]|id|$)|icloud|itunes/, ['apple.com', 'icloud.com', 'apple.co']], ['Netflix', /netflix/, ['netflix.com']],
  ['Microsoft', /microsoft|office-?365|outlook-/, ['microsoft.com', 'live.com', 'office.com', 'microsoftonline.com', 'outlook.com', 'aka.ms']], ['Google', /google|gmail/, ['google.com', 'gmail.com', 'goo.gle', 'youtube.com', 'withgoogle.com', 'google.co.uk', 'googleapis.com', 'googleusercontent.com']],
  ['Facebook', /facebook/, ['facebook.com', 'fb.com', 'fb.me', 'facebookmail.com']], ['Instagram', /instagram/, ['instagram.com']], ['WhatsApp', /whats-?app/, ['whatsapp.com', 'wa.me']], ['Telegram', /telegram/, ['telegram.org', 't.me']],
  ['Chase', /(?:^|[^a-z])chase(?:[^a-z]|bank|$)/, ['chase.com']], ['Wells Fargo', /wells-?fargo/, ['wellsfargo.com']], ['Bank of America', /bank-?of-?america|(?:^|[^a-z])bofa/, ['bankofamerica.com', 'bofa.com']], ['Citi', /(?:^|[^a-z])citi(?:bank|[^a-z]|$)/, ['citi.com', 'citibank.com']], ['Capital One', /capital-?one/, ['capitalone.com']], ['Zelle', /zelle/, ['zellepay.com', 'zelle.com']], ['Venmo', /venmo/, ['venmo.com']], ['Cash App', /cash-?app/, ['cash.app']],
  ['Coinbase', /coinbase/, ['coinbase.com']], ['Binance', /binance/, ['binance.com', 'binance.us']], ['Walmart', /walmart/, ['walmart.com']], ['Costco', /costco/, ['costco.com']], ['eBay', /(?:^|[^a-z])ebay/, ['ebay.com', 'ebay.co.uk']],
  ['E-ZPass', /e-?z-?pass|ezdrive/, ['ezpassnj.com', 'e-zpassny.com', 'ezpassva.com', 'ezpassmd.com', 'ezpass.com', 'e-zpassiag.com', 'ezdrivema.com']], ['SunPass', /sun-?pass/, ['sunpass.com']], ['TxTag', /tx-?tag/, ['txtag.org']], ['FasTrak', /fas-?trak/, ['bayareafastrak.org', 'thetollroads.com', 'metroexpresslanes.net']],
  ['the IRS', /(?:^|[^a-z])irs(?:[^a-z]|$)/, ['irs.gov']], ['Social Security', /(?:^|[^a-z])ssa(?:[^a-z]|$)|social-?security/, ['ssa.gov']], ['HMRC', /hmrc/, ['hmrc.gov.uk', 'gov.uk']], ['Verizon', /verizon/, ['verizon.com', 'vzw.com']], ['T-Mobile', /t-?mobile/, ['t-mobile.com', 'telekom.de']], ['AT&T', /(?:^|[^a-z])att(?:[^a-z]|$)/, ['att.com', 'att.net']],
]
const SHORT = new Set(['bit.ly', 'tinyurl.com', 't.co', 'is.gd', 'cutt.ly', 'rebrand.ly', 'ow.ly', 'buff.ly', 'rb.gy', 'shorturl.at', 't.ly', 'tiny.cc', 'goo.gl', 'qrco.de', 's.id', 'shorturl.asia', 'v.gd'])
const CHEAP = new Set(['top', 'xyz', 'vip', 'icu', 'cfd', 'sbs', 'click', 'cyou', 'buzz', 'rest', 'bond', 'lol', 'monster', 'quest', 'win', 'loan', 'gq', 'cf', 'tk', 'ml', 'ga', 'work', 'fit', 'mom', 'autos', 'beauty', 'hair', 'skin', 'zip', 'mov', 'info', 'online', 'site', 'shop', 'live', 'store', 'club', 'pw', 'cc', 'ws'])
const ENDINGS = new Set([...CHEAP, 'com', 'net', 'org', 'gov', 'edu', 'mil', 'io', 'co', 'me', 'us', 'uk', 'ca', 'au', 'de', 'fr', 'in', 'app', 'dev', 'ai', 'eu', 'biz', 'to', 'ly', 'gd', 'gy', 'at', 'nl', 'es', 'it', 'pl', 'ru', 'cn', 'jp', 'br', 'mx', 'za', 'nz', 'ie', 'se', 'no', 'ch', 'be', 'ms', 'tv', 'gle', 'help', 'support', 'link', 'page', 'pro', 'id', 'asia', 'mobi', 'world', 'today', 'life', 'space', 'website', 'tech', 'cloud', 'iq', 'tr', 'sa', 'ae', 'eg'])

/** Finds links, also the ones without http and the ones written as hxxp or example[.]com. */
export function findLinks(text) {
  const t = String(text).replace(/\bhxxp/gi, 'http').replace(/\[\.\]|\(\.\)/g, '.')
  const out = []
  for (const m of t.matchAll(/(?<![\w@.])(?:https?:\/\/)?(?:[^\s/@<>"'()[\]{},;:]{1,253}@)?((?:[\p{L}\p{N}_-]{1,63}\.){1,10}(?:[\p{L}]{2,24}|xn--[a-z\d-]{2,59})|\d{1,3}(?:\.\d{1,3}){3})(?::\d{2,5})?(?:[/?#][^\s<>"']*)?/giu)) {
    const raw = m[0].replace(/[.,;:!?)\]'”’]+$/, ''), typed = /^https?:/i.test(raw)
    const host = m[1].toLowerCase(), last = host.split('.').at(-1)
    if (!typed && !ENDINGS.has(last) && !last.startsWith('xn--')) continue
    if (!typed && /^[\d.]+$/.test(host)) continue
    // joe@example.com is an email address, not a link.
    if (!typed && /^[^/?#]*@[^/?#]*$/.test(raw)) continue
    let ascii = host
    try { ascii = new URL('http://' + host).hostname } catch { /* keep what was written */ }
    if (!out.some(l => l.raw === raw)) out.push({ raw, host, ascii, secure: /^https:/i.test(raw), typed, hidden: /^(?:https?:\/\/)?[^/?#]*@/i.test(raw) })
  }
  return out.slice(0, 50)
}

export function ownerOf(host) {
  const p = host.split('.')
  if (p.length <= 2) return host
  return p.slice(TWO_PART.has(p.slice(-2).join('.')) ? -3 : -2).join('.')
}

const plainLetters = s => s.replace(/0/g, 'o').replace(/[1|]/g, 'l').replace(/3/g, 'e').replace(/5/g, 's').replace(/rn/g, 'm').replace(/vv/g, 'w')

function linkSigns(link, add) {
  const owner = ownerOf(link.ascii), show = `“${link.host}”`
  if (/^[\d.]+$/.test(link.ascii)) return add(3, 'number-link', 'The link is a bare number, not a name', `Real companies don’t send people to ${show}.`)
  if (link.hidden) add(3, 'hidden-link', 'The link hides where it goes', `Everything before the @ is decoration. It really goes to ${show}.`)
  if (/(?:^|\.)xn--/.test(link.ascii)) add(/^[\x00-\x7f]+$/.test(link.host) || /[а-яёα-ω]/i.test(link.host) ? 3 : 1, 'odd-letters', 'The link uses letters from another alphabet', 'Some of them look exactly like normal letters. That is a way to copy a known name.')
  const known = BRANDS.some(([, , own]) => own.includes(owner)) || /(?:^|\.)gov(?:\.\w\w)?$/.test(owner)
  if (!known) {
    const written = link.ascii.toLowerCase(), swapped = plainLetters(written)
    const hit = BRANDS.find(([, look]) => look.test(written)), fake = !hit && swapped !== written && BRANDS.find(([, look]) => look.test(swapped))
    if (hit) add(3, 'borrowed-name', `The link uses the name ${hit[0]}, but isn’t theirs`, `It belongs to whoever owns “${owner}”. ${hit[0]} uses ${hit[2][0]}.`)
    else if (fake) add(3, 'borrowed-name', `The link is spelled to look like ${fake[0]}`, `${show} swaps letters for numbers or look-alikes. ${fake[0]} uses ${fake[2][0]}.`)
    else if (/(?:^|[.-])(?:com|gov|org)-|\.(?:com|gov|org)\.[a-z-]+\.[a-z]+$/.test(written) && !TWO_PART.has(written.split('.').slice(-2).join('.'))) add(3, 'fake-ending', 'The link has a fake ending in the middle', `Only the last part counts. This one belongs to “${owner}”.`)
  }
  if (SHORT.has(owner)) add(1, 'short-link', 'A short link hides the real address', `You can’t see where ${show} goes before you tap it.`)
  if (!known && CHEAP.has(owner.split('.').at(-1))) add(1, 'cheap-ending', `The address ends in .${owner.split('.').at(-1)}`, 'Honest sites use it too, but it is a favorite of throwaway scam sites.')
  if (/\.(?:apk|exe|scr|msi|dmg|bat|js|iso)(?:[?#]|$)/i.test(link.raw)) add(3, 'program-link', 'The link downloads a program', 'Don’t install anything that arrives in a message.')
}

const SIGNS = [
  [3, 'gift-cards', 'It wants gift cards', 'No company, police or government office takes payment in gift cards.', /\b(?:gift|itunes|steam|google play|apple|razer|vanilla|amazon) ?cards?\b[^.!?]{0,120}\b(?:code|scratch|photo|picture|pay|send|buy|purchase|number)|\b(?:buy|purchase|send|get|pay|pick up)\b[^.!?]{0,80}\bgift ?cards?\b/i],
  [3, 'wants-code', 'It asks for a security code', 'A code sent to your phone is a key. Whoever asks for it wants into your account.', /\b(?:send|share|give|tell|read|forward|text|reply with|provide|confirm)\b(?: [\w-]+){0,5} (?:code|otp|pin|passcode)\b/i, /\b(?:zip|postal|area|gate|door|garage|building|dress|source|qr|bar)[ -]?code\b|\b(?:do not|don.?t|never|won.?t|will not|not to)\b[^.!?]{0,60}\b(?:share|send|give|ask|tell|forward|provide)|\bpromo|discount|gift/i],
  [3, 'code-by-mistake', 'It says a code was sent to you by mistake', 'It wasn’t. They typed your number into a login page, and the code lets them in as you.', /\b(?:accident(?:al)?ly|by (?:mistake|accident)|mistakenly)\b[^.!?]{0,80}\bcode\b|\bcode\b[^.!?]{0,60}\b(?:accident(?:al)?ly|by (?:mistake|accident)|mistakenly)\b/i],
  [3, 'unseen-rental', 'It wants money for a place nobody can show you', 'Photos and keys in the mail prove nothing. Don’t pay before you or someone you trust stood inside.', /\b(?:rent(?:al|ed)?|apartment|house|home|condo|room|lease|tenant|\d ?(?:br|bed(?:room)?s?))\b[^]{0,400}\b(?:out of (?:the )?country|abroad|overseas|missionary|can ?not show|can.?t show|unable to show|mail you the keys)\b[^]{0,300}\b(?:deposit|wire|first month|send (?:the )?(?:money|payment))\b/i],
  [3, 'pay-to-win', 'You have to pay to get what you won', 'A real prize never costs a fee.', /\b(?:won|winner|lottery|sweepstakes|jackpot|prize|inheritance)\b[^]{0,250}\b(?:processing|release|handling|claim|transfer|clearance|insurance|customs|delivery|shipping)\b[^.!?]{0,20}\b(?:fees?|tax(?:es)?|charges?|cost)\b/i],
  [3, 'daily-gains', 'It promises gains every day', 'No honest investment pays a fixed percent by the day or week. The numbers in the app are made up.', /\b\d{1,3}(?:\.\d+)? ?% ?(?:daily|weekly|(?:a|per|each|every) (?:day|week))\b/i, /\b(?:off|discount|humidity|battery|rain)\b/i],
  [2, 'far-away', 'Someone far away suddenly needs money', 'An oil rig, the army, a bag held by customs: the story is always one you can’t check.', /\b(?:oil rig|offshore|peacekeeping|deployed|military base|on a mission|customs (?:is |are |has |have )?(?:hold\w*|held))\b[^]{0,400}\b(?:send|wire|pay|transfer|lend|need)\b[^]{0,60}(?:[$€£] ?\d|\b(?:money|bitcoin|gift cards?)\b)/i],
  [3, 'reply-trick', 'It tells you how to switch off your phone’s protection', 'Phones block links from strangers until you reply. That is why it wants you to answer first.', /\breply\b[^.!?]{0,40}["“'(]?\b(?:y|yes|1)\b["”')]?[^!?]{0,120}\b(?:link|exit|reopen|re-open|activate|again)\b|\bcopy (?:the|this) link\b[^.!?]{0,60}\b(?:safari|browser|chrome)\b/i],
  [3, 'remote-control', 'It wants control of your computer or phone', 'Someone who calls or writes first should never be let onto your device.', /\b(?:any ?desk|team ?viewer|ultraviewer|rustdesk|quick ?assist|screen ?connect|remote (?:access|desktop|session))\b/i],
  [3, 'blackmail', 'It threatens to share something about you', 'These messages go out by the million. They almost never have what they claim. Don’t pay and don’t answer.', /\b(?:recorded|filmed|hacked|footage|webcam|video of you|your (?:nudes?|photos?|contacts))\b[^]{0,300}\b(?:bitcoin|btc|wallet|pay|usdt)\b/i],
  [3, 'arrest', 'It threatens arrest or a court case', 'Police, courts and tax offices don’t settle things by text or over the phone in a hurry.', /\b(?:arrest(?:ed)?|warrant|legal action|lawsuit|suspend(?:ed)? your (?:licen[cs]e|ssn|social)|deport(?:ed)?|prosecut\w+)\b/i, /\barrested development\b/i],
  [3, 'keep-secret', 'It wants you to keep it secret', 'Scammers cut people off from family and bank staff, who would stop it.', /\b(?:don.?t|do not|never) (?:tell|inform|mention (?:this|it) to|talk to) (?:any ?(?:one|body)|your (?:bank|family|wife|husband|parents|friends))|\bkeep (?:this|it) (?:secret|confidential|between us|private)\b/i],
  [3, 'new-number', 'Someone close to you has a “new number”', 'Call the old number before you believe it.', /\b(?:mum|mom|dad|mama|grandma|grandpa|papa)\b[^]{0,120}\b(?:new (?:number|phone)|broke my phone|lost my phone|phone (?:is )?broken|dropped my phone)\b/i],
  [2, 'odd-payment', 'It wants money in a way you can’t get back', 'Crypto, wire transfers and payment apps work like cash. Once sent, it is gone.', /\b(?:pay|send|transfer|deposit|payment|fee|wire)\b[^.!?]{0,80}\b(?:bitcoin|btc|usdt|crypto\w*|ethereum|western union|money ?gram|wire transfer|zelle|cash ?app|venmo)\b|\bsafe account\b/i],
  [3, 'easy-money', 'It promises easy money', 'Nobody pays strangers well for a few minutes of work.', /\b(?:guaranteed|risk[- ]free)\b[^.!?]{0,60}\b(?:returns?|profits?|income|money)\b|\b(?:earn|make|get paid|paying|salary|daily (?:pay|income|salary))\b[^.!?]{0,60}[$€£]\s?\d[\d,]*[^.!?]{0,40}\b(?:a|per|\/)? ?(?:day|daily|hour|week)\b[^]{0,200}\b(?:whats ?app|telegram|text|reply|no experience|part[- ]time|remote|from home)\b|\bdouble your (?:money|bitcoin|investment)\b/i],
  [2, 'prize', 'You won something you never entered', 'Real prizes don’t cost a fee and don’t need your card number.', /\b(?:you(?:.?ve| have)? (?:won|been (?:selected|chosen))|congratulations|claim your (?:prize|reward|gift|\$)|lucky winner)\b/i],
  [2, 'unpaid-toll', 'It is about an unpaid toll, fine or small fee', 'This is one of the most common text scams. The small amount is bait for your card number.', /\b(?:unpaid|outstanding|overdue)\b[^.!?]{0,40}\b(?:tolls?|fine|ticket|violations?|citations?|balance|fee|invoice)\b|\btolls?\b[^.!?]{0,60}\b(?:unpaid|outstanding|overdue|late fees?|avoid)\b/i],
  [2, 'license-threat', 'It threatens your license or registration', 'The DMV sends letters. It doesn’t text you a link to pay.', /\b(?:driving privileges?|driver.?s? licen[cs]e|(?:vehicle|car) registration|licen[cs]e plates?)\b[^.!?]{0,80}\b(?:suspend\w*|revok\w*|blocked)\b/i],
  [3, 'jury-duty', 'It wants money for missed jury duty', 'Courts write letters. They never take a payment over the phone or by text.', /\bjury\b[^]{0,250}\b(?:pay|post|send|wire)\b[^.!?]{0,30}(?:\b(?:bond|bail|fine|money)\b|[$€£] ?\d)/i],
  [2, 'did-you-pay', 'It asks if a payment was yours', 'Banks do send this. The trick comes after your answer: a call from the “fraud department”. Hang up and dial the number on your card.', /\bdid you (?:just )?(?:attempt|make|authori[sz]e|send|approve|request)\b[^]{0,120}\breply\b[^.!?]{0,20}\b(?:yes|no|y|n|1|2)\b/i],
  [3, 'pay-yourself', 'It wants you to send money to “yourself”', 'The money goes to them. No bank fixes a problem this way.', /\b(?:send|transfer|zelle)\b[^.!?]{0,40}\b(?:amount|money|payment|funds|[$€£]? ?\d[\d,.]*)\b[^.!?]{0,40}\bto yourself\b/i],
  [3, 'business-upgrade', 'It says you must upgrade your account to get paid', 'Zelle, Venmo and PayPal don’t hold money until you send some back. No money was sent.', /\b(?:zelle|venmo|cash ?app|paypal)\b[^]{0,160}\b(?:must|need to|have to|please)\b[^.!?]{0,30}\b(?:upgrade|business account)\b/i],
  [3, 'extra-money', 'It pays you too much and wants the rest back', 'The check bounces days later, and what you sent on is gone.', /\b(?:check|cheque|money order|payment)\b[^]{0,160}\b(?:keep [$€£] ?\d|(?:send|return|forward|wire)(?: me)?(?: back)? the (?:rest|remaining|difference|extra|balance))\b/i],
  [2, 'recall-refund', 'It offers a refund for something you bought', 'Look in your orders in the shop’s own app. A real refund shows up there.', /\brecall(?:ed)?\b[^]{0,160}\brefund\b/i],
  [2, 'debt-relief', 'It promises to wipe out a debt', 'Real help with student loans and taxes is free, and nobody calls you about it. Look at the official site.', /\b(?:student loans?|debts?|tax(?:es)?)\b[^.!?]{0,60}\b(?:forgiv\w+|relief|wiped?|discharged?)\b[^]{0,160}\b(?:call|reply|text|press|apply)\b/i],
  [3, 'used-in-crime', 'It says your name or number was used in a crime', 'No office tells you this by phone or text. It is meant to scare you into staying on the line.', /\b(?:social security|ssn|your (?:name|identity|id|number))\b[^.!?]{0,80}\b(?:drugs?|crimes?|criminal|laundering|trafficking)\b/i],
  [3, 'virus-call', 'It says your device has a virus and gives you a number', 'Warnings with a phone number are always fake. Close the page, or restart the device.', /\b(?:virus(?:es)?|infected|malware|trojan|hacked|spyware)\b[^]{0,200}(?:\b(?:call|dial|contact)\b[^.!?]{0,60}\+?\d[\d\s().-]{7,}|\b(?:do not|don.?t) (?:turn off|shut down|restart|close)\b)/i],
  [3, 'stranger-fortune', 'A stranger wants to give you a fortune', 'There is no money. Soon a small fee comes up, and then another.', /\b(?:widow|late husband|beneficiary|next of kin|barrister)\b[^]{0,250}\b(?:million|inheritance)\b|\bdonat\w+\b[^.!?]{0,60}\bmillion\b[^.!?]{0,30}\bto you\b/i],
  [3, 'fee-first', 'You have to pay before you get the loan', 'Honest lenders take their fee out of the loan, not before it.', /\b(?:loan|grant|credit line)\b[^]{0,120}\bapproved\b[^]{0,160}\b(?:pay|send|deposit)\b[^.!?]{0,60}\bfee\b/i],
  [2, 'storage-full', 'It says your storage is full and your photos will go', 'Look in the settings of your phone. You can see there if it is true.', /\bstorage\b[^.!?]{0,40}\b(?:full|exceeded)\b[^]{0,120}\b(?:delet\w+|lost|erased)\b/i],
  [1, 'vote-link', 'It asks for your vote with a link', 'These pages often want your login, and then your account is gone. Ask the person another way.', /\bvote for (?:me|my|our)\b[^]{0,120}(?:https?:|\blink\b)/i],
  [1, 'wrong-number', 'A stranger starts a friendly chat', 'If you don’t know them, you don’t have to answer. Many of these chats end with an investment tip.', /\b[Ii]s (?:this|that) (?!(?:[Mm]on|[Tt]ue|[Ww]ed|[Tt]hu|[Ff]ri|[Ss]at|[Ss]un)day)[A-Z]\w+\?[^]{0,200}\b(?:[Ww]e met|[Rr]emember me|[Gg]ot your number|[Ss]aved your number)\b/],
  [2, 'package', 'It says a package is stuck', 'Look the package up in the shop’s own app, with your own order number.', /\b(?:package|parcel|delivery|shipment)\b[^]{0,140}\b(?:incomplete|incorrect|invalid|unable|cannot|can.?t|could ?n.?t|failed|on hold|held|suspended|customs|redeliver\w*|reschedul\w*|update your|confirm your|fee)\b/i],
  [2, 'account-locked', 'It says your account is locked or in danger', 'Open the company’s own app and look. If something is wrong, it says so there too.', /\b(?:account|card|apple id|icloud|payment|subscription|profile|wallet)\b[^.!?]{0,60}\b(?:locked|suspended|restricted|limited|on hold|disabled|deactivated|compromised|declined|unusual|will be (?:closed|deleted|terminated))\b|\b(?:unusual|suspicious|unauthori[sz]ed)\b[^.!?]{0,30}\b(?:activity|sign[- ]?in|log[- ]?in|transaction|charge|purchase)\b/i],
  [2, 'wants-data', 'It asks for private details', 'Banks and offices already have these. They don’t ask by message.', /\b(?:enter|confirm|verify|update|provide|send|submit|reply with)\b[^.!?]{0,60}\b(?:password|ssn|social security|card (?:number|details)|cvv|bank (?:details|account|information)|billing (?:details|information)|payment (?:details|information|method)|identity|personal (?:details|information)|medicare (?:number|id|card)|seed phrase|recovery phrase|private key)\b/i],
  [2, 'call-back', 'It wants you to call a number about a charge', 'The number leads to the scammer. Use the one on the back of your card.', /\b(?:charged?|purchase|order|payment|transaction|renew\w*|invoice)\b[^]{0,160}\b(?:call|dial|contact)\b[^.!?]{0,40}(?:\+?\d[\d\s().-]{7,})/i],
  [2, 'not-you', 'It says “if this wasn’t you, call”', 'That line is there to scare you into calling. Look in the real app first.', /\bif (?:this|it|you)\b[^.!?]{0,40}\b(?:not you|wasn.?t you|did ?n.?t|did not|not authori[sz]e\w*)\b[^.!?]{0,40}\bcall\b/i],
  [1, 'hurry', 'It puts you in a hurry', 'Hurry stops people from thinking. Something real can wait ten minutes.', /\b(?:immediately|urgent(?:ly)?|act now|pay now|right away|asap|final (?:notice|reminder|warning)|last (?:chance|warning|reminder)|expires? (?:today|soon|in)|within (?:the next )?(?:\d+|twenty-four|12|24|48) ?(?:h|hours?|hrs?|minutes?)|before (?:midnight|it.?s too late)|today only|to avoid)\b/i],
  [1, 'odd-greeting', 'It doesn’t know your name', 'A company you use normally does.', /\b(?:dear|hello|hi) (?:valued )?(?:customer|user|sir|madam|client|member|account ?holder)\b|\bdear friend\b/i],
  [1, 'other-app', 'It wants to move the chat to another app', 'Honest offers don’t need WhatsApp or Telegram with a stranger.', /\b(?:add|contact|message|text|reach|write|chat|join)\b[^.!?]{0,40}\b(?:whats ?app|telegram|signal|wechat|line app)\b/i],
  [1, 'tap-link', 'It wants you to tap the link', 'Go to the site yourself. Type the address or use the app.', /\b(?:click|tap|press|follow|visit|open|use)\b[^.!?]{0,30}\b(?:here|below|link|button|following)\b/i],
]

/**
 * @returns {{verdict:'strong'|'some'|'none'|'empty', signs:{weight:number,id:string,title:string,detail:string}[], links:object[]}}
 */
export function checkMessage(text) {
  const t = String(text ?? '').slice(0, 20_000).replace(/[\u200b-\u200f\u2060\ufeff\u00ad]/g, '').replace(/[‘’]/g, '\'').trim()
  if (!t) return { verdict: 'empty', signs: [], links: [] }
  const signs = [], add = (weight, id, title, detail) => { if (!signs.some(s => s.id === id && s.detail === detail)) signs.push({ weight, id, title, detail }) }
  const links = findLinks(t)
  for (const l of links) linkSigns(l, add)
  for (const [weight, id, title, detail, look, unless] of SIGNS) {
    // Each sentence on its own for the exception, so "never share this code" doesn't excuse the next sentence.
    const hit = unless ? t.split(/(?<=[.!?\n])\s*/).some(s => look.test(s) && !unless.test(s)) : look.test(t)
    if (hit) add(weight, id, title, detail)
  }
  // Pressure plus a link that isn't a known company's own address is the usual pattern.
  const total = signs.reduce((n, s) => n + s.weight, 0)
  signs.sort((a, b) => b.weight - a.weight)
  // Real companies also write "update your payment method". When every link is really theirs, that alone is not a strong sign.
  const official = links.length > 0 && links.every(l => { const o = ownerOf(l.ascii); return !l.hidden && !SHORT.has(o) && BRANDS.some(([, , own]) => own.includes(o)) })
  const verdict = signs.some(s => s.weight === 3) || (total >= 4 && !official) ? 'strong' : total >= 1 ? 'some' : 'none'
  return { verdict, signs, links: links.map(l => ({ written: l.raw, owner: ownerOf(l.ascii) })) }
}

export const VERDICT = {
  strong: ['Strong signs of a scam', 'Don’t tap the link, don’t answer, don’t pay.'],
  some: ['Some warning signs', 'It may be real, but check it another way before you do anything.'],
  none: ['No known warning signs found', 'That doesn’t mean it is safe. New scams look different. If it wants money, a code or a login, check it another way.'],
}

/** A short note to send to somebody who asked “is this real?”. Links are broken up, so nobody can tap them by accident. */
export function explain(r) {
  if (r.verdict === 'empty') return ''
  const [title, what] = VERDICT[r.verdict]
  const flat = s => r.links.reduce((t, l) => t.replaceAll(l.owner, l.owner.replaceAll('.', ' (dot) ')), s)
  return [`About that message: ${title.toLowerCase()}. ${what}`, ...r.signs.slice(0, 5).map(s => `- ${flat(s.title)}. ${flat(s.detail)}`), 'Checked with alithm.dev/scam-check'].join('\n\n')
}
