export type MediaType = "image" | "video";
export interface Photo {
  id: string;
  url: string;
  type: MediaType;
  title: string;
  location: string;
  date: string;
  description: string;
}

export interface SphereItemProps {
  photo: Photo;
  position: [number, number, number];
  onSelect: (photo: Photo) => void;
}
