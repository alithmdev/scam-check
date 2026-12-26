#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { checkMessage, VERDICT } from '../src/core.mjs'

const args = process.argv.slice(2), json = args.includes('--json'), words = args.filter(a => a !== '--json')
if (!words.length || words.includes('-h') || words.includes('--help')) {
  console.log(`scam-check: the warning signs in a message or a link, in plain words

  scam-check "the message you got"
  scam-check -                      reads the message from a pipe
  scam-check --json "..."           answer as JSON

It never opens a link and sends nothing anywhere.
Exit codes: 0 no known signs, 1 warning signs, 2 nothing to read.`)
  process.exit(words.length ? 0 : 2)
}
const r = checkMessage(words[0] === '-' ? readFileSync(0, 'utf8') : words.join(' '))
if (json) console.log(JSON.stringify(r, null, 2))
else if (r.verdict === 'empty') console.error('There is nothing to read.')
else {
  console.log(`${VERDICT[r.verdict][0]}\n${VERDICT[r.verdict][1]}`)
  for (const s of r.signs) console.log(`\n- ${s.title}\n  ${s.detail}`)
}
process.exitCode = r.verdict === 'empty' ? 2 : r.verdict === 'none' ? 0 : 1
