import { gsap } from "gsap";
import { finishImagePieces, measureImagePieces, prepareImagePieces, readImagePieces, renderImagePiece, type ImagePiece } from "@/components/image-regions";
import type { BuildAgentDefinition, BuildAgentRole } from "@/content/profile";

type VisualElement = HTMLElement | SVGElement;
type Point = { x: number; y: number };
type Box = Point & { width: number; height: number };
type Letter = { clip: string; caret: Point };
type TextRun = { element: HTMLElement; letters: Letter[]; duration: number; shown: number };
type Spec = { element: VisualElement; card: boolean; texts: HTMLElement[]; media: VisualElement[]; pieces: ImagePiece[]; roles: BuildAgentRole[] };
type Block = Spec & { id: string; box: Box; mediaBox: Box | null; frame: HTMLDivElement; runs: TextRun[]; prepared: boolean; visible: boolean; started: boolean; elapsed: number; cardTempo: number; tasks: Task[] };
type Task = {
  id: string; role: BuildAgentRole; block: Block; duration: number;
  value: number; state: "waiting" | "queued" | "running" | "done";
  agent?: Agent; timeline?: gsap.core.Timeline;
  piece?: ImagePiece;
};
type Agent = { element: HTMLDivElement; role: BuildAgentRole; task?: Task; idle?: gsap.core.Tween; setX: (value: number) => void; setY: (value: number) => void };
type Options = {
  mobile: boolean; locale: string;
  definitions: readonly BuildAgentDefinition[];
  onLayer: (key: string) => void;
  onComplete: () => void;
};

function specs(root: HTMLElement): Spec[] {
  return Array.from(root.querySelectorAll<VisualElement>("[data-build]")).map((element) => {
    const card = element.dataset.buildKind === "card" || element.matches(".card");
    const graphic = ["photo", "backdrop"].includes(element.dataset.buildKind ?? "");
    const candidates = graphic ? [] : Array.from(element.querySelectorAll<HTMLElement>("h3,h4,p,dt,dd,label,.tag,.services-list li"));
    const texts = candidates.length
      ? candidates.filter((node) => !candidates.some((other) => other !== node && node.contains(other)))
      : !graphic && element instanceof HTMLElement ? [element] : [];
    const media = graphic ? [element] : Array.from(element.querySelectorAll<VisualElement>("[data-build-media]"));
    const roles: BuildAgentRole[] = ["layout"];
    if (texts.length) roles.push("text");
    if (card || element.matches(".button,.form-field")) roles.push("cards");
    if (media.length) roles.push("image");
    roles.push("palette", "review");
    return { element, card, texts, media, pieces: readImagePieces(element), roles };
  });
}

function prefix(root: HTMLElement) { return root.closest("section,footer")?.id ?? root.dataset.buildSection ?? "build"; }

export function agentLayerKeys(root: HTMLElement): string[] {
  return specs(root).flatMap((block, index) => block.roles.flatMap((role) =>
    role === "image" && block.pieces.length ? block.pieces.map((_, piece) => `${prefix(root)}:${index}:image:${piece}`)
      : [`${prefix(root)}:${index}:${role}`]));
}

/** Área útil: o header e a barra nunca contam como conteúdo visível. */
export function buildViewport() {
  return {
    top: (document.querySelector(".site-header")?.getBoundingClientRect().bottom ?? 0) + 4,
    bottom: (document.querySelector(".build-toolbar:not([hidden])")?.getBoundingClientRect().top ?? innerHeight) - 4,
  };
}

export function buildVisibility(element: Element) {
  const box = element.getBoundingClientRect();
  const view = element.closest('[data-build-section="header"]') ? { top: 0, bottom: innerHeight } : buildViewport();
  const visible = Math.max(0, Math.min(box.bottom, view.bottom) - Math.max(box.top, view.top));
  return visible / Math.max(1, Math.min(box.height, view.bottom - view.top));
}

export function buildVisible(element: Element, fraction = 0.5) {
  return buildVisibility(element) >= fraction;
}

function textDuration(element: HTMLElement) {
  const count = Array.from(element.textContent ?? "").length;
  return count * (element.matches("h1,h2,h3") ? 0.06 : element.matches("p,dd") ? 0.015 : 0.012);
}

/** Não altera nós de texto: Range mede grafemas e clip-path só afecta a pintura. */
function measureText(element: HTMLElement, rootBox: DOMRect, locale: string): TextRun {
  const nodes: Text[] = [];
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) => node.parentElement?.closest('[aria-hidden="true"]') && !element.hasAttribute("data-build-include-decorative") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
  });
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  const text = nodes.map((node) => node.data).join("");
  const segments = Array.from(new Intl.Segmenter(locale, { granularity: "grapheme" }).segment(text));
  const box = element.getBoundingClientRect();
  const letters: Letter[] = [];
  const range = document.createRange();
  let nodeIndex = 0;
  let offset = 0;
  for (const part of segments) {
    while (nodeIndex < nodes.length - 1 && part.index >= offset + nodes[nodeIndex].length) offset += nodes[nodeIndex++].length;
    const start = nodes[nodeIndex];
    if (!start) continue;
    range.setStart(start, part.index - offset);
    let endIndex = nodeIndex;
    let endOffset = part.index - offset + part.segment.length;
    while (endIndex < nodes.length - 1 && endOffset > nodes[endIndex].length) endOffset -= nodes[endIndex++].length;
    range.setEnd(nodes[endIndex], Math.min(endOffset, nodes[endIndex].length));
    const rects = Array.from(range.getClientRects());
    const rect = rects.findLast((item) => item.width > 0) ?? range.getBoundingClientRect();
    if (!rect.height && letters.length) { letters.push(letters[letters.length - 1]); continue; }
    const right = Math.max(0, Math.min(box.width, rect.right - box.left + 1));
    const top = Math.max(0, rect.top - box.top - 3);
    const bottom = Math.min(box.height, rect.bottom - box.top + 3);
    letters.push({
      clip: `polygon(0 0,100% 0,100% ${top}px,${right}px ${top}px,${right}px ${bottom}px,0 ${bottom}px)`,
      caret: { x: rect.right - rootBox.left, y: rect.bottom - rootBox.top - 5 },
    });
  }
  return { element, letters, duration: textDuration(element), shown: -1 };
}

export function createAgentBuildAnimation(root: HTMLElement, options: Options) {
  const header = root.dataset.buildSection === "header";
  const originals = new Map<VisualElement, string | null>();
  const blocks: Block[] = [];
  const agents: Agent[] = [];
  const tasks: Task[] = [];
  let mobile = options.mobile;
  let playing = false;
  let ended = false;
  let elapsed = 0;
  let lastTick = 0;
  let tempo = 1;
  let tickerInstalled = false;
  const frames = root.querySelector<HTMLElement>(".build-frames");
  const pool = root.querySelector<HTMLElement>(".build-agent-pool");
  const roles: BuildAgentRole[] = ["layout", "text", "cards", "image", "palette", "review"];

  function remember(element: VisualElement) {
    if (!originals.has(element)) originals.set(element, element.getAttribute("style"));
  }
  function selectedAgents() { return agents.filter((agent) => !mobile || agent.element.dataset.agentMobile === "true"); }
  function createAgents() {
    if (!pool) throw new Error("build agent pool");
    agents.forEach((agent) => agent.idle?.kill());
    agents.length = 0;
    const fragment = document.createDocumentFragment();
    const elements: HTMLDivElement[] = [];
    for (const definition of options.definitions) {
      const count = mobile ? definition.mobile : definition.desktop;
      for (let index = 0; index < count; index++) {
        const element = document.createElement("div");
        element.className = "build-agent";
        Object.assign(element.dataset, { agentRole: definition.role, agentIndex: String(index), agentMobile: String(index < definition.mobile), agentState: "idle" });
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 28 32");
        svg.setAttribute("fill", "none");
        svg.setAttribute("focusable", "false");
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", "M3 2v24l6-7 5 10 5-3-5-9 10-1Z");
        svg.append(path);
        const label = document.createElement("span");
        label.className = "build-agent-label";
        label.textContent = definition.label;
        element.append(svg, label);
        fragment.append(element);
        elements.push(element);
      }
    }
    pool.replaceChildren(fragment);
    elements.forEach((element, index) => {
      const x = gsap.quickSetter(element, "x", "px");
      const y = gsap.quickSetter(element, "y", "px");
      agents.push({ element, role: element.dataset.agentRole as BuildAgentRole, setX: (value) => x(value), setY: (value) => y(value) });
      gsap.set(element, { x: 8 + index * 7, y: 16 + index * 5, opacity: 0 });
    });
  }
  function mobileCard(block: Block) { return mobile && block.card; }
  function phaseDuration(task: Task) {
    return task.duration * (mobileCard(task.block) && task.role === "text" ? task.block.cardTempo : mobileCard(task.block) ? 1 : tempo);
  }
  function reviewReady(task: Task) {
    if (header) return true;
    return mobileCard(task.block) ? task.block.elapsed >= 3.5 : elapsed >= Math.max(3.8, 5 - blocks.length * 0.3);
  }
  function restore(element: VisualElement) {
    gsap.set(element, { clearProps: "transform" });
    const style = originals.get(element);
    if (style === null) element.removeAttribute("style");
    else if (style !== undefined) element.setAttribute("style", style);
    element.removeAttribute("data-build-mask");
    element.removeAttribute("data-build-typed");
  }
  function move(agent: Agent, point: Point) { agent.setX(point.x - 3); agent.setY(point.y - 2); }
  function photoOffset(block: Block) { return block.element.dataset.buildKind === "photo" ? { x: -Math.min(40, block.box.width * 0.2), y: 16 } : { x: 0, y: 0 }; }
  function taskPoint(task: Task): Point {
    const { block, role, value } = task;
    const { x, y, width, height } = block.box;
    const offset = photoOffset(block);
    if (role === "layout") return { x: x + width * value + offset.x, y: y + height * value + offset.y };
    if (role === "text") {
      let remaining = value * block.runs.reduce((sum, run) => sum + run.duration, 0);
      for (const run of block.runs) {
        if (remaining <= run.duration) {
          const count = Math.floor(remaining / Math.max(0.001, run.duration) * run.letters.length);
          return run.letters[Math.max(0, count - 1)]?.caret ?? { x, y };
        }
        remaining -= run.duration;
      }
      return block.runs.at(-1)?.letters.at(-1)?.caret ?? { x, y };
    }
    if (role === "image") {
      if (task.piece?.box) {
        const box = task.piece.box;
        const draw = Math.min(1, value / 0.45);
        return { x: box.x + box.width * draw, y: box.y + box.height * draw };
      }
      const media = block.mediaBox ?? block.box;
      return { x: media.x + media.width / 2 + offset.x * (1 - value), y: media.y + media.height / 2 + offset.y * (1 - value) };
    }
    if (role === "cards") return { x: x + width * value, y: y + height * value };
    if (role === "palette") return { x: x + width * value, y: y + Math.min(24, height / 2) };
    return { x: x + width * (1 - value), y: y + height * (1 - value) };
  }
  function idle(agent: Agent) {
    if (!playing || agent.task || ended) return;
    agent.idle?.kill();
    agent.element.dataset.agentState = "idle";
    const index = agents.indexOf(agent);
    const box = root.getBoundingClientRect();
    const view = buildViewport();
    const top = Math.max(8, view.top - box.top + 12);
    const bottom = Math.max(top + 20, Math.min(box.height - 32, view.bottom - box.top - 32));
    agent.idle = gsap.to(agent.element, {
      x: 10 + ((index * 73 + Math.floor(elapsed * 31)) % Math.max(20, box.width - 55)),
      y: top + ((index * 41 + Math.floor(elapsed * 23)) % Math.max(20, bottom - top)),
      opacity: 0.52, duration: 1.4 + index % 4 * 0.18, ease: "sine.inOut",
      onComplete: () => idle(agent),
    });
  }
  function measure(block: Block, includeText = true) {
    const rootBox = root.getBoundingClientRect();
    const box = block.element.getBoundingClientRect();
    const photo = block.element.dataset.buildKind === "photo";
    block.box = {
      x: box.left - rootBox.left - (photo ? Number(gsap.getProperty(block.element, "x")) || 0 : 0),
      y: box.top - rootBox.top - (photo ? Number(gsap.getProperty(block.element, "y")) || 0 : 0),
      width: box.width, height: box.height,
    };
    const media = block.media[0];
    if (media === block.element) block.mediaBox = block.box;
    else if (media) {
      const mediaBox = media.getBoundingClientRect();
      block.mediaBox = { x: mediaBox.left - rootBox.left, y: mediaBox.top - rootBox.top, width: mediaBox.width, height: mediaBox.height };
    }
    Object.assign(block.frame.style, { left: `${block.box.x}px`, top: `${block.box.y}px` });
    if (includeText) block.runs = block.texts.map((element) => measureText(element, rootBox, options.locale));
    if (block.pieces.length) measureImagePieces(block.pieces, rootBox);
  }
  function prepare(block: Block) {
    if (block.prepared) return;
    measure(block);
    block.prepared = true;
    block.element.dataset.buildState = "invisible";
    block.element.dataset.buildMask = "block";
    gsap.set(block.element, { opacity: 0, ...(block.element.dataset.buildKind === "photo" || block.element.hasAttribute("data-build-preserve-color") ? {} : { filter: "grayscale(1)" }) });
    for (const run of block.runs) {
      run.element.dataset.buildMask = "text";
      run.element.style.clipPath = "inset(0 100% 0 0)";
      run.element.dataset.buildTyped = "0";
    }
    if (block.pieces.length) prepareImagePieces(block.pieces, root.getBoundingClientRect(), frames!);
    for (const media of block.pieces.length ? [] : block.media) {
      media.dataset.buildMask = "media";
      gsap.set(media, { clipPath: "inset(0 100% 0 0)" });
    }
    const offset = photoOffset(block);
    if (offset.x) gsap.set([block.element, block.frame], offset);
  }
  function render(task: Task) {
    const { block, role, value } = task;
    if (role === "layout") {
      block.element.dataset.buildState = "wireframe";
      gsap.set(block.frame, { opacity: 1, width: Math.max(1, block.box.width * value), height: Math.max(1, block.box.height * value) });
    } else if (role === "text") {
      if (!block.roles.includes("cards")) gsap.set(block.element, { opacity: 1 });
      let remaining = value * block.runs.reduce((sum, run) => sum + run.duration, 0);
      for (const run of block.runs) {
        const count = Math.min(run.letters.length, Math.max(0, Math.floor(remaining / Math.max(0.001, run.duration) * run.letters.length)));
        if (count !== run.shown) {
          run.shown = count;
          run.element.style.clipPath = count === run.letters.length ? "none" : count === 0 ? "inset(0 100% 0 0)" : run.letters[count - 1].clip;
          run.element.dataset.buildTyped = String(count);
        }
        remaining -= run.duration;
      }
    } else if (role === "cards") {
      gsap.set(block.element, { opacity: 1, clipPath: `inset(0 ${100 * (1 - value)}% ${100 * (1 - value)}% 0)` });
    } else if (role === "image") {
      if (!block.roles.includes("cards")) gsap.set(block.element, { opacity: 1 });
      if (task.piece) renderImagePiece(task.piece, value);
      else for (const media of block.media) gsap.set(media, { clipPath: `inset(0 ${100 * (1 - value)}% 0 0)` });
      const offset = photoOffset(block);
      if (offset.x) gsap.set([block.element, block.frame], { x: offset.x * (1 - value), y: offset.y * (1 - value) });
    } else if (role === "palette") {
      if (block.element.dataset.buildKind !== "photo" && !block.element.hasAttribute("data-build-preserve-color")) gsap.set(block.element, { filter: `grayscale(${1 - value})` });
    } else if (role === "review") {
      gsap.set(block.frame, { opacity: Math.max(0, 1 - Math.max(0, value - 0.55) / 0.45) });
    }
    if (task.agent) move(task.agent, taskPoint(task));
  }
  function queueNext(block: Block) {
    const layout = block.tasks.find((task) => task.role === "layout")!;
    const contents = block.tasks.filter((task) => ["text", "cards", "image"].includes(task.role));
    const palette = block.tasks.find((task) => task.role === "palette")!;
    const review = block.tasks.find((task) => task.role === "review")!;
    if (layout.state !== "done") return;
    for (const task of contents) if (task.state === "waiting") task.state = "queued";
    if (contents.every((task) => task.state === "done") && palette.state === "waiting") palette.state = "queued";
    if (palette.state === "done" && review.state === "waiting") review.state = "queued";
  }
  function completeTask(task: Task) {
    if (ended || task.state === "done") return;
    task.value = 1;
    render(task);
    task.state = "done";
    if (task.role === "image" && task.block.pieces.length && task.block.tasks.filter((part) => part.role === "image").every((part) => part.state === "done")) finishImagePieces(task.block.pieces);
    task.block.frame.dataset.layer = task.role;
    options.onLayer(task.id);
    const agent = task.agent;
    task.agent = undefined;
    if (agent) {
      agent.task = undefined;
      agent.element.removeAttribute("data-agent-task");
      idle(agent);
    }
    if (task.role === "review") {
      const block = task.block;
      [block.element, ...block.texts, ...block.media].forEach(restore);
      block.element.dataset.buildState = "final";
      block.frame.style.opacity = "0";
      if (mobileCard(block)) block.element.dataset.buildCardElapsed = block.elapsed.toFixed(2);
    }
    queueNext(task.block);
  }
  function park(task: Task) {
    if (task.state !== "running") return;
    task.timeline?.kill();
    task.timeline = undefined;
    task.state = "queued";
    if (task.agent) {
      task.agent.task = undefined;
      task.agent.element.dataset.agentState = "idle";
      task.agent.element.removeAttribute("data-agent-task");
      idle(task.agent);
    }
    task.agent = undefined;
  }
  function start(task: Task, agent: Agent) {
    if (!buildVisible(task.block.element, task.block.prepared ? 0.04 : 0.35)) {
      task.block.visible = false;
      return;
    }
    if (task.role === "layout" && !task.block.prepared) measure(task.block, false);
    if (task.role === "layout" && !task.block.started) {
      task.block.started = true;
      if (mobileCard(task.block)) task.block.element.dataset.buildCardStarted = "true";
    }
    task.state = "running";
    task.agent = agent;
    agent.task = task;
    agent.idle?.kill();
    agent.element.dataset.agentState = "travelling";
    agent.element.dataset.agentTask = task.id;
    const point = taskPoint(task);
    task.timeline = gsap.timeline({ onComplete: () => safe(() => completeTask(task)) });
    task.timeline.to(agent.element, {
      x: point.x - 3, y: point.y - 2, opacity: 1,
      duration: task.piece ? (mobile ? 0.04 : 0.14) : task.role === "review" ? 0.12 : 0.18, ease: "power2.inOut",
      onComplete: () => safe(() => {
        if (!task.block.prepared) prepare(task.block);
        agent.element.dataset.agentState = "working";
        if (task.piece) task.piece.started = true;
        render(task);
      }),
    });
    task.timeline.to(task, { value: 1, duration: Math.max(0.01, phaseDuration(task) * (1 - task.value)), ease: "none", onUpdate: () => safe(() => render(task)) });
  }
  function safe(work: () => void) { try { work(); } catch { finish(); } }
  function tick() {
    if (!playing || ended) return;
    safe(() => {
      const now = performance.now();
      const delta = Math.min(0.1, (now - lastTick) / 1000);
      const eligible = tasks.some((task) => task.block.visible && task.state !== "done");
      if (eligible) elapsed += delta;
      lastTick = now;
      root.dataset.buildElapsed = elapsed.toFixed(2);
      for (const block of blocks) {
        if (!block.started || !block.visible || block.tasks.every((task) => task.state === "done")) continue;
        block.elapsed += delta;
        if (mobileCard(block)) {
          block.element.dataset.buildCardElapsed = block.elapsed.toFixed(2);
          // Acelerar o trabalho restante, sem saltar fases nem concluir blocos por ver.
          for (const task of block.tasks) {
            if (task.state !== "running" || !task.timeline || block.elapsed < 2.6) continue;
            const deadline = task.role === "review" ? 4 : task.role === "palette" ? 3.65 : 3.25;
            const remaining = task.timeline.duration() - task.timeline.time();
            task.timeline.timeScale(Math.max(1, remaining / Math.max(0.07, deadline - block.elapsed)));
          }
        }
      }
      for (const agent of selectedAgents()) {
        if (agent.task) continue;
        const task = tasks.filter((item) => item.role === agent.role && item.state === "queued" && item.block.visible
          && (item.role !== "review" || reviewReady(item))
          && (item.role !== "text" || !item.block.roles.includes("cards") || ["running", "done"].includes(item.block.tasks.find((part) => part.role === "cards")!.state)))
          .sort((a, b) => mobile ? Number(b.block.card) - Number(a.block.card) || b.block.elapsed - a.block.elapsed : 0)[0];
        if (task) start(task, agent);
      }
      if (tasks.every((task) => task.state === "done")) finish();
    });
  }
  function updateVisibility() {
    if (ended) return;
    safe(() => {
      for (const block of blocks) {
        block.visible = buildVisible(block.element, block.prepared ? 0.04 : 0.35);
        if (!block.visible) block.tasks.forEach(park);
      }
    });
  }
  function pause() {
    if (!playing || ended) return;
    playing = false;
    root.dataset.buildStatus = "paused";
    blocks.forEach((block) => block.tasks.forEach(park));
    agents.forEach((agent) => agent.idle?.kill());
    if (tickerInstalled) gsap.ticker.remove(tick);
    tickerInstalled = false;
  }
  function resume() {
    if (playing || ended) return;
    playing = true;
    root.dataset.buildActive = "true";
    root.dataset.buildStatus = "running";
    root.dataset.buildState = "wireframe";
    updateVisibility();
    lastTick = performance.now();
    selectedAgents().forEach(idle);
    gsap.ticker.add(tick);
    tickerInstalled = true;
  }
  function cleanup() {
    if (tickerInstalled) gsap.ticker.remove(tick);
    tickerInstalled = false;
    tasks.forEach((task) => task.timeline?.kill());
    agents.forEach((agent) => {
      agent.idle?.kill();
      agent.element.dataset.agentState = "idle";
      agent.element.removeAttribute("data-agent-task");
    });
    originals.forEach((_, element) => restore(element));
    blocks.forEach((block) => finishImagePieces(block.pieces));
    frames?.replaceChildren();
    pool?.replaceChildren();
    root.removeAttribute("data-build-active");
    root.dataset.buildState = "final";
    blocks.forEach((block) => { block.element.dataset.buildState = "final"; });
  }
  function finish() {
    if (ended) return;
    ended = true;
    playing = false;
    tasks.forEach((task) => {
      if (task.state !== "done") options.onLayer(task.id);
      task.state = "done";
    });
    cleanup();
    if (document.activeElement === root.querySelector(".build-skip")) root.closest<HTMLElement>("section,footer")?.focus({ preventScroll: true });
    options.onComplete();
  }
  function destroy() { if (ended) return; ended = true; playing = false; cleanup(); }
  function revealControl(element: Element) {
    if (ended) return;
    const block = blocks.find((item) => item.element.contains(element) || (header && element.contains(item.element)));
    if (!block) return;
    block.tasks.forEach((task) => {
      if (task.state === "done") return;
      park(task);
      task.state = "done";
      task.value = 1;
      options.onLayer(task.id);
    });
    [block.element, ...block.texts, ...block.media].forEach(restore);
    finishImagePieces(block.pieces);
    block.element.dataset.buildState = "final";
    block.frame.style.opacity = "0";
  }
  function resize(nextMobile: boolean) {
    if (ended) return;
    const wasPlaying = playing;
    pause();
    const changed = mobile !== nextMobile;
    mobile = nextMobile;
    if (changed) safe(createAgents);
    safe(() => blocks.filter((block) => block.prepared && !block.tasks.every((task) => task.state === "done")).forEach((block) => measure(block)));
    updateVisibility();
    if (wasPlaying) resume();
  }
  try {
    if (!frames) throw new Error("build frames");
    createAgents();
    const frameFragment = document.createDocumentFragment();
    specs(root).forEach((spec, index) => {
      const frame = document.createElement("div");
      frame.className = `build-frame build-agent-frame${spec.element.dataset.buildKind === "photo" ? " build-selection" : ""}`;
      const label = document.createElement("span");
      label.className = "build-label";
      label.textContent = spec.element.dataset.build ?? "";
      frame.append(label);
      frameFragment.append(frame);
      const block: Block = { ...spec, id: `${prefix(root)}:${index}`, box: { x: 0, y: 0, width: 0, height: 0 }, mediaBox: null, frame, runs: [], prepared: false, visible: false, started: false, elapsed: 0, cardTempo: 1, tasks: [] };
      frame.dataset.buildBlock = block.id;
      [block.element, ...block.texts, ...block.media].forEach(remember);
      for (const role of block.roles) {
        if (role === "image" && block.pieces.length) {
          block.pieces.forEach((piece, pieceIndex) => {
            const task: Task = { id: `${block.id}:image:${pieceIndex}`, role, block, piece, duration: mobile ? 0.08 : 0.3, value: 0, state: "waiting" };
            block.tasks.push(task); tasks.push(task);
          });
          continue;
        }
        const duration = role === "text" ? spec.texts.reduce((sum, element) => sum + textDuration(element), 0)
          : role === "layout" ? 0.32 : role === "cards" ? 0.28 : role === "image" ? 0.65 : role === "palette" ? 0.22 : 0.18;
        const task: Task = { id: `${block.id}:${role}`, role, block, duration, value: 0, state: role === "layout" ? "queued" : "waiting" };
        block.tasks.push(task);
        tasks.push(task);
      }
      const writing = block.tasks.find((task) => task.role === "text")?.duration ?? 0;
      block.cardTempo = Math.min(1, 2.25 / Math.max(0.01, writing));
      blocks.push(block);
    });
    frames.append(frameFragment);
    // Estimar as filas de todos os papéis, incluindo deslocações e dependências.
    function estimate(scale: number) {
      const available = Object.fromEntries(roles.map((role) => [role, selectedAgents().filter((agent) => agent.role === role).map(() => 0)])) as Record<BuildAgentRole, number[]>;
      let end = 0;
      function reserve(task: Task, after: number) {
        const pool = available[task.role];
        const earliest = Math.min(...pool);
        const index = pool.indexOf(earliest);
        const startAt = Math.max(after, earliest, task.role === "review" && !header ? 3.8 : 0);
        const result = startAt + task.duration * scale + (task.role === "review" ? 0.12 : 0.18);
        pool[index] = result;
        end = Math.max(end, result);
        return result;
      }
      for (const block of blocks) {
        const layoutEnd = reserve(block.tasks[0], 0);
        const contentEnd = Math.max(layoutEnd, ...block.tasks.filter((task) => ["text", "cards", "image"].includes(task.role)).map((task) => reserve(task, layoutEnd)));
        const paletteEnd = reserve(block.tasks.find((task) => task.role === "palette")!, contentEnd);
        reserve(block.tasks.find((task) => task.role === "review")!, paletteEnd);
      }
      return Math.max(header ? 0 : 5, end);
    }
    while (estimate(tempo) > 7.8 && tempo > 0.7) tempo -= 0.025;
    root.dataset.buildDuration = estimate(tempo).toFixed(2);
    root.dataset.buildTempo = tempo.toFixed(3);
    if (!agents.length || !tasks.length) finish();
  } catch { finish(); }
  return { resume, pause, finish, destroy, revealControl, updateVisibility, resize,
    hasVisibleWork: () => tasks.some((task) => task.state !== "done" && task.block.visible) };
}
