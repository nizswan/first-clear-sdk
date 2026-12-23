import {readFileSync} from 'node:fs'
import {validate} from '../validator.js'
console.log('Valid:',validate(readFileSync(process.argv[2]||'boss.zip')).manifest.id)
