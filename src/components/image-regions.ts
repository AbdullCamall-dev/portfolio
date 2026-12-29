import type { ImageRegion } from "@/content/profile";

export type ImagePiece = {
  surface: HTMLElement; region: ImageRegion;
  box?: { x: number; y: number; width: number; height: number };
  fragment?: HTMLDivElement; frame?: HTMLDivElement;
  started?: boolean;
};
const styles = new WeakMap<HTMLImageElement, string | null>();

export function readImagePieces(element: Element): ImagePiece[] {
  return Array.from(element.querySelectorAll<HTMLElement>("[data-image-regions]")).flatMap((surface) => {
    const regions = JSON.parse(surface.dataset.imageRegions ?? "[]") as ImageRegion[];
    return regions.map((region) => ({ surface, region }));
  });
}

export function measureImagePieces(pieces: ImagePiece[], rootBox: DOMRect) {
  for (const piece of pieces) {
    const box = piece.surface.getBoundingClientRect();
    const [x, y, width, height] = piece.region.rect;
    piece.box = { x: box.left - rootBox.left + box.width * x / 100,
      y: box.top - rootBox.top + box.height * y / 100,
      width: box.width * width / 100, height: box.height * height / 100 };
  }
}

export function prepareImagePieces(pieces: ImagePiece[], rootBox: DOMRect, frames: HTMLElement) {
  measureImagePieces(pieces, rootBox);
  for (const piece of pieces) {
    if (piece.fragment) continue;
    const image = piece.surface.querySelector<HTMLImageElement>(".project-image");
    if (!image) continue;
    if (!styles.has(image)) styles.set(image, image.getAttribute("style"));
    image.style.opacity = "0";
    const fragment = document.createElement("div");
    fragment.className = "image-region-fragment";
    fragment.setAttribute("aria-hidden", "true");
    const clone = image.cloneNode(false) as HTMLImageElement;
    clone.alt = "";
    clone.loading = "eager";
    clone.removeAttribute("id");
    Object.assign(clone.style, { opacity: "1", width: "100%", height: "100%" });
    fragment.append(clone);
    const frame = document.createElement("div");
    frame.className = "image-region-frame";
    frame.setAttribute("aria-hidden", "true");
    const label = document.createElement("span");
    label.className = "build-label";
    label.textContent = piece.region.label;
    frame.append(label);
    piece.fragment = fragment;
    piece.frame = frame;
    piece.surface.append(fragment);
    frames.append(frame);
    renderImagePiece(piece, 0);
  }
}

export function renderImagePiece(piece: ImagePiece, progress: number) {
  if (!piece.fragment || !piece.frame) return;
  const [x, y, width, height] = piece.region.rect;
  const draw = Math.min(1, progress / 0.45);
  const reveal = Math.max(0, (progress - 0.45) / 0.55);
  const box = piece.box!;
  Object.assign(piece.frame.style, { left: `${box.x}px`, top: `${box.y}px`, width: `${box.width * draw}px`,
    height: `${box.height * draw}px`, opacity: piece.started && progress < 1 ? "1" : "0" });
  Object.assign(piece.fragment.style, { opacity: reveal > 0 ? "1" : "0",
    clipPath: `inset(${y}% ${100 - x - width * reveal}% ${100 - y - height}% ${x}%)` });
  piece.frame.dataset.regionState = progress >= 1 ? "done" : reveal > 0 ? "reveal" : "draw";
}

export function finishImagePieces(pieces: ImagePiece[]) {
  for (const surface of new Set(pieces.map((piece) => piece.surface))) {
    const image = surface.querySelector<HTMLImageElement>(".project-image");
    if (image && styles.has(image)) {
      const original = styles.get(image);
      if (original === null) image.removeAttribute("style");
      else if (original !== undefined) image.setAttribute("style", original);
      styles.delete(image);
    }
  }
  pieces.forEach((piece) => { piece.fragment?.remove(); piece.frame?.remove(); piece.fragment = undefined; piece.frame = undefined; });
}
