import './vendor/motion/motion-15.0.2.js';

const ns = 'http://www.w3.org/2000/svg';
const point = [7, 7, 7, 7, 0];
const segment = (x1, y1, x2, y2) => [x1, y1, x2, y2, 1];
function shape(...lines) {
  while (lines.length < 3) lines.push(point);
  return { lines, angle: 0 };
}
const rotated = (base, angle) => ({ lines: base.lines, angle });
const arrow = shape(segment(2,7,12,7), segment(8,3,12,7), segment(8,11,12,7));
const chevron = shape(segment(5,3,9,7), segment(9,7,5,11));
const plus = shape(segment(2,7,12,7), segment(7,2,7,12));

// Tangent endpoints and circular corner offsets from Lucide Play 1.90.0 (24-unit viewBox).
const lucideUnit = 14 / 24;
const playSide = (...coords) => segment(...coords.map(value => value * lucideUnit));
const playPath = 'M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z';

const icons = {
  menu: shape(segment(2,3,12,3), segment(2,7,12,7), segment(2,11,12,11)),
  plus, cross: rotated(plus,45), minus: shape(segment(2,7,12,7)),
  equals: shape(segment(2,5,12,5), segment(2,9,12,9)),
  asterisk: shape(segment(7,2,7,12), segment(2.67,4.5,11.33,9.5), segment(2.67,9.5,11.33,4.5)),
  more: shape(segment(3,7,3,7), segment(7,7,7,7), segment(11,7,11,7)),
  check: shape(segment(2,7,5.5,10.5), segment(5.5,10.5,12,3.5)),
  play: shape(playSide(5,19,5,5), playSide(20.008,13.728,8.008,20.728), playSide(8.008,3.272,20.005,10.27)),
  pause: shape(segment(4.5,11,4.5,3), point, segment(9.5,3,9.5,11)),
  download: rotated(arrow,90), upload: rotated(arrow,270),
  external: shape(segment(3,11,11,3), segment(5,3,11,3), segment(11,3,11,9)),
  'arrow-right': arrow, 'arrow-down': rotated(arrow,90), 'arrow-left': rotated(arrow,180), 'arrow-up': rotated(arrow,270),
  'chevron-right': chevron, 'chevron-down': rotated(chevron,90), 'chevron-left': rotated(chevron,180), 'chevron-up': rotated(chevron,270),
};
export const iconNames = Object.freeze(Object.keys(icons));

function rotateLine([x1,y1,x2,y2,alpha], degrees) {
  const rad = degrees * Math.PI / 180;
  const cos = Math.cos(rad), sin = Math.sin(rad);
  const rotate = (x,y) => [7+(x-7)*cos-(y-7)*sin, 7+(x-7)*sin+(y-7)*cos];
  return [...rotate(x1,y1), ...rotate(x2,y2), alpha];
}

export class MorphIcon extends HTMLElement {
  static observedAttributes = ['name'];
  #group = document.createElementNS(ns,'g');
  #nodes = Array.from({length:3}, () => document.createElementNS(ns,'line'));
  #play = document.createElementNS(ns,'path');
  #roundness = 0;
  #lines;
  #angle = 0;
  #family;
  #animation;

  connectedCallback() {
    if (!this.#group.parentNode) {
      const svg = document.createElementNS(ns,'svg');
      for (const [name,value] of Object.entries({viewBox:'0 0 14 14', width:'1em', height:'1em', fill:'none', stroke:'currentColor', 'stroke-width':1.5, 'stroke-linecap':'round', 'aria-hidden':'true'})) svg.setAttribute(name,value);
      this.#play.setAttribute('d', playPath);
      this.#play.setAttribute('transform', 'scale(' + lucideUnit + ')');
      this.#play.setAttribute('stroke-width', '2');
      this.#play.setAttribute('stroke-linejoin', 'round');
      svg.append(this.#play);
      this.#group.append(...this.#nodes);
      svg.append(this.#group);
      this.append(svg);
    }
    this.#update(false);
  }

  disconnectedCallback() { this.#animation?.stop(); }
  attributeChangedCallback(name, before, after) {
    if (this.isConnected && this.#group.parentNode && before !== after) this.#update(true);
  }

  #paint(lines, angle, roundness) {
    this.#roundness = roundness;
    this.#group.setAttribute('stroke-width',1.5 + (2*lucideUnit-1.5)*roundness);
    this.#lines = lines;
    this.#angle = angle;
    this.#group.setAttribute('transform', `rotate(${angle} 7 7)`);
    const blend = Math.max(0, (roundness - 0.75) * 4);
    this.#play.setAttribute('opacity', blend);
    this.#group.setAttribute('opacity', 1 - blend);
    this.#nodes.forEach((node,i) => {
      ['x1','y1','x2','y2','opacity'].forEach((key,j) => node.setAttribute(key,lines[i][j]));
    });
  }

  #update(animate) {
    const name = this.getAttribute('name');
    const target = Object.hasOwn(icons,name) ? icons[name] : icons.menu;
    const roundness = name === 'play' ? 1 : 0;
    const fromRoundness = this.#roundness;
    this.#animation?.stop();
    const sameFamily = this.#family === target.lines;
    this.#family = target.lines;
    if (!animate || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.#paint(target.lines,target.angle,roundness);
      return;
    }
    // Express the displayed endpoints in the target frame for cross-family morphs.
    const fromAngle = sameFamily ? this.#angle : target.angle;
    const from = sameFamily ? this.#lines : this.#lines.map(line => rotateLine(line,this.#angle-fromAngle));
    const turn = ((target.angle - fromAngle + 540) % 360 + 360) % 360 - 180;
    this.#animation = globalThis.Motion.animate(0, 1, {
      duration: 0.24,
      ease: t => t * t * (3 - 2 * t),
      onUpdate: progress => {
        const lines = from.map((line,i) => line.map((value,j) => value+(target.lines[i][j]-value)*progress));
        this.#paint(lines,fromAngle+turn*progress,fromRoundness+(roundness-fromRoundness)*progress);
      },
      onComplete: () => this.#paint(target.lines,target.angle,roundness),
    });
  }
}
customElements.define('morph-icon', MorphIcon);
