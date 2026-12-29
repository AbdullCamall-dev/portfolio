import Image from "next/image";
import type { ImageAsset, ProjectImage } from "@/content/profile";

function Surface({ asset, alt }: { asset: ImageAsset; alt: string }) {
  return (
    <div className="image-surface" data-image-regions={JSON.stringify(asset.regions)}
      style={{ aspectRatio: `${asset.width} / ${asset.height}` }}>
      <Image src={asset.src} alt={alt} width={asset.width} height={asset.height}
        sizes="(min-width: 80rem) 600px, (min-width: 48rem) 46vw, 100vw" className="project-image" />
    </div>
  );
}

export function ProjectMedia({ image, caption, formats }: {
  image: ProjectImage; caption: string; formats: { web: string; mobile: string };
}) {
  return (
    <figure className="project-media" data-build-media data-format-cycle={image.mobile ? "true" : undefined}>
      {image.mobile ? (
        <div className="media-format-stage" data-format-stage>
          <div className="media-format-frame" data-format-frame>
            <div className="media-format-layer media-format-web" data-format="web">
              <Surface asset={image} alt={`${image.alt} · ${formats.web}`} />
              <span className="media-format-label">{formats.web}</span>
            </div>
            <div className="media-format-layer media-format-mobile" data-format="mobile">
              <Surface asset={image.mobile} alt={`${image.alt} · ${formats.mobile}`} />
              <span className="media-format-label">{formats.mobile}</span>
            </div>
          </div>
          <div className="media-format-agents" data-format-agents aria-hidden="true" />
        </div>
      ) : <Surface asset={image} alt={image.alt} />}
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
