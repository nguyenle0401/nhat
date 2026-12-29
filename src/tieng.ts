// Tiếng của trang thư viện, tạo bằng Web Audio nên không có file âm thanh nào.
// Trình duyệt chỉ cho phát tiếng sau khi khách bấm lần đầu.
let c: AudioContext | undefined
let ra: DynamicsCompressorNode
let on: AudioBuffer
let bat = true
try { bat = localStorage.getItem('nhat-tieng') !== 'tat' } catch { /* không đọc được thì để mặc định */ }

const mo = () => {
  if (!c) {
    if (!window.AudioContext) return
    c = new AudioContext()
    ra = c.createDynamicsCompressor()
    ra.connect(c.destination)
    on = c.createBuffer(1, c.sampleRate, c.sampleRate)
    const d = on.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  if (c.state === 'suspended') void c.resume()
}
for (const e of ['pointerdown', 'pointerup', 'click', 'keydown']) addEventListener(e, mo, { capture: true, passive: true })

const noi = (s: AudioNode, t: number, d: number, v: number) => {
  const g = c!.createGain(), b = c!.currentTime + t
  g.gain.setValueAtTime(0.0001, b)
  g.gain.linearRampToValueAtTime(v, b + 0.005)
  g.gain.exponentialRampToValueAtTime(0.0001, b + d)
  s.connect(g).connect(ra)
  return b
}
const not = (f: number, d: number, v: number, t = 0, w: OscillatorType = 'triangle') => {
  if (!bat || !c) return
  const s = c.createOscillator()
  s.type = w
  s.frequency.value = f
  const b = noi(s, t, d, v)
  s.start(b); s.stop(b + d + 0.02)
}
const gio = (f: number, f2: number, d: number, v: number, t = 0) => {
  if (!bat || !c) return
  const s = c.createBufferSource(), l = c.createBiquadFilter()
  s.buffer = on; s.loop = true
  l.type = 'bandpass'; l.Q.value = 1
  s.connect(l)
  const b = noi(l, t, d, v)
  l.frequency.setValueAtTime(f, b)
  l.frequency.exponentialRampToValueAtTime(f2, b + d)
  s.start(b, Math.random() * 0.9); s.stop(b + d + 0.02)
}

const THANG = [392, 440, 523, 587, 659, 784, 880, 1047]
let lanCuoi = 0
export const tieng = {
  dangBat: () => bat,
  doi(v: boolean) {
    bat = v
    try { localStorage.setItem('nhat-tieng', v ? 'bat' : 'tat') } catch { /* chỉ nhớ trong phiên này */ }
    if (v) { not(523, 0.14, 0.14); not(784, 0.24, 0.14, 0.09) }
  },
  /** Rê qua một mẫu: mỗi mẫu một nốt, rê dọc trang nghe thành giai điệu. */
  re(i: number) {
    const n = performance.now()
    if (n - lanCuoi < 70) return
    lanCuoi = n
    not(THANG[i % 8], 0.16, 0.06)
  },
  /** Nhặt một mẫu lên xem. */
  mo() { gio(500, 2400, 0.22, 0.16); not(330, 0.09, 0.2, 0.05); not(587, 0.18, 0.18, 0.12) },
  dong() { gio(2000, 450, 0.2, 0.14); not(294, 0.12, 0.16, 0.08) },
  luu(v: boolean) { if (v) { not(784, 0.12, 0.15); not(1175, 0.3, 0.15, 0.08) } else not(392, 0.14, 0.13) },
  loc() { for (let i = 0; i < 5; i++) gio(1700 + i * 260, 1500 + i * 260, 0.03, 0.2, i * 0.032) },
  xong() { [523, 659, 784].forEach((f, i) => not(f, 0.28, 0.13, i * 0.08)) },
}
