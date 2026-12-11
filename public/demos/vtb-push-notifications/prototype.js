if (new URLSearchParams(location.search).has('embed')) {
  document.documentElement.dataset.embed = '';
}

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
const firstArrival = 850;
const arrivalInterval = 1450;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function icon(file, className) {
  const image = element('img', className);
  image.src = 'assets/' + file;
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

const stacks = [...document.querySelectorAll('.notifications')];
for (const stack of stacks) {
  const platform = stack.closest('.ios') ? 'ios' : 'android';
  stack.append(...notifications.map(message => notificationCard(message, platform)));
}

function fitArtboard() {
  const desktop = Math.min(innerWidth / 1920, innerHeight / 1200);
  const mobile = Math.min(1, (document.documentElement.clientWidth - 32) / 450);
  document.documentElement.style.setProperty('--stage-scale', desktop);
  document.documentElement.style.setProperty('--mobile-scale', mobile);
}
fitArtboard();
window.addEventListener('resize', fitArtboard);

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

const replay = document.querySelector('#replay');
const toggle = document.querySelector('#toggle');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let playing = false;
let spin;

function setPlaying(next) {
  playing = next;
  toggle.querySelector('morph-icon').setAttribute('name', next ? 'pause' : 'play');
  toggle.setAttribute('aria-label', next ? 'Пауза' : 'Воспроизвести');
}

const artboard = document.querySelector('.artboard');
let arrival = 0;
let remaining = firstArrival;
let deadline;
let timer;

function playNextArrival() {
  deadline = performance.now() + remaining;
  timer = setTimeout(() => {
    timer = undefined;
    const index = notifications.length - 1 - arrival;
    for (const stack of stacks) insertAtTop(stack, index);
    arrival += 1;

    if (arrival < notifications.length) {
      remaining = arrivalInterval;
      playNextArrival();
      return;
    }
    const animations = artboard.getAnimations({subtree: true});
    Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
      if (arrival === notifications.length) setPlaying(false);
    });
  }, remaining);
}

function restart() {
  clearTimeout(timer);
  for (const stack of stacks) {
    for (const slot of stack.children) {
      slot.removeAttribute('data-visible');
      slot.removeAttribute('data-shifting');
      slot.style.removeProperty('--stack-offset');
    }
  }
  arrival = 0;
  remaining = firstArrival;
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
  if (arrival === notifications.length && paused.length === 0) {
    restart();
    return;
  }
  for (const animation of paused) animation.play();
  setPlaying(true);
  if (arrival < notifications.length) playNextArrival();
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

Promise.all([document.fonts.ready, ...[...document.images].map(image => image.decode().catch(() => {}))]).then(() => {
  replay.disabled = false;
  toggle.disabled = false;
  restart();
});
