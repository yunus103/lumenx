import { urlForImage } from "@/sanity/lib/image";
import type { ProductCategory } from "@/types";

type CategoryVideoProps = Pick<ProductCategory, "videoUrl" | "videoPoster" | "videoTitle">;

export function CategoryVideo({ videoUrl, videoPoster, videoTitle }: CategoryVideoProps) {
  if (!videoUrl) return null;
  const poster = urlForImage(videoPoster)?.width(1600).auto("format").url();
  return (
    <section className="cat-video">
      {videoTitle && <h2>{videoTitle}</h2>}
      <video controls preload="none" playsInline poster={poster} src={videoUrl} />
    </section>
  );
}
