/* Quiet Branch: no imports, no network calls, no global keyboard hooks. */
(function (scope) {
  'use strict';

  // Each node is either a timed shot, a choice gate or a held ending.
  // Validate before touching the live DOM. Loops must be explicit replays.
  function validate(scenes, start) {
    if (!Array.isArray(scenes) || !scenes.length) throw Error('Expected scenes');
    const graph = new Map();
    for (const shot of scenes) {
      if (!shot || typeof shot.id !== 'string' || !shot.id || graph.has(shot.id))
        throw Error('Invalid or duplicate id');
      const { id, next, duration, choices } = shot;
      if (typeof shot.title !== 'string' || !shot.title) throw Error('Missing title: ' + id);
      if (choices !== undefined) {
        if (!Array.isArray(choices) || choices.length < 2 || choices.length > 4 ||
            choices.some(c => !c || !c.label || typeof c.label !== 'string' || !c.to) ||
            next !== undefined || duration !== undefined)
          throw Error('Invalid gate: ' + id);
      } else if (next !== undefined || duration !== undefined) {
        if (!next || !Number.isFinite(duration) || duration <= 0)
          throw Error('Invalid timed shot: ' + id);
      }
      graph.set(id, { ...shot, choices: choices?.map(c => ({ ...c })) });
    }
    const done = new Set(), stack = new Set();
    function walk(id) {
      if (!graph.has(id)) throw Error('Unknown target: ' + id);
      if (stack.has(id)) throw Error('Cycle at: ' + id);
      if (done.has(id)) return;
      stack.add(id);
      const shot = graph.get(id);
      if (shot.next) walk(shot.next);
      if (shot.choices) for (const c of shot.choices) walk(c.to);
      stack.delete(id);
      done.add(id);
    }
    walk(start);
    if (done.size !== graph.size) throw Error('Unreachable scene');
    return graph;
  }

  const defaults = {
    begin: 'Begin', play: 'Play', pause: 'Pause', choose: 'Choose a signal',
    replay: 'Replay', advance: 'Next scene', rewind: 'Restart',
    motion: 'Ink dissolve', reduced: 'Reduced motion', meter: 'Shot progress'
  };
  const icons = {
    play: 'M6 4L20 12L6 20Z',
    pause: 'M7 5V19M17 5V19',
    advance: 'M5 5L15 12L5 19ZM19 5V19',
    rewind: 'M4 9A8 8 0 1 1 5 17M4 3V9H10',
    motion: 'M3 12Q6 5 12 12T21 12M3 17Q6 10 12 17T21 17M3 7Q6 0 12 7T21 7',
    arrow: 'M4 12H20M14 6L20 12L14 18'
  };
  function icon(type) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg'), path = document.createElementNS(ns, 'path');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    path.setAttribute('d', icons[type]);
    svg.append(path);
    return svg;
  }
  function make(tag, cls, text) {
    const el = document.createElement(tag);
    el.className = 'qb-' + cls;
    if (text) el.textContent = text;
    if (tag === 'button') el.type = 'button';
    return el;
  }
  function action(cls, name, symbol) {
    const btn = make('button', cls);
    btn.setAttribute('aria-label', name);
    btn.title = name;
    btn.append(icon(symbol));
    return btn;
  }

  function mount(root, options) {
    const { scenes, start, render, labels = {}, develop = true } = options;
    const graph = validate(scenes, start);
    if (!root || typeof render !== 'function') throw Error('Expected a container and a render function');
    const words = { ...defaults, ...labels };
    const events = new AbortController();
    const listen = (el, type, fn) => el.addEventListener(type, fn, { signal: events.signal });
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let ink = Boolean(develop), current, state, elapsed, frame = 0, last = 0;
    let disposed = false, shots = 0;
    const history = [];
    const stage = make('div', 'stage'), art = make('div', 'art');
    const info = make('div', 'info'), chapter = make('div', 'chapter');
    const text = make('div', 'text'), heading = make('h1', 'heading'), caption = make('p', 'caption');
    const choices = make('div', 'choices'), controls = make('div', 'controls');
    const play = make('button', 'play'), advance = action('next', words.advance, 'advance');
    const reset = action('rewind', words.rewind, 'rewind'), toggle = action('motion', words.motion, 'motion');
    const meter = make('progress', 'meter'), clock = make('span', 'clock');
    text.setAttribute('aria-live', 'polite');
    text.setAttribute('aria-atomic', 'true');
    art.setAttribute('aria-hidden', 'true');
    choices.setAttribute('role', 'group');
    meter.setAttribute('aria-label', words.meter);
    meter.max = 1;
    clock.setAttribute('aria-hidden', 'true');
    text.append(heading, caption);
    info.append(chapter, text, choices);
    stage.append(art, info);
    controls.append(play, meter, clock, advance, reset, toggle);
    root.classList.add('qb');
    if (!root.hasAttribute('tabindex')) root.tabIndex = 0;
    root.replaceChildren(stage, controls);

    function snapshot() {
      return { id: current.id, state, elapsed, history: history.slice() };
    }
    function announce() {
      root.dataset.state = state;
      root.dataset.scene = current.id;
      const name = state === 'playing' ? words.pause : state === 'choice' ? words.choose :
                   state === 'ended' ? words.replay : state === 'ready' ? words.begin : words.play;
      play.replaceChildren(icon(state === 'playing' ? 'pause' : state === 'ended' ? 'rewind' : 'play'),
                           make('span', 'playtext', name));
      play.setAttribute('aria-label', name);
      play.disabled = state === 'choice';
      advance.disabled = !current.next;
      reset.disabled = state === 'ready';
      root.dispatchEvent(new CustomEvent('qbchange', { detail: snapshot() }));
    }
    function syncMotion() {
      const enabled = ink && !motion.matches;
      root.dataset.motion = enabled ? 'on' : 'off';
      toggle.disabled = motion.matches;
      toggle.setAttribute('aria-pressed', String(enabled));
      toggle.title = motion.matches ? words.reduced : words.motion;
      toggle.setAttribute('aria-label', toggle.title);
      if (!enabled) for (const el of art.querySelectorAll('.qb-outgoing')) el.remove();
    }
    function paint() {
      const progress = current.next ? Math.min(1, elapsed / current.duration) : 1;
      art.style.setProperty('--qb-t', String(progress));
      // Progress is local to a shot: unknown branches have no fake total runtime.
      if (Math.floor(progress * 250) !== Math.floor(meter.value * 250)) meter.value = progress;
      const value = current.next ? (elapsed / 1000).toFixed(1) + ' / ' +
        (current.duration / 1000).toFixed(1) + ' s' : current.choices ? 'Ⅱ' : '◆';
      if (clock.textContent !== value) clock.textContent = value;
    }
    function showArtwork() {
      const image = render({ ...current }, ++shots);
      if (!(image instanceof Element)) throw Error('Return a fresh element');
      const next = make('div', 'plate');
      next.append(image);
      for (const el of art.querySelectorAll('.qb-outgoing')) el.remove();
      const prev = art.firstElementChild;
      if (prev && ink && !motion.matches) {
        prev.style.setProperty('--qb-t', art.style.getPropertyValue('--qb-t'));
        prev.classList.add('qb-outgoing');
        // Only the prior plate dissolves. Never re-enable an earlier choice.
        const remove = () => prev.remove();
        prev.addEventListener('animationend', event => {
          if (event.target === prev) remove();
        }, { once: true });
        setTimeout(remove, 1150);
      } else prev?.remove();
      art.prepend(next);
    }
    function haltClock() {
      cancelAnimationFrame(frame);
      frame = last = 0;
    }
    function tick(now) {
      frame = 0;
      if (disposed || state !== 'playing') return;
      elapsed = Math.min(current.duration, elapsed + Math.max(0, now - last));
      last = now;
      paint();
      if (elapsed === current.duration) visit(current.next);
      else frame = requestAnimationFrame(tick);
    }
    function runClock() {
      if (document.hidden) { state = 'paused'; announce(); return; }
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
    function visit(id, ready = false) {
      haltClock();
      const inside = root.contains(document.activeElement);
      current = graph.get(id);
      elapsed = 0;
      history.push(id);
      state = current.choices ? 'choice' : !current.next ? 'ended' : ready ? 'ready' : 'playing';
      chapter.textContent = current.chapter || '';
      heading.textContent = current.title;
      caption.textContent = current.body || '';
      caption.hidden = !current.body;
      choices.setAttribute('aria-label', current.title);
      choices.replaceChildren();
      if (state === 'ready' || state === 'ended') {
        const button = make('button', 'begin', state === 'ready' ? words.begin : words.replay);
        button.append(icon(state === 'ready' ? 'arrow' : 'rewind'));
        button.addEventListener('click', togglePlay);
        choices.append(button);
      }
      for (const [n, item] of (current.choices || []).entries()) {
        const button = make('button', 'option');
        button.append(make('span', 'number', String(n + 1)), make('span', 'label', item.label), icon('arrow'));
        button.addEventListener('click', () => choose(n));
        choices.append(button);
      }
      showArtwork();
      paint();
      announce();
      if (inside) (choices.firstElementChild || play).focus({ preventScroll: true });
      if (state === 'playing') runClock();
    }
    function choose(index) {
      if (disposed || state !== 'choice' || !Number.isInteger(index) || !current.choices[index]) return false;
      visit(current.choices[index].to);
      return true;
    }
    function restart() {
      if (disposed) return;
      history.length = 0;
      visit(start);
    }
    function pause() {
      if (state !== 'playing' || disposed) return;
      haltClock();
      state = 'paused';
      announce();
    }
    function togglePlay() {
      if (disposed || state === 'choice') return;
      if (state === 'ended') return restart();
      if (state === 'playing') return pause();
      if (state === 'ready') { choices.replaceChildren(); play.focus({ preventScroll: true }); }
      state = 'playing';
      announce();
      runClock();
    }
    function next() {
      if (disposed || !current.next) return false;
      visit(current.next);
      return true;
    }
    listen(play, 'click', togglePlay);
    listen(advance, 'click', next);
    listen(reset, 'click', restart);
    listen(toggle, 'click', () => { ink = !ink; syncMotion(); });
    listen(motion, 'change', syncMotion);
    listen(document, 'visibilitychange', () => { if (document.hidden) pause(); });
    listen(root, 'keydown', event => {
      if (event.ctrlKey || event.altKey || event.metaKey || event.repeat) return;
      if (/^[1-4]$/.test(event.key) && state === 'choice') choose(Number(event.key) - 1);
      else if (event.key === 'ArrowRight') next();
      else if (event.key === ' ' && !event.target.closest('button')) togglePlay();
      else return;
      event.preventDefault();
    });
    syncMotion();
    visit(start, true);
    return {
      snapshot, choose, pause, togglePlay, next, restart,
      destroy() {
        // A host can run cleanup twice, even after mounting a new story.
        if (disposed) return;
        disposed = true; haltClock(); events.abort(); root.replaceChildren();
        for (const key of ['scene', 'state', 'motion']) delete root.dataset[key];
      }
    };
  }
  scope.QuietBranch = Object.freeze({ validate, mount });
})(window);
