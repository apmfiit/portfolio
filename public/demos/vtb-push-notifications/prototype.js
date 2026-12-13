import "./morph-icon.js?v=2";

const notifications = [
  {
    title: 'Пятерочка',
    body: 'Покупка 500 ₽ по карте •4567.\nДоступно 148 000 ₽',
    merchant: '917db35ce256c7a9.svg',
  },
  {
    title: 'Кешбэк от ВТБ 🎉',
    body: '3 500 ₽ за покупки у партнеров на счет •3265. Доступно 148 500 ₽',
    merchant: 'merchant-cashback-static.png',
  },
  {
    title: 'Зарплата 🎉',
    body: '100 000 ₽ на счет •3265.\nДоступно 145 000 ₽',
    merchant: 'merchant-salary-static.png',
  },
];
const initialDelay = 600;
const repeatDelay = 850;
const arrivalInterval = 1450;
const fullStackDuration = 3000;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function icon(file, className) {
  const image = element('img', className);
  image.src = new URL('assets/' + file, import.meta.url).href;
  image.alt = '';
  image.draggable = false;
  return image;
}

function notificationCard(message, platform) {
  const slot = element('li', 'notification-slot');
  const lift = element('div', 'lift');
  const scaleX = element('div', 'scale-x');
  const scaleY = element('div', 'scale-y');
  const card = element('article', 'card');
  const content = element('div', 'card-content');
  const copy = element('div', 'copy');
  const body = element('p');
  const lines = message.body.split('\n');
  lines.forEach((line, index) => {
    if (index) body.append(document.createElement('br'));
    body.append(line);
  });
  copy.append(element('h2', '', message.title), body);
  if (platform === 'ios') {
    content.append(icon('1226314875db35f5.svg'), copy, element('span', 'timestamp', 'сейчас'));
  } else {
    content.append(icon('5f276a3d09d578f4.png', 'bank-icon'), copy,
      icon(message.merchant, 'merchant-icon'), icon('f1c5288cf696b887.svg', 'arrow'));
  }
  card.append(content);
  scaleY.append(card);
  scaleX.append(scaleY);
  lift.append(scaleX);
  slot.append(lift);
  return slot;
}

export function startDemo(root, onReady = () => {}) {
  const stacks = [...root.querySelectorAll('.notifications')];
  for (const stack of stacks) {
    const platform = stack.closest('.ios') ? 'ios' : 'android';
    stack.append(...notifications.map(message => notificationCard(message, platform)));
  }

  const stage = root.querySelector('.stage');
  function fitArtboard() {
    const desktop = Math.min(stage.clientWidth / 1920, stage.clientHeight / 1200);
    const mobile = Math.min(1, (root.clientWidth - 32) / 450);
    root.style.setProperty('--stage-scale', desktop);
    root.style.setProperty('--mobile-scale', mobile);
  }
  fitArtboard();
  const resize = new ResizeObserver(fitArtboard);
  resize.observe(stage);

  function insertAtTop(stack, index) {
    const slots = [...stack.children];
    const gap = parseFloat(getComputedStyle(stack).rowGap);
    const reservedHeight = slots.slice(0, index).reduce((height, slot) =>
      height + parseFloat(getComputedStyle(slot).height) + gap, 0);

    for (const slot of slots.slice(index)) {
      if (slot.hasAttribute('data-visible')) slot.setAttribute('data-shifting', '');
      slot.style.setProperty('--stack-offset', -reservedHeight + 'px');
    }
    slots[index].setAttribute('data-visible', '');
  }

  const replay = root.querySelector('#replay');
  const toggle = root.querySelector('#toggle');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = false;
  let spin;

  function setPlaying(next) {
    playing = next;
    toggle.querySelector('morph-icon').setAttribute('name', next ? 'pause' : 'play');
    toggle.setAttribute('aria-label', next ? 'Пауза' : 'Воспроизвести');
  }

  const artboard = root.querySelector('.artboard');
  let arrival = 0;
  let remaining;
  let deadline;
  let timer;

  function playNextArrival() {
    deadline = performance.now() + remaining;
    timer = setTimeout(() => {
      timer = undefined;
      if (arrival === notifications.length) {
        restart();
        return;
      }
      const index = notifications.length - 1 - arrival;
      for (const stack of stacks) insertAtTop(stack, index);
      arrival += 1;

      if (arrival === notifications.length && reducedMotion.matches) {
        remaining = 0;
        setPlaying(false);
        return;
      }
      remaining = arrival === notifications.length ? fullStackDuration : arrivalInterval;
      playNextArrival();
    }, remaining);
  }

  function restart(delay = repeatDelay) {
    clearTimeout(timer);
    for (const stack of stacks) {
      for (const slot of stack.children) {
        slot.removeAttribute('data-visible');
        slot.removeAttribute('data-shifting');
        slot.style.removeProperty('--stack-offset');
      }
    }
    arrival = 0;
    remaining = delay;
    setPlaying(true);
    playNextArrival();
  }

  function togglePlayback() {
    const animations = artboard.getAnimations({subtree: true});
    if (playing) {
      if (timer !== undefined) {
        remaining = Math.max(0, deadline - performance.now());
        clearTimeout(timer);
        timer = undefined;
      }
      for (const animation of animations) {
        if (animation.playState === 'running') animation.pause();
      }
      setPlaying(false);
      return;
    }

    const paused = animations.filter(animation => animation.playState === 'paused');
    if (arrival === notifications.length && remaining === 0) {
      restart();
      return;
    }
    for (const animation of paused) animation.play();
    setPlaying(true);
    playNextArrival();
  }

  toggle.addEventListener('click', togglePlayback);
  replay.addEventListener('click', () => {
    restart();
    if (reducedMotion.matches) return;
    spin?.cancel();
    spin = replay.querySelector('svg').animate(
      [{transform: 'rotate(0deg)'}, {transform: 'rotate(-360deg)'}],
      {duration: 420, easing: 'cubic-bezier(.2,.65,.25,1)'}
    );
  });

  let disposed = false;
  const images = [...root.querySelectorAll('img')].map(image => image.decode().catch(() => {}));
  const fonts = ['400 16px "One UI Sans"', '400 100px "Samsung Number Default"']
    .map(font => document.fonts.load(font).catch(() => {}));
  Promise.all([...images, ...fonts]).then(() => {
    if (disposed) return;
    onReady();
    replay.disabled = false;
    toggle.disabled = false;
    restart(initialDelay);
  });
  return () => {
    disposed = true;
    clearTimeout(timer);
    resize.disconnect();
  };
}
