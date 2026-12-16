# Quiet Branch｜互动短片播放器

[在线试玩《末班渡船》](https://yr2181597058.github.io/quiet-branch-player/) · [下载 ZIP](https://github.com/yr2181597058/quiet-branch-player/archive/refs/heads/main.zip) · [English](README.md)

把一个文件夹发给读者，就能让他们离线体验你的互动故事。示例《末班渡船》有六个场景、两个结局，默认英文，可切换中文。选择直接出现在画面里，等观众决定再播。画面由内嵌 SVG 和 CSS 绘制，全程无声，不联网，无需账号、安装依赖或构建。

## 《蜕》案例：白蛇早期与后期

《蜕》是独立于本播放器的影视互动项目。下面两段无声实机片段展示同一只白蛇（白蛟）的早期与后期版本，使用不同机位，不是同机位测试。

| 早期原型 | 后期版本 |
| --- | --- |
| [![早期白蛇](showcase/white-jiao/white-jiao-early.jpg)](https://yr2181597058.github.io/quiet-branch-player/showcase/white-jiao/#early) | [![后期白蛇](showcase/white-jiao/white-jiao-later.jpg)](https://yr2181597058.github.io/quiet-branch-player/showcase/white-jiao/#later) |
| [播放早期](https://yr2181597058.github.io/quiet-branch-player/showcase/white-jiao/#early) · [MP4](https://raw.githubusercontent.com/yr2181597058/quiet-branch-player/main/showcase/white-jiao/white-jiao-early.mp4) | [播放后期](https://yr2181597058.github.io/quiet-branch-player/showcase/white-jiao/#later) · [MP4](https://raw.githubusercontent.com/yr2181597058/quiet-branch-player/main/showcase/white-jiao/white-jiao-later.mp4) |
| 红瞳更圆，头部轮廓更平顺。 | 眼睑收紧，鳞片层次和下颌到颈部的衔接更清楚。 |

短片仅供展示，不随播放器采用 MIT 授权；不包含正片、模型或《蜕》的项目源码。

## 体验

解压后用启用 JavaScript 的现代浏览器打开 **index.html**，保留同目录的样式表和两个脚本。点「启航」后，约 4.6 秒到岔口。此时没有倒计时，也不能跳过选择。

- **追随灯光**：登上灯楼，成为下一任守塔人。
- **循着钟声**：驶过浅滩，领小船归航。

选择后再播 5.1 秒，到达对应结局。进度条只表示当前镜头。重播清空路线，切换语言回到起点，不写入存档。

可点按按钮，也可按 Tab 聚焦舞台，再用空格播放或暂停、数字键选择、右方向键跳过计时镜头。按钮聚焦时按空格或回车执行该按钮。切出页面会暂停。波纹按钮切换显影转场；系统「减少动态效果」设置优先。

## 换成自己的故事

先打开 [最小模板](https://yr2181597058.github.io/quiet-branch-player/starter/)，也可以解压后本地打开 `starter/index.html`。编辑 `starter/story.js` 即可修改路线和文字，模板包含四幕和两个结局。

保留 `quiet-branch.js` 和 `quiet-branch.css`，把 `scene.js` 换成自己的本地示例。最短挂载代码见 [英文说明](README.md)。原示例也展示了竖屏如何重新构图，以及怎样替换控件文字。

`QuietBranch.mount(容器, { start, scenes, render })` 接收起点 ID、场景列表和绘图函数。每幕需要唯一字符串 `id` 与 `title`，可填 `body`。三类镜头：

| 类型 | 配置 |
|---|---|
| 计时 | `duration` 填正毫秒数，`next` 指向下一幕 |
| 停选 | `choices` 列出 2 至 4 个 `{ label, to }` 选项 |
| 结局 | 不填以上字段，定格等候重播 |

路线必须能从起点到达所有镜头，不能有环或失效跳转。`render(镜头, 序号)` 每次返回新元素，例如装饰性 SVG。关键信息写进标题和正文，使用可信脚本和素材。传入 `develop: false` 可默认关闭显影。

调用 `snapshot()` 或监听容器的 `qbchange` 事件可查看当前镜头、播放状态、已用毫秒数和路线。`choose(序号)` 从 0 编号。重新挂载前调用 `destroy()`。

## 自测与反馈

保持标签页在前台，打开 `tests/index.html` 或[在线自测](https://yr2181597058.github.io/quiet-branch-player/tests/)。测试覆盖路线校验、不同结局、重播、键盘操作与重复挂载，无需安装依赖。

发现问题或用它讲了一个故事？欢迎[提交 Issue](https://github.com/yr2181597058/quiet-branch-player/issues)，附浏览器、复现步骤与预期行为。

`MANIFEST.sha256` 列出源文件校验值。本项目采用 [MIT 许可证](LICENSE)。
