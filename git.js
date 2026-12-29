// The simulator owns only plain, serializable data. A failed command discards its draft.
const Git = (() => {
  const copy = (x) => JSON.parse(JSON.stringify(x))
  const keys = Object.keys,
    has = (o, k) => Object.hasOwn(o, k)
  const fail = (msg) => {
    throw Error(msg)
  }
  function safe(k) {
    if (!k || k in Object.prototype || /[\x00-\x1f]/.test(k)) fail('无效的名称 ' + k)
    return k
  }
  function name(k) {
    if (!k || /^[-./]|[~^:?*\[\\\s]|\.\.|\/\/|@\{|[/.]$|\.lock$/.test(k) || k === 'HEAD')
      fail('无效的引用名 ' + k)
    return safe(k)
  }
  function path(k) {
    k = k?.replace(/^\.\//, '')
    if (!k || k.startsWith('/') || k.split('/').some((x) => ['.', '..', '.git', ''].includes(x)))
      fail('无效的文件路径 ' + k)
    return safe(k)
  }
  function fresh() {
    return {
      objects: {},
      refs: {},
      head: 'main',
      detached: null,
      tags: {},
      work: {},
      index: {},
      remotes: {},
      tracking: {},
      up: {},
      stash: [],
      log: [],
      seq: 0,
      orig: null,
      pending: null,
      config: {},
    }
  }
  const tip = (s) => (s.head ? s.refs[s.head] || null : s.detached)
  const tree = (s, id = tip(s)) => s.objects[id]?.tree || {}
  const union = (...os) => [...new Set(os.flatMap(keys))].sort()
  const diff = (a, b) => union(a, b).filter((k) => a[k] !== b[k])
  const dirty = (s) => diff(tree(s), s.index).length || diff(s.index, s.work).some((k) => has(s.index, k))
  const set = (o, k, v) => (v === undefined ? delete o[k] : (o[k] = v))
  function clean(s) {
    if (s.pending) fail('请先解决冲突，或执行 git ' + s.pending.op + ' --abort')
    if (dirty(s)) fail('本地修改会受影响。请先 commit 或 stash。')
  }
  function ancestors(s, id) {
    const list = new Set(id ? [id] : [])
    for (const x of list) for (const p of s.objects[x].parents) list.add(p)
    return list
  }
  function base(s, a, b) {
    const left = ancestors(s, a)
    return [...ancestors(s, b)].filter((x) => left.has(x)).sort((a, b) => s.objects[b].n - s.objects[a].n)[0]
  }
  function resolve(s, r = 'HEAD') {
    const parts = r.match(/^([^~^]*)((?:[~^]\d*)*)$/)
    if (!parts) fail('无效引用 ' + r)
    const k = safe(parts[1] || 'HEAD')
    const m = k.match(/^HEAD@\{(\d+)\}$/)
    let id =
      k === 'HEAD'
        ? tip(s)
        : k === 'ORIG_HEAD'
          ? s.orig
          : m
            ? s.log[+m[1]]?.id
            : s.refs[k] || s.tags[k] || s.tracking[k]
    if (!id && /^[\da-f]{4,}$/.test(k)) {
      const ids = keys(s.objects).filter((x) => x.startsWith(k) && !s.objects[x].remoteOnly)
      if (ids.length === 1) id = ids[0]
    }
    for (const [, op, num] of parts[2].matchAll(/([~^])(\d*)/g)) {
      const n = num === '' ? 1 : +num
      if (op === '^' && n) id = s.objects[id]?.parents[n - 1]
      if (op === '~') for (let i = 0; i < n && id; i++) id = s.objects[id].parents[0]
    }
    if (!id) fail('找不到提交或分支 ' + r)
    return id
  }
  function move(s, id, why) {
    if (s.head) s.refs[s.head] = id
    else s.detached = id
    s.log.unshift({ id, why })
  }
  function loadTree(s, t, force = false) {
    const untracked = keys(s.work).filter((k) => !has(s.index, k) && !has(tree(s), k))
    if (!force && untracked.some((k) => has(t, k))) fail('存在同名未跟踪文件，请先移动或暂存它。')
    const keep = Object.fromEntries(untracked.map((k) => [k, s.work[k]]))
    s.index = { ...t }
    s.work = { ...keep, ...t }
  }
  // Short deterministic game IDs, not Git object hashes.
  function object(s, t, msg, parents = [], from = null) {
    let id
    do {
      let v = 2166136261
      for (const c of JSON.stringify([++s.seq, t, msg, parents])) v = Math.imul(v ^ c.charCodeAt(0), 16777619)
      id = (v >>> 0).toString(16).padStart(8, '0').slice(0, 7)
    } while (has(s.objects, id))
    s.objects[id] = { id, n: s.seq, msg, parents, tree: { ...t }, from }
    return id
  }
  function commit(s, msg, parents = tip(s) ? [tip(s)] : [], from = null) {
    if (!msg?.trim()) fail('缺少提交说明，请用 git commit -m "说明"')
    const id = object(s, s.index, msg, parents, from)
    move(s, id, msg)
    return id
  }
  function words(cmd) {
    let q = '',
      current = '',
      on = false,
      out = []
    const flush = () => {
      if (on) out.push(current)
      current = ''
      on = false
    }
    for (let i = 0; i < cmd.length; i++) {
      const c = cmd[i]
      if (c === '\\' && q !== "'" && i + 1 < cmd.length) {
        current += cmd[++i]
        on = true
      } else if (q) {
        if (c === q) q = ''
        else current += c
      } else if (c === '"' || c === "'") {
        q = c
        on = true
      } else if (/\s/.test(c)) flush()
      else if (c === '>') {
        flush()
        out.push(cmd[i + 1] === '>' ? (i++, '>>') : '>')
      } else {
        current += c
        on = true
      }
    }
    if (q) fail('引号没有闭合')
    flush()
    return out
  }
  function status(s) {
    const u = new Set(s.pending?.unmerged)
    const letter = (a, b, k) => (a[k] === b[k] ? ' ' : !has(a, k) ? 'A' : !has(b, k) ? 'D' : 'M')
    return union(tree(s), s.index, s.work)
      .map((k) => {
        const code = u.has(k)
          ? 'UU'
          : !has(s.index, k) && !has(tree(s), k)
            ? '??'
            : letter(tree(s), s.index, k) + letter(s.index, s.work, k)
        return code === '  ' ? null : code + ' ' + k
      })
      .filter(Boolean)
  }
  function files(patterns, ...maps) {
    if (!patterns.length) fail('请指定文件路径，或使用 .')
    return [
      ...new Set(
        patterns.flatMap((p) => {
          const match = union(...maps).filter(
            (k) =>
              p === '.' ||
              k === p ||
              k.startsWith(p.replace(/\/$/, '') + '/') ||
              (p.startsWith('*') && k.endsWith(p.slice(1))),
          )
          if (!match.length) fail("pathspec '" + p + "' did not match any files")
          return match
        }),
      ),
    ]
  }
  function stage(s, k) {
    set(s.index, k, s.work[k])
    if (s.pending) s.pending.unmerged = s.pending.unmerged.filter((f) => f !== k)
  }
  function patch(s, old, next, op, label) {
    const conflicts = [],
      ours = { ...s.index }
    for (const k of diff(old, next)) {
      if (ours[k] === next[k]) continue
      if (ours[k] !== old[k]) {
        conflicts.push(k)
        s.work[k] =
          '<<<<<<< HEAD\n' + (ours[k] ?? '') + '\n=======\n' + (next[k] ?? '') + '\n>>>>>>> ' + label
      } else {
        if (!has(ours, k) && has(s.work, k)) fail('未跟踪文件会被覆盖 ' + k)
        set(s.index, k, next[k])
        set(s.work, k, next[k])
      }
    }
    if (conflicts.length) {
      s.pending = { op, unmerged: conflicts, ours, theirs: { ...next } }
      return 'CONFLICT ' + conflicts.join(', ') + '\n编辑冲突文件 → git add . → git ' + op + ' --continue'
    }
  }
  function merge(s, id, label, opt, msg) {
    clean(s)
    const h = tip(s),
      b = base(s, h, id)
    if (b === id) return 'Already up to date.'
    if (!h || (b === h && !opt.has('--no-ff') && !opt.has('--squash'))) {
      loadTree(s, tree(s, id))
      s.orig = h
      move(s, id, 'fast-forward ' + label)
      return 'Fast-forward → ' + id + ' · 指针前移，没有新提交'
    }
    if (!b) fail('refusing to merge unrelated histories')
    if (opt.has('--ff-only')) fail('无法快进，两条分支都有新提交。')
    const conflict = patch(s, tree(s, b), tree(s, id), 'merge', label)
    s.orig = h
    const parents = opt.has('--squash') ? [h] : [h, id]
    msg = msg || 'Merge ' + label
    if (conflict) {
      Object.assign(s.pending, { start: h, parents, msg })
      return conflict
    }
    if (opt.has('--squash')) return '改动已合并到暂存区，提交后只有一个父节点。'
    if (opt.has('--no-commit')) {
      s.pending = { start: h, op: 'merge', parents, msg, unmerged: [] }
      return '已合并。使用 git commit 完成。'
    }
    return 'Merge → ' + commit(s, msg, parents) + ' · 两个父提交 ' + parents.join(' + ')
  }
  function replay(s, queue, start, op, branch = null) {
    const lines = []
    while (queue.length) {
      const item = queue.shift(),
        id = item.id || item,
        c = s.objects[id],
        rev = op === 'revert'
      const squash = item.action === 'squash' || item.action === 'fixup'
      const before = tree(s, c.parents[0] || null)
      const parent = s.objects[tip(s)]
      const msg = rev
        ? 'Revert "' + c.msg + '"'
        : squash
          ? parent.msg + (item.action === 'squash' ? ' + ' + c.msg : '')
          : item.message || c.msg
      const parents = squash ? parent.parents : [tip(s)]
      const conflict = patch(s, rev ? c.tree : before, rev ? before : c.tree, op, id)
      if (conflict) {
        Object.assign(s.pending, { start, queue, msg, branch, from: rev ? null : id, parents })
        return [...lines, conflict].join('\n')
      }
      if (op === 'rebase' && !diff(s.index, tree(s)).length) {
        lines.push('跳过相同补丁 ' + id)
        continue
      }
      lines.push(id + ' → ' + commit(s, msg, parents, rev ? null : id))
    }
    if (branch) {
      const id = tip(s)
      s.head = branch
      s.detached = null
      move(s, id, 'rebase finished')
    }
    return lines.join('\n') || 'Fast-forward → ' + tip(s)
  }
  function rebase(s, target, onto = target, interactive = false, todo) {
    clean(s)
    const h = tip(s),
      branch = s.head
    if (!h) fail('当前还没有提交')
    if (!interactive && target === onto && ancestors(s, h).has(target)) return 'Already up to date.'
    const excluded = ancestors(s, target)
    let queue = [...ancestors(s, h)]
      .filter((id) => !excluded.has(id) && s.objects[id].parents.length < 2)
      .sort((a, b) => s.objects[a].n - s.objects[b].n)
    if (interactive) {
      if (!queue.length) fail('没有可重放的提交')
      if (todo === undefined)
        return {
          plan: queue.map((id) => 'pick ' + id + ' ' + s.objects[id].msg.replace(/[\r\n]/g, ' ')).join('\n'),
        }
      const available = new Set(queue)
      queue = []
      for (const line of todo.split('\n')) {
        if (!line.trim() || line.trim().startsWith('#')) continue
        let [action, id, ...text] = line.trim().split(/\s+/)
        const short = { p: 'pick', s: 'squash', f: 'fixup', r: 'reword', d: 'drop' }
        action = Object.hasOwn(short, action) ? short[action] : action
        if (!Object.values(short).includes(action) || !available.delete(id)) fail('无效的变基计划 ' + line)
        if (action === 'drop') continue
        if (!queue.length && ['fixup', 'squash'].includes(action)) fail('不能把第一条提交压入前一条')
        if (action === 'reword' && !text.length) fail('请在 reword 后填写哈希和新说明')
        queue.push({ action, id, message: action === 'reword' ? text.join(' ') : null })
      }
      if (available.size) fail('遗漏提交，请使用 drop 明确丢弃')
    }
    s.orig = h
    loadTree(s, tree(s, onto))
    s.head = null
    move(s, onto, 'rebase start')
    return replay(s, queue, h, 'rebase', branch)
  }
  function resume(s, skip, msg) {
    const p = s.pending
    if (!skip && p.unmerged.length) fail('尚有未解决的冲突 ' + p.unmerged.join(', '))
    s.pending = null
    if (skip) loadTree(s, tree(s), true)
    const result = skip ? '已跳过' : commit(s, msg || p.msg, p.parents, p.from)
    return result + (p.queue ? '\n' + replay(s, p.queue, p.start, p.op, p.branch) : '')
  }
  function fetchRemote(s, r, branch, prune) {
    const remote = s.remotes[safe(r)]
    if (!remote) fail('没有远端 ' + r)
    if (branch && !remote.refs[safe(branch)]) fail('远端不存在该分支')
    if (prune)
      for (const k of keys(s.tracking))
        if (k.startsWith(r + '/') && !remote.refs[k.slice(r.length + 1)]) delete s.tracking[k]
    const out = []
    for (const b of branch ? [branch] : keys(remote.refs)) {
      const k = r + '/' + b,
        id = remote.refs[b]
      for (const x of ancestors(s, id))
        if (s.objects[x].remoteOnly) {
          s.objects[x] = { ...s.objects[x] }
          delete s.objects[x].remoteOnly
        }
      if (s.tracking[k] !== id) out.push(k + ' → ' + id)
      s.tracking[k] = id
    }
    return out.join('\n') || '远端跟踪引用已是最新'
  }
  const flags = {
    init: '-b',
    clone: '-b',
    status: '-s --short -b --branch',
    log: '--oneline --graph --all --decorate -n --first-parent',
    show: '--stat',
    diff: '--cached --staged --stat',
    reflog: '',
    'rev-parse': '--short --abbrev-ref',
    'ls-files': '',
    'merge-base': '',
    'cat-file': '-p',
    add: '-A --all -u --update -f',
    rm: '-r --cached -f',
    mv: '-f',
    commit: '-m -a --amend --no-edit --allow-empty',
    branch: '-a -r -v -vv -d -D -m -M -f --show-current --set-upstream-to',
    checkout: '-b -B -f --detach --ours --theirs',
    switch: '-c -C -f --detach --discard-changes',
    restore: '-s --source -S --staged -W --worktree --ours --theirs',
    reset: '--hard --soft --mixed --keep',
    revert: '--no-edit --continue --abort --skip -n --no-commit',
    'cherry-pick': '--continue --abort --skip -n --no-commit',
    merge: '--ff --no-ff --ff-only --no-commit --no-edit --squash --abort --continue -m',
    rebase: '-i --interactive --todo --onto --continue --abort --skip',
    stash: '-u --include-untracked -m',
    clean: '-f -d -n --dry-run',
    tag: '-d -a -m -l -f',
    remote: '-v',
    fetch: '--all -p --prune',
    pull: '--rebase --no-rebase --ff-only --no-ff --ff',
    push: '-u --set-upstream -f --force --force-with-lease --delete -d --all',
    config: '--list --get --local',
    help: '',
  }
  function run(s, cmd) {
    const tokens = words(cmd.trim())
    if (!tokens.length) fail('请输入命令')
    let op = tokens.shift()
    if (op === 'git') op = tokens.shift() || 'help'
    if (
      op === 'touch' ||
      op === 'rm' ||
      op === 'mv' ||
      op === 'cp' ||
      op === 'cat' ||
      op === 'ls' ||
      op === 'echo' ||
      op === 'edit' ||
      op === 'write'
    ) {
      if (!/^git\s/.test(cmd.trim())) {
        if (op === 'ls') return keys(s.work).join('  ') || '工作区为空'
        if (op === 'echo') {
          const i = tokens.findIndex((x) => x === '>' || x === '>>')
          if (i < 0) return tokens.join(' ')
          const k = path(tokens[i + 1])
          s.work[k] = (tokens[i] === '>>' ? s.work[k] || '' : '') + tokens.slice(0, i).join(' ') + '\n'
          return '已写入 ' + k
        }
        const k = path(tokens[0])
        if (op === 'write' || op === 'edit') {
          s.work[k] = tokens.slice(1).join(' ')
          return '已编辑 ' + k
        }
        if (op === 'touch') {
          tokens.forEach((f) => (s.work[path(f)] ??= ''))
          return '已创建 ' + tokens.join(' ')
        }
        if (!has(s.work, k)) fail('文件不存在 ' + k)
        if (op === 'cat')
          return tokens.map((f) => s.work[path(f)] ?? fail('文件不存在 ' + f)).join('') || '（空文件）'
        if (op === 'rm') {
          for (const f of tokens) {
            if (!has(s.work, path(f))) fail('文件不存在 ' + f)
            delete s.work[f]
          }
          return '已删除 ' + tokens.join(' ')
        }
        if (op === 'cp' || op === 'mv') s.work[path(tokens[1])] = s.work[k]
        if (op !== 'cp') delete s.work[k]
        return op + ' ' + tokens.join(' ')
      }
    }
    if (!has(flags, op)) fail("'" + op + "' is not a git command. 输入 git help 查看命令。")
    const opt = new Set(),
      args = [],
      value = {},
      valid = flags[op].split(' ')
    let separator = -1
    while (tokens.length) {
      let x = tokens.shift()
      if (separator >= 0) {
        args.push(x)
        continue
      }
      if (x === '--') {
        separator = args.length
        continue
      }
      if (!x.startsWith('-') || x === '-') {
        args.push(x)
        continue
      }
      if (op === 'log' && /^-\d+$/.test(x)) {
        value['-n'] = x.slice(1)
        continue
      }
      if (/^-[a-zA-Z]{2,}$/.test(x) && !valid.includes(x)) {
        tokens.unshift(
          ...x
            .slice(1)
            .split('')
            .map((c) => '-' + c),
        )
        continue
      }
      const eq = x.indexOf('=')
      if (eq > 0) {
        tokens.unshift(x.slice(eq + 1))
        x = x.slice(0, eq)
      }
      if (!valid.includes(x)) fail('unknown option ' + x + ' · 支持 ' + flags[op])
      opt.add(x)
      if (
        (['-m', '--todo', '--onto', '--source', '--set-upstream-to'].includes(x) && op !== 'branch') ||
        (op === 'branch' && x === '--set-upstream-to') ||
        (op === 'restore' && x === '-s') ||
        (op === 'log' && x === '-n') ||
        (['init', 'clone'].includes(op) && x === '-b')
      ) {
        if (!tokens.length) fail(x + ' 需要参数')
        value[x] = tokens.shift()
      }
    }
    if (
      [
        'merge',
        'rebase',
        'reset',
        'switch',
        'checkout',
        'push',
        'pull',
        'fetch',
        'restore',
        'branch',
        'tag',
        'revert',
        'cherry-pick',
        'log',
        'diff',
        'show',
        'rev-parse',
        'merge-base',
      ].includes(op)
    ) {
      for (const arg of args) safe(arg)
    }
    if (['pull', 'fetch', 'push', 'switch', 'rebase', 'branch', 'tag'].includes(op) && args.length > 2)
      fail('参数过多')
    if (['merge', 'show', 'rev-parse', 'clone'].includes(op) && args.length > 1) fail('当前仅支持一个目标')
    if (op === 'merge' && opt.has('--no-ff') && (opt.has('--ff-only') || opt.has('--squash')))
      fail('合并选项冲突')
    if (op === 'commit' && args.length) fail('请用 git commit -m "说明"，暂不支持按路径提交')
    const [a, b, c] = args,
      h = tip(s),
      curr = s.head,
      msg = value['-m'],
      is = (...xs) => xs.some((x) => opt.has(x))
    if (is('--abort', '--continue', '--skip')) {
      const p = s.pending
      if (!p || p.op !== op) fail('没有进行中的 ' + op)
      if (is('--abort')) {
        loadTree(s, tree(s, p.start), true)
        if (p.branch) {
          s.head = p.branch
          s.detached = null
        }
        move(s, p.start, 'abort ' + op)
        s.pending = null
        return '已中止 ' + op
      }
      return resume(s, is('--skip'))
    }
    if (
      s.pending &&
      ![
        'help',
        'status',
        'diff',
        'log',
        'show',
        'add',
        'rm',
        'restore',
        'checkout',
        'commit',
        'reset',
        'ls-files',
        'reflog',
      ].includes(op)
    )
      fail('请先完成 ' + s.pending.op)
    switch (op) {
      case 'help':
        return a && has(flags, a)
          ? a + ' ' + flags[a]
          : keys(flags).join(' · ') + '\n文件命令  ls touch cat echo write rm mv cp'
      case 'init':
        if (!h && !curr) fail('当前处于分离状态')
        if (!h && value['-b']) s.head = name(value['-b'])
        return '已初始化本地模拟仓库 ' + s.head
      case 'clone': {
        const remote = s.remotes[safe(a || 'origin')]
        if (h || keys(s.work).length || !remote) fail('请在空仓库中使用 git clone <模拟远端名>')
        fetchRemote(s, a || 'origin')
        const branch = value['-b'] || keys(remote.refs)[0] || 'main'
        s.head = name(branch)
        const dest = remote.refs[branch]
        if (dest) {
          loadTree(s, tree(s, dest))
          move(s, dest, 'clone')
          s.up[branch] = (a || 'origin') + '/' + branch
        } else if (keys(remote.refs).length) fail('远端没有该分支')
        return 'Cloned ' + branch
      }
      case 'status':
        return [
          is('-s', '--short') ? '' : 'On branch ' + (curr || 'HEAD detached at ' + h),
          s.pending ? '正在进行 ' + s.pending.op : '',
          status(s).join('\n') || 'nothing to commit, working tree clean',
        ]
          .filter(Boolean)
          .join('\n')
      case 'ls-files':
        return keys(s.index).join('\n')
      case 'rev-parse':
        return is('--abbrev-ref') ? curr || 'HEAD' : resolve(s, a)
      case 'merge-base':
        return base(s, resolve(s, a), resolve(s, b)) || '没有共同祖先'
      case 'reflog':
        return s.log.map((x, i) => x.id + ' HEAD@{' + i + '} ' + x.why).join('\n')
      case 'log': {
        const starts = is('--all')
          ? [...Object.values(s.refs), ...Object.values(s.tags), ...Object.values(s.tracking), h]
          : [resolve(s, a)]
        const ids = new Set(starts.filter(Boolean))
        for (const id of ids)
          for (const p of s.objects[id].parents.slice(0, is('--first-parent') ? 1 : 2)) ids.add(p)
        return [...ids]
          .sort((a, b) => s.objects[b].n - s.objects[a].n)
          .slice(0, Number(value['-n'] ?? ids.size))
          .map((id) => {
            const labels = keys({ ...s.refs, ...s.tracking, ...s.tags }).filter(
              (k) => (s.refs[k] || s.tracking[k] || s.tags[k]) === id,
            )
            if (id === h) labels.unshift('HEAD')
            return (
              (is('--graph') ? '* ' : '') +
              id +
              (labels.length ? ' (' + labels.join(', ') + ')' : '') +
              ' ' +
              s.objects[id].msg
            )
          })
          .join('\n')
      }
      case 'cat-file':
      case 'show':
      case 'diff': {
        let old = s.index,
          next = s.work,
          title = ''
        if (op !== 'diff') {
          const obj = s.objects[resolve(s, a)]
          old = tree(s, obj.parents[0] || null)
          next = obj.tree
          title = obj.id + ' ' + obj.msg + '\nparents ' + obj.parents.join(' ') + '\n'
        } else if (is('--staged', '--cached')) {
          old = a ? tree(s, resolve(s, a)) : tree(s)
          next = s.index
        } else if (a && separator !== 0 && !has(s.work, a) && !has(s.index, a)) {
          old = tree(s, resolve(s, a))
          if (b && separator !== 1) next = tree(s, resolve(s, b))
        }
        return (
          title +
          (diff(old, next)
            .filter((k) => next !== s.work || has(s.index, k) || has(old, k))
            .filter((k) =>
              separator >= 0
                ? args.slice(separator).includes(k)
                : op !== 'diff' || !a || (!has(s.work, a) && !has(s.index, a)) || args.includes(k),
            )
            .map((k) => (is('--stat') ? k : k + '\n- ' + (old[k] ?? '∅') + '\n+ ' + (next[k] ?? '∅')))
            .join('\n') || '无差异')
        )
      }
      case 'add': {
        const update = is('-u', '--update')
        const paths = args.length ? args : is('-A', '--all') || update ? ['.'] : []
        if (paths.includes('.') && !union(s.work, s.index, tree(s)).length) return '没有可暂存的更改'
        const list = files(paths, s.work, s.index, tree(s)).filter(
          (k) => !update || has(s.index, k) || has(tree(s), k),
        )
        list.forEach((k) => stage(s, k))
        return '暂存区已更新 · ' + diff(tree(s), s.index).length + ' 个变更'
      }
      case 'rm':
        for (const k of files(args, s.index)) {
          if (!is('-f', '--cached') && (s.work[k] !== s.index[k] || s.index[k] !== tree(s)[k]))
            fail('有未提交的修改 ' + k)
          delete s.index[k]
          if (!is('--cached')) delete s.work[k]
          if (s.pending) s.pending.unmerged = s.pending.unmerged.filter((x) => x !== k)
        }
        return '已从索引移除 ' + args.join(' ')
      case 'mv': {
        const k = path(a),
          dst = path(b)
        if (!has(s.index, k) || !has(s.work, k) || (has(s.work, dst) && !is('-f')))
          fail('源文件未跟踪或目标已存在')
        s.work[dst] = s.work[k]
        s.index[dst] = s.index[k]
        delete s.work[k]
        delete s.index[k]
        return k + ' → ' + dst
      }
      case 'commit': {
        if (is('-a')) union(tree(s), s.index).forEach((k) => stage(s, k))
        if (s.pending) return resume(s, false, msg)
        if (is('--amend')) {
          if (!h) fail('没有可修改的提交')
          return (
            h +
            ' → ' +
            commit(s, msg || s.objects[h].msg, s.objects[h].parents, h) +
            ' · 原提交仍可在 reflog 找到'
          )
        }
        if (!diff(tree(s), s.index).length && !is('--allow-empty'))
          fail('nothing to commit · 请先 git add 文件')
        return '[' + (curr || 'detached') + ' ' + commit(s, msg) + '] ' + msg
      }
      case 'branch': {
        if (is('--show-current')) return curr || '（分离 HEAD）'
        if (is('--set-upstream-to')) {
          const ref = value['--set-upstream-to']
          if (!s.tracking[safe(ref)] || !s.refs[safe(a || curr)]) fail('未知上游或本地分支')
          s.up[a || curr] = ref
          return '已跟踪 ' + ref
        }
        if (is('-d', '-D')) {
          if (a === curr || !s.refs[safe(a)]) fail('不能删除当前分支或不存在的分支')
          if (!is('-D') && !ancestors(s, h).has(s.refs[a])) fail('分支尚未合并。确认删除可用 -D')
          delete s.refs[a]
          delete s.up[a]
          return '删除分支 ' + a + ' · 提交仍可通过哈希找回'
        }
        if (is('-m', '-M')) {
          const old = b ? a : curr,
            dst = name(b || a)
          if (!s.refs[safe(old)] || dst === old || (s.refs[dst] && !is('-M'))) fail('无法重命名分支')
          s.refs[dst] = s.refs[old]
          delete s.refs[old]
          set(s.up, dst, s.up[old])
          delete s.up[old]
          if (curr === old) s.head = dst
          return old + ' → ' + dst
        }
        if (!a) {
          const list = { ...(is('-r') ? {} : s.refs), ...(is('-r', '-a') ? s.tracking : {}) }
          return (
            keys(list)
              .map(
                (k) =>
                  (k === curr ? '* ' : '  ') +
                  k +
                  (is('-v', '-vv') ? ' ' + list[k] + ' ' + s.objects[list[k]].msg : ''),
              )
              .join('\n') || '暂无分支'
          )
        }
        if (name(a) === curr || (s.refs[a] && !is('-f'))) fail('分支已存在 ' + a)
        s.refs[a] = resolve(s, b)
        return '已创建 ' + a + ' → ' + s.refs[a] + ' · HEAD 未切换'
      }
      case 'checkout':
      case 'restore':
      case 'switch': {
        if (
          op === 'restore' ||
          (op === 'checkout' &&
            (separator >= 0 || is('--ours', '--theirs') || (a && has(s.index, a) && !has(s.refs, a))))
        ) {
          const st = op === 'restore' ? is('-S', '--staged') : separator > 0
          const wt = !st || is('-W', '--worktree') || op === 'checkout'
          const src = op === 'checkout' && separator > 0 ? a : value['-s'] || value['--source']
          let t = src ? tree(s, resolve(s, src)) : st ? tree(s) : s.index
          if (is('--ours', '--theirs')) t = s.pending?.[is('--ours') ? 'ours' : 'theirs'] || fail('没有冲突')
          const list = files(separator >= 0 ? args.slice(separator) : args, t, s.index, tree(s))
          for (const k of list) {
            if (st) set(s.index, k, t[k])
            if (wt) set(s.work, k, t[k])
          }
          return '已恢复 ' + list.join(' ') + ' → ' + (st ? '暂存区 ' : '') + (wt ? '工作区' : '')
        }
        if (s.pending) fail('请先完成 ' + s.pending.op)
        const create = is('-b', '-B', '-c', '-C'),
          force = is('-f', '--discard-changes')
        let dst = a === '-' ? s.prev : a
        if (!dst) fail('需要目标分支')
        if (create && s.refs[name(dst)] && !is('-C', '-B')) fail('分支已存在')
        const remote = !create && !has(s.refs, dst) && has(s.tracking, 'origin/' + dst) && !is('--detach')
        const id = create && !b && !h ? null : resolve(s, create ? b : remote ? 'origin/' + dst : dst)
        const branch = !is('--detach') && (create || has(s.refs, dst) || remote)
        if (!branch && op === 'switch' && !is('--detach'))
          fail('目标不是本地分支，可用 git switch --detach ' + dst)
        if (force) loadTree(s, tree(s, id), true)
        else if (id !== h) {
          const t = tree(s, id)
          for (const k of diff(tree(s), t)) {
            if ((s.index[k] !== tree(s)[k] || s.work[k] !== s.index[k]) && s.work[k] !== t[k])
              fail('本地文件会被覆盖 ' + k)
            set(s.index, k, t[k])
            set(s.work, k, t[k])
          }
        }
        s.prev = curr || h
        s.head = branch ? name(dst) : null
        s.detached = null
        if (id) move(s, id, 'switch ' + dst)
        if (remote) s.up[dst] = 'origin/' + dst
        return branch ? 'Switched to branch ' + dst : 'HEAD detached at ' + id + ' · 新提交不会移动任何分支'
      }
      case 'reset': {
        if (['--soft', '--hard', '--mixed', '--keep'].filter((k) => opt.has(k)).length > 1)
          fail('reset 模式只能选一个')
        const file = a && (separator === 0 || (has(s.index, a) && !has(s.refs, a)) || a === '.')
        const id = file || !a ? h : resolve(s, a),
          t = tree(s, id)
        if (file || b) {
          if (is('--soft', '--hard', '--keep')) fail('按路径 reset 只更新暂存区')
          for (const k of files(file ? args : args.slice(1), s.index, t)) set(s.index, k, t[k])
          return '已取消暂存'
        }
        if (!id) fail('没有可重置的提交')
        if (is('--keep')) clean(s)
        if (s.pending && !is('--hard', '--mixed')) fail('有未完成操作，可用 --hard 重置')
        if (is('--hard', '--keep')) loadTree(s, t, true)
        else if (!is('--soft')) s.index = { ...t }
        s.pending = null
        s.orig = h
        move(s, id, 'reset ' + id)
        return (
          'HEAD → ' +
          id +
          (is('--soft')
            ? ' · 暂存区和工作区保留'
            : is('--hard', '--keep')
              ? ' · 同步暂存区和工作区'
              : ' · 重置暂存区，工作区保留')
        )
      }
      case 'merge':
        return merge(s, resolve(s, a || s.up[curr] || fail('需要合并的分支')), a || s.up[curr], opt, msg)
      case 'rebase': {
        if (b) run(s, 'git switch ' + JSON.stringify(b))
        const target = resolve(s, a || s.up[s.head] || fail('需要上游分支'))
        return rebase(
          s,
          target,
          value['--onto'] ? resolve(s, value['--onto']) : target,
          is('-i', '--interactive'),
          value['--todo'],
        )
      }
      case 'cherry-pick':
      case 'revert': {
        clean(s)
        if (!args.length || !h) fail('请指定要操作的提交')
        const q = args.map((x) => resolve(s, x))
        if (q.some((x) => s.objects[x].parents.length > 1)) fail('此模拟器不支持对合并提交执行该操作')
        if (is('-n', '--no-commit')) {
          if (q.length !== 1) fail('请指定一个提交')
          const obj = s.objects[q[0]],
            old = tree(s, obj.parents[0] || null)
          const conflict =
            op === 'revert' ? patch(s, obj.tree, old, op, obj.id) : patch(s, old, obj.tree, op, obj.id)
          if (conflict) fail('补丁冲突，请去掉 -n 重试')
          return '补丁已放入暂存区'
        }
        return replay(s, q, h, op)
      }
      case 'clean': {
        const list = keys(s.work).filter((k) => !has(s.index, k))
        if (!is('-n', '--dry-run', '-f')) fail('请先用 git clean -n 预览，-f 确认清理')
        const dry = is('-n', '--dry-run')
        if (!dry) list.forEach((k) => delete s.work[k])
        return (dry ? 'Would remove ' : 'Removed ') + list.join(' ')
      }
      case 'stash': {
        if (a === 'list')
          return s.stash.map((item, i) => 'stash@{' + i + '} ' + item.msg).join('\n') || '暂无储藏'
        if (a === 'clear') {
          s.stash = []
          return '已清空储藏'
        }
        if (!a || a === 'push' || a === 'save') {
          if (!h) fail('请先创建一次提交')
          const all = is('-u', '--include-untracked'),
            work = Object.fromEntries(
              keys(s.work)
                .filter((k) => all || has(s.index, k) || has(tree(s), k))
                .map((k) => [k, s.work[k]]),
            )
          if (!dirty(s) && !diff(work, tree(s)).length) return 'No local changes to save'
          s.stash.unshift({ base: h, work, msg: msg || b || 'WIP on ' + (curr || h) })
          if (all) s.work = {}
          loadTree(s, tree(s), true)
          return 'Saved stash@{0}'
        }
        const i = Number((b || '0').replace(/^stash@\{(\d+)\}$/, '$1')),
          entry = s.stash[i]
        if (!entry || !['pop', 'apply', 'drop', 'show'].includes(a)) fail('储藏不存在或子命令错误')
        if (a === 'show') return diff(tree(s, entry.base), entry.work).join(' ')
        if (a !== 'drop') {
          for (const k of diff(tree(s, entry.base), entry.work)) {
            if (s.work[k] !== tree(s, entry.base)[k] && s.work[k] !== entry.work[k])
              fail('储藏与当前文件冲突 ' + k)
            set(s.work, k, entry.work[k])
          }
        }
        if (a !== 'apply') s.stash.splice(i, 1)
        return a + ' ' + entry.msg
      }
      case 'tag':
        if (!a) return keys(s.tags).join(' ') || '暂无标签'
        if (is('-d')) {
          if (!s.tags[safe(a)]) fail('标签不存在')
          delete s.tags[a]
          return '已移除 ' + a
        }
        if (s.tags[name(a)] && !is('-f')) fail('标签已存在')
        s.tags[a] = resolve(s, b)
        return a + ' → ' + s.tags[a]
      case 'remote': {
        if (!a)
          return (
            keys(s.remotes)
              .map((k) => k + (is('-v') ? ' ' + s.remotes[k].url : ''))
              .join('\n') || '没有远端'
          )
        name(b)
        if (a === 'add') {
          if (s.remotes[b] || !c) fail('远端已存在或缺少地址')
          s.remotes[b] = { url: c, refs: {} }
          return '已添加模拟远端 ' + b
        }
        if (!s.remotes[b]) fail('远端不存在')
        if (a === 'remove' || a === 'rm') {
          delete s.remotes[b]
          for (const k of keys(s.tracking)) if (k.startsWith(b + '/')) delete s.tracking[k]
          for (const k of keys(s.up)) if (s.up[k].startsWith(b + '/')) delete s.up[k]
          return '已断开 ' + b
        }
        if (a === 'set-url' && c) {
          s.remotes[b].url = c
          return c
        }
        if (a === 'show') return keys(s.remotes[b].refs).join(' ')
        fail('remote 支持 add / remove / show / set-url')
        break
      }
      case 'fetch':
        return (is('--all') ? keys(s.remotes) : [a || 'origin'])
          .map((r) => fetchRemote(s, r, b, is('-p', '--prune')))
          .join('\n')
      case 'pull': {
        const up = s.up[curr],
          r = a || up?.split('/')[0] || 'origin',
          branch = b || up?.slice(up.indexOf('/') + 1) || curr
        if (!branch || (!up && !b)) fail('请指定上游，例如 git pull origin main')
        const fetched = fetchRemote(s, r, branch),
          label = r + '/' + branch,
          id = s.tracking[label]
        const before = copy(s)
        try {
          return (
            fetched +
            '\n' +
            (is('--rebase') || (!is('--no-rebase') && s.config['pull.rebase'] === 'true')
              ? rebase(s, id)
              : merge(s, id, label, opt))
          )
        } catch (e) {
          Object.assign(s, before)
          return fetched + '\n整合失败 · ' + e.message
        }
      }
      case 'push': {
        const up = s.up[curr],
          r = a || up?.split('/')[0] || 'origin',
          remote = s.remotes[safe(r)]
        if (!remote) fail('远端不存在 ' + r)
        if (!b && !up && !is('--all', '-u', '--set-upstream'))
          fail('没有上游分支。使用 git push -u ' + r + ' ' + (curr || 'HEAD:main'))
        const output = []
        for (const spec of is('--all') ? keys(s.refs) : [b || curr]) {
          if (!spec) fail('HEAD 已分离，请指定 HEAD:分支名')
          let [src, dst] = spec.split(':')
          dst = name(dst || (src === 'HEAD' ? curr : src))
          const k = r + '/' + dst,
            old = remote.refs[dst]
          if (is('-d', '--delete') || !src) {
            if (!old) fail('远端分支不存在')
            delete remote.refs[dst]
            delete s.tracking[k]
            output.push('已删除 ' + k)
            continue
          }
          const id = resolve(s, src),
            forced = old && !ancestors(s, id).has(old)
          if (is('--force-with-lease') && old !== s.tracking[k])
            fail('[rejected] stale info · 远端已变动，租约失效')
          if (forced && !is('--force', '-f', '--force-with-lease'))
            fail('[rejected] non-fast-forward · 先 fetch 检查，合并或变基后再推送')
          s.tracking[k] = remote.refs[dst] = id
          if (is('-u', '--set-upstream') && s.refs[src]) s.up[src] = k
          output.push((forced ? '⚠ 强推覆盖 ' + old + ' → ' : '') + k + ' ' + id)
        }
        return output.join('\n')
      }
      case 'config':
        if (is('--list'))
          return (
            keys(s.config)
              .map((k) => k + '=' + s.config[k])
              .join('\n') || '暂无配置'
          )
        if (b) s.config[safe(a)] = b
        return s.config[safe(a)] || '未设置'
    }
  }
  // Trees are immutable after commit. Share them between undo frames.
  function draft(state) {
    return { ...copy({ ...state, objects: null }), objects: { ...state.objects } }
  }
  function exec(state, cmd) {
    const s = draft(state)
    try {
      if (cmd.length > 16384) fail('命令过长')
      const out = run(s, cmd)
      if (
        s.seq > 1000 ||
        union(s.work, s.index).length > 250 ||
        JSON.stringify(s.work).length > 100000 ||
        JSON.stringify(s.index).length > 100000
      )
        fail('模拟仓库过大，请分场景练习')
      if (out?.plan) return { s: state, out: '请编辑变基计划', plan: out.plan }
      return { s, out: out || '完成', warn: !!s.pending || /整合失败|强推覆盖/.test(out) }
    } catch (e) {
      return { s: state, out: 'error: ' + e.message, error: true }
    }
  }
  function teammate(state) {
    const s = draft(state),
      r = s.remotes.origin
    if (!r?.refs.main) fail('需要 origin 上的 main 分支')
    const id = r.refs.main,
      t = { ...tree(s, id), 'crew.txt': '航行记录 ' + (s.seq + 1) }
    r.refs.main = object(s, t, '船员更新日志', [id])
    s.objects[r.refs.main].remoteOnly = true
    return s
  }
  function seed(kind = 'merge') {
    const s = fresh()
    s.remotes.origin = { url: 'sim://harbor', refs: {} }
    if (kind === 'empty') return s
    const add = (k, v, msg) => {
      s.work[k] = s.index[k] = v
      return commit(s, msg)
    }
    const root = add('README.md', '# Tsugi\n', '启航')
    if (kind === 'depth') s.work['light.css'] = s.index['light.css'] = 'color: blue'
    const fork = add('map.json', '{"island":"home"}', '绘制海图')
    s.up.main = 'origin/main'
    s.tracking['origin/main'] = s.remotes.origin.refs.main = fork
    if (kind === 'clone') {
      for (const obj of Object.values(s.objects)) obj.remoteOnly = true
      s.refs = {}
      s.index = {}
      s.work = {}
      s.log = []
      s.tracking = {}
      s.up = {}
      return s
    }
    if (kind === 'basic') return s
    if (kind === 'dirty') {
      s.work['note.txt'] = '海风'
      return s
    }
    if (kind === 'remote' || kind === 'pull') {
      if (kind === 'pull') add('boat.txt', 'sail', '扬帆')
      return teammate(s)
    }
    if (kind === 'reset' || kind === 'depth') {
      add('light.css', 'color: coral', '点亮灯塔')
      return s
    }
    s.head = 'feature'
    s.refs.feature = fork
    add('beacon.js', 'light()', '建造灯塔')
    add(
      kind === 'conflict' ? 'map.json' : 'light.css',
      kind === 'conflict' ? 'east' : 'color: coral',
      '点亮灯塔',
    )
    s.head = 'main'
    s.work = { ...tree(s) }
    s.index = { ...s.work }
    if (kind !== 'ff') {
      const last = add(
        kind === 'conflict' ? 'map.json' : 'boat.txt',
        kind === 'conflict' ? 'west' : 'sail',
        '扬帆',
      )
      s.remotes.origin.refs.main = s.tracking['origin/main'] = last
    }
    if (kind === 'rebase') run(s, 'git switch feature')
    return s
  }
  return { exec, seed, copy, ancestors, tree, tip, diff, status, union, flags, teammate, resolve }
})()
if (typeof module !== 'undefined') module.exports = Git
