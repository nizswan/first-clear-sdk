// Shared with the upload preview and Worker. No creator-supplied code is evaluated.
// Tuples are [minimum, maximum, suggested value] for rules with one threshold.
export const limits = {
  clear: null, hard: null, noTop: null, hardNoTop: null, flawless: null,
  seconds: [1,180,90], damage: [1,99,30], brink: [1,99,10],
  hits: [1,100,20], phases: [2,100,2], finish: [1,100,15], equipment: [1,2,1]
}
export function validateTrophies(m) {
  const fail = () => { throw Error('Invalid trophy contract') }
  if (m.supportsNoTop !== undefined && typeof m.supportsNoTop !== 'boolean') fail()
  if (m.trophies === undefined) return
  if (!Array.isArray(m.trophies) || m.trophies.length > 24) fail()
  const ids = new Set(), conditions = new Set(), names = new Set()
  for (const t of m.trophies) {
    if (!t || typeof t !== 'object' || Array.isArray(t) ||
        Object.keys(t).some(k => !['id','name','rule','value'].includes(k)) ||
        typeof t.id !== 'string' || !/^[a-z][a-z0-9-]{0,31}$/.test(t.id) ||
        typeof t.name !== 'string' || !/^[\p{L}\p{N}][\p{L}\p{M}\p{N} .’'!&-]{0,39}$/u.test(t.name) ||
        t.name.trim() !== t.name || typeof t.rule !== 'string' || !Object.hasOwn(limits,t.rule)) fail()
    const range = limits[t.rule]
    if (range ? !Number.isInteger(t.value) || t.value < range[0] || t.value > range[1] : 'value' in t) fail()
    if (['noTop','hardNoTop'].includes(t.rule) && !m.supportsNoTop) fail()
    if (t.rule === 'seconds' && t.value * 4 < m.expectedSeconds) fail()
    if (t.rule === 'equipment' && m.kitMode === 'Locked') fail()
    const condition = t.rule + ':' + (t.value || ''), name = t.name.normalize('NFKC').toLowerCase()
    if (ids.has(t.id) || conditions.has(condition) || names.has(name)) fail()
    ids.add(t.id); conditions.add(condition); names.add(name)
  }
}
