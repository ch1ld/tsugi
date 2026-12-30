// Run with node --test test.cjs. No network, browser or installed Git needed.
const test = require('node:test')
const assert = require('node:assert/strict')
const Git = (global.Git = require('./git.js'))
const Game = require('./game.js')
const AudioEngine = require('./sound.js')
const { exec, seed, tip, tree, resolve, ancestors } = Git
function run(s, ...commands) {
  for (const cmd of commands) {
    const r = exec(s, cmd)
    assert.ok(!r.error, cmd + ' → ' + r.out)
    s = r.s
  }
  return s
}
test('音效优先表达操作结果，区分合并、快进、冲突和推送失败', () => {
  const sound = (scene, command) => AudioEngine.effect(command, exec(seed(scene), command))
  assert.equal(sound('merge', 'git merge feature'), 'merge')
  assert.equal(sound('ff', 'git merge feature'), 'redo')
  assert.equal(sound('conflict', 'git merge feature'), 'conflict')
  assert.equal(sound('pull', 'git push'), 'error')
  assert.equal(sound('pull', 'git push --force'), 'force')
  assert.equal(sound('rebase', 'git rebase main'), 'rebase')
  assert.equal(sound('basic', 'git push'), 'push')
  assert.equal(sound('basic', 'git reset --soft HEAD^'), 'soft')
  assert.equal(sound('basic', 'git reset HEAD^'), 'reset')
  assert.equal(sound('basic', 'git reset --hard HEAD^'), 'hard')
})
test('配乐循环与所有音效的调度参数有效', () => {
  const starts = [],
    stops = []
  const param = {
    setValueAtTime: check,
    linearRampToValueAtTime: check,
    exponentialRampToValueAtTime: check,
    cancelScheduledValues: check,
    setTargetAtTime: check,
  }
  function check(...args) {
    assert.ok(args.every(Number.isFinite))
  }
  const node = () => ({
    connect(next) {
      return next
    },
    setPeriodicWave() {},
    gain: param,
    pan: param,
    frequency: param,
    Q: param,
    delayTime: param,
    threshold: param,
    knee: param,
    ratio: param,
    release: param,
    start(t) {
      check(t)
      starts.push(t)
    },
    stop(t) {
      check(t)
      stops.push(t)
    },
  })
  const ctx = {
    sampleRate: 8000,
    currentTime: 0,
    createDynamicsCompressor: node,
    createGain: node,
    createDelay: node,
    createPeriodicWave: node,
    createStereoPanner: node,
    createOscillator: node,
    createBufferSource: node,
    createBiquadFilter: node,
    createBuffer: () => ({ getChannelData: () => new Float32Array(32000) }),
  }
  const mix = AudioEngine.create(ctx)
  assert.equal(AudioEngine.steps * AudioEngine.interval, 80)
  for (let i = 0; i < AudioEngine.steps * 2; i++) mix.step(i % AudioEngine.steps, i * AudioEngine.interval)
  for (const name of ['tap', 'merge', 'win', 'error', 'undo', 'redo', 'sail', 'crew', 'conflict', 'force'])
    mix.cue(name)
  for (const name of Object.keys(Git.flags)) mix.cue(AudioEngine.effect('git ' + name, { out: '' }))
  assert.ok(starts.length > 1000)
  assert.equal(starts.length, stops.length)
  assert.ok(starts.every((t, i) => stops[i] > t && stops[i] - t < 4))
})
for (const [id, l] of Game.lessons.entries()) {
  test(l.title + ' · 通关与确定性回放', () => {
    const lane = Game.start(id)
    let f = Game.initial(lane)
    for (const [cmd] of l.steps) {
      const before = JSON.stringify(f)
      const next = Game.advance(lane, f, cmd)
      assert.equal(JSON.stringify(f), before)
      assert.equal(next.step, f.step + 1, cmd)
      f = next
      lane.events.push(cmd)
      lane.cursor++
    }
    assert.deepEqual(Game.rebuild(JSON.parse(JSON.stringify(lane))).at(-1), f)
  })
}
test('暂存的是 add 当时的内容', () => {
  const s = run(
    seed('empty'),
    'git init -b dev',
    'echo one > a',
    'git add a',
    'echo two > a',
    'git commit -m "first commit"',
  )
  assert.equal(s.head, 'dev')
  assert.equal(tree(s).a, 'one\n')
  assert.equal(s.work.a, 'two\n')
  assert.deepEqual(Git.status(s), [' M a'])
  assert.equal(run(s, 'git restore a').work.a, 'one\n')
})
test('merge 的两个父引用、快进保护和分支指针', () => {
  const s = seed(),
    m = run(s, 'git merge feature')
  assert.equal(resolve(m, 'HEAD^2'), s.refs.feature)
  assert.equal(resolve(m, 'HEAD~1'), s.refs.main)
  assert.equal(m.refs.feature, s.refs.feature)
  assert.ok(exec(s, 'git merge --ff-only feature').error)
  const f = seed('ff')
  assert.equal(run(f, 'git merge feature').seq, f.seq)
  assert.equal(run(f, 'git merge --no-ff feature').seq, f.seq + 1)
  assert.equal(tip(run(f, 'git merge --squash feature')), tip(f))
})
test('rebase 保留补丁，旧提交仍可用哈希取回', () => {
  const s = seed('rebase'),
    m = run(s, 'git rebase main')
  assert.equal(resolve(m, 'HEAD~2'), m.refs.main)
  assert.equal(m.objects[tip(m)].from, tip(s))
  assert.ok(!ancestors(m, tip(m)).has(tip(s)))
  assert.equal(resolve(m, 'ORIG_HEAD'), tip(s))
  assert.equal(tree(m)['light.css'], tree(s)['light.css'])
})
test('交互变基支持改名和压缩', () => {
  const s = seed('rebase'),
    base = 'git rebase -i HEAD~2'
  const plan = exec(s, base).plan.split('\n')
  const todo = plan[0].replace('pick', 'reword') + ' 改名\n' + plan[1].replace('pick', 'squash')
  const m = run(s, base + ' --todo "' + todo + '"')
  assert.equal(resolve(m, 'HEAD^'), resolve(s, 'HEAD~2'))
  assert.deepEqual(tree(m), tree(s))
  assert.match(m.objects[tip(m)].msg, /改名/)
})
test('冲突未暂存时不可提交，abort 还原', () => {
  const a = seed('conflict')
  for (const [s, op] of [
    [a, 'merge feature'],
    [run(a, 'git switch feature'), 'rebase main'],
  ]) {
    const c = run(s, 'git ' + op)
    assert.equal(c.pending.unmerged[0], 'map.json')
    assert.ok(exec(c, 'git commit -m mistake').error)
    const back = run(c, 'git ' + op.split(' ')[0] + ' --abort')
    assert.equal(tip(back), tip(s))
    assert.equal(back.head, s.head)
    assert.deepEqual(back.work, s.work)
  }
})
test('fetch 之前不可直接解析远端新哈希，fetch 不改变 HEAD', () => {
  const a = seed('pull'),
    id = a.remotes.origin.refs.main
  assert.ok(exec(a, 'git show ' + id).error)
  const s = run(a, 'git fetch')
  assert.equal(resolve(s, id), id)
  assert.notEqual(tip(s), id)
  assert.equal(tip(s), tip(a))
  assert.deepEqual(s.work, a.work)
  const m = run(s, 'git pull --no-rebase')
  assert.equal(resolve(m, 'HEAD^2'), id)
  assert.equal(run(m, 'git push').remotes.origin.refs.main, tip(m))
})
test('强推租约和远端跟踪引用', () => {
  const s = seed('pull')
  assert.ok(exec(s, 'git push --force-with-lease').error)
  const m = run(s, 'git fetch', 'git push --force-with-lease')
  assert.equal(m.remotes.origin.refs.main, tip(s))
  assert.equal(m.tracking['origin/main'], tip(s))
})
test('分离 HEAD 提交不移动分支，标签可找回', () => {
  const s = seed()
  const m = run(
    s,
    'git switch --detach HEAD^',
    'git commit --allow-empty -m test',
    'git tag v1',
    'git switch main',
  )
  assert.deepEqual(s.refs, m.refs)
  assert.equal(resolve(m, 'HEAD@{1}'), m.tags.v1)
})
test('clone 与新的模拟远端', () => {
  const s = run(
    seed('clone'),
    'git clone origin',
    'git remote add mirror sim://backup',
    'git push mirror HEAD:copy',
  )
  assert.equal(s.remotes.mirror.refs.copy, tip(s))
  assert.deepEqual(s.work, tree(s))
})
test('无效输入失败不改变原状态', () => {
  const s = seed()
  for (const cmd of [
    'git add missing',
    'git commit -m x',
    'git reset --wrong',
    'git branch -d main',
    'git push origin missing',
    'git checkout nowhere',
    'git log "',
    'git switch __proto__',
    'git status --bad',
    'git branch constructor',
    'write ../bad v',
  ]) {
    const r = exec(s, cmd)
    assert.ok(r.error, cmd)
    assert.equal(r.s, s)
  }
  assert.deepEqual(Git.status(s), [])
})
