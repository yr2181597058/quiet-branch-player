/* Demo artwork and script are separate from the player. All scenery is inline SVG. */
(() => {
  'use strict';
  const en = [
    ['departure', '01   /   OUTBOUND', 'The Last Ferry', 'A light moves across the inlet. Somewhere in the fog, a bell rings.'],
    ['crossing', '02   /   THE FORK', 'Which signal do you follow?', 'The tide leaves time for one turn.'],
    ['tower', '03 A   /   THE HEADLAND', 'Up the lantern stairs', 'The keeper lifts a small brass key from its hook.'],
    ['harbor', '03 B   /   THE CHANNEL', 'Through the shallows', 'Across the water, a little sail turns towards home.'],
    ['keeper', '04 A   /   LANDING', 'The new keeper', 'At dawn you light the lamp for the next ferry.'],
    ['drift', '04 B   /   OPEN WATER', 'The passage home', 'You guide the little boat through the last ribbon of fog.']
  ];
  const zh = [
    ['departure', '01   /   离港', '末班渡船', '一道灯光扫过海湾。雾里，有人敲了一声钟。'],
    ['crossing', '02   /   岔口', '循着哪道信号走？', '潮水只容你转一次舵。'],
    ['tower', '03 A   /   海岬', '登上灯楼', '守塔人从墙上摘下一把黄铜钥匙。'],
    ['harbor', '03 B   /   水道', '驶过浅滩', '水面那头，一叶小帆正要回家。'],
    ['keeper', '04 A   /   靠岸', '下一任守塔人', '天快亮了。你为下一班渡船点起灯。'],
    ['drift', '04 B   /   外海', '归航', '你领着那条小船，穿过了最后一缕雾。']
  ];
  function script(chinese) {
    const scenes = (chinese ? zh : en).map(([id, chapter, title, body]) => ({ id, chapter, title, body }));
    Object.assign(scenes[0], { duration: 4600, next: 'crossing' });
    scenes[1].choices = [
      { label: chinese ? '追随灯光' : 'Follow the beam', to: 'tower' },
      { label: chinese ? '循着钟声' : 'Follow the bell', to: 'harbor' }
    ];
    Object.assign(scenes[2], { duration: 5100, next: 'keeper' });
    Object.assign(scenes[3], { duration: 5100, next: 'drift' });
    return scenes;
  }

  // This markup is made only from constants, never from editable story text.
  function illustration(scene, serial) {
    const a = ['tower', 'keeper'].includes(scene.id);
    const b = ['harbor', 'drift'].includes(scene.id);
    const dawn = ['keeper', 'drift'].includes(scene.id);
    const gate = scene.id === 'crossing';
    const id = 'isle-' + serial + '-';
    const p = k => 'url(#' + id + k + ')';
    const sky = dawn ? ['#36506c', '#eb956b', '#ffdc99'] :
      b ? ['#061426', '#195c67', '#8bc5b6'] :
      a ? ['#102034', '#794654', '#ffc989'] :
      gate ? ['#08192a', '#315366', '#efa971'] : ['#061722', '#135060', '#e3a670'];
    const water = dawn ? ['#7b9292', '#304b53', '#142a34'] : ['#356474', '#143d4a', '#091f2a'];
    const lighthouse = b ? 'translate(780 265) scale(.39)' : a ? 'translate(-377 -118) scale(1.28)' : '';
    const skiff = b ? 'translate(998 585) scale(1.65)' : 'translate(907 552) scale(.85)';
    let s = 41238;
    const random = () => { s = (1664525 * s + 1013904223) >>> 0; return s / 4294967296; };
    const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
    const stars = repeat(99, () => {
      const x = Math.floor(random() * 1580), y = Math.floor(random() * 369), r = random() * 1.5 + .45;
      return '<circle cx="'+x+'" cy="'+y+'" r="'+r.toFixed(2)+'" opacity="'+(.28+random()*.65).toFixed(2)+'"/>';
    });
    const glints = repeat(245, () => {
      const x = Math.floor(random()*1600), y = 462+Math.floor(random()*364), l = Math.round(6+random()*76);
      return '<path d="M'+x+' '+y+'l'+l+' -2 -'+Math.round(.36*l)+' 4z" opacity="'+(.05+random()*.28).toFixed(2)+'"/>';
    });
    const path = repeat(86, j => {
      const x = Math.floor(875 + (random() - .5) * (55 + j * 2)), y = 458+j*3.9;
      const l = Math.round(6+random()*(18+j*.8));
      return '<path d="M'+x+' '+y.toFixed(1)+'l'+l+' -1 -'+Math.round(.43*l)+' 4z" opacity="'+(.1+random()*.58).toFixed(2)+'"/>';
    });
    const bays = repeat(20, j => {
      const x = 685+j*39;
      return '<rect x="'+x+'" y="'+(443-Math.floor(7*random()))+'" width="'+(2+4*random())+'" height="3" rx="1"/>';
    });
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 1600 900');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    svg.setAttribute('focusable', 'false');
    svg.innerHTML = `
      <defs>
        <linearGradient id="${id}sky" x2="0" y2="1">
          <stop stop-color="${sky[0]}"/><stop offset=".63" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/>
        </linearGradient>
        <linearGradient id="${id}sea" x2="0" y2="1">
          <stop stop-color="${water[0]}"/><stop offset=".48" stop-color="${water[1]}"/><stop offset="1" stop-color="${water[2]}"/>
        </linearGradient>
        <linearGradient id="${id}tower"><stop stop-color="#ffe6ac"/><stop offset=".6" stop-color="#b29779"/><stop offset=".61" stop-color="#4a4e4d"/><stop offset="1" stop-color="#1d3641"/></linearGradient>
        <linearGradient id="${id}beam"><stop stop-color="#ffdd97" stop-opacity="0"/><stop offset=".76" stop-color="#ffdd97" stop-opacity=".21"/><stop offset="1" stop-color="#fff3bb" stop-opacity=".89"/></linearGradient>
        <radialGradient id="${id}halo"><stop stop-color="#ffe387" stop-opacity=".68"/><stop offset=".35" stop-color="#ffcc71" stop-opacity=".25"/><stop offset="1" stop-color="#ffc66f" stop-opacity="0"/></radialGradient>
        <linearGradient id="${id}reef" x2=".3" y2="1"><stop stop-color="#1b3842"/><stop offset="1" stop-color="#061924"/></linearGradient>
        <linearGradient id="${id}fade" x2="0" y2="1"><stop stop-color="#061623" stop-opacity="0"/><stop offset="1" stop-color="#04111a" stop-opacity=".96"/></linearGradient>
      </defs>
      <g class="qb-framing">
        <path fill="${p('sky')}" d="M-350 -20H1960V475H-350Z"/>
        <g fill="#ffeac1" opacity="${dawn ? .15 : .88}">${stars}</g>
        <g transform="translate(889 ${dawn ? 391 : 166})">
          <circle r="${dawn ? 190 : 121}" fill="${p('halo')}"/>
          ${dawn ? '<circle r="63" fill="#ffe6a2"/>' : '<path d="M-20-45A49 49 0 1 0 42 28A55 55 0 0 1-20-45" fill="#fff0be"/>'}
        </g>
        <g fill="#e9d5ac" opacity=".17" class="qb-fog">
          <path d="M364 272Q689 238 803 265T1138 268L842 282 689 268Z"/>
          <path d="M645 301L920 281 1052 303 1469 268 1094 314 897 302Z"/>
          <path d="M1074 344Q1254 326 1328 343T1752 313L1601 337 1351 359Z"/>
        </g>
        <path fill="#365464" opacity=".56" d="M-300 404L201 257 319 323 478 294 586 358 722 323 817 377 886 352 931 391 1100 363 1214 402 1422 295 1684 354 2010 282V476H-300Z"/>
        <path fill="#243d4c" d="M-320 248L0 311 171 346 294 333 401 395 474 365 635 426 708 404 874 443 983 412 1123 432 1388 385 1670 430 1980 391V472H-320Z"/>
        <g fill="#f9b974">${bays}</g>
        <path fill="${p('sea')}" d="M-350 452H1980V938H-350Z"/>
        <path fill="#acbfb4" opacity=".42" d="M432 452H1589L1328 456 754 457Z"/>
        <g fill="#cce1db" class="qb-swell">${glints}</g>
        <g fill="${b ? '#afe7da' : '#ffd69c'}" class="qb-reflect">${path}</g>
        <g transform="${lighthouse}">
          <path fill="${p('reef')}" d="M975 519L1014 462 1041 458 1053 432 1105 416 1147 422 1199 390 1296 410 1425 461 1530 555 1520 604 1255 568 1109 550Z"/>
          <path fill="#547274" opacity=".56" d="M971 522L1014 462 1041 458 1055 430 1105 416 1085 435 1057 441 1044 473 1019 484 1000 519Z"/>
          <path fill="#142833" d="M1291 382L1412 405 1467 408 1587 447 1833 432 1900 711 1514 624 1234 565 1116 510 1224 468Z"/>
          <path fill="#345260" d="M1136 525L1202 430 1225 422 1197 458 1186 488ZM1377 421L1473 456 1434 457 1469 499 1403 466Z"/>
          <path fill="#061822" d="M996 552L1066 512 1116 532 1157 488 1251 492 1351 536 1412 523 1510 587 1689 538 1880 549 1917 755 1440 690 1265 566 1167 563 1111 555Z"/>
          <path fill="#89adae" opacity=".8" d="M922 525L973 517 1002 528 1060 524 998 534ZM1054 555L1144 558 1236 561 1097 565Z"/>
          <path fill="#14222a" d="M1145 413L1148 357H1245L1286 380V419Z"/>
          <path fill="#af9170" d="M1184 416V375L1210 357 1235 375V416Z"/>
          <path fill="#293b44" d="M1175 379L1208 349 1240 376 1232 376 1208 359 1183 379Z"/>
          <path fill="#ffc872" d="M1193 386H1202V399H1193ZM1213 386H1222V399H1213ZM1249 384H1256V396H1249Z"/>
          <g transform="translate(1147 202)">
            <path fill="${p('tower')}" d="M-26 12L-45 220H45L26 12Z"/>
            <path fill="#874339" d="M-31 73H31L34 115H-35Z"/><path fill="#211d25" opacity=".53" d="M4 73H31L34 115H5Z"/>
            <path d="M-10 224V197Q-8 184 5 193V224ZM-5 40H3V58H-5ZM-8 134H0V152H-8Z" fill="#13222b"/>
            <path d="M-35 10H35L28 28H-29ZM-37-24L0-52 37-24Z" fill="#142932"/>
            <path d="M0-66V-46M-30-22V12M30-22V12" stroke="#1b242b" stroke-width="5"/>
            <rect x="-25" y="-22" width="50" height="31" fill="#ffd37f"/>
            <path d="M-10-24V11M9-24V11" stroke="#69412f" stroke-width="4"/>
            <path d="M-39 9V-4H39V9M-41 10H41" fill="none" stroke="#132631" stroke-width="3"/>
            <g class="qb-beam">
              <path fill="${p('beam')}" d="M-4-10L-1190 38V373L-4 0Z"/>
              <path fill="${p('beam')}" d="M-4-10L-992 186V191L-4-5Z"/>
            </g>
            <circle cy="-7" r="90" fill="${p('halo')}"/><circle cy="-7" r="12" fill="#fff3bf"/>
          </g>
        </g>
        <g fill="none" stroke="#081e2b" stroke-width="4" stroke-linecap="round">
          <path d="M710 252Q729 248 733 260Q739 244 755 241M789 230Q799 227 803 235Q810 224 820 224M746 291Q758 286 764 298Q769 287 781 287"/>
        </g>
        <g transform="${skiff}"><g class="qb-ferry">
          <path d="M-70-2L65-9 46 12H-48Z" fill="#061c25"/>
          <path d="M-60-3L60-9" stroke="#cb9958" stroke-width="3"/>
          <path d="M-8-105V-4" stroke="#071c23" stroke-width="4"/>
          <path fill="#ffd896" d="M-14-96L-15-17 -62-11Q-36-43-14-96Z"/>
          <path fill="#b05a45" d="M-4-88Q39-44 42-19L-4-17Z"/>
          <path d="M-126 19L30 14 -68 22ZM-94 29L44 23 -1 29Z" fill="#abd6cb" opacity=".6"/>
        </g></g>
        <path fill="#07303c" d="M-300 610Q198 490 456 609T974 652Q1261 595 1470 681T1980 661V950H-300Z" opacity=".72"/>
        <path fill="${p('fade')}" d="M-300 575H1990V960H-300Z"/>
      </g>`;
    return svg;
  }

  const film = document.getElementById('film'), hint = document.getElementById('hint');
  let language = '', player;
  function load(lang) {
    if (lang === language) return;
    language = lang;
    player?.destroy();
    const chinese = lang === 'zh';
    const scenes = script(chinese);
    document.documentElement.lang = chinese ? 'zh-Hans' : 'en';
    document.title = 'Quiet Branch · ' + scenes[0].title;
    film.setAttribute('aria-label', scenes[0].title);
    hint.textContent = chinese ? '空格 播放或暂停　 ·　数字键 1 / 2 选择' : 'Space to play or pause   ·   1 / 2 to choose';
    document.getElementById('mode').textContent = chinese ? '无声短片' : 'Silent short';
    for (const button of document.querySelectorAll('[data-lang]')) {
      button.setAttribute('aria-pressed', String(lang === button.dataset.lang));
      button.title = button.dataset.lang === 'zh' ? '中文 · 从头开始' : 'English · Start over';
    }
    player = QuietBranch.mount(film, {
      scenes, start: 'departure', render: illustration,
      labels: chinese ? {
        begin: '启航', play: '播放', pause: '暂停', choose: '请选择', replay: '再看一次',
        advance: '下一幕', rewind: '从头开始', motion: '显影过渡', reduced: '已减弱动态', meter: '本幕进度'
      } : { begin: 'Set sail' }
    });
  }
  for (const button of document.querySelectorAll('[data-lang]')) {
    button.addEventListener('click', () => load(button.dataset.lang));
  }
  load(navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en');
})();