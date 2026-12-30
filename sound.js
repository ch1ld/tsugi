// "顺风航线" / Fairwind · original score and synthesized instruments for tsugi.
// Eight positions per bar, with a little swing. Each row is bass, voicing, and
// a melody in MIDI pitches. Zeros leave room for the answering instruments.
const HarborAudio = (() => {
  const beat = 60 / 96
  const chords = {
    D: [38, 54, 57, 61, 64],
    D6: [38, 54, 57, 59, 64],
    Fm: [42, 52, 57, 61, 64],
    G: [43, 54, 57, 59, 62],
    A: [45, 55, 59, 61, 64],
    Bm: [35, 50, 54, 57, 61],
    Em: [40, 55, 59, 62, 66],
    A4: [45, 55, 57, 62, 64],
    Gm: [43, 53, 58, 62, 64],
    C: [36, 52, 55, 59, 62],
    Df: [42, 50, 57, 62, 64],
    B7: [35, 51, 57, 59, 66],
  }
  const score = [
    ['D6', 0, 69, 74, 0, 76, 0, 73, 69],
    ['G', 71, 0, 0, 66, 0, 69, 0, 0],
    ['Fm', 0, 64, 69, 73, 0, 76, 0, 81],
    ['Bm', 78, 0, 0, 0, 76, 73, 0, 0],
    ['Em', 0, 71, 74, 0, 78, 76, 0, 71],
    ['Df', 69, 0, 66, 0, 0, 62, 0, 0],
    ['G', 0, 66, 67, 71, 0, 74, 0, 71],
    ['A4', 69, 0, 0, 0, 0, 64, 66, 0],

    ['D6', 0, 69, 74, 0, 76, 0, 73, 69],
    ['G', 71, 0, 0, 66, 0, 69, 71, 74],
    ['Fm', 73, 0, 69, 0, 0, 64, 0, 69],
    ['B7', 75, 0, 0, 78, 81, 0, 0, 0],
    ['Em', 79, 0, 78, 76, 0, 0, 71, 0],
    ['A', 0, 69, 73, 0, 76, 73, 0, 69],
    ['D', 74, 0, 0, 0, 0, 0, 69, 0],
    ['D6', 0, 0, 0, 0, 0, 0, 0, 0],

    ['G', 0, 0, 66, 69, 0, 71, 0, 0],
    ['A', 0, 0, 64, 67, 0, 69, 0, 0],
    ['Fm', 0, 0, 61, 64, 0, 69, 0, 73],
    ['Bm', 0, 71, 0, 66, 0, 0, 0, 0],
    ['G', 0, 0, 67, 69, 0, 74, 0, 0],
    ['C', 0, 0, 67, 71, 0, 76, 0, 0],
    ['Em', 0, 71, 74, 78, 0, 0, 76, 0],
    ['A4', 0, 74, 0, 69, 0, 0, 0, 0],

    ['D6', 78, 0, 76, 74, 0, 69, 0, 0],
    ['G', 71, 0, 0, 66, 0, 69, 0, 74],
    ['Fm', 0, 76, 0, 81, 0, 76, 73, 0],
    ['Bm', 0, 78, 0, 0, 0, 0, 76, 73],
    ['Em', 71, 0, 67, 0, 0, 64, 0, 66],
    ['Gm', 0, 67, 70, 0, 74, 0, 76, 0],
    ['D6', 0, 69, 0, 66, 0, 62, 0, 0],
    ['A4', 0, 0, 0, 0, 0, 0, 0, 0],
  ]
  const steps = score.length * 8
  function create(ctx) {
    const limiter = ctx.createDynamicsCompressor()
    limiter.threshold.value = -12
    limiter.knee.value = 9
    limiter.ratio.value = 5
    limiter.release.value = 0.23
    limiter.connect(ctx.destination)
    function bus(output, level = 1) {
      const node = ctx.createGain()
      node.gain.value = level
      node.connect(output)
      return node
    }
    const master = bus(limiter),
      music = bus(master),
      fx = bus(master),
      sea = bus(master)
    const backing = bus(music)
    const delay = ctx.createDelay()
    delay.delayTime.value = beat * 0.75
    delay.connect(bus(backing, 0.17))
    const lead = bus(backing)
    lead.connect(delay)
    const spectra = {
      reed: [0, 1, 0.08, 0.24, 0.025, 0.07, 0, 0.028],
      mallet: [0, 1, 0.15, 0, 0.23, 0, 0.055],
      bass: [0, 1, 0.32, 0.19, 0.06],
      bell: [0, 1, 0.36, 0.08, 0.05, 0.065],
      chip: [0, 1, 0.13, 0.32, 0.1, 0.095, 0.02, 0.04],
    }
    const waves = {}
    for (const [name, p] of Object.entries(spectra)) {
      waves[name] = ctx.createPeriodicWave(new Float32Array(p.length), new Float32Array(p))
    }
    // One shared noise buffer drives both the shakers and the filtered breakers.
    const noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate)
    const samples = noise.getChannelData(0)
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
    function play(source, output, t, length, volume, pan, attack, hold = 0, filter = null) {
      const stereo = ctx.createStereoPanner()
      stereo.pan.value = pan
      stereo.connect(output)
      const env = bus(stereo, 0)
      env.gain.setValueAtTime(0, t)
      env.gain.linearRampToValueAtTime(volume, t + attack)
      if (hold) env.gain.linearRampToValueAtTime(volume * 0.76, t + hold)
      env.gain.exponentialRampToValueAtTime(0.00005, t + length)
      env.gain.linearRampToValueAtTime(0, t + length + 0.008)
      if (filter) source.connect(filter).connect(env)
      else source.connect(env)
      source.start(t)
      source.stop(t + length + 0.01)
    }
    const hz = (n) => 440 * 2 ** ((n - 69) / 12)
    function note(out, t, n, len, level, voice = 'mallet', pan = 0, slide = 0) {
      const osc = ctx.createOscillator()
      osc.setPeriodicWave(waves[voice])
      osc.frequency.setValueAtTime(hz(n), t)
      if (slide) osc.frequency.exponentialRampToValueAtTime(hz(n + slide), t + len * 0.57)
      const reed = voice === 'reed'
      play(osc, out, t, len, level, pan, reed ? 0.028 : 0.005, reed ? len * 0.42 : 0)
    }
    function hush(out, t, len, center, level, pan, attack = 0.004) {
      const src = ctx.createBufferSource()
      src.buffer = noise
      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.value = center
      filter.Q.value = 0.85
      play(src, out, t, len, level, pan, attack, attack > 0.1 ? len * 0.55 : 0, filter)
    }
    function step(index, t) {
      const bar = Math.floor(index / 8) % score.length,
        k = index % 8
      const [key, ...melody] = score[bar]
      const [root, ...chord] = chords[key]
      const bridge = bar >= 16 && bar < 24
      const breath = bar === 15 || bar === 31
      if (k === 0 || k === 4) {
        const bass = k === 0 ? root : root + (bar % 2 ? 7 : 12)
        note(backing, t, bass, 1.08, 0.235, 'bass')
        if (k === 0 && !bridge && !breath) {
          note(backing, t, 46, 0.19, 0.11, 'bass', 0, -17)
        }
      }
      if (k === 0 || (!breath && k === 5)) {
        chord.forEach((p, i) => note(backing, t + i * 0.021, p, k ? 0.71 : 1.52, 0.056, 'bell', -0.4))
      }
      if (!breath && [1, 3, 6].includes(k)) {
        const i = k === 1 ? 1 : k === 3 ? 3 : 2
        note(backing, t, chord[i] + (bridge ? 12 : 0), 0.46, 0.069, 'mallet', 0.42)
      }
      if (melody[k]) {
        const duration = melody[k + 1] ? 0.35 : melody[k + 2] ? 0.64 : 1.04
        note(lead, t, melody[k], duration, bridge ? 0.116 : 0.125, bridge ? 'mallet' : 'reed', 0.08)
        if (bridge || bar >= 24) note(lead, t + 0.012, melody[k] - 12, duration, 0.054, 'reed', -0.16)
      }
      if (breath && k < 6)
        note(lead, t, chord[[3, 1, 2, 0, 1, 0][k]] + (k < 3 ? 12 : 0), 0.88, 0.075, 'bell', 0.42)
      if (!breath && !bridge) {
        if (k === 2 || k === 6) hush(backing, t, 0.18, 1500, 0.088, 0.2)
        if (k % 2) hush(backing, t, 0.12, 6400, 0.038, -0.3)
      }
      if (k === 0) {
        const pan = bar % 2 ? 0.65 : -0.65
        hush(sea, t, 3.9, 360 + (bar % 5) * 43, 0.18, pan, 1.32)
        hush(sea, t + 0.63, 3.26, 1450 + (bar % 3) * 173, 0.053, pan, 0.86)
      }
    }
    const motifs = {
      tap: [74],
      open: [62, 69],
      close: [69, 62],
      add: [66, 74],
      commit: [62, 69, 78],
      branch: [69, 76, 74],
      switch: [71, 69],
      reset: [74, 69, 66],
      hard: [74, 69, 66, 50],
      soft: [74, 69],
      undo: [76, 74, 69],
      redo: [69, 74, 76],
      rebase: [62, 66, 69, 74, 78],
      push: [66, 69, 74, 81],
      fetch: [81, 74, 69],
      pull: [81, 74, 69, 66, 74],
      crew: [74, 76, 81],
      stash: [71, 66, 62],
      restore: [62, 66, 71],
      tag: [78, 81],
      revert: [76, 69, 62, 66],
      error: [61, 55],
      conflict: [66, 65, 60],
      force: [64, 58, 52],
      win: [69, 74, 78, 76, 81],
      sail: [62, 66, 71, 69],
      inspect: [74, 78],
      file: [69, 71],
      read: [69],
      cancel: [66, 62],
    }
    function cue(id, t = ctx.currentTime + 0.008) {
      const subtle = ['tap', 'file', 'read', 'open', 'close', 'inspect'].includes(id)
      const alert = ['error', 'conflict', 'force'].includes(id)
      const network = ['fetch', 'push', 'pull', 'crew'].includes(id)
      if (id === 'merge') {
        // Two voices meet in the centre, like the parents of a merge commit.
        for (const side of [-1, 1]) note(fx, t, side < 0 ? 62 : 78, 0.32, 0.15, 'bell', side * 0.69)
        note(fx, t + 0.12, 69, 0.31, 0.16, 'mallet')
        note(fx, t + 0.2, 74, 0.57, 0.19, 'bell')
        return
      }
      if (id === 'win') {
        backing.gain.cancelScheduledValues(t)
        backing.gain.setTargetAtTime(0.42, t, 0.07)
        backing.gain.setTargetAtTime(1, t + 1, 0.28)
        for (const n of [50, 57, 66]) note(fx, t + 0.48, n, 1, 0.093, 'bell')
      }
      if (network || id === 'sail') hush(fx, t, 0.62, 1700, 0.12, id === 'push' ? 0.34 : -0.34, 0.08)
      const notes = motifs[id] || motifs.tap
      const gap = id === 'win' ? 0.115 : alert ? 0.105 : subtle ? 0.046 : 0.072
      notes.forEach((pitch, i) => {
        const last = i === notes.length - 1
        const pan = network ? (i / (notes.length - 1) - 0.5) * (id === 'push' ? 1 : -1) : 0
        const voice = alert ? 'chip' : subtle ? 'mallet' : last ? 'bell' : 'mallet'
        note(
          fx,
          t + i * gap,
          pitch,
          subtle ? 0.14 : last ? 0.54 : 0.28,
          subtle ? 0.105 : alert ? 0.15 : 0.19,
          voice,
          pan,
          alert ? -2 : 0,
        )
      })
    }
    return { master, music, fx, sea, step, cue }
  }
  // Classify outcomes before command names. A rejected push must never play
  // the departure sound, and a fast-forward is different from a merge commit.
  function effect(cmd, result) {
    if (result.error) return 'error'
    if (result.out.includes('强推覆盖')) return 'force'
    if (result.out.includes('CONFLICT')) return 'conflict'
    if (result.out.includes('整合失败')) return 'error'
    if (result.out.includes('Fast-forward')) return 'redo'
    if (result.out.includes('Already up to date')) return 'read'
    if (/--abort\b/.test(cmd)) return 'cancel'
    const op = cmd.replace(/^git\s+/, '').split(/\s/)[0]
    switch (op) {
      case '@crew':
        return 'crew'
      case 'reset':
        return /--hard/.test(cmd) ? 'hard' : /--soft/.test(cmd) ? 'soft' : 'reset'
      case 'checkout':
        return 'switch'
      case 'cherry-pick':
        return 'commit'
      case 'commit':
        return /--amend/.test(cmd) ? 'rebase' : 'commit'
      case 'stash':
        return /\b(pop|apply)\b/.test(cmd) ? 'restore' : 'stash'
      case 'clone':
        return 'fetch'
      case 'write':
      case 'touch':
      case 'echo':
      case 'edit':
      case 'rm':
      case 'mv':
      case 'cp':
        return 'file'
      case 'merge':
      case 'fetch':
      case 'push':
      case 'pull':
      case 'add':
      case 'rebase':
      case 'switch':
      case 'branch':
      case 'revert':
      case 'tag':
      case 'restore':
        return op
      default:
        return 'read'
    }
  }
  return { create, steps, effect, interval: beat / 2 }
})()
if (typeof module !== 'undefined') module.exports = HarborAudio

// The clock lives outside the simulation. Replaying a save never plays its
// historical cues or changes another player's listening preferences.
const Sound = (() => {
  const key = 'tsugi.audio.v1'
  const prefs = { muted: false, music: 36, fx: 58, sea: 21 }
  const channels = ['music', 'fx', 'sea']
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    if (saved) {
      prefs.muted = saved.muted === true
      for (const k of channels) if (Number.isFinite(saved[k])) prefs[k] = Math.max(0, Math.min(100, saved[k]))
    }
  } catch {}
  let ctx,
    mix,
    timer,
    next,
    step = 0,
    failed = false
  function volume(smooth = true) {
    if (!mix) return
    for (const k of channels) {
      const level = prefs[k] / 100
      if (smooth) mix[k].gain.setTargetAtTime(level, ctx.currentTime, 0.024)
      else mix[k].gain.value = level
    }
    mix.master.gain.setTargetAtTime(prefs.muted ? 0 : 1, ctx.currentTime, 0.013)
  }
  function tick() {
    if (ctx.state !== 'running') return
    const now = ctx.currentTime
    // Skip missed notes after a stalled main thread instead of firing a burst.
    if (next < now - 0.04) next = now + 0.025
    while (next < now + 0.23) {
      mix.step(step, next + (step % 2 ? 0.027 : 0))
      step = (step + 1) % HarborAudio.steps
      next += HarborAudio.interval
    }
  }
  function clock() {
    clearInterval(timer)
    if (!mix || failed || document.hidden || prefs.muted || (!prefs.music && !prefs.sea)) return
    tick()
    timer = setInterval(tick, 80)
  }
  function start() {
    if (failed || prefs.muted || document.hidden) return
    try {
      if (!ctx) {
        ctx = new AudioContext()
        mix = HarborAudio.create(ctx)
        next = ctx.currentTime + 0.045
        volume(false)
        ctx.onstatechange = clock
        clock()
      }
      if (ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume().catch(() => {})
    } catch {
      failed = true
      clearInterval(timer)
    }
  }
  function set(k, value) {
    if (k === 'muted') prefs.muted = !!value
    else if (channels.includes(k) && Number.isFinite(value)) prefs[k] = Math.max(0, Math.min(100, value))
    try {
      localStorage.setItem(key, JSON.stringify(prefs))
    } catch {}
    start()
    volume()
    clock()
  }
  function cue(id, after = 0) {
    if (!mix || failed || prefs.muted || !prefs.fx || document.hidden) return
    mix.cue(id, ctx.currentTime + 0.008 + after)
  }
  function command(cmd, result, win) {
    cue(HarborAudio.effect(cmd, result))
    if (win) cue('win', 0.45)
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (!ctx) return
      if (document.hidden) {
        clearInterval(timer)
        ctx.suspend().catch(() => {})
      } else start()
    })
    for (const event of ['pointerdown', 'click', 'keydown']) {
      document.addEventListener(
        event,
        (e) => {
          if (!e.isTrusted || e.repeat || e.target.closest?.('[data-act="mute"]')) return
          start()
        },
        true,
      )
    }
  }
  return {
    start,
    set,
    cue,
    command,
    prefs,
    get unavailable() {
      return failed
    },
  }
})()
