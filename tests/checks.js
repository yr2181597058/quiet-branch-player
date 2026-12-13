// Open tests/index.html locally. No packages, server or network required.
(() => {
  'use strict';
  const fixture = document.querySelector('#fixture');
  const result = document.querySelector('#result');
  const checks = document.querySelector('#checks');
  const scenes = [
    { id: 'start', title: 'Begin', duration: 5000, next: 'fork' },
    { id: 'fork', title: 'Which way?', choices: [
      { label: 'Left', to: 'a' }, { label: 'Right', to: 'b' }
    ] },
    { id: 'a', title: 'Left bank' },
    { id: 'b', title: 'Right bank' }
  ];
  const options = { start: 'start', scenes, render: () => document.createElement('div') };
  let passed = 0;
  function assert(condition, message) {
    if (!condition) throw Error(message);
  }
  function check(name, test) {
    const row = document.createElement('li');
    const stage = document.createElement('section');
    fixture.append(stage);
    let player;
    try {
      player = QuietBranch.mount(stage, options);
      test(player, stage);
      passed++;
      row.textContent = 'PASS · ' + name;
    } catch (error) {
      row.textContent = 'FAIL · ' + name + ': ' + error.message;
    } finally {
      player?.destroy();
      stage.remove();
      checks.append(row);
    }
  }
  function rejected(name, graph, expected) {
    check(name, (_, stage) => {
      const previous = stage.firstElementChild;
      let message;
      try { QuietBranch.mount(stage, { ...options, scenes: graph }); }
      catch (error) { message = error.message; }
      assert(message && expected.test(message), 'Unexpected result: ' + message);
      assert(stage.firstElementChild === previous, 'Existing player changed');
    });
  }
  rejected('Duplicate ID', [...scenes, scenes[0]], /duplicate id/);
  rejected('Unknown target', scenes.slice(0, -1), /Unknown target/);
  rejected('Cycle', [{ ...scenes[0], next: 'start' }], /Cycle/);
  rejected('Unreachable scene', [...scenes, { id: 'extra', title: 'Extra' }], /Unreachable/);
  rejected('Mixed timer and choice', [{ ...scenes[0], choices: scenes[1].choices }], /Invalid gate/);
  rejected('Nonpositive duration', [{ ...scenes[0], duration: 0 }], /Invalid timed/);
  check('Start and pause', (player, stage) => {
    assert(stage.dataset.state === 'ready', 'Expected ready');
    stage.querySelector('.qb-begin').click();
    assert(player.snapshot().state === 'playing', 'Expected playing');
    player.pause();
    assert(player.snapshot().state === 'paused', 'Expected paused');
  });
  check('A gate cannot be skipped', (player, stage) => {
    player.next();
    assert(!player.next() && !player.choose(2), 'Accepted invalid navigation');
    assert(stage.querySelector('.qb-next').disabled, 'Next still enabled');
    assert(player.snapshot().state === 'choice', 'Gate did not hold');
  });
  check('Both branches and replay', (player, stage) => {
    player.next();
    stage.querySelector('.qb-option').click();
    assert(player.snapshot().id === 'a', 'Wrong first ending');
    stage.querySelector('.qb-begin').click();
    assert(player.snapshot().history.join() === 'start', 'Replay retained old route');
    player.next();
    stage.dispatchEvent(new KeyboardEvent('keydown', { key: '2' }));
    const { history, state } = player.snapshot();
    assert(history.join() === 'start,fork,b' && state === 'ended', 'Wrong second route');
  });
  check('Event history is a copy', (player, stage) => {
    let event;
    stage.addEventListener('qbchange', e => { event = e.detail; }, { once: true });
    player.next();
    assert(event.id === 'fork' && event.state === 'choice', 'Event out of sync');
    event.history.length = 0;
    assert(player.snapshot().history.length === 2, 'History was mutable');
  });
  check('Repeated teardown leaves a remounted player intact', (old, stage) => {
    old.destroy();
    const fresh = QuietBranch.mount(stage, options);
    try {
      old.destroy();
      assert(stage.querySelector('.qb-begin'), 'Old player removed the new controls');
      stage.querySelector('.qb-next').click();
      assert(fresh.snapshot().id === 'fork', 'New controls inactive');
    } finally { fresh.destroy(); }
  });
  const count = checks.childElementCount;
  result.textContent = passed + ' / ' + count + ' passed';
  result.dataset.status = passed === count ? 'pass' : 'fail';
  document.title = result.dataset.status.toUpperCase() + ' · Quiet Branch';
})();
