# Quiet Branch

[简体中文](README.zh-CN.md) · Initial release

A small, silent browser player for stories that wait for the viewer. The included example, **The Last Ferry**, has six scenes and two possible endings. It uses inline SVG, CSS and plain JavaScript. No dependencies, accounts, media files, network requests or build step.

## Try it

Unzip the folder and open **index.html** in a modern browser with JavaScript enabled. Keep the CSS and both scripts beside it. Start the ferry and wait 4.6 seconds. The film holds until you choose:

- **Follow the beam** → headland → new keeper.
- **Follow the bell** → channel → passage home.

Each path has a 5.1-second shot after the choice. The progress bar measures one shot, not time spent deciding. Replay clears the route. Switching language resets the story. There is no persistent storage.

Tab to the stage; Space toggles playback there. Use numbered keys at the fork, Right Arrow to advance timed shots, or activate a focused button with Enter/Space. On touch screens, tap the in-frame controls. Hiding the tab pauses playback. The wave button toggles the dissolve; the system’s reduced-motion setting takes priority.

## Write another story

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

`MANIFEST.sha256` lists the other source files. Released under the [MIT License](LICENSE).
