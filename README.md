# Scam Check

**[Use it: alithm.dev/scam-check](https://alithm.dev/scam-check)**

Paste a text, email or link you got. It names the warning signs in plain words and shows who the link really belongs to. It runs on your device. Your message isn’t uploaded, no link gets opened, and there is no AI behind it.

<img src="docs/phone.png" width="300" alt="Scam Check on a phone, showing strong signs of a scam for a fake package text">

## Why

People in the US reported losing [$470 million to text scams in 2024](https://www.ftc.gov/news-events/data-visualizations/data-spotlight/2025/04/top-text-scams-2024). Fake package texts came first, then fake jobs, fake bank alerts and unpaid tolls. Most of them follow a pattern you can point at.

## What it looks for

- Links that borrow a known name, like `usps.com-trackhelp.top`, swap letters, hide behind an `@` or use look-alike letters
- “Reply Y, then reopen the message”, which switches off your phone’s link protection
- Gift cards, crypto, security codes, remote control apps, secrecy, threats, prizes, easy jobs, “hi mom, new number”
- Hurry, unpaid tolls, stuck packages, locked accounts

“Copy this for family” writes a short note you can send to whoever asked you. The bad link is broken up in it, so nobody taps it by accident.

## What it can’t do

It never says a message is safe. New tricks can get past it, and a real company can write a clumsy message. It knows English patterns and mostly US and UK names. When money, a code or a login is involved, open the company’s own app or call a number you already have.

## From the terminal

Needs Node.js 20 or newer.

```bash
npx github:alithmdev/scam-check "USPS: Your package is on hold. Confirm within 12 hours: https://usps.com-trackhelp.top/us"
```

```text
Strong signs of a scam
Don’t tap the link, don’t answer, don’t pay.

- The link uses the name USPS, but isn’t theirs
  It belongs to whoever owns “com-trackhelp.top”. USPS uses usps.com.
...
```

`--json` gives the same answer for programs. The checks are in [src/core.mjs](src/core.mjs), and the made-up messages it is tested on are in [test/core.test.mjs](test/core.test.mjs).

## Work on it

```bash
npm test          # no packages to install
npm run build     # puts web/ and src/ into the one file index.html
```

## Ideas and mistakes

Found something it gets wrong? [Open an issue](https://github.com/alithmdev/scam-check/issues) with the example. Leave out names, numbers and anything private.

More free tools: [alithm.dev](https://alithm.dev). Designed by Ali Ibrahim, code written by AI coding agents, [MIT](LICENSE).
