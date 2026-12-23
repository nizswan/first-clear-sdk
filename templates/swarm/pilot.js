export function pilot(s, touch) {
  const { side, impact } = s.flocks[0]
  if (impact - s.t > 50 || s.facing === side) return
  return touch ? [side + 1, ...[[195, 260], [330, 440], [195, 605], [60, 440]][side]]
    : [side + 1, ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'][side]]
}
