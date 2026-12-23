// RFC-style double quotes, doubled escapes, CRLF and embedded line breaks.
export function readCSV(text, limit = 1048576) {
  const input = text.replace(/^\uFEFF/, '')
  const rows = []
  let quote = false,
    after = false,
    s = '',
    row = [],
    delimiter = ','
  const first = input.split(/\r?\n/, 1)[0].replace(/"([^"]|"")*"/g, '')
  const counts = [',', ';', '\t'].map(c => [c, first.split(c).length])
  delimiter = counts.sort((a, b) => b[1] - a[1])[0][0]
  for (let i = 0; i <= input.length; i++) {
    const c = input[i]
    if (quote) {
      if (c === undefined) throw Error('Unclosed quote')
      if (c === '"') {
        if (input[i + 1] === '"') {
          s += '"'
          i++
        } else {
          quote = false
          after = true
        }
      } else s += c
    } else if (c === delimiter || c === '\n' || c === '\r' || c === undefined) {
      row.push(s)
      s = ''
      after = false
      if (c !== delimiter) {
        if (row.length > 1 || row[0].length) rows.push(row)
        if (rows.length > limit + 1) throw Error('Maximum row count: ' + limit)
        row = []
        if (c === '\r' && input[i + 1] === '\n') i++
      }
    } else if (c === '"' && !s && !after) quote = true
    else if (after || c === '"') throw Error('Unexpected quote or value after closing quote')
    else s += c
  }
  if (rows.length < 2 || rows[0].length < 2) throw Error('Use a header and at least two columns')
  return { header: rows.shift(), rows }
}
export const numeric = s =>
  s != null && s.trim() !== '' && Number.isFinite(Number(s)) ? Number(s) : NaN
