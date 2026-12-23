import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs'
for (const name of ['drive', 'swarm', 'fold']) {
  for (const script of ['build', 'test']) {
    execFileSync(process.execPath, ['scripts/' + script + '.mjs', 'templates/' + name], { stdio: 'inherit' })
  }
  mkdirSync('artifacts', { recursive: true })
  for (const mode of ['keyboard', 'touch']) {
    const id = JSON.parse(readFileSync('templates/' + name + '/boss.json')).id
    copyFileSync('dist/' + id + '-' + mode + '.png', 'artifacts/' + name + '-' + mode + '.png')
  }
}
