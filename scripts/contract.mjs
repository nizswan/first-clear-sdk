// Check the messages a parent received. This cannot verify a game's internal rules.
export function check(events, ticks, expectedSeconds) {
  function require(ok, reason) { if (!ok) throw Error(reason) }
  require(Number.isInteger(ticks) && ticks >= 1 && ticks <= 10800, 'Attempt must finish within 180 seconds')
  require(events.length <= 2049 && events[0]?.[0] === 'ready' && events[1]?.[0] === 'start', 'Invalid handshake or event count')
  let hit = 0, damage = 0, phase = 1
  for (const [type, n] of events.slice(2, -2)) {
    require(hit < 100 && damage < 100, 'Action after terminal damage')
    require(Number.isInteger(n) && n >= 1 && n <= 100, 'Expected an integer in 1..100')
    if (type === 'hit') hit += n
    else if (type === 'damage') damage += n
    else require(type === 'phase' && n === ++phase, 'Expected a hit, damage or the next phase')
  }
  const [name, log] = events.at(-2)
  require(name === 'inputLog' && Array.isArray(log) && log.length <= 4000 && JSON.stringify(log).length <= 65536, 'Missing or oversized input log')
  let last = 0
  for (const pair of log) {
    require(Array.isArray(pair) && pair.length === 2, 'Expected [tick, code]')
    const [t, code] = pair
    require(Number.isInteger(t) && t >= last && t <= ticks + 6 && Number.isInteger(code) && Math.abs(code) <= 2147483647, 'Invalid input tick or code')
    last = t
  }
  const result = events.at(-1)[0]
  if (result === 'win') {
    require(hit === 100 && damage < 100, 'Win requires 100 total hit points and less than 100 damage')
    require(ticks >= expectedSeconds * 15, 'Win faster than one quarter of expectedSeconds')
  } else require(result === 'lose' && damage === 100 && hit < 100, 'Loss requires 100 damage and less than 100 total hit points')
  return { result, phase, ticks }
}
