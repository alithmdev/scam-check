import assert from 'node:assert/strict'
import test from 'node:test'
import { checkMessage, findLinks, ownerOf, VERDICT, explain } from '../src/core.mjs'

// Every message here is made up, after the patterns that consumer offices describe.
const SCAMS = {
  'package': 'USPS: Your package is on hold due to an incomplete address. Please confirm within 12 hours: https://usps.com-trackhelp.top/us (Reply Y, then exit and reopen the message to activate the link)',
  'toll': 'E-ZPass final reminder: you have an unpaid toll of $6.99. Pay now to avoid late fees https://ezpass-pay.vip/i',
  'bank': 'CHASE ALERT: Unusual activity on your account. Verify your identity at chase-secure-login.com',
  'look-alike': 'Your payment was declined, update here www.paypa1.com/login',
  'two letters as one': 'Your parcel: arnazon.com/refund',
  'other alphabet': 'Log in again: https://аpple.com/id',
  'mom': 'Hi mum, I dropped my phone, this is my new number. Can you text me when you see this?',
  'gift cards': 'Are you at your desk? I need you to buy 5 gift cards for a client and send me the codes. In a meeting, can’t talk.',
  'code': 'Hey I sent you a 6 digit number by mistake, can you send me the code please?',
  'job': 'Hello, I am Anna from HR. We offer a remote part-time job, earn $300 per day. No experience. Message me on WhatsApp',
  'prize': 'Congratulations! You have been selected for a $1000 Walmart card. Claim here: walmart-reward.xyz',
  'tax': 'This is the IRS. There is a warrant for your arrest. Call immediately.',
  'remote': 'Your computer has a virus. Please install AnyDesk so our technician can help you.',
  'blackmail': 'I recorded you through your webcam. Send 900 dollars in bitcoin to this wallet or your contacts see it.',
  'secret': 'Your bank account is at risk. Move your money to a safe account. Do not tell your bank why.',
  'invoice': 'Thank you for your order. Your card was charged $499.99 for antivirus renewal. If this was not you call +1 (888) 555-0142',
  'crypto': 'Join my group, guaranteed returns every week, double your bitcoin in 3 days',
  'bare number': 'Your statement is ready http://185.22.10.9/doc',
  'hidden': 'See https://paypal.com@login-check.click/a',
  'broken link': 'Your Netflix account is suspended, go to hxxps://netflix-billing[.]support',
}
Object.assign(SCAMS, {
  'the wrong number with daily gains': 'Hi! Sorry wrong number, I thought you were Mark. Anyway you seem nice! My uncle taught me a guaranteed USDT strategy making 18% daily. Download our app and deposit $500 to start.',
  'a flat nobody can show': 'The 2BR apartment is yours for $950/mo! I am out of the country on missionary work so I cannot show it inside, just wire the $950 security deposit today and I will FedEx you the keys.',
  'a code sent by mistake': 'Hey, I accidentally sent a 6-digit Google Voice code to your number because our numbers are one digit off.',
  'a code with a line in it': 'Can you text me that 6-digit code real quick?',
  'love from an oil rig': 'My love, I am ready to fly home from the oil rig, but I am stuck. Please send $2,500 in Bitcoin.',
  'a prize with a fee': 'CONGRATULATIONS! Your number won $250,000 in the lottery. Pay the $99 processing fee at http://winner-claim.ru',
})
for (const [name, text] of Object.entries(SCAMS)) test(`scam: ${name}`, () => { const r = checkMessage(text); assert.equal(r.verdict, 'strong', JSON.stringify(r.signs.map(s => s.id))) })

const REAL = {
  'a login code': 'Your verification code is 482913. Don’t share this code with anyone. We will never ask for it.',
  'a code from a bank': 'Chase: Your one-time code is 118204. We’ll NEVER call to ask for this code.',
  'a delivery': 'USPS: 9400 1000 0000 0000 0000 00 was delivered at 2:14 pm. tools.usps.com/go/TrackConfirmAction',
  'a dentist': 'Hi Sam, this is a reminder of your appointment at Smile Dental on Tuesday at 3:30 PM. Reply C to confirm.',
  'a friend': 'yo are we still on for 7? bring the charger pls',
  'a family plan': 'Mom I got a new job!! Call you tonight',
  'a shop': 'Your Amazon order has shipped. Track it at https://www.amazon.com/gp/your-orders',
  'a shop in Britain': 'Your order is on its way: https://www.amazon.co.uk/orders',
  'a restaurant': 'Your table for two is ready at Luigi’s.',
  'a file name': 'I put the notes in report.final.docx and the numbers in v2.1.3, see 10.30 in the plan',
  'an email': 'Write to joe@smithauto.com or call me',
  'a school': 'School is closed tomorrow because of the weather.',
}
Object.assign(REAL, {
  'a gate code': 'Almost there, can you send me the gate code?', 'a zip code': 'What’s the address again? Text me the zip code too',
  'a friendly hello': 'Hello friend, this is a normal message.', 'a sale': 'This weekend only: 20% off daily deals at the bakery.', 'an honest wrong number': 'Sorry, wrong number!',
  'a landlord': 'Hi, the apartment is free from March 1. You can see it on Saturday at 11. The deposit is one month of rent.',
  'a son abroad': 'Landed! I’m abroad until Friday, the house keys are with Dana.', 'a raffle': 'You’re the winner of our school raffle! Pick up the basket at the front desk.',
})
for (const [name, text] of Object.entries(REAL)) test(`real: ${name}`, () => { const r = checkMessage(text); assert.equal(r.verdict, 'none', JSON.stringify(r.signs)) })

test('a real warning from a real bank is not called a strong sign', () => {
  assert.notEqual(checkMessage('Chase Fraud: Did you use card 1234 for $84.10 at TARGET? Reply YES or NO.').verdict, 'strong')
})
test('a real company asking for a new card is only a maybe', () => {
  assert.equal(checkMessage('Netflix: your payment was declined. Update your payment method within 48 hours at https://www.netflix.com/account').verdict, 'some')
  assert.equal(checkMessage('Netflix: your payment was declined. Update your payment method within 48 hours at https://netflix.com.pay-help.top/account').verdict, 'strong')
})
test('it never says something is safe', () => {
  assert.match(VERDICT.none.join(' '), /doesn’t mean it is safe/)
  assert.doesNotMatch(VERDICT.none[0], /safe|fine|good/i)
})
test('who really owns an address', () => {
  assert.equal(ownerOf('usps.com.track.top'), 'track.top')
  assert.equal(ownerOf('www.royalmail.co.uk'), 'royalmail.co.uk')
  assert.equal(ownerOf('a.b.example.com'), 'example.com')
})
test('finds links in all kinds of writing', () => {
  assert.deepEqual(findLinks('Go to example.com, or (https://a.example.org/x?y=1). Not e.g. this, nor 3.50 or joe@example.com').map(l => l.raw), ['example.com', 'https://a.example.org/x?y=1'])
})
test('invisible letters don’t hide words', () => assert.equal(checkMessage('buy gi\u200bft car\u200bds and send the code').verdict, 'strong'))
test('empty and odd input', { timeout: 5000 }, () => {
  assert.equal(checkMessage('  ').verdict, 'empty')
  for (const s of [null, undefined, 'a.'.repeat(10000), 'pay '.repeat(5000), 'charged '.repeat(2500), '@'.repeat(20000), 'https://' + 'a'.repeat(20000), 'recorded '.repeat(2500), 'account '.repeat(2500)]) checkMessage(s)
})
test('the note for family explains it, and has no link to tap', () => {
  const note = explain(checkMessage('USPS: Your package is on hold. Confirm within 12 hours: https://usps.com-trackhelp.top/us'))
  assert.match(note, /strong signs of a scam/)
  assert.match(note, /com-trackhelp \(dot\) top/)
  assert.doesNotMatch(note, /trackhelp\.top|https?:/)
  assert.equal(explain(checkMessage('')), '')
})
test('common scams in the US', () => {
  const has = (id, verdict, text) => { const r = checkMessage(text); assert.ok(r.signs.some(s => s.id === id), id + ' in ' + text); assert.equal(r.verdict, verdict, text) }
  has('license-threat', 'strong', 'DMV: Your vehicle registration will be suspended for an unpaid violation. Pay now to keep your license.')
  has('jury-duty', 'strong', 'You failed to appear for jury duty. A deputy will be at your home unless you post bond of $2,500 today.')
  has('did-you-pay', 'some', 'Bank alert: Did you attempt a $1,500 Zelle payment to J. Smith? Reply YES or NO.')
  has('pay-yourself', 'strong', 'This is the Chase fraud department. To reverse the transfer, send the same amount to yourself with Zelle.')
  has('business-upgrade', 'strong', 'I sent the money with Zelle but you must upgrade to a business account, please refund $300.')
  has('extra-money', 'strong', 'I will send you a check for $2,400, keep $400 and send the rest to the mover.')
  has('recall-refund', 'some', 'Amazon: an item you bought in July was recalled. Request your full refund here: https://bit.ly/xx1')
  has('debt-relief', 'some', 'Your student loan is eligible for forgiveness. Call 888-555-0100 today, the program ends soon.')
  has('wants-data', 'some', 'Medicare: you qualify for a new free card. Confirm your Medicare number to receive it.')
  has('used-in-crime', 'strong', 'Your Social Security number has been used for drug trafficking. Press 1 to speak to an officer.')
  has('virus-call', 'strong', 'Your computer has a virus. Call Microsoft Support at 1-888-555-0123 now. Do not turn off your computer.')
  has('stranger-fortune', 'strong', 'Hello dear, I am a widow with cancer and want to donate 4.5 million dollars to you for charity.')
  has('fee-first', 'strong', 'Congratulations, your loan of $25,000 is approved. Pay a $250 insurance fee first.')
  has('vote-link', 'some', 'Vote for my daughter in this contest please https://vote-contest.top/x')
  has('wrong-number', 'some', 'Hi, is this Anna? We met at the golf club last month. This is Lily.')
  has('storage-full', 'some', 'We noticed your storage is full. Your photos will be deleted tonight. Upgrade: https://cloud-storage.live')
})
test('normal messages with the same words stay quiet', () => {
  for (const t of ['Reminder: jury duty starts Monday at 8 AM, room 210. See the letter we mailed you.', 'Failure to appear for jury duty may result in a fine.', 'My computer has a virus, can you look at it tonight?', 'I sent you a check for the rent today.', 'Your car registration renewal is due in January. Renew at txdmv.gov.', 'Your order from the July sale was refunded to your card.', 'Hi Anna, is this the right time for the call?', 'Is this Friday okay? We met too late last time.', 'Cancer affects 3 million people. Come to the charity walk on Sunday.', 'I sent the photo to yourself and me, check your email.', 'Did you make it home? Reply when you can.', 'Your loan payment of $210 posted on December 3.', 'Did you vote today?', 'We upgraded to a business account last year.', 'Keep the rest of the cake, I will check on it later.'])
    assert.equal(checkMessage(t).verdict, 'none', t + ' ' + checkMessage(t).signs.map(s => s.id))
})
