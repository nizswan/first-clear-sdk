// Run the actual ZIP, with an opaque iframe and loopback-only parent.
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { validate } from '../validator.js'
import './build.mjs'

const { manifest, files } = validate(readFileSync('boss.zip'))
const types = {
  html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css',
  wasm: 'application/wasm', json: 'application/json', woff2: 'font/woff2', png: 'image/png',
  jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', mp3: 'audio/mpeg',
  wav: 'audio/wav', ogg: 'audio/ogg'
}
const parent = new Map(['preview.html', 'preview-client.mjs', 'contract.mjs'].map(name =>
  [name === 'preview.html' ? '/' : '/' + name, readFileSync(new URL(name, import.meta.url))]))
const server = createServer((req, res) => {
  const host = '127.0.0.1:' + server.address().port
  if (req.headers.host !== host || req.method !== 'GET') return res.writeHead(403).end()
  const base = 'http://' + host + '/game/'
  const url = req.url
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  if (parent.has(url)) {
    res.setHeader('Content-Security-Policy', "default-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'")
    res.setHeader('Content-Type', url === '/' ? 'text/html; charset=utf-8' : 'text/javascript')
    return res.end(parent.get(url))
  }
  const name = url.slice('/game/'.length)
  if (!url.startsWith('/game/') || !Object.hasOwn(files, name)) return res.writeHead(404).end()
  res.setHeader('Content-Security-Policy', `sandbox allow-scripts; default-src 'none'; base-uri 'none'; form-action 'none'; script-src ${base} 'wasm-unsafe-eval'; style-src 'unsafe-inline' ${base}; connect-src ${base}; img-src data: blob: ${base}; font-src ${base}; media-src blob: ${base}; worker-src 'none'; frame-src 'none'`)
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Content-Type', types[name.split('.').pop()] || 'application/octet-stream')
  res.end(files[name])
})
server.listen(0, '127.0.0.1', () => {
  console.log(manifest.title + ' • Local practice only • http://127.0.0.1:' + server.address().port + '/')
  console.log('Press Ctrl+C to stop. Run again to rebuild after edits.')
})
