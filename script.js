/* =========================================================
   圣诞树 · 给小月
   内容来自 config.js；这里是视觉增强与交互逻辑。
   ========================================================= */
(() => {
  'use strict';

  const doc = document;
  const root = doc.documentElement;
  const SVGNS = 'http://www.w3.org/2000/svg';
  const TAU = Math.PI * 2;
  const $ = (selector, ctx = doc) => ctx.querySelector(selector);
  const $$ = (selector, ctx = doc) => Array.from(ctx.querySelectorAll(selector));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const config = window.CHRISTMAS_CONFIG || {};

  const recipient = config.recipient || '小月';
  const year = String(config.year || '2026');

  /* ---------- 小工具 ---------- */
  function format(text) {
    return String(text == null ? '' : text)
      .replace(/\{name\}/g, recipient)
      .replace(/\{year\}/g, year);
  }

  function getValue(obj, path) {
    return String(path)
      .split('.')
      .reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);
  }

  function pad2(number) {
    return String(number).padStart(2, '0');
  }

  function svgEl(tag, attrs = {}) {
    const node = doc.createElementNS(SVGNS, tag);
    Object.keys(attrs).forEach((key) => node.setAttribute(key, attrs[key]));
    return node;
  }

  function makeIcon(name) {
    const allowed = ['snowflake', 'star', 'moon', 'sparkle', 'envelope'];
    const svg = svgEl('svg', {
      viewBox: '0 0 24 24',
      'aria-hidden': 'true',
      focusable: 'false',
    });
    const use = svgEl('use', {
      href: `#i-${allowed.includes(name) ? name : 'star'}`,
    });
    svg.appendChild(use);
    return svg;
  }

  /* ---------- 1. 填充文案 ---------- */
  function initContent() {
    doc.title = `${recipient}的圣诞树 · Merry Christmas ${year}`;

    const desc = $('meta[name="description"]');
    if (desc) {
      desc.setAttribute(
        'content',
        `给${recipient}的圣诞树与一封信：点亮圣诞树，收下一句专属祝福。`
      );
    }

    $$('[data-config]').forEach((el) => {
      const value = getValue(config, el.dataset.config);
      if (value != null) el.textContent = format(value);
    });

    const hero = config.hero || {};

    const titleBefore = $('#heroTitleBefore');
    if (titleBefore && hero.titleBefore) titleBefore.textContent = format(hero.titleBefore);

    const lede = $('#heroLede');
    if (lede && hero.lede) lede.textContent = format(hero.lede);

    const todayLabel = $('#todayLabel');
    if (todayLabel && hero.noteLabel) todayLabel.textContent = hero.noteLabel;

    const todayItems = $('#todayItems');
    if (todayItems && Array.isArray(hero.notes) && hero.notes.length) {
      todayItems.textContent = hero.notes.map(format).join(' · ');
    }

    const lightBtnText = $('#lightBtnText');
    if (lightBtnText && hero.lightLabel) lightBtnText.textContent = hero.lightLabel;

    const ticketLabel = $('[data-ticket-label]');
    if (ticketLabel) ticketLabel.textContent = format(hero.ticketLabel || '{name}的今日祝福签');

    const ticketText = $('#ticketText');
    if (ticketText) {
      ticketText.textContent = format(hero.ticketInitial || '点亮圣诞树，收下今晚的第一句祝福。');
    }

    // 树上的手写名牌
    const tagName = $('[data-tag-name]');
    if (tagName) {
      const length = Array.from(recipient).length;
      tagName.textContent = recipient;
      const fontSize = length <= 2 ? 22 : length === 3 ? 14 : Math.max(8, Math.floor(40 / length));
      tagName.setAttribute('font-size', String(fontSize));
    }

    // 信
    const letter = config.letter || {};

    const letterEyebrow = $('#letterEyebrow');
    if (letterEyebrow && letter.eyebrow) letterEyebrow.textContent = format(letter.eyebrow);

    const heading = $('#letterHeading');
    if (heading && letter.heading) {
      const lines = String(letter.heading).split('\n');
      heading.textContent = '';
      lines.forEach((line, index) => {
        if (index > 0) heading.appendChild(doc.createElement('br'));
        if (index === lines.length - 1 && lines.length > 1) {
          const em = doc.createElement('em');
          em.textContent = format(line);
          heading.appendChild(em);
        } else {
          heading.appendChild(doc.createTextNode(format(line)));
        }
      });
    }

    const letterIntro = $('#letterIntro');
    if (letterIntro && letter.intro) letterIntro.textContent = format(letter.intro);

    const salutation = $('#letterSalutation');
    if (salutation && letter.salutation) salutation.textContent = format(letter.salutation);

    const letterBody = $('#letterBody');
    if (letterBody && Array.isArray(letter.paragraphs)) {
      letterBody.textContent = '';
      letter.paragraphs.forEach((paragraph) => {
        const p = doc.createElement('p');
        p.textContent = format(paragraph);
        letterBody.appendChild(p);
      });
    }

    const letterPs = $('#letterPs');
    if (letterPs && letter.ps) letterPs.textContent = format(letter.ps);

    const signName = $('#letterSignName');
    if (signName) signName.textContent = format(config.signature || '一个在远方祝福你的朋友');

    const letterDate = $('#letterDate');
    if (letterDate) letterDate.textContent = `${year}.12.25`;

    const waxChar = $('#waxChar');
    if (waxChar) {
      const seal = config.seal || Array.from(recipient).slice(-1)[0] || '月';
      waxChar.textContent = seal;
    }

    const footnote = $('#wishesFootnote');
    if (footnote && config.wishesFootnote) footnote.textContent = format(config.wishesFootnote);
  }

  /* ---------- 2. 三个愿望 ---------- */
  const WISH_ACCENTS = ['gold', 'berry', 'cream'];

  function renderWishes() {
    const grid = $('#wishGrid');
    if (!grid) return;
    grid.textContent = '';

    (config.wishes || []).forEach((wish, index) => {
      const card = doc.createElement('article');
      card.className = `wish-card wish-card--${WISH_ACCENTS[index % WISH_ACCENTS.length]} reveal`;
      card.style.setProperty('--delay', `${index * 100}ms`);

      const number = doc.createElement('span');
      number.className = 'wish-no';
      number.setAttribute('aria-hidden', 'true');
      number.textContent = wish.no || pad2(index + 1);

      const iconWrap = doc.createElement('span');
      iconWrap.className = 'wish-icon';
      iconWrap.setAttribute('aria-hidden', 'true');
      iconWrap.appendChild(makeIcon(wish.icon));

      const title = doc.createElement('h3');
      title.textContent = format(wish.title || '');

      const text = doc.createElement('p');
      text.textContent = format(wish.text || '');

      const tag = doc.createElement('span');
      tag.className = 'wish-tag';
      tag.textContent = format(wish.tag || '');

      card.append(number, iconWrap, title, text, tag);
      grid.appendChild(card);
    });
  }

  /* ---------- 3. 树的彩灯与挂饰 ---------- */
  const ORNAMENTS = [
    { x: 248, y: 214, r: 8.5, color: 'red' },
    { x: 314, y: 235, r: 8.5, color: 'gold' },
    { x: 280, y: 296, r: 7.5, color: 'cream' },
    { x: 211, y: 301, r: 10, color: 'gold' },
    { x: 352, y: 316, r: 10.5, color: 'red' },
    { x: 280, y: 332, r: 9, color: 'rose' },
    { x: 253, y: 381, r: 8, color: 'cream' },
    { x: 322, y: 383, r: 8, color: 'red' },
    { x: 280, y: 410, r: 16.4, type: 'moon' },
    { x: 157, y: 412, r: 9.5, color: 'red' },
    { x: 196, y: 421, r: 8.5, color: 'cream' },
    { x: 365, y: 424, r: 8.5, color: 'gold' },
    { x: 248, y: 480, r: 8, color: 'gold' },
    { x: 315, y: 480, r: 8, color: 'cream' },
    { x: 119, y: 487, r: 10.5, color: 'cream' },
    { x: 186, y: 500, r: 8.5, color: 'rose' },
    { x: 280, y: 496, r: 9, color: 'gold' },
    { x: 376, y: 502, r: 8.5, color: 'gold' },
    { x: 426, y: 518, r: 9, color: 'red' },
  ];

  function buildTreeDetails() {
    const haloLayer = $('#bulbHaloLayer');
    const bulbLayer = $('#bulbLayer');
    const ornamentLayer = $('#ornamentLayer');
    if (!haloLayer || !bulbLayer || !ornamentLayer) return;

    const bulbColors = ['gold', 'red', 'cream'];
    const cap = (word) => word.charAt(0).toUpperCase() + word.slice(1);

    // 沿着灯串路径均匀放置小灯泡（光晕与灯泡分层绘制，避免滤镜拖慢动画）
    $$('.garland').forEach((path, garlandIndex) => {
      const totalLength = path.getTotalLength();
      const count = parseInt(path.dataset.bulbs || '8', 10);

      for (let i = 0; i < count; i += 1) {
        const point = path.getPointAtLength(totalLength * ((i + 0.5) / count));
        const color = bulbColors[(i + garlandIndex * 2) % bulbColors.length];
        const radius = i % 2 ? 5 : 5.7;
        const delay = `${(-(garlandIndex * 0.41 + i * 0.27)).toFixed(2)}s`;

        const halo = svgEl('circle', {
          cx: point.x.toFixed(2),
          cy: point.y.toFixed(2),
          r: (radius * 3).toFixed(1),
          fill: `url(#bulbHalo${cap(color)})`,
          class: `bulb-halo bulb-halo--${color}`,
        });
        halo.style.setProperty('--delay', delay);
        haloLayer.appendChild(halo);

        const bulb = svgEl('circle', {
          cx: point.x.toFixed(2),
          cy: point.y.toFixed(2),
          r: radius.toFixed(1),
          fill: `url(#bulb${cap(color)})`,
          class: `bulb bulb--${color}`,
        });
        bulb.style.setProperty('--delay', delay);
        bulbLayer.appendChild(bulb);
      }
    });

    const fills = {
      red: 'url(#ornRed)',
      gold: 'url(#ornGold)',
      cream: 'url(#ornCream)',
      rose: 'url(#ornRose)',
    };

    ORNAMENTS.forEach((item, index) => {
      const group = svgEl('g', {
        class: `ornament ornament--${item.type || item.color}`,
        transform: `translate(${item.x} ${item.y})`,
      });

      if (item.type === 'moon') {
        group.appendChild(
          svgEl('line', {
            x1: '0',
            y1: '-34',
            x2: '0',
            y2: '-16.6',
            class: 'ornament-hook',
          })
        );
        group.appendChild(
          svgEl('circle', {
            cx: '0',
            cy: '0',
            r: '16.4',
            fill: 'rgba(7, 29, 23, 0.62)',
            stroke: 'rgba(255, 226, 164, 0.42)',
            'stroke-width': '1.1',
          })
        );

        const crescent = svgEl('g', { transform: 'translate(-1.2 0) scale(0.78)' });
        crescent.appendChild(
          svgEl('path', {
            d: 'M 7.875 -9.055 A 12 12 0 1 0 7.875 9.055 A 9.5 9.5 0 1 1 7.875 -9.055 Z',
            fill: 'url(#starGold)',
            stroke: '#fff3ce',
            'stroke-width': '0.7',
            'stroke-linejoin': 'round',
          })
        );
        crescent.appendChild(
          svgEl('path', {
            d: 'M 6.6 -3.2 C 6.9 -1 7.7 -0.2 10 0 C 7.7 0.2 6.9 1 6.6 3.2 C 6.3 1 5.5 0.2 3.2 0 C 5.5 -0.2 6.3 -1 6.6 -3.2 Z',
            fill: '#fff8e3',
          })
        );
        group.appendChild(crescent);
      } else {
        const r = item.r;
        const hookLength = 9 + (index % 3) * 2;

        group.appendChild(
          svgEl('line', {
            x1: '0',
            y1: (-r - 2).toFixed(1),
            x2: '0',
            y2: (-r - hookLength).toFixed(1),
            class: 'ornament-hook',
          })
        );

        group.appendChild(
          svgEl('rect', {
            x: (-r * 0.27).toFixed(2),
            y: (-r - 5.2).toFixed(2),
            width: (r * 0.54).toFixed(2),
            height: '5.4',
            rx: '1.6',
            fill: '#edc97f',
          })
        );

        group.appendChild(
          svgEl('circle', {
            cx: '0',
            cy: '0',
            r: String(r),
            fill: fills[item.color] || fills.gold,
          })
        );

        group.appendChild(
          svgEl('ellipse', {
            cx: (-r * 0.32).toFixed(2),
            cy: (-r * 0.36).toFixed(2),
            rx: (r * 0.24).toFixed(2),
            ry: (r * 0.13).toFixed(2),
            fill: '#ffffff',
            opacity: '0.55',
            class: 'ornament-shine',
            transform: `rotate(-28 ${(-r * 0.32).toFixed(2)} ${(-r * 0.36).toFixed(2)})`,
          })
        );
      }

      ornamentLayer.appendChild(group);
    });
  }

  /* ---------- 4. 背景音乐：Christmas — Ikson ---------- */
  const BGM_FALLBACK_URL =
    'https://iksonmusic.s3.eu-central-1.amazonaws.com/public/tracks/000/000/039/ff3888e73f464058bc467720926840503fa65a47.mp3';

  const audio = {
    el: null,
    playing: false,
    starting: false,
    token: 0,
    fadeRaf: 0,
    usingFallback: false,
    hintTimer: 0,
  };

  function updateMusicUI(playing) {
    const button = $('#musicBtn');
    if (!button) return;
    button.classList.toggle('is-playing', playing);
    button.setAttribute('aria-pressed', playing ? 'true' : 'false');
    button.setAttribute(
      'aria-label',
      playing ? '暂停背景音乐：Christmas - Ikson' : '播放背景音乐：Christmas - Ikson'
    );
  }

  function showMusicHint(message) {
    let hint = $('#musicHint');
    if (!hint) {
      hint = doc.createElement('div');
      hint.id = 'musicHint';
      hint.className = 'music-hint';
      hint.setAttribute('role', 'status');
      doc.body.appendChild(hint);
    }
    hint.textContent = message;
    hint.classList.add('is-visible');
    window.clearTimeout(audio.hintTimer);
    audio.hintTimer = window.setTimeout(() => hint.classList.remove('is-visible'), 3800);
  }

  function fadeVolume(target, duration, onDone) {
    if (!audio.el) return;
    window.cancelAnimationFrame(audio.fadeRaf);

    const startVolume = audio.el.volume;
    const delta = target - startVolume;
    const startTime = performance.now();

    if (duration <= 0 || Math.abs(delta) < 0.01) {
      audio.el.volume = target;
      if (onDone) onDone();
      return;
    }

    const step = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      audio.el.volume = Math.min(1, Math.max(0, startVolume + delta * progress));
      if (progress < 1) {
        audio.fadeRaf = window.requestAnimationFrame(step);
      } else if (onDone) {
        onDone();
      }
    };

    audio.fadeRaf = window.requestAnimationFrame(step);
  }

  function isWeChat() {
    return /MicroMessenger/i.test(navigator.userAgent || '');
  }

  // 微信内置浏览器（尤其 iOS）对 HTMLAudioElement 有限制，借 WeixinJSBridge 触发更稳
  function playWithBridge(el) {
    return new Promise((resolve, reject) => {
      let done = false;

      const finish = (fn, value) => {
        if (done) return;
        done = true;
        fn(value);
      };

      const attempt = () => {
        let promise;
        try {
          promise = el.play();
        } catch (error) {
          finish(reject, error);
          return;
        }
        if (promise && typeof promise.then === 'function') {
          promise.then(
            (value) => finish(resolve, value),
            (error) => finish(reject, error)
          );
        } else {
          finish(resolve, undefined);
        }
      };

      if (!isWeChat()) {
        attempt();
        return;
      }

      const invokeBridge = () => {
        if (window.WeixinJSBridge && typeof window.WeixinJSBridge.invoke === 'function') {
          try {
            window.WeixinJSBridge.invoke('getNetworkType', {}, attempt);
            return true;
          } catch (error) {
            return false;
          }
        }
        return false;
      };

      if (invokeBridge()) return;

      const onReady = () => {
        if (done) return;
        if (!invokeBridge()) attempt();
      };
      doc.addEventListener('WeixinJSBridgeReady', onReady, { once: true });
      window.setTimeout(() => {
        if (done) return;
        doc.removeEventListener('WeixinJSBridgeReady', onReady);
        if (!invokeBridge()) attempt();
      }, 450);
    });
  }

  async function startBgm() {
    if (!audio.el || audio.playing || audio.starting) return;
    audio.starting = true;
    const token = ++audio.token;
    const el = audio.el;
    el.volume = 0;

    const succeed = () => {
      if (token !== audio.token) {
        el.pause();
        return false;
      }
      audio.playing = true;
      audio.starting = false;
      updateMusicUI(true);
      fadeVolume(0.68, 1400);
      return true;
    };

    try {
      await playWithBridge(el);
      succeed();
      return;
    } catch (error) {
      if (token !== audio.token) return;
    }

    // 站内音频加载失败时，回退到 Ikson 官方音频地址再试一次
    if (!audio.usingFallback) {
      audio.usingFallback = true;
      try {
        el.src = BGM_FALLBACK_URL;
        el.load();
        await playWithBridge(el);
        if (succeed()) return;
      } catch (error) {
        if (token !== audio.token) return;
      }
    }

    if (token === audio.token) {
      audio.starting = false;
      audio.playing = false;
      updateMusicUI(false);
      showMusicHint('音乐没有播放出来，请检查手机网络后再点一次');
    }
  }

  function stopBgm() {
    if (!audio.el) return;
    audio.token += 1;
    audio.starting = false;
    audio.playing = false;
    window.cancelAnimationFrame(audio.fadeRaf);
    audio.el.pause();
    updateMusicUI(false);
  }

  function initAudio() {
    const button = $('#musicBtn');
    const element = $('#bgm');
    if (!button || !element) return;

    audio.el = element;
    element.volume = 0.68;
    element.setAttribute('playsinline', '');
    updateMusicUI(false);

    button.addEventListener('click', () => {
      if (audio.playing || audio.starting) stopBgm();
      else startBgm();
    });

    // 如果音乐被系统或耳机按键暂停，同步按钮状态
    element.addEventListener('pause', () => {
      if (!audio.playing && !audio.starting) return;
      audio.token += 1;
      audio.starting = false;
      audio.playing = false;
      updateMusicUI(false);
    });

    // 开始播放时的加载错误由 startBgm 捕获并回退；这里只处理播放中途出错
    element.addEventListener('error', () => {
      if (!audio.playing) return;
      audio.playing = false;
      audio.starting = false;
      updateMusicUI(false);
      showMusicHint('音乐中断了，请检查网络后再点一次');
    });
  }

  /* ---------- 5. 点亮圣诞树 & 祝福签 ---------- */
  const treeState = {
    lit: false,
    index: -1,
    blessings: [],
  };

  function showBlessing(nextIndex) {
    const total = treeState.blessings.length;
    if (!total) return;

    treeState.index = ((nextIndex % total) + total) % total;

    const text = format(treeState.blessings[treeState.index]);
    const ticket = $('#wishTicket');
    const ticketText = $('#ticketText');
    const ticketCount = $('#ticketCount');

    if (ticket) ticket.classList.add('is-active');
    if (ticketCount) ticketCount.textContent = `${pad2(treeState.index + 1)} / ${pad2(total)}`;

    if (ticketText) {
      ticketText.textContent = text;
      ticketText.classList.remove('is-popping');
      // 重新触发文字出现动画
      void ticketText.offsetWidth;
      ticketText.classList.add('is-popping');
    }
  }

  function launchBurst() {
    if (reduceMotion.matches) return;

    const layer = $('#burstLayer');
    const stage = $('#treeStage');
    if (!layer || !stage) return;

    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const originX = width * 0.5;
    const originY = height * 0.133;

    const symbols = ['✦', '✧', '·', '✶', '✦', '⋆'];
    const colors = ['#ffe4a8', '#ffd17e', '#ffa391', '#fff6de', '#f7be69', '#b8ecd2'];
    const count = window.innerWidth < 600 ? 14 : 24;

    for (let i = 0; i < count; i += 1) {
      const particle = doc.createElement('span');
      particle.className = 'burst-particle';
      particle.textContent = symbols[i % symbols.length];

      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.65;
      const distance = 70 + Math.random() * Math.min(230, width * 0.45);
      const dx = Math.cos(angle) * distance + (Math.random() - 0.5) * 40;
      const dy = Math.sin(angle) * distance + 52 + Math.random() * 72;
      const duration = 0.95 + Math.random() * 0.55;

      particle.style.setProperty('--x', `${(originX + (Math.random() - 0.5) * 18).toFixed(1)}px`);
      particle.style.setProperty('--y', `${(originY + (Math.random() - 0.5) * 12).toFixed(1)}px`);
      particle.style.setProperty('--dx', `${dx.toFixed(1)}px`);
      particle.style.setProperty('--dy', `${dy.toFixed(1)}px`);
      particle.style.setProperty('--size', `${(8 + Math.random() * 13).toFixed(1)}px`);
      particle.style.setProperty('--color', colors[i % colors.length]);
      particle.style.setProperty('--rot', `${(Math.random() * 300 - 150).toFixed(0)}deg`);
      particle.style.setProperty('--end-scale', `${(0.5 + Math.random() * 0.7).toFixed(2)}`);
      particle.style.animationDelay = `${(Math.random() * 0.12).toFixed(2)}s`;
      particle.style.animationDuration = `${duration.toFixed(2)}s`;

      layer.appendChild(particle);
      window.setTimeout(() => particle.remove(), (duration + 0.35) * 1000);
    }
  }

  function initTreeInteraction() {
    const hero = config.hero || {};
    const treeButton = $('#treeButton');
    const lightButton = $('#lightBtn');
    const lightLabel = $('#lightBtnText');
    const heroVisual = $('#heroVisual');
    const ticketCount = $('#ticketCount');

    treeState.blessings = Array.isArray(config.blessings) && config.blessings.length
      ? config.blessings
      : ['愿{name}平安喜乐，万事胜意。'];

    if (ticketCount) {
      ticketCount.textContent = `00 / ${pad2(treeState.blessings.length)}`;
    }

    const handleAction = () => {
      if (!treeState.lit) {
        treeState.lit = true;

        if (heroVisual) heroVisual.classList.add('is-lit');
        if (treeButton) treeButton.setAttribute('aria-label', '轻触圣诞树，收下下一句祝福');
        if (lightButton) lightButton.classList.add('is-lit');
        if (lightLabel) lightLabel.textContent = hero.litLabel || '再收一句祝福';

        showBlessing(0);
        launchBurst();
      } else {
        showBlessing(treeState.index + 1);
      }
    };

    if (treeButton) treeButton.addEventListener('click', handleAction);
    if (lightButton) lightButton.addEventListener('click', handleAction);
  }

  /* ---------- 6. 飘雪画布 ---------- */
  function initSnow() {
    const canvas = $('#snowCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let flakes = [];
    let rafId = null;
    let lastTime = 0;

    function makeFlake(initial) {
      const depth = Math.random();
      return {
        x: Math.random() * width,
        y: initial ? Math.random() * height : -12 - Math.random() * 30,
        r: 0.8 + depth * 2.5,
        speed: 0.28 + depth * 0.72,
        drift: (Math.random() - 0.5) * (0.3 + depth * 0.45),
        sway: Math.random() * TAU,
        swaySpeed: 0.0005 + Math.random() * 0.0009,
        alpha: 0.2 + depth * 0.55,
      };
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const desired = Math.min(175, Math.max(48, Math.round((width * height) / 11500)));
      if (flakes.length > desired) {
        flakes = flakes.slice(0, desired);
      }
      while (flakes.length < desired) {
        const fresh = makeFlake(true);
        if (width > 0 && height > 0 && flakes.length === 0) fresh.y = Math.random() * height;
        flakes.push(fresh);
      }
      flakes.forEach((flake) => {
        if (flake.x > width) flake.x = Math.random() * width;
      });
    }

    function drawFlake(flake) {
      if (flake.r > 2.35) {
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.r * 2.5, 0, TAU);
        ctx.fillStyle = `rgba(255, 250, 240, ${(flake.alpha * 0.12).toFixed(3)})`;
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.r, 0, TAU);
      ctx.fillStyle = `rgba(255, 250, 240, ${flake.alpha.toFixed(3)})`;
      ctx.fill();
    }

    function drawStatic() {
      ctx.clearRect(0, 0, width, height);
      flakes.forEach(drawFlake);
    }

    function frame(now) {
      const dt = Math.min(50, Math.max(0, now - lastTime));
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i += 1) {
        const flake = flakes[i];
        flake.sway += flake.swaySpeed * dt;
        flake.y += flake.speed * dt * 0.06;
        flake.x += (flake.drift * 0.6 + Math.sin(flake.sway) * 0.36) * dt * 0.06;

        if (flake.y > height + 14) {
          flake.y = -12;
          flake.x = Math.random() * width;
          flake.sway = Math.random() * TAU;
        }
        if (flake.x < -24) flake.x = width + 16;
        else if (flake.x > width + 24) flake.x = -16;

        drawFlake(flake);
      }

      rafId = window.requestAnimationFrame(frame);
    }

    function start() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }

      if (reduceMotion.matches) {
        drawStatic();
        return;
      }

      lastTime = performance.now();
      rafId = window.requestAnimationFrame(frame);
    }

    function stop() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    resize();
    start();

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resize();
        if (reduceMotion.matches) drawStatic();
      }, 120);
    });

    if (typeof reduceMotion.addEventListener === 'function') {
      reduceMotion.addEventListener('change', start);
    }

    doc.addEventListener('visibilitychange', () => {
      if (doc.hidden) stop();
      else if (!reduceMotion.matches) start();
      else drawStatic();
    });
  }

  /* ---------- 7. 星空 ---------- */
  function initStars() {
    const wrap = $('#stars');
    if (!wrap) return;

    const area = window.innerWidth * window.innerHeight;
    const count = Math.min(120, Math.max(46, Math.round(area / 13500)));
    const fragment = doc.createDocumentFragment();

    for (let i = 0; i < count; i += 1) {
      const star = doc.createElement('span');
      const size = 0.9 + Math.random() * 1.9;
      const isWarm = Math.random() > 0.72;

      star.className = 'star-dot';
      star.style.left = `${(Math.random() * 100).toFixed(2)}%`;
      star.style.top = `${(Math.random() * 100).toFixed(2)}%`;
      star.style.width = `${size.toFixed(2)}px`;
      star.style.height = `${size.toFixed(2)}px`;
      star.style.setProperty('--o', (0.2 + Math.random() * 0.55).toFixed(2));
      star.style.setProperty('--dur', `${(2.6 + Math.random() * 4.6).toFixed(2)}s`);
      star.style.setProperty('--delay', `${(-Math.random() * 6).toFixed(2)}s`);

      if (isWarm) star.style.background = '#ffe4ae';
      fragment.appendChild(star);
    }

    wrap.appendChild(fragment);
  }

  /* ---------- 8. 滚动出现 ---------- */
  function setupReveal() {
    const elements = $$('.reveal');
    if (!elements.length) return;

    if (!('IntersectionObserver' in window) || reduceMotion.matches) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -7% 0px' }
    );

    elements.forEach((el) => observer.observe(el));
  }

  /* ---------- 9. 滚动进度 & 页头 ---------- */
  function initScrollUI() {
    const header = $('#siteHeader');
    let ticking = false;

    function update() {
      ticking = false;
      const scrollTop = window.scrollY || window.pageYOffset || 0;
      const maxScroll = doc.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;

      root.style.setProperty('--progress', progress.toFixed(4));
      if (header) header.classList.toggle('is-scrolled', scrollTop > 24);
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(update);
        }
      },
      { passive: true }
    );

    window.addEventListener('resize', update);
    update();
  }

  /* ---------- 10. 鼠标柔光 ---------- */
  function initCursorGlow() {
    const glow = $('#cursorGlow');
    if (!glow) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let running = false;

    function render() {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      glow.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0) translate(-50%, -50%)`;

      if (Math.abs(targetX - currentX) > 0.4 || Math.abs(targetY - currentY) > 0.4) {
        window.requestAnimationFrame(render);
      } else {
        running = false;
      }
    }

    window.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType && event.pointerType !== 'mouse') return;
        targetX = event.clientX;
        targetY = event.clientY;
        if (!running) {
          running = true;
          window.requestAnimationFrame(render);
        }
      },
      { passive: true }
    );
  }

  /* ---------- 启动 ---------- */
  function init() {
    initContent();
    renderWishes();
    buildTreeDetails();
    initTreeInteraction();
    initAudio();
    setupReveal();
    initScrollUI();
    initSnow();
    initStars();
    initCursorGlow();
    root.classList.add('is-ready');
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
