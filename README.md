# ⛵ tsugi

[在线游玩](https://ch1ld.github.io/tsugi/) · [下载最新单文件版](https://github.com/ch1ld/tsugi/releases/latest/download/tsugi.html)

一座岛，一次提交。把 Git 历史画成海图，亲手走一遍分叉、合并、变基、推送和回退。

下载仓库后直接打开 [index.html](index.html) 即可游玩。无需安装 Git、Node 或其他依赖。游戏里的命令只操作浏览器中的模拟仓库，地址为模拟数据，不会访问本机仓库或真实远端。

![海岛提交图与合并挑战](preview.png)

## 听见航线

第一次点击或按键后，配乐《顺风航线》和海浪声开始播放。点击右上角的扬声器可切换静音，设置里可以分别调整音乐、操作音效与海浪音量。音量设置只保存在本机，导入存档不会覆盖它。切到其他标签页时音频自动暂停。

合并时两侧的声音汇向中央，快进时只响一串上行短音。推送和拉取向相反方向移动，推送被拒、发生冲突和强推覆盖则各有警示音。试着撤销再重做，听听音高的方向。

配乐、音色及音效都写在 [sound.js](sound.js) 中，由 Web Audio 实时合成，随本项目采用 MIT 许可。没有外部录音、音色包或需要联网加载的音乐资源。

## 先试这一局

1. 第一关在 `main` 上执行 `git merge feature`。点开新岛，沿两个父哈希回看合并前的分支。
2. 按 Ctrl + Z 退回分叉点，执行 `git switch feature` 和 `git rebase main`。对比灰色旧岛与新哈希，再切回 `main` 运行 `git merge --ff-only feature`。
3. 打开自由沙盒，选择「远端分叉」。先试 `git push`，观察拒绝原因。执行 `git fetch`，比较本地的 `origin/main` 与远端的 `main`。试试 `git pull --rebase` 再推送。
4. 在时光回溯里返回原点，改用 `git pull --no-rebase`。看看多出了哪座岛。

## 玩法

- 14 关带有推荐命令、逐步目标和原理提示。沙盒提供 10 个起始场景，船员可以独立向模拟远端提交。
- 点击哈希或岛屿查看父节点、文件快照和变化。海图可拖动、缩放、全屏，点击缩放百分比复位。
- 点击文件编辑、暂存或查看三个区域的版本。终端支持 ↑ ↓ 历史、Tab 补全、`git help`、`git help <命令>` 和 `clear`。点命令图鉴的示例可以先把命令填入终端。
- Ctrl + Z 和 Ctrl + Y 回退、重做整个模拟世界。回溯后执行新命令会替换后续记录。真实 Git 的 `reset`、`revert` 和 `reflog` 各有不同的作用范围。
- 浏览器本地保存当前关卡、通关标记和沙盒。切换关卡或沙盒场景会重开相应航程。顶部存档菜单可以导入和导出 JSON。每段航程最多 500 次操作。文件内容及命令都包含在存档中，分享前请检查隐私。跨浏览器、移动文件或清除站点数据前建议导出。

## 命令速查

| 类别 | 模拟命令 |
| --- | --- |
| 文件 | `ls` `cat` `touch` `write` `edit` `echo >` `echo >>` `cp` `mv` `rm` |
| 仓库及索引 | `init` `clone` `config` `status` `add` `rm` `mv` `commit` `restore` `clean` `stash` |
| 查询 | `help` `log` `show` `diff` `reflog` `rev-parse` `ls-files` `merge-base` `cat-file` |
| 分支及历史 | `branch` `switch` `checkout` `tag` `merge` `rebase` `reset` `revert` `cherry-pick` |
| 协作 | `remote` `fetch` `pull` `push` |

可用 `HEAD~2`、`HEAD^2`、`HEAD@{1}`、`ORIG_HEAD`、分支名和哈希前缀指定提交。试试 `git rebase -i HEAD~2`，通过编辑计划来重排、改名、压缩或丢弃提交。

## 模拟范围

教学模型自研，选择性实现常用 Git 语义。哈希是确定性的七位游戏标识。文件是纯文本，合并按整份文件做三方比较，同一文件的不同改动也可能冲突。补丁重放、编辑器、配置、标签、路径匹配、日志和错误输出均有简化。交互式变基支持 pick、reword、drop、squash 和 fixup。默认 pull 采用合并策略。远端视图展示 origin，其他模拟远端可以通过命令或分支面板查看。

终端只解析受支持的命令，不运行系统 shell。没有真实网络传输、对象回收、权限模型、子模块、钩子或完整的 Git 参数兼容性。特别是强推、清理和硬回退，请勿在真实仓库里照搬试验。

## 开发

浏览器直接加载静态文件。可选用 Node.js 22+ 运行测试和制作单文件离线版。

```sh
node --test test.cjs
node build.cjs
```

生成物为 `dist/tsugi.html`。源代码分为 `git.js`（状态与命令）、`game.js`（关卡与回放）、`art.js`（像素素材）和 `app.js`（海图与交互）。修改命令语义或场景时请注意旧存档依赖确定性回放。

## License

[MIT](LICENSE) © 2026 ch1ld
