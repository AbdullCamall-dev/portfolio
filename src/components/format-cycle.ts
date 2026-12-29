import { gsap } from "gsap";

/** Alternância apenas visual: a altura do stage e os dois ficheiros são estáveis. */
export function createFormatCycle(figure: HTMLElement, label: string) {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let disposed = false;
  const stage = figure.querySelector<HTMLElement>("[data-format-stage]")!;
  const originalFrame = figure.querySelector<HTMLElement>("[data-format-frame]")!;
  const originalStyle = originalFrame.getAttribute("style");
  const frame = originalFrame.cloneNode(true) as HTMLElement;
  frame.removeAttribute("data-format-frame");
  frame.dataset.formatVisual = "true";
  frame.classList.add("media-format-visual");
  frame.setAttribute("aria-hidden", "true");
  frame.querySelectorAll("[data-image-regions]").forEach((element) => element.removeAttribute("data-image-regions"));
  frame.querySelectorAll("img").forEach((image) => { image.alt = ""; image.loading = "eager"; });
  stage.append(frame);
  originalFrame.style.opacity = "0";
  const overlay = figure.querySelector<HTMLElement>("[data-format-agents]")!;
  const web = frame.querySelector<HTMLElement>('[data-format="web"]')!;
  const mobile = frame.querySelector<HTMLElement>('[data-format="mobile"]')!;
  const bounds = stage.getBoundingClientRect();
  const mobileImage = mobile.querySelector<HTMLImageElement>("img")!;
  const mobileRatio = Number(mobileImage.getAttribute("width")) / Number(mobileImage.getAttribute("height"));
  const mobileWidth = Math.min(bounds.width, bounds.height * mobileRatio);
  const webBox = { x: 0, y: 0, width: bounds.width, height: bounds.height };
  const mobileBox = { x: (bounds.width - mobileWidth) / 2, y: 0, width: mobileWidth, height: bounds.height };
  const box = { ...webBox };
  const cursors = Array.from({ length: 3 }, () => {
    const cursor = document.createElement("div");
    cursor.className = "format-grip build-agent";
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 28 32"); svg.setAttribute("focusable", "false");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "M3 2v24l6-7 5 10 5-3-5-9 10-1Z"); svg.append(path);
    const tag = document.createElement("span"); tag.className = "build-agent-label"; tag.textContent = label;
    cursor.append(svg, tag); overlay.append(cursor);
    return cursor;
  });
  function paint() {
    // Conservar subpíxeis: o arredondamento CSS do GSAP afastava a moldura dos cantos.
    frame.style.width = `${box.width}px`;
    frame.style.height = `${box.height}px`;
    gsap.set(frame, { x: box.x, y: box.y });
    cursors.forEach((cursor, index) => gsap.set(cursor, {
      x: box.x + (index === 0 ? 0 : box.width) - 3,
      y: box.y + (index === 1 ? 0 : box.height) - 2,
    }));
  }
  function grabbing(value: boolean) {
    figure.dataset.formatGrabbing = String(value);
    cursors.forEach((cursor) => { cursor.dataset.agentState = value ? "working" : "idle"; });
  }
  figure.dataset.cycleActive = "true";
  figure.dataset.formatState = "web";
  paint();
  gsap.set(web, { opacity: 1 }); gsap.set(mobile, { opacity: 0 });
  const timeline = gsap.timeline({ paused: true, repeat: -1 });
  timeline.to({}, { duration: 3 });
  function transition(target: typeof box, targetName: string, incoming: HTMLElement, outgoing: HTMLElement, hold: boolean) {
    timeline.call(() => { grabbing(true); figure.dataset.formatState = "transition"; });
    timeline.to(cursors, { opacity: 1, duration: 0.18 });
    const at = timeline.duration();
    // A altura e o eixo vertical são constantes; só a largura e a centragem variam.
    timeline.to(box, { x: target.x, width: target.width, duration: 0.85, ease: "power2.inOut", onUpdate: paint }, at);
    timeline.to(incoming, { opacity: 1, duration: 0.85 }, at);
    timeline.to(outgoing, { opacity: 0, duration: 0.85 }, at);
    timeline.to(cursors, { opacity: 0, duration: 0.15 });
    timeline.call(() => { grabbing(false); figure.dataset.formatState = targetName; });
    if (hold) timeline.to({}, { duration: 3 });
  }
  transition(mobileBox, "mobile", mobile, web, true);
  transition(webBox, "web", web, mobile, false);
  function destroy() {
      if (disposed) return;
      disposed = true;
      timeline.kill(); gsap.killTweensOf(cursors);
      overlay.replaceChildren();
      frame.remove();
      if (originalStyle === null) originalFrame.removeAttribute("style");
      else originalFrame.setAttribute("style", originalStyle);
      delete figure.dataset.cycleActive; delete figure.dataset.cyclePlaying;
      delete figure.dataset.formatGrabbing; delete figure.dataset.formatState;
      motion.removeEventListener("change", onMotion);
  }
  function onMotion() { if (motion.matches) destroy(); }
  motion.addEventListener("change", onMotion);
  return {
    play() { if (motion.matches) { destroy(); return; } if (!disposed) { figure.dataset.cyclePlaying = "true"; timeline.play(); } },
    pause() { if (!disposed) { figure.dataset.cyclePlaying = "false"; timeline.pause(); } },
    destroy,
  };
}
