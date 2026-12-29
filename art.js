// Original pixel tiles. All coordinates are on a small, integer pixel grid.
const Art = (() => {
  function tile(w, h, draw) {
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const g = canvas.getContext('2d')
    let seed = 509
    const rand = (n) => {
      seed = (seed * 16807) % 2147483647
      return Math.floor((seed * n) / 2147483647)
    }
    const box = (x, y, w, h, c) => {
      g.fillStyle = c
      g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
    }
    const line = (x, y, X, Y, c, n = 1) => {
      const len = Math.max(1, Math.abs(X - x), Math.abs(Y - y))
      for (let j = 0; j <= len; j++) box(x + ((X - x) * j) / len, y + ((Y - y) * j) / len, n, n, c)
    }
    const oval = (x, y, w, h, c) => {
      for (let j = -h; j <= h; j++) {
        const l = Math.round(Math.sqrt(1 - (j / (h + 0.4)) ** 2) * w)
        box(x - l, y + j, l * 2 + 1, 1, c)
      }
    }
    const ink = '#233e50',
      pine = '#126353',
      leaf = '#209653',
      lime = '#8bd144',
      sun = '#ffcd55',
      white = '#fffce9',
      red = '#f55235',
      brick = '#aa3930'
    function tree(x, y, z = 0) {
      box(x - 1, y - 5, 3, 6, '#784834')
      box(x, y - 4, 1, 4, '#be743f')
      for (let i = 0; i < 3; i++) {
        const b = y - 3 - i * 3,
          w = 5 - i + z
        for (let j = 0; j <= w + 1; j++) {
          let a = Math.max(0, w - j)
          box(x - a, b - j, 2 * a + 1, 1, pine)
          if (j > 0 && a) box(x - a + 1, b - j, a + 1, 1, leaf)
          if (j > 2) box(x - a, b - j, a + 1, 1, i === 2 ? '#9cdb45' : '#59c643')
        }
      }
    }
    function bush(x, y, r = 4) {
      oval(x, y, r, r - 1, pine)
      oval(x - 1, y - 1, r - 1, r - 1, leaf)
      oval(x - 1, y - 2, r - 2, r - 2, '#5abe39')
      box(x - 2, y - r, 2, 2, lime)
    }
    function house(x, y) {
      box(x - 9, y - 12, 19, 13, ink)
      box(x - 8, y - 11, 17, 11, '#d78149')
      box(x - 8, y - 11, 10, 11, white)
      box(x + 3, y - 8, 5, 6, '#994534')
      box(x + 4, y - 7, 3, 4, '#4f7c86')
      box(x - 6, y - 7, 5, 7, '#804131')
      box(x - 5, y - 6, 2, 5, '#be6542')
      box(x - 2, y - 4, 1, 1, sun)
      box(x + 3, y - 21, 4, 7, ink)
      box(x + 4, y - 20, 2, 6, '#d78149')
      for (let i = 0; i < 10; i++) {
        box(x - 4 - i, y - 20 + i, 9 + i * 2, 1, ink)
        box(x - 3 - i, y - 20 + i, 7 + i * 2, 1, i % 3 ? red : '#ff8b3c')
        box(x - 3 - i, y - 20 + i, i * 2, 1, '#ffcf87')
        box(x - 3 - i, y - 20 + i, 2, 1, brick)
        box(x - 3 + i, y - 20 + i, 2, 1, brick)
      }
      box(x - 4, y - 14, 3, 3, ink)
      box(x - 3, y - 14, 1, 2, sun)
    }
    function tower(x, y) {
      for (let i = 0; i < 27; i++) {
        const w = 7 - Math.floor(i / 9),
          stripe = (i >= 7 && i < 14) || i >= 21
        box(x - w, y - i, 2 * w + 1, 1, ink)
        box(x - w + 1, y - i, 2 * w - 1, 1, stripe ? brick : '#a5c5c8')
        box(x - w + 1, y - i, w + 1, 1, stripe ? red : white)
      }
      box(x - 2, y - 5, 4, 6, ink)
      box(x - 2, y - 17, 2, 4, ink)
      box(x - 8, y - 27, 17, 2, ink)
      box(x - 6, y - 36, 13, 9, ink)
      box(x - 5, y - 35, 10, 7, '#ff9b36')
      box(x - 4, y - 35, 6, 7, '#ffeb68')
      box(x - 3, y - 34, 3, 4, white)
      for (let i = -8; i <= 8; i += 4) box(x + i, y - 30, 1, 4, ink)
      box(x - 8, y - 30, 17, 1, ink)
      box(x - 8, y - 37, 17, 2, ink)
      for (let i = 0; i < 6; i++) {
        box(x - 7 + i, y - 38 - i, 15 - 2 * i, 1, brick)
        box(x - 7 + i, y - 38 - i, 10 - i, 1, red)
      }
      box(x, y - 46, 1, 4, ink)
      box(x + 1, y - 46, 7, 3, red)
    }
    function palm(x, y, d = 1) {
      line(x, y, x - 2 * d, y - 9, '#794433', 3)
      line(x - 2 * d, y - 9, x + d, y - 20, '#794433', 3)
      line(x + 1, y - 1, x + 1 - 2 * d, y - 9, '#e49446')
      line(x + 1 - 2 * d, y - 9, x + 1 + d, y - 20, '#e49446')
      x += d
      y -= 20
      for (const side of [-1, 1])
        for (let j = 0; j < 3; j++) {
          const len = [10, 14, 9][j]
          for (let i = len; i >= 0; i--) {
            const Y = y - Math.sin((Math.PI * i) / len) * [4, 3, 2][j] + (j - 1) * i * 0.65
            box(x + side * i, Y, 2, i === len ? 2 : 4, pine)
            box(x + side * i, Y, 2, 2, j === 0 ? lime : '#3ab83d')
          }
        }
      box(x, y + 2, 3, 3, '#794433')
    }
    function ship(x, y) {
      box(x - 1, y - 23, 2, 23, ink)
      box(x + 1, y - 23, 6, 3, red)
      for (let i = 0; i < 15; i++) {
        const w = Math.round(i * 0.58)
        box(x - w - 2, y - 18 + i, w + 1, 1, white)
        box(x + 1, y - 16 + i, w + 1, 1, i > 10 ? '#e63d26' : red)
      }
      for (let i = 0; i < 5; i++) box(x - 12 + i, y - 1 + i, 25 - 2 * i, 1, i === 1 ? '#ff9b43' : ink)
      box(x - 13, y + 4, 25, 1, white)
      box(x - 9, y + 6, 13, 1, '#72dcea')
    }
    function cloud(x, y, r) {
      for (let j = 0; j < 2; j++) {
        const c = j ? white : '#d5f3f3',
          Y = y - j * 2
        oval(x, Y, r, Math.floor(r * 0.19), c)
        oval(x - r * 0.45, Y - r * 0.15, Math.round(r * 0.35), Math.round(r * 0.25), c)
        oval(x + 1, Y - r * 0.25, Math.round(r * 0.31), Math.round(r * 0.37), c)
        oval(x + r * 0.42, Y - r * 0.12, Math.round(r * 0.28), Math.round(r * 0.22), c)
      }
    }
    function bird(x, y) {
      line(x - 4, y - 2, x, y + 1, ink)
      line(x, y + 1, x + 4, y - 2, ink)
      box(x - 5, y - 2, 3, 1, ink)
      box(x + 3, y - 2, 3, 1, ink)
    }
    draw({
      box,
      line,
      oval,
      rand,
      tree,
      bush,
      house,
      tower,
      palm,
      ship,
      cloud,
      bird,
      ink,
      leaf,
      lime,
      pine,
      white,
      sun,
      red,
    })
    return canvas.toDataURL()
  }
  const cache = {}
  function island(kind) {
    if (cache[kind]) return cache[kind]
    return (cache[kind] = tile(
      88,
      80,
      ({ box, line, oval, rand, tree, bush, house, tower, palm, ink, leaf, lime, pine, white, sun, red }) => {
        const shore = (dy, w, h, c) => {
          oval(43, 57 + dy, w, h, c)
          oval(26, 58 + dy, w - 18, h - 2, c)
          oval(59, 56 + dy, w - 19, h - 1, c)
        }
        shore(3, 40, 15, '#57d5d1')
        shore(2, 38, 15, '#edfff0')
        shore(1, 37, 15, '#2abcb9')
        shore(0, 34, 14, '#337b7f')
        shore(0, 33, 13, '#af7242')
        shore(-2, 33, 13, '#e7a348')
        for (let i = 0; i < 45; i++) box(14 + rand(58), 55 + rand(9), 1 + rand(3), 4, '#c47d40')
        shore(-4, 33, 13, '#fff2af')
        shore(-5, 31, 12, '#ffda75')
        if (kind !== 'palm') {
          shore(-7, 29, 12, '#408641')
          shore(-9, 29, 12, '#6ac239')
          shore(-10, 28, 11, '#ade344')
          for (let i = 0; i < 45; i++)
            box(22 + rand(43), 42 + rand(12), 1 + rand(3), 1, rand(2) ? '#80c83c' : '#dcf765')
          for (let i = 0; i < 8; i++) box(42 - i / 2 + Math.sin(i) * 3, 51 + i, 6 + i / 2, 2, '#ffe991')
        }
        for (let i = 0; i < 8; i++) {
          const x = [12, 18, 24, 66, 74, 69, 30, 57][i],
            y = [54, 59, 61, 58, 51, 55, 63, 62][i]
          oval(x, y, 3, 2, '#966245')
          oval(x, y - 1, 3, 2, '#b99663')
          box(x - 2, y - 3, 3, 1, '#ffe291')
        }
        if (kind === 'palm') {
          palm(33, 53, -1)
          palm(52, 48, 1)
          bush(42, 51)
          bush(28, 53, 3)
          bush(58, 50, 4)
        } else {
          for (const x of [19, 26, 54, 61, 67]) bush(x, 45 + rand(4), 4 + rand(3))
          if (kind === 'forest') {
            tree(29, 48, 3)
            tree(40, 41, 4)
            tree(56, 47, 3)
            tree(48, 52, 1)
            tree(22, 53)
          } else if (kind === 'cabin') {
            tree(25, 46, 2)
            tree(33, 44, 4)
            tree(60, 45, 2)
            house(44, 52)
            bush(58, 52)
          } else if (kind === 'tower') {
            tree(24, 48, 2)
            tree(31, 44, 2)
            tree(62, 47, 3)
            tower(44, 51)
            bush(53, 52)
          } else if (kind === 'mill') {
            tree(28, 44, 2)
            tree(59, 46, 3)
            house(44, 52)
            box(42, 27, 3, 12, ink)
            for (const d of [-1, 1])
              for (const e of [-1, 1]) {
                line(43, 31, 43 + d * 13, 31 + e * 13, ink, 2)
                line(43 + d * 6, 31 + e * 6, 43 + d * 12, 31 + e * 12, white, 3)
              }
            box(42, 30, 4, 4, red)
          } else {
            tree(21, 49, 1)
            tree(63, 46, 2)
            tree(56, 41)
            for (let i = 0; i < 18; i++) {
              box(24 + i, 50 - i, 34 - 2 * i, 1, ink)
              box(26 + i, 50 - i, Math.max(1, 31 - 2 * i), 1, i % 4 ? '#ff8535' : sun)
              if (i < 11) box(28 + i, 50 - i, 22 - 2 * i, 1, '#aa4930')
            }
            box(42, 23, 2, 12, ink)
            box(44, 23, 10, 6, red)
            box(44, 23, 7, 1, sun)
          }
          for (const x of [20, 28, 61, 67]) bush(x, 51 + rand(4), 3 + rand(2))
          for (const x of [24, 31, 54, 59]) {
            box(x, 54, 2, 2, white)
            box(x + 2, 56, 2, 2, red)
          }
        }
        for (const [x, y] of [
          [7, 59],
          [22, 72],
          [55, 75],
          [72, 64],
          [78, 54],
          [2, 52],
        ])
          box(x, y, 7, 1, white)
      },
    ))
  }
  const scene = tile(
    220,
    78,
    ({ box, line, oval, rand, tree, bush, house, tower, ship, cloud, bird, ink, pine, white, sun }) => {
      box(0, 0, 220, 78, '#76d4fc')
      box(0, 26, 220, 18, '#99e5ff')
      box(0, 39, 220, 16, '#b4eeff')
      oval(94, 23, 11, 11, '#ffef98')
      oval(94, 23, 9, 9, '#ffdc71')
      cloud(3, 31, 33)
      cloud(34, 34, 18)
      cloud(210, 19, 20)
      cloud(103, 39, 13)
      for (let i = 0; i < 2; i++)
        for (let x = 0; x < 220; x += 2) {
          const y = Math.floor(38 + i * 6 + Math.sin(x * 0.11 + i * 4) * 3 + Math.sin(x * 0.04) * 5) + rand(2)
          box(x, y, 2, 54 - y, i ? '#4da6bb' : '#7dcada')
        }
      box(0, 51, 220, 27, '#24b6d2')
      box(0, 51, 220, 2, '#a6f4ee')
      box(0, 63, 220, 15, '#23a1c6')
      for (let i = 0; i < 160; i++)
        box(rand(220), 53 + rand(25), 2 + rand(10), 1, ['#138bb4', '#5adada', '#94f6f1'][rand(3)])
      for (let i = 0; i < 20; i++) box(119 + rand(20), 52 + rand(23), rand(10), 1, '#fff3bc')
      for (let x = 99; x < 224; x += 2) {
        const y =
          Math.round(57 - Math.sin(((x - 99) / 80) * Math.PI) * 13 - Math.max(0, x - 158) * 0.49) + rand(4)
        box(x, y, 3, 63 - y, rand(2) ? '#314c5f' : '#4b6775')
        box(x, y - 2, 3, 6, '#31915b')
        box(x, y - 4, 3, 3, '#96d540')
        box(x, 62 + rand(3), 3, 1, white)
      }
      for (let i = 0; i < 24; i++) tree(159 + rand(62), 42 + rand(9), rand(5))
      house(148, 48)
      tower(126, 49)
      bush(114, 51)
      bush(141, 51)
      for (let x = 0; x < 60; x += 4) {
        tree(x, 55 + Math.floor(x / 4), rand(3))
        bush(x, 64 + Math.floor(x / 5), 7)
      }
      for (let x = 0; x < 84; x += 6) bush(x, 71 + Math.floor(x / 7), 7)
      ship(74, 65)
      bird(52, 34)
      bird(64, 26)
      bird(74, 15)
    },
  )
  const wave = tile(122, 96, ({ box, rand }) => {
    for (let i = 0; i < 60; i++) {
      const x = rand(121),
        y = rand(96),
        c = ['#ffffff58', '#39afc73b', '#ffffff8c', '#29bfbb33'][rand(4)]
      box(x, y, 2 + rand(6), 1, c)
      if (i % 4 === 0) {
        box(x + 3, y - 1, 4, 1, c)
        box(x + 7, y, 3, 1, c)
      }
    }
  })
  const logo = tile(32, 33, ({ ship }) => ship(15, 25))
  const cloud = tile(66, 32, ({ cloud }) => cloud(32, 22, 29))
  const gull = tile(36, 21, ({ bird }) => {
    bird(7, 8)
    bird(22, 4)
    bird(27, 15)
  })
  const compass = tile(40, 40, ({ line, oval, box, ink, white, red }) => {
    oval(20, 20, 14, 14, ink)
    oval(20, 20, 13, 13, white)
    oval(20, 20, 11, 11, '#9ae6e2')
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 5; j++) {
        let v = j * 3 + 3
        line(20, 20, 20 + [v, 0, -v, 0][i], 20 + [0, v, 0, -v][i], ink)
      }
    for (let i = 0; i < 17; i++) {
      line(17 + i * 0.6, 19 - i, 23 + i * 0.24, 21 - i, red)
      line(17 - i * 0.24, 19 + i, 23 - i * 0.6, 21 + i, ink)
    }
    oval(20, 20, 3, 3, ink)
    oval(20, 20, 1, 1, white)
  })
  return { scene, logo, wave, island, cloud, gull, compass }
})()
