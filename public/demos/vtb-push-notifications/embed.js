import { startDemo } from './prototype.js?v=2';

const asset = path => new URL(path, import.meta.url).href;

function stylesheet(path) {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = asset(path);
  return link;
}

const fontStyles = stylesheet('fonts.css');
const fontsReady = new Promise((resolve, reject) => {
  fontStyles.onload = resolve;
  fontStyles.onerror = reject;
});
document.head.append(fontStyles);

customElements.define('vtb-push-embed', class extends HTMLElement {
  #cleanup;

  async connectedCallback() {
    const shadow = this.shadowRoot ?? this.attachShadow({ mode: 'open' });
    try {
      const response = await fetch(asset('index.html'));
      if (!response.ok) return;
      const markup = new DOMParser().parseFromString(await response.text(), 'text/html');
      const demo = markup.querySelector('.push-demo');
      if (!demo || !this.isConnected) return;
      demo.dataset.embed = '';
      for (const img of demo.querySelectorAll('img')) {
        img.src = asset(img.getAttribute('src'));
      }
      const styles = ['styles.css', 'motion.css'].map(stylesheet);
      const styled = styles.map(link => new Promise((resolve, reject) => {
        link.onload = resolve;
        link.onerror = reject;
      }));
      shadow.replaceChildren(...styles, demo);
      await Promise.all([...styled, fontsReady]);
      if (!this.isConnected || !shadow.contains(demo)) return;
      this.#cleanup = startDemo(demo, () => this.dispatchEvent(new Event('demo-ready')));
    } catch (error) {
      console.error('Could not load the push notification demo', error);
    }
  }

  disconnectedCallback() {
    this.#cleanup?.();
    this.#cleanup = undefined;
  }
});
