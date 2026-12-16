# Quiet Branch

[Play The Last Ferry](https://yr2181597058.github.io/quiet-branch-player/) · [Download ZIP](https://github.com/yr2181597058/quiet-branch-player/archive/refs/heads/main.zip) · [简体中文](README.zh-CN.md)

Quiet Branch lets you share an interactive story as a folder. Open the demo and watch the ferry leave. When the fog rolls in, follow the beam or the bell. The story waits for you.

Use it for a short interactive film, a visual story, or a branching lesson. The six-scene English and Chinese demo uses inline SVG, CSS and plain JavaScript. There are no dependencies, accounts, media downloads or build steps.

## Ecdysis case study: White Jiao, early vs. later

Ecdysis is a separate cinematic project. These two short, silent in-game excerpts show the original white serpent and a later revision of the same character. They are different shots, not a controlled same-camera comparison.

| Early prototype | Later revision |
| --- | --- |
| [![Early White Jiao](showcase/white-jiao/white-jiao-early.jpg)](https://yr2181597058.github.io/quiet-branch-player/showcase/white-jiao/#early) | [![Later White Jiao](showcase/white-jiao/white-jiao-later.jpg)](https://yr2181597058.github.io/quiet-branch-player/showcase/white-jiao/#later) |
| [Watch early clip](https://yr2181597058.github.io/quiet-branch-player/showcase/white-jiao/#early) · [MP4](https://raw.githubusercontent.com/yr2181597058/quiet-branch-player/main/showcase/white-jiao/white-jiao-early.mp4) | [Watch later clip](https://yr2181597058.github.io/quiet-branch-player/showcase/white-jiao/#later) · [MP4](https://raw.githubusercontent.com/yr2181597058/quiet-branch-player/main/showcase/white-jiao/white-jiao-later.mp4) |
| Rounder red eye and a smoother head outline. | Tighter eyelids, more defined scales, and a clearer jaw-to-neck transition. |

The footage is a showcase, not part of the MIT-licensed player. The film, 3D models, and project source are not included.

## Try it

Unzip the folder and open **index.html** in a modern browser with JavaScript enabled. Keep the CSS and both scripts beside it. Start the ferry and wait 4.6 seconds. The film holds until you choose:

- **Follow the beam** → headland → new keeper.
- **Follow the bell** → channel → passage home.

Each path has a 5.1-second shot after the choice. The progress bar measures one shot, not time spent deciding. Replay clears the route. Switching language resets the story. There is no persistent storage.

Tab to the stage; Space toggles playback there. Use numbered keys at the fork, Right Arrow to advance timed shots, or activate a focused button with Enter/Space. On touch screens, tap the in-frame controls. Hiding the tab pauses playback. The wave button toggles the dissolve; the system’s reduced-motion setting takes priority.

## Write another story

Try the [minimal starter](https://yr2181597058.github.io/quiet-branch-player/starter/), or open `starter/index.html` from the ZIP. Edit `starter/story.js` to rename the choices and change where they lead. The starter has four scenes and two endings.

Keep `quiet-branch.js` and `quiet-branch.css`. Replace the demo code in `scene.js` with a local script that mounts a graph into the stage. For example:

```js
const player = QuietBranch.mount(document.querySelector('#film'), {
  start: 'fork',
  scenes: [
    {id:'fork', title:'Where next?', choices:[
      {label:'North', to:'hill'}, {label:'South', to:'sea'}
    ]},
    {id:'hill', title:'The hill'},
    {id:'sea', title:'The sea'}
  ],
  render(shot) {
    const plate = document.createElement('div');
    plate.className = 'my-' + shot.id;
    return plate;
  }
});
```

Provide styles or a fresh decorative SVG element for each plate. Keep essential information in `title` and optional `body`. The example demonstrates portrait reframing and custom control labels. Use `develop: false` to start without the dissolve.

Each scene needs a unique string `id` and a `title`. Add either `duration` (positive milliseconds) and `next`, or two to four `choices`. Neither means a held ending. The player rejects missing targets, cycles and unreachable scenes. Keep scripts and artwork trusted; this is not a sandbox.

Use `snapshot()` or listen for `qbchange` on the stage to read `id`, `state`, `elapsed` and `history`. Controls: `togglePlay()`, `pause()`, `choose(zeroBasedIndex)`, `next()`, `restart()`, `destroy()`. Call `destroy()` before remounting.

## Test and report a problem

Open `tests/index.html` in a foreground browser tab or [run the checks online](https://yr2181597058.github.io/quiet-branch-player/tests/). The checks cover graph validation, distinct endings, replay, shortcuts, and remounting. No install is required.

Found a bug or tried this in a story? [Open an issue](https://github.com/yr2181597058/quiet-branch-player/issues) with your browser, the steps you took, and what you expected to happen. Include a small story graph if you can reproduce it there.

`MANIFEST.sha256` lists the source files. Released under the [MIT License](LICENSE).
