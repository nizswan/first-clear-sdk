// Test inputs only. These files are never imported by the game.
export function pilot(s, touch) {
  if (s.t - s.at < 20 || s.lane === s.open || s.t % 16) return
  return touch ? [3 + s.open, 195 + (s.open - 1) * 117, 680]
    : s.lane < s.open ? [2, 'ArrowRight'] : [1, 'ArrowLeft']
}
