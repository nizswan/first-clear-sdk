// Keep each copy at the same depth as templates/<starter> so relative imports work.
import { cpSync, existsSync, lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, basename } from 'node:path'

const [id, starter, ...extra] = process.argv.slice(2)
const options = ['drive', 'swarm', 'fold', 'phaser', 'three', 'godot', 'orbit']
if (!options.includes(starter) || extra.length || !/^[a-z][a-z0-9-]{2,45}$/.test(id ?? '')) {
  throw Error('Usage: pnpm new <lowercase-id> <' + options.join('|') + '>  (3–46 letters, digits or hyphens, start with a letter)')
}
const source = starter === 'orbit' ? 'example' : join('templates', starter)
const manifest = JSON.parse(readFileSync(join(source, 'boss.json')))
if (manifest.id === id) throw Error('Pick a new id for your copy')
if (!existsSync('fights')) mkdirSync('fights')
if (!lstatSync('fights').isDirectory()) throw Error('Expected a local fights directory')
const dest = join('fights', id)
mkdirSync(dest) // fail on an existing project, even if it is empty
cpSync(source, dest, {
  recursive: true, force: false, errorOnExist: true,
  filter: path => !basename(path).startsWith('.') && basename(path) !== 'export_credentials.cfg' && !lstatSync(path).isSymbolicLink()
})
if (starter === 'phaser' || starter === 'three' || starter === 'orbit') {
  const main = join(dest, 'main.js')
  writeFileSync(main, readFileSync(main, 'utf8').replace('../shared.js', '../../templates/shared.js').replace('../sdk.js', '../../sdk.js'))
}
manifest.id = id
manifest.title = id.split('-').filter(Boolean).map(word => word[0].toUpperCase() + word.slice(1)).join(' ')
writeFileSync(join(dest, 'boss.json'), JSON.stringify(manifest, null, 2) + '\n')
console.log('Created ' + dest + '. Update boss.json, credits and AI disclosure. Run pnpm play ' + dest)
