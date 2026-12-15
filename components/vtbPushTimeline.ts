// All tracks share one browser clock. The still menu spans the loop boundary.
const duration = 16;
const glide = "cubic-bezier(.24,.52,.2,1)";
const settle = "cubic-bezier(.22,.68,.24,1)";
const standard = "cubic-bezier(.4,0,.2,1)";
const camera = "cubic-bezier(.55,0,.35,1)";
export const taps = [
  [74 / 60, 218, 244], [196 / 60, 180, 274], [299 / 60, 310, 217],
  [373 / 60, 34, 96], [488 / 60, 151, 238], [667 / 60, 180, 687],
  [14.15, 25, 82],
] as const;

type Cue = [seconds: number, value: string | number, easing?: string];

export function createTimeline(root: HTMLElement) {
  const tracks: Animation[] = [];
  const part = (name: string) => name.split(" ").map(p => `[data-part="${p}"]`).join(" ");
  function track(target: string | Element, property: string, cues: Cue[]) {
    const element = typeof target === "string" ? root.querySelector(part(target)) : target;
    if (!element) throw new Error(`Missing VTB animation layer: ${target}`);
    const frames: Cue[] = [[0, cues[0][1]], ...cues, [duration, cues[cues.length - 1][1]]];
    tracks.push(element.animate(frames.map(([time, value, easing = "ease-in-out"]) => ({
      offset: time / duration, [property]: value, easing,
    })), { duration: duration * 1000, iterations: Infinity }));
  }

  function navigation(layer: string, start: number, end: number) {
    const x = (n: number) => `translateX(${n}px)`;
    track(layer, "transform", [
      [1.42, x(start), glide], [1.82, x(end)],
      [14.35, x(end), standard], [14.77, x(start)],
    ]);
  }
  navigation("menu", 0, -54);
  navigation("methods", 360, 0);
  track("edge", "opacity", [[1.42, 0], [1.46, 1], [14.68, 1], [14.77, 0]]);
  track("dim", "opacity", [[1.42, 0, glide], [1.82, 1], [14.35, 1, standard], [14.77, 0]]);
  // Showtime's squeeze is the first visible contact frame, including on high-refresh screens.
  const frame = 1 / 60;
  function press(layer: string, index: number, property: string, base: string | number,
    contact: string | number, pressed: string | number, hold = 9 * frame) {
    const t = taps[index][0];
    track(layer, property, [
      [t - frame, base, "step-end"], [t, contact], [t + frame, pressed],
      [t + hold, pressed], [t + hold + 4 * frame, base],
    ]);
  }
  press("menu row-press", 0, "opacity", 0, .5, 1, 1.82 - taps[0][0]);
  press("off link", 1, "color", "#1d72ff", "#1164e9", "#0456d3");
  press("on link", 4, "color", "#1d72ff", "#1164e9", "#0456d3");
  press("confirm", 5, "backgroundColor", "rgba(29,114,255,.08)", "rgba(29,114,255,.12)", "rgba(29,114,255,.16)");

  // Switch the app state under the opaque Android screen.
  track("transition", "opacity", [[3.46, 0], [3.61, 1], [6.54, 1], [6.75, 0]]);
  track("android", "opacity", [[3.58, 0], [3.77, 1], [6.42, 1], [6.57, 0]]);
  track("android", "transform", [[6.39, "scale(1)"], [6.75, "scale(.962)"]]);
  track("off", "opacity", [[4, 1], [4.1, 0]]);
  track("on", "opacity", [[4, 0], [4.1, 1]]);
  const toggle = taps[2][0];
  track("track", "backgroundColor", [[toggle - frame, "#9a999e", "step-end"], [toggle, "#8195ae", settle], [toggle + 17 * frame, "#0381fe"]]);
  track("thumb", "transform", [[toggle - frame, "translateX(0px)", "step-end"], [toggle, "translateX(3px)", settle], [toggle + 17 * frame, "translateX(18px)"]]);
  track("hint", "opacity", [[toggle, 1], [toggle + .2, 0]]);

  function ring(state: string, start: number, length: number, swing: number[][], travel: number[][]) {
    const ease = state === "off" ? "ease-out" : "ease-in-out";
    track(state + " swing", "transform", swing.map(([p, a]) => [start + p * length, `rotate(${a}deg)`, ease]));
    track(state + " clapper", "transform", travel.map(([p, x]) => [start + p * length, `translateX(${x * 24/256}px)`, ease]));
  }
  ring("off", 2.12, .95,
    [[0,0],[.16,-11],[.36,10],[.62,-3.2],[.82,1.1],[1,0]],
    [[0,0],[.2,-16],[.4,12],[.66,-3.4],[.86,1.1],[1,0]]);
  track("slash", "clipPath", [[2.519, "circle(0px at 17px 4px)", standard], [2.747, "circle(26px at 17px 4px)"]]);
  ring("on", 6.72, .85,
    [[0,0],[.2,-11],[.44,12],[.64,-9.5],[.8,7.4],[.92,-2.5],[1,0]],
    [[0,0],[.24,-17],[.48,17],[.68,-14],[.84,9.5],[.94,-3.7],[1,0]]);
  track("pulse", "transform", [[6.91, "scale(0)"], [7.61, "scale(1)"]]);
  track("pulse", "opacity", [[6.91, 0], [7.26, .26], [7.61, 0]]);

  track("phone", "transform", [
    [8.36, "scale(1.38)", camera], [9.41, "scale(.965)"],
    [11.4, "scale(.965)", camera], [12.52, "scale(1.38)"],
  ]);
  track("shade", "opacity", [[8.38, 0], [8.68, 1], [11.65, 1], [11.96, 0]]);
  track("sheet", "transform", [
    [8.38, "translateY(592px)", standard], [9.12, "translateY(0px)"],
    [11.34, "translateY(0px)"], [11.96, "translateY(592px)"],
  ]);

  // Sampled radii and alpha from Showtime's 60 fps tap masks.
  const profile = [
    [0,150,0],[3,176,13],[6,227,45],[9,291,83],[12,349,114],[15,374,128],
    [18,337,128],[21,260,128],[24,200,128],[25,195,128],[27,205,114],
    [30,249,64],[33,301,13],[35,326,0],
  ];
  root.querySelectorAll(part("tap")).forEach((tap, i) => {
    const time = (frame: number) => taps[i][0] + (frame - 25) / 60;
    track(tap, "transform", profile.map(([f, r]) => [time(f), `scale(${r / 375})`, "linear"]));
    track(tap, "opacity", profile.map(([f, , a]) => [time(f), a / 128, "linear"]));
  });
  return tracks;
}
