import { Photo } from "./types";

// Lấy toàn bộ ảnh + video trong folder
const mediaFiles = import.meta.glob(
  "./neighbor/*.{jpg,jpeg,png}",
  { eager: true }
);

export const INITIAL_PHOTOS: Photo[] = Object.entries(mediaFiles).map(
  ([path, module], index) => {
    const url = (module as any).default;

    const isVideo = /\.(mp4|webm)$/i.test(path);

    return {
      id: `media-${index}`,
      url,
      type: isVideo ? "video" : "image",
      title: path.split("/").pop()?.split(".")[0],
    };
  }
);
