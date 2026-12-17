import { tools } from './press.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { Script } from 'node:vm'
const cases = [
  {
    id: 'lcov-misses',
    want: 'app.js  1/2  missed 3',
    other: 'SF:a\nDA:1,0\nDA:1,1',
    expected: 'a  1/1  missed none',
  },
]
for (const [i, t] of tools.entries()) {
  const c = cases[i]
  test(t.id + ' demo', () => assert.equal(t.fn(t.input), c.want))
  test(t.id + ' boundary', () => assert.equal(t.fn(c.other), c.expected))
}
test('browser script parses', () =>
  new Script(
    readFileSync(new URL('./index.html', import.meta.url), 'utf8')
      .split('<script>')[1]
      .split('</script>')[0],
  ))
