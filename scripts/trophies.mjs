import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {validateTrophies} from '../trophies.js'

const manifest=JSON.parse(readFileSync('templates/phaser/boss.json'))
validateTrophies(manifest)
validateTrophies({})
const clear={id:'intro',rule:'clear',name:'Debut'}
const speed=Array.from({length:24},(_,i)=>({id:'time-'+i,name:'Trial '+i,rule:'seconds',value:60+i}))
validateTrophies({...manifest,trophies:speed})
for(const trophies of [
  [...speed,clear],[clear,clear],[{...clear,rule:'custom'}],[{...clear,value:10}],
  [{...clear,name:'<name>'}],[{...clear,rule:'equipment',value:1}],
  [{...clear,rule:'seconds',value:14}],[{...clear,rule:'brink',value:100}],
  [{...clear,rule:'finish',value:0}],[{...clear,rule:'phases',value:1}],
  [{...clear,rule:'hits',value:4.5}],[{...clear,rule:'__proto__'}]
])assert.throws(()=>validateTrophies({...manifest,trophies}))
assert.throws(()=>validateTrophies({...manifest,supportsNoTop:false}))
console.log('Trophy limits, names, ranges, duplicate rules and top support passed')
