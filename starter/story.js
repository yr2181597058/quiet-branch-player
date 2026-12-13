// Edit the text, then reload index.html. No assets or server needed.
// A timed scene has duration (ms) + next. A choice waits. An ending holds.
const scenes = [
  { id: 'start', title: 'Two windows', body: 'A postcard arrives with no stamp.',
    duration: 3200, next: 'turn', sky: '#334768' },
  { id: 'turn', title: 'Which side do you read?', sky: '#625477', choices: [
    { label: 'The picture', to: 'front' },
    { label: 'The address', to: 'back' }
  ] },
  { id: 'front', title: 'A light across the street',
    body: 'In the photograph, someone is waving from your window.', sky: '#b56739' },
  { id: 'back', title: 'A familiar hand',
    body: 'You wrote this address tomorrow.', sky: '#276578' }
];

QuietBranch.mount(document.querySelector('#story'), {
  start: 'start',
  scenes,
  render(scene) {
    const plate = document.createElement('div');
    plate.style.height = '100%';
    plate.style.background =
      'radial-gradient(circle at 77% 23%, #ffe5b0 0 2%, transparent 2.2%), ' +
      'linear-gradient(145deg, #101925, ' + scene.sky + ')';
    return plate;
  }
});
