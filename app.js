const $ = (q) => document.querySelector(q),
  $$ = (q) => [...document.querySelectorAll(q)]
const esc = (v) =>
  String(v ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
const fmt = (v) => esc(v).replace(/`([^`]+)`/g, '<code>$1</code>')
const icons = {
  speaker: 'M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14',
  silent: 'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
  flag: 'M5 22V4c5-6 9 5 15-1v12c-6 6-10-5-15 0',
  box: 'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 5l9 5',
  book: 'M12 6C9 3 5 3 2 4v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 2v14',
  check: 'M4 12l5 5L20 6',
  cloud: 'M5 18a4 4 0 0 1 0-8 7 7 0 0 1 14 0 4 4 0 0 1 0 8z',
  save: 'M6 18H5a4 4 0 0 1 0-8 7 7 0 0 1 14 0 4 4 0 0 1 0 8h-1M9 15l2 2 4-5',
  download: 'M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5',
  settings:
    'M9 3l1-1h4l1 3 2 1 3-.3 2 3.5-2 2v2l2 2-2 3.5-3-.3-2 1-1 2.6h-4l-1-3-2-1-3 .3-2-3.5 2-2v-2l-2-2L4 5.5l3 .5 2-1zM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
  monitor: 'M3 4h18v13H3zM12 17v4M8 21h8',
  undo: 'M9 4 3 10l6 6M3 10h11a7 7 0 0 1 7 7v2',
  redo: 'M15 4l6 6-6 6m6-6H10a7 7 0 0 0-7 7v2',
  history: 'M3 5v5h5M3 10a9 9 0 1 1 2 8M12 7v6l3 2',
  minus: 'M5 12h14',
  plus: 'M5 12h14M12 5v14',
  expand: 'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
  terminal: 'M4 5l7 7-7 7M13 19h7',
  trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7',
  down: 'M5 9l7 7 7-7',
  up: 'M5 15l7-7 7 7',
  enter: 'M20 5v10H4l6-6M4 15l6 6',
  branch: 'M6 3v12m0 6a3 3 0 1 1 0-6 3 3 0 1 1 0 6M18 3a3 3 0 1 1 0 6 3 3 0 1 1 0-6M18 9c0 7-10 4-10 7',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  play: 'M6 4l13 8-13 8z',
  close: 'M5 5l14 14M5 19 19 5',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  bulb: 'M9 18h6m-5 3h4M9 15c0-2-4-2-4-7a7 7 0 0 1 14 0c0 5-4 5-4 7z',
  file: 'M5 2h9l5 5v15H5zM14 2v6h5M8 12h8M8 16h6',
  code: 'M8 5l-5 7 5 7M16 5l5 7-5 7',
  edit: 'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',
  ok: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M8 12l3 3 5-6',
  folder: 'M3 5h7l2 3h9v12H3z',
  refresh: 'M20 4v6h-6M4 20v-6h6M20 10a8 8 0 0 0-15-2M4 14a8 8 0 0 0 15 2',
  pin: 'M12 22S4 14 4 9a8 8 0 0 1 16 0c0 5-8 13-8 13M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
}
function icon(k, n = 19) {
  return (
    '<svg aria-hidden="true" width="' +
    n +
    '" height="' +
    n +
    '" viewBox="0 0 24 24" fill="' +
    (k === 'play' ? 'currentColor' : 'none') +
    '" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    icons[k] +
    '"/></svg>'
  )
}
$$('[data-i]').forEach((el) => (el.outerHTML = icon(el.dataset.i)))
$('#logo').src = $('#favicon').href = Art.logo
$('#compass').src = Art.compass
$('#decor').innerHTML = [
  ['cloud', -4, 25, 132],
  ['cloud', 36, 5, 105],
  ['cloud', 92, 37, 148],
  ['cloud', 19, 87, 106],
  ['gull', 24, 23, 49],
  ['gull', 83, 14, 52],
  ['gull', 38, 73, 42],
]
  .map(
    ([k, x, y, w]) =>
      '<img alt="" class="' +
      k +
      '" src="' +
      Art[k] +
      '" style="left:' +
      x +
      '%;top:' +
      y +
      '%;width:' +
      w +
      'px">',
  )
  .join('')
document.body.style.setProperty('--waves', 'url(' + Art.wave + ')')
document.body.style.setProperty('--scene', 'url(' + Art.scene + ')')
const { tip, tree, ancestors, diff, union } = Git,
  { lessons, start } = Game
const key = 'tsugi.v1',
  defaults = () => ({
    version: 1,
    mission: start(),
    sandbox: start(-1),
    mode: 'mission',
    done: [],
    hidden: false,
    still: false,
    ghosts: true,
  })
let data = defaults(),
  lane,
  frames,
  frame,
  s,
  staged = false,
  remote = false,
  zoom = 1,
  dx = 0,
  dy = 0,
  toastTimer,
  historyN = 0,
  clearAt = 0,
  loadingError = ''
function decode(str) {
  if (str.length > 1500000) throw Error('存档过大')
  const d = JSON.parse(str)
  if (d.version !== 1 || !['sandbox', 'mission'].includes(d.mode) || !Array.isArray(d.done))
    throw Error('存档版本或格式错误')
  for (const k of ['mission', 'sandbox']) {
    const l = d[k]
    if (
      !Number.isInteger(l.id) ||
      (k === 'mission'
        ? !lessons[l.id] || l.kind !== lessons[l.id].kind
        : l.id !== -1 || !Object.hasOwn(Game.scenarios, l.kind)) ||
      !Array.isArray(l.events) ||
      l.events.length > 500 ||
      !Number.isInteger(l.cursor) ||
      l.cursor < 0 ||
      l.cursor > l.events.length ||
      l.events.some((c) => typeof c !== 'string' || c.length > 16384)
    )
      throw Error('无效的航海记录')
    Game.rebuild(l)
  }
  return {
    version: 1,
    mission: d.mission,
    sandbox: d.sandbox,
    mode: d.mode,
    done: d.done.filter((i) => Number.isInteger(i) && lessons[i]),
    hidden: !!d.hidden,
    still: !!d.still,
    ghosts: d.ghosts !== false,
  }
}
try {
  const str = localStorage.getItem(key)
  if (str) data = decode(str)
} catch (e) {
  loadingError = '无法加载本地存档，请检查浏览器存储。'
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(data))
    $('#saved').innerHTML = icon('save') + '已保存'
  } catch {
    $('#saved').textContent = '请导出存档'
  }
}
function toast(msg, type = '', time = 2650) {
  clearTimeout(toastTimer)
  $('#fx').innerHTML = '<div class="toast ' + type + '">' + esc(msg.slice(0, 136)) + '</div>'
  toastTimer = setTimeout(() => $('#fx').replaceChildren(), time)
}
function init() {
  lane = data[data.mode]
  frames = Game.rebuild(lane)
  staged = false
  remote = false
  clearAt = 0
  fit()
  render()
}
function fit() {
  zoom = 1
  dx = dy = 0
}
function transform() {
  $('#world').style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + zoom + ')'
  $('#scale').textContent = Math.round(zoom * 100) + '%'
}
function scale(factor, x = $('#sea').clientWidth / 2, y = $('#sea').clientHeight / 2) {
  const next = Math.min(2.8, Math.max(0.12, zoom * factor))
  dx = x - ((x - dx) * next) / zoom
  dy = y - ((y - dy) * next) / zoom
  zoom = next
  transform()
}
function graph(anim = false) {
  const origins = new Map(
    anim
      ? $$('.node').map((el) => [el.dataset.v, [parseFloat(el.style.left), parseFloat(el.style.top)]])
      : [],
  )
  const sea = $('#sea'),
    w = sea.clientWidth,
    h = sea.clientHeight,
    prev = frames[lane.cursor - 1]?.s
  const head = remote ? null : tip(s),
    refs = remote ? s.remotes.origin?.refs || {} : s.refs
  const all = new Set(),
    primary = new Set(),
    ghosts = new Set(),
    lost = new Set()
  function include(id) {
    for (const a of ancestors(s, id)) all.add(a)
  }
  Object.values(refs).forEach(include)
  if (!remote) {
    include(head)
    Object.values(s.tags).forEach(include)
    Object.values(s.tracking).forEach(include)
  }
  const trunk = [head, ...Object.values(refs), ...(!remote ? Object.values(s.tracking) : [])]
    .filter(Boolean)
    .sort((a, b) => s.objects[b].n - s.objects[a].n)
    .find((id) => {
      for (let p = id; p; p = s.objects[p].parents[0]) if (p === (refs.main || head)) return true
      return false
    })
  for (
    let p = trunk || refs.main || head || Object.values(refs)[0] || all.values().next().value;
    p;
    p = s.objects[p].parents[0]
  )
    primary.add(p)
  if (prev && data.ghosts) {
    const old = remote ? prev.remotes.origin?.refs.main : tip(prev)
    const gone = prev.remotes.origin?.refs.main,
      now = s.remotes.origin?.refs.main
    if (gone && now && !ancestors(s, now).has(gone))
      for (const id of ancestors(s, gone))
        if (!all.has(id)) {
          lost.add(id)
          ghosts.add(id)
          all.add(id)
        }
    if (!remote && !s.log[0]?.why.startsWith('switch'))
      for (const id of ancestors(s, old))
        if (!all.has(id)) {
          ghosts.add(id)
          all.add(id)
        }
  }
  if (!all.size) {
    transform()
    $('#world').innerHTML =
      '<div class="empty">' +
      (remote ? 'origin 暂无分支 · 试试 git push -u origin main' : '空白海域 · 创建第一个提交吧') +
      '</div>'
    return
  }
  const objs = [...all].map((id) => s.objects[id]).sort((a, b) => a.n - b.n)
  const pos = {},
    rows = [],
    ends = []
  let cols = 1
  for (const { id, parents } of objs) {
    const parent = pos[parents[0]]
    let row = primary.has(id) ? 0 : parent?.row || 1
    if (!primary.has(id) && (!parent || row === 0 || (ends[row] && ends[row] !== parents[0])))
      row = Math.max(1, rows.length)
    const col = parents.length ? 1 + Math.max(...parents.map((p) => pos[p].col)) : 0
    pos[id] = { row, col }
    rows[row] = true
    ends[row] = id
    cols = Math.max(cols, col + 1)
  }
  const nr = rows.length || 1,
    baseScale = Math.min(1.32, w / 900, h / 525)
  const z = Math.max(0.46, Math.min(baseScale, (w - 36) / (cols * 172), (h - 78) / (nr * 212)))
  const W = Math.max(w, cols * 172 * z + 36),
    H = Math.max(h, nr * 212 * z + 78)
  const split = nr === 2 && cols === 4 && objs.length === 5 && pos[refs.main]?.col === 2
  for (const o of objs) {
    const p = pos[o.id],
      solo = nr === 1
    p.x = W * (0.112 + (0.776 * p.col) / Math.max(1, cols - 1))
    if (cols === 1) p.x = W * 0.5
    if (cols === 2) p.x = W * (0.27 + 0.46 * p.col)
    if (cols === 3) p.x = W * (0.17 + 0.33 * p.col)
    p.y = solo ? H * 0.49 : 68 + 104 * z + ((H - 136 - 204 * z) * p.row) / (nr - 1)
    if (
      nr === 2 &&
      p.col < 2 &&
      !p.row &&
      !ghosts.has(o.id) &&
      !objs.some((a) => pos[a.id].row && pos[a.id].col <= p.col)
    )
      p.y = H * 0.48
    if (split) {
      p.x = W * (p.row ? [0, 0, 0.588, 0.854] : [0.113, 0.347, 0.717])[p.col]
      p.y = H * (p.row ? 0.7 : p.col === 2 ? 0.3 : 0.48)
    }
    if (nr === 2 && !split && o.parents.length === 2) p.y = H * 0.48
    if (nr === 2 && o.parents.length === 2 && objs.some((a) => pos[a.id].row && pos[a.id].col === p.col))
      p.y = H * 0.33
    p.x -= Math.max(0, W - w)
    p.y -= Math.max(0, H - h) / 2
  }
  let routes = '',
    nodes = ''
  const link = (a, b, color, newEdge) => {
    const x = (a.x + b.x) / 2,
      y = a.y + 22 * z,
      Y = b.y + 22 * z
    const d = 'M' + a.x + ' ' + y + ' C' + x + ' ' + y + ' ' + x + ' ' + Y + ' ' + b.x + ' ' + Y
    return (
      '<path d="' +
      d +
      '" stroke="#f2ffff" stroke-opacity=".82" stroke-width="' +
      8 * z +
      '"/><path class="' +
      (newEdge ? 'route draw' : 'route') +
      '" d="' +
      d +
      '" stroke="' +
      color +
      '" stroke-width="' +
      4 * z +
      '"/>'
    )
  }
  for (const o of objs) {
    const p = pos[o.id],
      id = o.id,
      isHead = id === head,
      ghost = ghosts.has(id),
      isNew = anim && !prev?.objects[id]
    const names = Object.keys(refs).filter((k) => refs[k] === id)
    if (!remote) {
      for (const k in s.tracking)
        if (s.tracking[k] === id && s.refs[k.slice(k.indexOf('/') + 1)] !== id) names.push(k)
      for (const k in s.tags) if (s.tags[k] === id) names.push('#' + k)
    }
    for (const parent of o.parents) {
      const color = lost.has(id)
        ? '#e34932'
        : ghost
          ? '#8e9ba7'
          : p.row || pos[parent].row
            ? ['#8058cb', '#dc7945', '#df5080', '#4575be'][(Math.max(p.row, pos[parent].row) - 1) % 4]
            : '#087f82'
      routes += link(pos[parent], p, color, isNew)
    }
    const art =
      o.n === 1
        ? 'palm'
        : o.n === 2
          ? 'forest'
          : o.msg.includes('点亮') || o.parents.length === 2
            ? 'tower'
            : o.msg.includes('扬帆')
              ? 'cabin'
              : o.msg.includes('建造')
                ? 'tent'
                : ['mill', 'cabin', 'tent', 'forest'][o.n % 4]
    const tags =
      (isHead ? '<span class="head">HEAD</span>' : '') +
      names
        .slice(0, 2)
        .map(
          (k) =>
            '<span class="' +
            (k === 'main' ? 'main' : k.startsWith('#') ? 'tag' : k.includes('/') ? 'track' : '') +
            '">' +
            icon(remote ? 'cloud' : 'branch', 15) +
            esc(k) +
            '</span>',
        )
        .join('') +
      (names.length > 2 ? '<span>+' + (names.length - 2) + '</span>' : '')
    nodes +=
      '<button class="node ' +
      (isHead ? 'current ' : '') +
      (isNew ? 'new ' : '') +
      (ghost ? 'ghost ' : '') +
      (lost.has(id) ? 'lost ' : '') +
      (art !== 'tower' ? 'low ' : '') +
      (anim && isHead ? 'pulse' : '') +
      '" data-act="node" data-v="' +
      id +
      '" title="' +
      esc(o.msg + ' · ' + id) +
      '" style="left:' +
      p.x +
      'px;top:' +
      p.y +
      'px;scale:' +
      z +
      ';transform-origin:0 0">' +
      '<img class="land" src="' +
      Art.island(art) +
      '" alt="">' +
      (tags ? '<div class="refs">' + tags + '</div>' : '') +
      '<b class="hash">' +
      id +
      '</b>' +
      (o.from
        ? '<del class="old">' + o.from + '</del>'
        : lost.has(id)
          ? '<span class="old">强推丢失</span>'
          : ghost
            ? '<span class="old">旧提交</span>'
            : '') +
      '</button>'
  }
  const boat = split
    ? '<img class="boat" src="' + Art.logo + '" alt="" style="left:48%;top:28%;width:' + 56 * z + 'px">'
    : ''
  $('#world').innerHTML =
    '<svg class="routes" width="' + w + '" height="' + h + '">' + routes + '</svg>' + boat + nodes
  if (anim && !data.still && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (const el of $$('.node')) {
      const [x, y] = origins.get(el.dataset.v) || []
      if (Number.isFinite(x))
        el.animate(
          [
            { left: x + 'px', top: y + 'px' },
            { left: el.style.left, top: el.style.top },
          ],
          { duration: 440, easing: 'ease-out' },
        )
    }
  }
  if (W > w + 1 || H > h + 1) {
    const ratio = Math.min(w / W, h / H)
    if (zoom === 1 && dx === 0 && dy === 0) {
      zoom = Math.max(0.32, ratio)
      dx = ratio < 0.32 ? 0 : (w - W * ratio) / 2 + (W - w) * ratio
      dy = (h - h * zoom) / 2
    }
  }
  transform()
}
const btn = (act, label, k = '', cls = '', v = '') =>
  '<button data-act="' +
  act +
  '" class="' +
  cls +
  '" data-v="' +
  esc(v) +
  '">' +
  (k ? icon(k, 17) : '') +
  label +
  '</button>'
const selected = (a, on) => $('[data-act="' + a + '"]').classList.toggle('active', on)
const lessonNo = (i) => String(i + 1).padStart(2, '0')
function mission() {
  const l = lessons[lane.id],
    done = l && frame.step === l.steps.length,
    step = l?.steps[frame.step]?.[0]
  $('#mission').innerHTML =
    '<div class="hero"><div class="row"><span class="chip">' +
    icon(l ? 'flag' : 'box', 16) +
    (l ? '第 ' + lessonNo(lane.id) + ' 关' : '沙盒') +
    '</span>' +
    btn(l ? 'levels' : 'scenarios', l ? '选择关卡' : '切换场景', 'grid') +
    '</div></div><div class="info">' +
    (l
      ? done
        ? '<h1>✓ ' +
          l.title +
          ' · 完成</h1><p>' +
          fmt(l.why) +
          '</p><div class="actions">' +
          btn('next', lane.id === lessons.length - 1 ? '进入沙盒' : '下一关', 'arrow', 'primary') +
          btn('restart', '再试一次', 'refresh') +
          '</div>'
        : '<h1>' +
          l.title +
          '</h1><p>' +
          fmt(l.goal) +
          '</p><div class="meta"><strong>推荐命令' +
          (l.steps.length > 1 ? ' · ' + (frame.step + 1) + ' / ' + l.steps.length : '') +
          '</strong>' +
          btn('hint', '查看提示', 'bulb') +
          '</div><div class="action">' +
          btn('fill', esc(step), '', 'example', step) +
          btn('run', '执行', 'play', 'primary', step) +
          '</div>'
      : '<h1>' +
        Game.scenarios[lane.kind] +
        '</h1><p>在终端自由实验，或让船员向远端提交，再试试 fetch、pull 和 push。</p><div class="actions">' +
        btn('crew', '船员提交', 'cloud', 'primary') +
        btn('manual', '命令图鉴', 'book') +
        btn('restart', '重置', 'refresh') +
        '</div>') +
    '</div>'
}
function repo() {
  const t = tree(s),
    u = union(s.index, s.work, t),
    changes = Git.status(s),
    num = diff(t, s.index).length
  const list = staged
    ? diff(t, s.index)
    : u.filter((k) => Object.hasOwn(s.work, k) || Object.hasOwn(s.index, k))
  $('#repo').innerHTML =
    '<div class="tabbar">' +
    btn(
      'work',
      '工作区 <span class="count">' + Object.keys(s.work).length + '</span>',
      '',
      staged ? '' : 'active',
    ) +
    btn('index', '暂存区 <span class="count">' + num + '</span>', '', staged ? 'active' : '') +
    '<div class="grow"></div><button data-act="new" title="新建文件" aria-label="新建文件">' +
    icon('plus') +
    '</button></div><div class="files">' +
    (list
      .map((k) => {
        const change = changes.find((c) => c.slice(3) === k),
          color = k.endsWith('md') ? '#368bd5' : k.endsWith('json') ? '#d89825' : '#7892a5'
        return btn(
          'file',
          '<b style="color:' +
            color +
            '">' +
            icon(k.endsWith('json') ? 'code' : 'file', 18) +
            '</b><span>' +
            esc(k) +
            '</span><small>' +
            esc(change?.slice(0, 2).trim()) +
            '</small>' +
            icon(staged ? 'undo' : 'edit', 15),
          '',
          'file',
          k,
        )
      })
      .join('') || '<div class="empty">' + (staged ? '没有已暂存的更改' : '点击 + 新建文件') + '</div>') +
    '</div><div class="footer row">' +
    icon(changes.length ? 'file' : 'ok', 16) +
    (changes.length ? changes.length + ' 个文件变动 · ' + num + ' 个已暂存' : '工作区干净') +
    '<div class="grow"></div>' +
    (changes.length
      ? btn('stageall', '全部暂存')
      : btn('refs', '分支 ' + Object.keys(s.refs).length, 'branch')) +
    '</div>'
}
function term() {
  $('#terminal').classList.toggle('hidden', data.hidden)
  $('#collapse').innerHTML = icon(data.hidden ? 'up' : 'down')
  $('#where').innerHTML = icon('branch', 15) + esc(s.head || 'detached · ' + tip(s))
  const output = $('#output')
  const lines =
    clearAt === 0
      ? [
          '<div><span class="ok">欢迎来到 tsugi！</span> <span class="dim">输入 git help 查看可用命令。</span></div>',
          '<div class="dim">点击岛屿查看提交详情，或执行右侧推荐命令。</div>',
        ]
      : []
  for (let i = Math.max(clearAt, lane.cursor - 60); i < lane.cursor; i++) {
    const f = frames[i + 1]
    lines.push(
      '<div class="command"><span class="ok">❯ </span>' +
        esc(lane.events[i] === '@crew' ? '船员提交' : lane.events[i]) +
        '</div><div class="' +
        (f.error ? 'error' : f.warn ? 'warn' : 'dim') +
        '">' +
        esc(f.out.slice(0, 16000)) +
        '</div>',
    )
  }
  output.innerHTML = lines.join('')
  output.scrollTop = output.scrollHeight
  historyN = lane.cursor
}
function render(anim = false) {
  frame = frames[lane.cursor]
  s = frame.s
  document.body.classList.toggle('still', data.still)
  selected('local', !remote)
  selected('remote', remote)
  selected('missions', lane.id !== -1)
  selected('sandbox', lane.id === -1)
  $('[data-act=undo]').disabled = !lane.cursor
  $('[data-act=redo]').disabled = lane.cursor === lane.events.length
  $('#ping').classList.toggle(
    'on',
    Object.keys(s.remotes.origin?.refs || {}).some(
      (k) => s.remotes.origin.refs[k] !== s.tracking['origin/' + k],
    ),
  )
  mission()
  repo()
  term()
  graph(anim)
  save()
}
function run(cmd) {
  cmd = cmd.trim()
  if (!cmd) return
  if (cmd === 'clear') {
    Sound.cue('close')
    clearAt = lane.cursor
    term()
    $('#output').replaceChildren()
    return
  }
  if (cmd === 'help') {
    Sound.cue('open')
    manual()
    return
  }
  if (lane.cursor >= 500 || cmd.length > 16384 || JSON.stringify(data).length + cmd.length > 1430000) {
    Sound.cue('error')
    toast('达到航程容量，请导出存档后重开场景。', 'bad')
    return
  }
  let next
  try {
    next = Game.advance(lane, frame, cmd)
  } catch (e) {
    Sound.cue('error')
    toast(e.message, 'bad')
    return
  }
  if (next.plan) {
    Sound.cue('open')
    modal(
      '交互式变基',
      '<p>每行对应一次提交，可以调整顺序。保留用 pick，改说明用 reword，丢弃用 drop。squash 会与上一条合并，fixup 同时丢弃本条说明。</p><form id="todo"><textarea aria-label="变基计划">' +
        esc(next.plan) +
        '</textarea><button class="primary" type="submit">执行变基计划</button></form>',
    )
    $('#todo').onsubmit = (e) => {
      e.preventDefault()
      const todo = $('#todo textarea').value
      dialog.close()
      run(cmd + ' --todo ' + quote(todo))
    }
    return
  }
  const old = frame
  lane.events.splice(lane.cursor, Infinity, cmd)
  frames.splice(++lane.cursor, Infinity, next)
  const complete = next.step !== old.step && next.step === lessons[lane.id]?.steps.length
  Sound.command(cmd, next, complete)
  if (complete && !data.done.includes(lane.id)) data.done.push(lane.id)
  if (cmd === '@crew' || next.out.includes('强推覆盖')) remote = true
  else if (!/^git (push|remote|fetch)/.test(cmd)) remote = false
  fit()
  render(true)
  const changes = diff(old.s.index, s.index).length + diff(old.s.work, s.work).length
  if ((changes || next.step !== old.step) && !matchMedia('(prefers-reduced-motion: reduce)').matches)
    $('#repo').animate?.(
      [{ boxShadow: 'inset 0 0 0 3px #10ad86' }, { boxShadow: 'inset 0 0 0 3px transparent' }],
      { duration: data.still ? 0 : 850 },
    )
  if (complete && !data.still && !matchMedia('(prefers-reduced-motion: reduce)').matches) celebrate()
  if (next.error) {
    sea.classList.remove('reject')
    void sea.offsetWidth
    sea.classList.add('reject')
  }
  if (
    !next.error &&
    /^(git (push|fetch|pull)|@crew)/.test(cmd) &&
    !data.still &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    const ship = document.createElement('img')
    ship.src = Art.logo
    ship.className = 'dispatch'
    ship.alt = ''
    sea.append(ship)
    ship.animate(
      [
        { left: '11%', top: '12%', opacity: 0 },
        { opacity: 1, offset: 0.18 },
        { left: '45%', top: '40%', opacity: 1, offset: 0.55 },
        { left: '76%', top: '60%', opacity: 0 },
      ],
      { duration: 1200, direction: cmd.startsWith('git push') ? 'reverse' : 'normal' },
    ).onfinish = () => ship.remove()
  }
  toast(
    (complete ? '✓  ' : '') + next.out,
    next.error ? 'bad' : next.warn ? 'warn' : '',
    next.error || next.warn ? 4000 : 2300,
  )
}
function celebrate() {
  for (let i = 0; i < 36; i++) {
    const el = document.createElement('b')
    el.style.cssText =
      'position:absolute;width:7px;height:10px;background:' +
      ['#fff1a6', '#e7563c', '#0f947a', '#8265d3', '#fff'][i % 5]
    $('#sea').append(el)
    el.animate(
      [
        { transform: 'translateY(60px)' },
        {
          transform:
            'translate(' +
            (Math.random() - 0.5) * 640 +
            'px,' +
            (-40 - Math.random() * 250) +
            'px) rotate(270deg)',
          offset: 0.6,
        },
        { transform: 'translate(' + (Math.random() - 0.5) * 780 + 'px,250px) rotate(450deg)', opacity: 0 },
      ],
      { duration: 1200 + Math.random() * 900, easing: 'ease-out' },
    ).onfinish = () => el.remove()
  }
}
const dialog = $('#dialog')
function modal(title, content) {
  dialog.innerHTML =
    '<div class="dialogtitle row"><h2>' +
    esc(title) +
    '</h2><div class="grow"></div><button data-act="close" aria-label="关闭">' +
    icon('close') +
    '</button></div><div class="content">' +
    content +
    '</div>'
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
}
function levels() {
  modal(
    '选择关卡 · ' + new Set(data.done).size + ' / ' + lessons.length,
    lessons
      .map((l, i) =>
        btn(
          'level',
          '<strong>' +
            lessonNo(i) +
            '</strong><span>' +
            l.title +
            '<small>' +
            esc(l.steps.at(-1)[0]) +
            '</small></span>' +
            icon(data.done.includes(i) ? 'ok' : 'arrow'),
          '',
          'list ' + (i === lane.id ? 'active' : ''),
          i,
        ),
      )
      .join(''),
  )
}
const help = {
  merge: [
    '合并到当前分支。分叉时产生双亲提交。',
    'merge feature',
    'merge --no-ff feature',
    'merge --ff-only feature',
    'merge --abort',
  ],
  rebase: [
    '把当前分支独有的提交移到新起点，逐个重写。',
    'rebase main',
    'rebase -i HEAD~2',
    'rebase --onto main feature',
    'rebase --continue',
    'rebase --abort',
  ],
  reset: [
    '移动 HEAD 所指分支。soft 保留索引，mixed 重置索引，hard 还会覆盖已跟踪文件。',
    'reset --soft HEAD~1',
    'reset --mixed HEAD~1',
    'reset --hard HEAD~1',
    'reset HEAD -- map.json',
  ],
  pull: [
    '先 fetch，再合并或变基。省略策略时本游戏默认 merge。',
    'pull --rebase',
    'pull --no-rebase origin main',
    'pull --ff-only',
  ],
  push: [
    '把本地分支更新到模拟远端。强推可能丢失他人提交。',
    'push -u origin main',
    'push origin feature',
    'push --force-with-lease',
    'push origin --delete feature',
  ],
  fetch: ['更新本地的远端跟踪引用，工作区不变。', 'fetch origin', 'fetch --all --prune'],
  add: ['把工作区的当前内容放入暂存区。', 'add .', 'add -u', 'add README.md'],
  commit: [
    '把索引保存为新快照。amend 会替换最近一次提交。',
    'commit -m "启航"',
    'commit --amend -m "改名"',
    'commit -am "更新"',
  ],
  branch: [
    '查看、创建、改名或删除分支指针。',
    'branch -av',
    'branch dock',
    'branch -d dock',
    'branch -m port',
  ],
  switch: ['切换分支或分离 HEAD。', 'switch main', 'switch -c dock', 'switch --detach HEAD~1', 'switch -'],
  checkout: ['切换分支，或把指定版本的文件取回。', 'checkout -b dock', 'checkout main -- README.md'],
  restore: [
    '还原工作区，或只取消暂存。',
    'restore --staged .',
    'restore README.md',
    'restore --theirs map.json',
  ],
  revert: ['新建一个反向提交。', 'revert HEAD'],
  'cherry-pick': ['复制某次提交的补丁。', 'cherry-pick feature~1'],
  stash: ['临时存放改动，需要时可取回。', 'stash push -u', 'stash list', 'stash pop'],
  status: ['短格式的两列分别表示索引和工作区变化。', 'status', 'status -s'],
  diff: ['比较工作区和索引，或索引和 HEAD。', 'diff', 'diff --staged', 'diff main feature'],
  log: ['查看可达的提交。', 'log --oneline --all', 'log --first-parent -5'],
  show: ['查看某一提交及相对于第一父提交的变更。', 'show HEAD', 'show HEAD^2'],
  reflog: ['查询本地 HEAD 的历史位置。', 'reflog'],
  tag: ['给提交命名。', 'tag v1', 'tag -d v1'],
  remote: ['管理虚拟远端，地址不会发出请求。', 'remote -v', 'remote add backup sim://port'],
  init: ['重新初始化当前仓库。想从零开始可在沙盒切换到空白仓库。', 'init -b main'],
  clone: ['从沙盒的「等待克隆」场景开始。', 'clone origin'],
  rm: ['删除文件并暂存，cached 仅从索引移除。', 'rm --cached README.md'],
  mv: ['移动文件并更新索引。', 'mv README.md guide.md'],
  clean: ['清理未跟踪文件。', 'clean -n', 'clean -fd'],
  config: ['读写模拟仓库设置。', 'config pull.rebase true', 'config --list'],
  'merge-base': ['查询共同祖先。', 'merge-base main feature'],
  'rev-parse': ['把引用解析成哈希。', 'rev-parse HEAD~1'],
  'ls-files': ['列出暂存区里的全部文件。', 'ls-files'],
  'cat-file': ['查看提交信息。', 'cat-file -p HEAD'],
  files: [
    '文件操作仅在内存仓库里执行。',
    'ls',
    'touch log.txt',
    'echo sea > log.txt',
    'echo wind >> log.txt',
    'cat log.txt',
    'write log.txt "新内容"',
    'cp map.json map2.json',
    'mv map.json chart.json',
    'rm log.txt',
  ],
}
function manual() {
  modal(
    '命令图鉴',
    '<input id="search" placeholder="搜索命令或中文说明" aria-label="搜索命令"><p>点开命令查看用法。选择示例会填入终端，按 Enter 执行。所有操作只影响模拟仓库。</p>' +
      Object.entries(help)
        .map(
          ([op, [desc, ...examples]]) =>
            '<details><summary><code>' +
            esc(op === 'files' ? '文件操作' : op) +
            '</code></summary><p>' +
            desc +
            '</p>' +
            examples
              .map((ex) => {
                let c = op === 'files' ? ex : 'git ' + ex
                return btn(
                  'fill',
                  '<span><code>' + esc(c) + '</code></span>' + icon('enter', 15),
                  '',
                  'list',
                  c,
                )
              })
              .join('') +
            (Git.flags[op] ? '<p>可用参数 <code>' + esc(Git.flags[op]) + '</code></p>' : '') +
            '</details>',
        )
        .join(''),
  )
  $('#search').oninput = (e) =>
    $$('details').forEach(
      (el) => (el.hidden = !el.textContent.toLowerCase().includes(e.target.value.toLowerCase())),
    )
  $('#search').focus()
}
function nodeInfo(id) {
  const obj = s.objects[id],
    p = obj.parents,
    localObj = { ...obj, remoteOnly: false }
  modal(
    obj.msg,
    '<p><code>' +
      id +
      '</code>　' +
      esc(
        [
          ...Object.keys(s.refs).filter((k) => s.refs[k] === id),
          ...Object.keys(s.tracking).filter((k) => s.tracking[k] === id),
          ...Object.keys(s.tags).filter((k) => s.tags[k] === id),
        ].join(' · '),
      ) +
      '</p><div class="actions">父提交 ' +
      (p.map((k) => btn('node', k, 'branch', '', k)).join('') || '无') +
      '</div>' +
      (obj.from ? '<p>改写自 ' + btn('node', obj.from, 'history', 'neutral', obj.from) + '</p>' : '') +
      '<p>文件快照</p>' +
      Object.entries(obj.tree)
        .map(([k, v]) => '<details><summary>' + esc(k) + '</summary><pre>' + esc(v) + '</pre></details>')
        .join('') +
      '<p>相对第一父节点的变化</p><pre>' +
      esc(Git.exec({ ...s, objects: { ...s.objects, [id]: localObj } }, 'git show ' + id).out) +
      '</pre><div class="actions">' +
      (obj.remoteOnly
        ? btn('fill', '先抓取远端提交', 'cloud', 'primary', 'git fetch origin')
        : btn('fill', '切到这里', 'pin', 'primary', 'git switch --detach ' + id) +
          btn('fill', '拣选提交', 'plus', '', 'git cherry-pick ' + id) +
          btn('fill', '撤销提交', 'undo', '', 'git revert ' + id)) +
      '</div>',
  )
}
function editor(k) {
  const conflict = s.pending?.unmerged.includes(k)
  modal(
    k || '新建文件',
    '<form id="editor">' +
      (!k ? '<input id="filename" required placeholder="文件名，例如 log.txt" maxlength="150">' : '') +
      (conflict
        ? '<p>选择一侧或在下方手动解决冲突，保存后记得暂存。</p><div class="actions">' +
          btn('side', '使用 ours', '', '', 'ours') +
          btn('side', '使用 theirs', '', '', 'theirs') +
          '</div>'
        : '') +
      '<textarea id="contents" aria-label="文件内容" spellcheck="false" maxlength="8000">' +
      esc(staged && k ? s.index[k] : s.work[k]) +
      '</textarea>' +
      (k
        ? '<details><summary>对比 HEAD / 暂存区 / 工作区</summary>' +
          [tree(s), s.index, s.work].map((t) => '<pre>' + esc(t[k] ?? '（不存在）') + '</pre>').join('') +
          '</details>'
        : '') +
      '<p class="actions"><button type="submit" class="primary">保存到工作区</button>' +
      (k
        ? btn(
            'run',
            staged ? '取消暂存' : '暂存当前文件',
            'branch',
            '',
            staged ? 'git restore --staged -- ' + quote(k) : 'git add -- ' + quote(k),
          ) + btn('run', '删除', 'trash', '', 'rm ' + quote(k))
        : '') +
      '</p></form>',
  )
  $('#editor').onsubmit = (e) => {
    e.preventDefault()
    const f = k || $('#filename').value.trim()
    dialog.close()
    run('write ' + quote(f) + ' ' + quote($('#contents').value))
  }
  $$('#editor [data-act]').forEach((b) => (b.type = 'button'))
  $$('#editor [data-act=side]').forEach(
    (b) => (b.onclick = () => ($('#contents').value = s.pending[b.dataset.v][k] ?? '')),
  )
}
function quote(v) {
  return '"' + v.replaceAll('\\', '\\\\').replaceAll('"', '\\"') + '"'
}
function jump(i) {
  if (i < 0 || i > lane.events.length) return
  Sound.cue(i < lane.cursor ? 'undo' : 'redo')
  lane.cursor = i
  clearAt = 0
  fit()
  render(true)
  toast('时间线 · ' + i + ' / ' + lane.events.length + '　' + (tip(s) || '空仓库'))
}
function switchTo(mode, newLane) {
  Sound.cue('sail')
  if (newLane) data[mode] = newLane
  data.mode = mode
  $('#cmd').value = ''
  $('#fx').replaceChildren()
  init()
}
function saveMenu() {
  modal(
    '航海存档',
    '<p>自动保存在这个浏览器里。导出文件包括关卡进度、沙盒、文件内容和命令历史，分享前请检查是否含有隐私信息。</p><div class="actions">' +
      btn('export', '导出 JSON', 'download', 'primary') +
      btn('import', '导入存档', 'folder') +
      '</div><p>导入成功后将替换当前两种模式的存档。</p>',
  )
}
function updateSpeaker() {
  const muted = Sound.prefs.muted
  const button = $('#mute')
  button.innerHTML = icon(muted ? 'silent' : 'speaker')
  button.title = muted ? '开启声音' : '静音 · 在设置中调整音量'
  button.setAttribute('aria-pressed', String(muted))
  if ($('#sound-toggle')) $('#sound-toggle').textContent = muted ? '开启声音' : '全部静音'
}
updateSpeaker()
function mixer() {
  const rows = [
    ['music', '背景音乐'],
    ['fx', '操作音效'],
    ['sea', '海浪声'],
  ]
  return (
    '<section class="mixer"><div class="row"><h3>声音</h3><div class="grow"></div><button id="sound-toggle" data-act="mute"></button></div>' +
    rows
      .map(
        ([k, label]) =>
          '<label><span>' +
          label +
          '</span><input type="range" min="0" max="100" aria-label="' +
          label +
          '" data-volume="' +
          k +
          '" value="' +
          Sound.prefs[k] +
          '"><output>' +
          Sound.prefs[k] +
          '%</output></label>',
      )
      .join('') +
    '<div class="mix-note">' +
    (Sound.unavailable ? '此浏览器暂时无法播放音频。' : '原创配乐《顺风航线》 · 调整音量会解除静音') +
    '</div></section>'
  )
}
function settings() {
  modal(
    '设置',
    mixer() +
      '<div class="actions">' +
      btn('motion', data.still ? '开启动画' : '关闭动画', 'play') +
      btn('ghosts', data.ghosts ? '隐藏旧提交' : '显示旧提交', 'history') +
      btn('toggle', data.hidden ? '展开终端' : '收起终端', 'terminal') +
      '</div><p>拖动海图平移，滚轮缩放。点击百分比复位。Ctrl + Z 撤销，Ctrl + Y 重做。终端中按 ↑ ↓ 浏览历史，Tab 补全命令。</p><div class="actions">' +
      btn('restart', '重新开始当前场景', 'refresh') +
      btn('about', '关于 tsugi', 'book') +
      '</div>',
  )
  updateSpeaker()
  $$('.mixer input').forEach((input) => {
    input.oninput = () => {
      Sound.set(input.dataset.volume, input.valueAsNumber)
      if (Sound.prefs.muted) Sound.set('muted', false)
      input.nextElementSibling.textContent = input.value + '%'
      updateSpeaker()
    }
    if (input.dataset.volume === 'fx') input.onchange = () => Sound.cue('commit')
  })
}
function refsInfo() {
  modal(
    '分支与远端',
    Object.entries({ ...s.refs, ...s.tracking, ...s.tags })
      .map(([k, id]) =>
        btn(
          'node',
          '<span>' + esc(k) + (k === s.head ? ' ← HEAD' : '') + '</span><code>' + id + '</code>',
          'branch',
          'list',
          id,
        ),
      )
      .join('') +
      '<p>模拟远端的实际位置</p>' +
      Object.entries(s.remotes)
        .map(([name, r]) =>
          Object.entries(r.refs)
            .map(([k, id]) =>
              btn(
                'node',
                '<span>' + esc(name + '/' + k) + '</span><code>' + id + '</code>',
                'cloud',
                'list',
                id,
              ),
            )
            .join(''),
        )
        .join(''),
  )
}
const cmdInput = $('#cmd')
function action(a, v) {
  if (a === 'mute') {
    Sound.set('muted', !Sound.prefs.muted)
    updateSpeaker()
    Sound.cue('open')
    if (!dialog.open)
      toast(
        Sound.unavailable ? '此浏览器暂时无法播放音频。' : Sound.prefs.muted ? '已静音' : '声音已开启',
        '',
        1000,
      )
    return
  }
  if (a === 'side') return
  if (
    ![
      'run',
      'crew',
      'undo',
      'redo',
      'jump',
      'stageall',
      'level',
      'next',
      'scenario',
      'confirm',
      'sandbox',
      'missions',
      'scenarios',
      'levels',
    ].includes(a)
  ) {
    const sounds = {
      node: 'inspect',
      file: 'file',
      new: 'file',
      close: 'close',
      remote: 'switch',
      local: 'switch',
      settings: 'open',
      manual: 'open',
      timeline: 'open',
    }
    Sound.cue(sounds[a] || 'tap')
  }
  if (dialog.open) dialog.close()
  switch (a) {
    case 'about':
      modal(
        'tsugi · Git 岛屿冒险',
        '<p>一座岛代表一次提交，航线从父节点延伸到新提交。深色 HEAD 指示你的当前位置。点击岛屿查看快照，分叉后尝试不同的合并策略。</p><p>这是一个离线教学模拟器，使用简化的七位哈希、按文件合并和虚拟远端，不会访问真实仓库。沙盒和关卡分别自动保存。</p><a target="_blank" rel="noopener" href="https://github.com/ch1ld/tsugi">GitHub · MIT License</a>',
      )
      break
    case 'missions':
      if (lane.id >= 0) levels()
      else switchTo('mission')
      break
    case 'sandbox':
      if (lane.id === -1) action('scenarios')
      else switchTo('sandbox')
      break
    case 'levels':
      Sound.cue('open')
      levels()
      break
    case 'level':
      if (+v !== lane.id) switchTo('mission', start(+v))
      break
    case 'next':
      if (lessons[lane.id + 1]) switchTo('mission', start(lane.id + 1))
      else switchTo('sandbox')
      break
    case 'scenarios':
      Sound.cue('open')
      modal(
        '沙盒场景',
        '<p>选择后将重开沙盒，关卡进度将保留。</p>' +
          Object.entries(Game.scenarios)
            .map(([k, label]) =>
              btn('scenario', '<span>' + label + '</span>' + icon('arrow'), 'box', 'list', k),
            )
            .join(''),
      )
      break
    case 'scenario':
      switchTo('sandbox', start(-1, v))
      break
    case 'restart':
      modal(
        '重开当前场景',
        '<p>本场命令记录会被清空。已完成的关卡标记会保留。</p>' +
          btn('confirm', '重新开始', 'refresh', 'primary'),
      )
      break
    case 'confirm':
      switchTo(data.mode, start(lane.id, lane.kind))
      break
    case 'manual':
      manual()
      break
    case 'hint':
      modal(
        '航行提示',
        '<p>' +
          fmt(lessons[lane.id].why) +
          '</p><div class="actions">' +
          btn('manual', '命令图鉴', 'book') +
          btn('restart', '重开本关', 'refresh') +
          '</div>',
      )
      break
    case 'crew':
      run('@crew')
      break
    case 'fill':
      document.body.classList.remove('full')
      data.hidden = false
      term()
      save()
      cmdInput.value = v
      cmdInput.focus()
      cmdInput.scrollIntoView({ block: 'nearest' })
      break
    case 'run':
      run(v)
      break
    case 'node':
      nodeInfo(v)
      break
    case 'refs':
      refsInfo()
      break
    case 'work':
    case 'index':
      staged = a === 'index'
      repo()
      break
    case 'file':
    case 'new':
      editor(v || '')
      break
    case 'stageall':
      run('git add -A')
      break
    case 'undo':
    case 'redo':
      jump(lane.cursor + (a === 'undo' ? -1 : 1))
      break
    case 'timeline':
      modal(
        '时光回溯',
        '<p>选择任意一步回看。此时执行新命令，会从这里继续并替换后续记录。</p>' +
          ['初始状态', ...lane.events]
            .map((c, i) =>
              btn(
                'jump',
                '<strong>' +
                  lessonNo(i) +
                  '</strong><span><code>' +
                  esc(c) +
                  '</code></span>' +
                  (lane.cursor === i ? icon('pin') : ''),
                '',
                'list ' + (lane.cursor === i ? 'active' : ''),
                i,
              ),
            )
            .reverse()
            .join(''),
      )
      break
    case 'jump':
      jump(+v)
      break
    case 'local':
    case 'remote':
      remote = a === 'remote'
      fit()
      render()
      toast(remote ? '远端 origin · 实际分支位置' : '本地 · HEAD 与分支', '', 1200)
      break
    case 'minus':
      scale(1 / 1.18)
      break
    case 'plus':
      scale(1.18)
      break
    case 'fit':
      fit()
      transform()
      graph()
      break
    case 'fullscreen':
      document.body.classList.toggle('full')
      break
    case 'clear':
      run('clear')
      break
    case 'toggle':
      data.hidden = !data.hidden
      term()
      save()
      break
    case 'settings':
      settings()
      break
    case 'ghosts':
      data.ghosts = !data.ghosts
      fit()
      render()
      settings()
      break
    case 'motion':
      data.still = !data.still
      render()
      settings()
      break
    case 'save':
      saveMenu()
      break
    case 'export': {
      const link = document.createElement('a')
      link.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }))
      link.download = 'tsugi-' + new Date().toISOString().slice(0, 10) + '.json'
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 1500)
      break
    }
    case 'import':
      $('#import').click()
      break
  }
}
$('#import').onchange = async (e) => {
  const file = e.target.files[0]
  e.target.value = ''
  if (!file) return
  try {
    if (file.size > 6000000) throw Error('存档过大')
    const d = decode(await file.text())
    data = d
    init()
    toast('存档已恢复')
  } catch (err) {
    toast('导入失败 · ' + err.message, 'bad')
  }
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]')
  if (b && !b.disabled) action(b.dataset.act, b.dataset.v)
  if (e.target === dialog) {
    const r = dialog.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close()
  }
})
$('#prompt').onsubmit = (e) => {
  e.preventDefault()
  run(cmdInput.value)
  cmdInput.value = ''
}
cmdInput.onkeydown = (e) => {
  if (e.isComposing) return
  if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
    e.preventDefault()
    historyN = Math.max(0, Math.min(lane.cursor, historyN + (e.key === 'ArrowUp' ? -1 : 1)))
    cmdInput.value = historyN === lane.cursor ? '' : lane.events[historyN]
  }
  if (e.key === 'Tab' && cmdInput.value) {
    const a = cmdInput.value.split(' '),
      last = a.pop()
    const options = (
      a.length === 1 && a[0] === 'git'
        ? Object.keys(Git.flags)
        : ['git', ...union(s.work, s.refs, s.tracking)]
    ).filter((k) => k.startsWith(last))
    if (options.length) {
      e.preventDefault()
      if (options.length === 1) cmdInput.value = [...a, options[0], ''].join(' ')
      else toast(options.join(' · '))
    }
  }
}
document.addEventListener('keydown', (e) => {
  if (dialog.open) return
  if (e.key === 'Escape') document.body.classList.remove('full')
  if (e.target.matches('input,textarea') && e.target.value) return
  if ((e.ctrlKey || e.metaKey) && ['z', 'y'].includes(e.key.toLowerCase())) {
    e.preventDefault()
    action(e.key.toLowerCase() === 'y' || e.shiftKey ? 'redo' : 'undo')
  }
})
const sea = $('#sea')
let drag
sea.onpointerdown = (e) => {
  if (e.target.closest('button') || e.button !== 0) return
  drag = { x: e.clientX - dx, y: e.clientY - dy }
  sea.setPointerCapture(e.pointerId)
  sea.classList.add('drag')
}
sea.onpointermove = (e) => {
  if (drag) {
    dx = e.clientX - drag.x
    dy = e.clientY - drag.y
    transform()
  }
}
sea.onlostpointercapture = () => {
  drag = null
  sea.classList.remove('drag')
}
sea.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault()
    const r = sea.getBoundingClientRect()
    scale(e.deltaY > 0 ? 0.91 : 1.1, e.clientX - r.left, e.clientY - r.top)
  },
  { passive: false },
)
init()
new ResizeObserver(() => {
  fit()
  transform()
  graph()
}).observe(sea)
if (loadingError) toast(loadingError, 'bad')
