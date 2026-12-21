import './vendor/motion/motion-15.0.2.js';

import { icons, rotateLine, lucideUnit, playPath } from './icon-shapes.js';
export { iconNames } from './icon-shapes.js';

const ns = 'http://www.w3.org/2000/svg';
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
