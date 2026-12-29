const Game = (() => {
  const { tip, tree, ancestors } = Git
  const last = (s) => s.objects[tip(s)]
  const merged = (s) =>
    s.head === 'main' && last(s)?.parents.length === 2 && ancestors(s, tip(s)).has(s.refs.feature)
  const lesson = (kind, title, goal, why, steps) => ({ kind, title, goal, why, steps })
  const lessons = [
    lesson(
      'merge',
      '合并两条航线',
      '把 `feature` 分支上的灯塔合并到 `main`，保留两条分支的提交历史。',
      '合并方向由 HEAD 决定。你在 main 上执行 merge feature，会产生一个有两个父提交的新节点。feature 和远端都留在原地。点击新岛查看两个父哈希。',
      [['git merge feature', merged]],
    ),
    lesson(
      'basic',
      '装船与启航',
      '创建日志，放进暂存区，再提交到 `main`。观察三个区域如何变化。',
      '工作区存放当前文件，add 把当时的内容复制到暂存区，commit 保存整个暂存区的快照。add 后再次编辑的内容要重新暂存。',
      [
        ['echo sea > log.txt', (s) => !!s.work['log.txt']],
        ['git add log.txt', (s) => !!s.index['log.txt']],
        ['git commit -m "航海日志"', (s) => !!tree(s)['log.txt']],
      ],
    ),
    lesson(
      'basic',
      '开辟新航线',
      '新建并切换到 `dock`，提交一座码头，然后回到 `main`。',
      'branch 只创建指针，switch 移动 HEAD。switch -c 把两步合在一起。切回 main 之后，dock 的提交还在，工作区已经切回原来的快照。',
      [
        ['git switch -c dock', (s) => s.head === 'dock'],
        ['touch dock.md', (s) => 'dock.md' in s.work],
        ['git add .', (s) => 'dock.md' in s.index],
        ['git commit -m "码头"', (s) => 'dock.md' in tree(s, s.refs.dock || null)],
        ['git switch main', (s) => s.head === 'main' && 'dock.md' in tree(s, s.refs.dock || null)],
      ],
    ),
    lesson(
      'ff',
      '顺流快进',
      '让 `main` 追上 `feature`，不产生额外的合并提交。',
      '当当前提交是目标的祖先，Git 可以直接前移指针。--ff-only 在已经分叉时会拒绝，--no-ff 则会刻意留下合并节点。',
      [['git merge --ff-only feature', (s) => s.refs.main === s.refs.feature && !!s.refs.main]],
    ),
    lesson(
      'rebase',
      '改写航迹',
      '把 `feature` 独有的两次提交依次重放到 `main` 之上，观察新旧哈希。',
      'rebase 逐一重放补丁，父提交发生变化，即使文件相同也会产生新哈希。旧节点在回溯记录里仍可查看。不要随意改写别人已基于它开发的历史。',
      [
        [
          'git rebase main',
          (s) => s.head === 'feature' && last(s)?.from && ancestors(s, tip(s)).has(s.refs.main),
        ],
      ],
    ),
    lesson(
      'remote',
      '侦察远端',
      '船员推送了新日志。先更新 `origin/main`，再把本地分支快进到它。',
      '先切换海图上方的「远端」。origin/main 是本地记录的远端位置。fetch 只更新这份记录，merge 才把它整合进当前分支。',
      [
        ['git fetch origin', (s) => s.tracking['origin/main'] === s.remotes.origin?.refs.main],
        [
          'git merge --ff-only origin/main',
          (s) => !!tree(s)['crew.txt'] && tip(s) === s.remotes.origin?.refs.main,
        ],
      ],
    ),
    lesson(
      'pull',
      '先拉取，再推送',
      '本地和远端各有新提交。先体验推送被拒，再拉取、变基并推送。',
      'push 希望远端旧位置是新位置的祖先。pull --rebase 会先 fetch 再 rebase，pull --no-rebase 则选择 merge。两种整合都保留船员成果。',
      [
        ['git push', (s, r) => (r.error && r.out.includes('non-fast-forward')) || !!tree(s)['crew.txt']],
        ['git pull --rebase', (s) => !!tree(s)['crew.txt'] && !!tree(s)['boat.txt']],
        [
          'git push',
          (s) => tip(s) === s.remotes.origin?.refs.main && !!tree(s)['crew.txt'] && !!tree(s)['boat.txt'],
        ],
      ],
    ),
    lesson(
      'depth',
      '回退的三种深度',
      '撤回最近提交，依次查看 `--soft`、`--mixed` 与 `--hard` 对文件的影响。',
      'soft 只移动分支，mixed 还重置暂存区，hard 同时覆盖已跟踪的工作区内容。本关后两步用 HEAD，避免重复后退。观察 light.css 从珊瑚色恢复成蓝色。',
      [
        [
          'git reset --soft HEAD~1',
          (s) => tree(s)['light.css'] === 'color: blue' && s.index['light.css'] === 'color: coral',
        ],
        [
          'git reset --mixed HEAD',
          (s) => s.index['light.css'] === 'color: blue' && s.work['light.css'] === 'color: coral',
        ],
        [
          'git reset --hard HEAD',
          (s, r, c) => c.includes('reset --hard') && !r.error && s.work['light.css'] === 'color: blue',
        ],
      ],
    ),
    lesson(
      'conflict',
      '解决海图冲突',
      '两条分支改了同一张海图。合并时选择 `feature` 的版本，标记解决并继续。',
      '合并时 ours 是当前 HEAD，theirs 是正在合入的版本。你也可以在工作区手工编辑 map.json 后 add。rebase 冲突时 ours 是已经重放到的上游一侧。',
      [
        ['git merge feature', (s) => s.pending?.op === 'merge'],
        [
          'git restore --theirs map.json',
          (s) => s.work['map.json'] === 'east' || !s.work['map.json']?.includes('<<<<<<<'),
        ],
        ['git add map.json', (s) => s.pending && !s.pending.unmerged.length],
        ['git merge --continue', merged],
      ],
    ),
    lesson(
      'merge',
      '只摘一颗果实',
      '取出 `feature` 的第一笔独有提交，在 `main` 上应用同样的补丁。',
      'cherry-pick 只复制选中提交的变化。feature~1 指向 feature 的第一个父节点。新提交的父节点和哈希都发生变化。',
      [
        [
          'git cherry-pick feature~1',
          (s) => !!tree(s)['beacon.js'] && !tree(s)['light.css'] && s.head === 'main',
        ],
      ],
    ),
    lesson(
      'reset',
      '安全撤销',
      '用一次新提交抵消上次点灯操作，保留之前的历史。',
      'revert 生成反向补丁，原提交仍可达。适合已经共享的历史。游戏工具栏中的撤销会回到整个模拟世界的过去，真实 Git 没有这个按钮。',
      [['git revert HEAD', (s) => s.seq > 3 && !tree(s)['light.css'] && last(s)?.msg.startsWith('Revert')]],
    ),
    lesson(
      'dirty',
      '临时靠岸',
      '把未跟踪文件一起收进储藏，查看列表，再恢复日志。',
      'stash -u 会连同未跟踪文件一起保存。apply 保留储藏，pop 成功后移除储藏。',
      [
        ['git stash push -u', (s) => s.stash.length > 0],
        ['git stash list', (s, r, c) => c.endsWith('stash list') && !r.error],
        ['git stash pop', (s) => !s.stash.length && !!s.work['note.txt']],
      ],
    ),
    lesson(
      'reset',
      '找回失落的岛',
      '先硬回退一笔，通过 `reflog` 找到旧 HEAD，再把它救回来。',
      'reflog 记录本地引用走过的位置。HEAD@{1} 表示 HEAD 上一次的位置。真实环境的日志会过期，不能把它当永久备份。',
      [
        ['git reset --hard HEAD~1', (s) => !tree(s)['light.css']],
        ['git reflog', (s, r, c) => c.endsWith('reflog') && !r.error],
        ['git reset --hard HEAD@{1}', (s) => !!tree(s)['light.css']],
      ],
    ),
    lesson(
      'pull',
      '强推的代价',
      '试试带租约的强推，再观察普通强推会让远端失去哪一座岛。',
      '--force-with-lease 要求远端与上次记录一致。--force 会越过保护，覆盖他人的提交。这里只是模拟实验。完成后切到远端看红色断线，也可以撤销重试。',
      [
        ['git push --force-with-lease', (s, r) => r.error && r.out.includes('stale info')],
        ['git push --force', (s, r) => !r.error && r.out.includes('强推覆盖')],
      ],
    ),
  ]
  const scenarios = {
    merge: '分叉的航线',
    basic: '干净的仓库',
    empty: '空白仓库',
    pull: '远端分叉',
    remote: '远端领先',
    conflict: '文件冲突',
    rebase: '变基练习',
    ff: '快进合并',
    dirty: '未跟踪文件',
    clone: '等待克隆',
  }
  function start(id = 0, kind = 'merge') {
    const lesson = lessons[id]
    return { id, kind: lesson?.kind || kind, events: [], cursor: 0 }
  }
  function initial(lane) {
    const s = Git.seed(lane.kind)
    return { s, step: 0 }
  }
  function advance(lane, prev, cmd) {
    const result =
      cmd === '@crew'
        ? { s: Git.teammate(prev.s), out: '船员向 origin/main 推送了新日志 · 本地尚未 fetch' }
        : Git.exec(prev.s, cmd)
    const test = lessons[lane.id]?.steps[prev.step]?.[1]
    return { ...result, step: prev.step + (test?.(result.s, result, cmd) ? 1 : 0) }
  }
  function rebuild(lane) {
    const frames = [initial(lane)]
    for (const cmd of lane.events) frames.push(advance(lane, frames.at(-1), cmd))
    return frames
  }
  return { start, initial, advance, rebuild, lessons, scenarios }
})()
if (typeof module !== 'undefined') module.exports = Game
