const tools = [
  {
    ...{
      id: 'lcov-misses',
      desc: 'Summarize uncovered executable lines per file from LCOV records. Merge repeated runs by taking the largest hit count.',
      input: 'SF:app.js\nDA:3,0\nDA:4,1\nend_of_record',
      group: 'Diagnostics',
    },
    fn: (s) => {
      const g = new Map()
      let m
      for (const l of s.split('\n')) {
        if (l.startsWith('SF:')) {
          const f = l.slice(3)
          if (!g.has(f)) g.set(f, new Map())
          m = g.get(f)
        }
        if (l === 'end_of_record') m = null
        const a = l.match(/^DA:(\d+),(\d+)/)
        if (m && a) m.set(a[1], Math.max(m.get(a[1]) || 0, +a[2]))
      }
      return [...g]
        .map(
          ([f, h]) =>
            f +
            '  ' +
            [...h.values()].filter(Boolean).length +
            '/' +
            h.size +
            '  missed ' +
            ([...h]
              .filter(([, v]) => !v)
              .map(([k]) => k)
              .join(', ') || 'none'),
        )
        .join('\n')
    },
  },
]

import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
export { tools }
if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  try {
    const args = process.argv.slice(2)
    if (args[0] === '--list' || args[0] === '--help') {
      console.log(tools.map((t) => t.id + '  ' + t.desc).join('\n'))
    } else {
      const names =
        tools.length === 1 ? [tools[0].id] : (args.shift() || '').split(',')
      const chain = names.map((n) => tools.find((t) => t.id === n))
      if (chain.includes(undefined) || args.length > 1)
        throw Error('Check arguments with --list')
      let text =
        args[0] === '--demo'
          ? chain[0].input
          : readFileSync(!args.length || args[0] === '-' ? 0 : args[0], 'utf8')
      for (const tool of chain) text = tool.fn(text.replaceAll('\r\n', '\n'))
      process.stdout.write(text + (text.endsWith('\n') || !text ? '' : '\n'))
    }
  } catch (e) {
    console.error(e.message)
    process.exitCode = 1
  }
}
