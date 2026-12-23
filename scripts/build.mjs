// pnpm build [folder]: bundle a boss, add its manifest, zip it and validate the zip exactly as the site does.
import { godot } from './godot.mjs'
import { existsSync } from 'node:fs'
import { build } from 'vite'
import { readFileSync, writeFileSync, readdirSync, copyFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { zipSync } from 'fflate'
import { validate } from '../validator.js'
const root = process.argv[2] || 'example'
if (existsSync(join(root, 'project.godot'))) godot(root)
else await build({ root, base: './', logLevel: 'warn', build: { outDir: join(process.cwd(), 'dist'), emptyOutDir: true, assetsInlineLimit: 0, chunkSizeWarningLimit: 2000 } })
copyFileSync(join(root, 'boss.json'), 'dist/boss.json')
const files = readdirSync('dist', { recursive: true, withFileTypes: true }).filter(f => f.isFile() && !f.name.startsWith('.')).map(f => join(f.parentPath, f.name))
const zip = zipSync(Object.fromEntries(files.map(f => [relative('dist', f).split(sep).join('/'), readFileSync(f)])))
const { manifest } = validate(zip)
writeFileSync('boss.zip', zip)
console.log(`${manifest.title}: boss.zip, ${files.length} files, ${(zip.length / 1024).toFixed(0)} kB`)
