export function pilot(s, touch) {
  if ((s.t - s.at) < 24 || s.t % 20) return
  for (let i = 0; i < 4; i++) {
    if ((s.vertex ^ s.target) & (1 << i)) {
      return touch ? [i + 1, 65 + i * 87, 762] : [i + 1, 'Key' + 'XYZW'[i]]
    }
  }
}
