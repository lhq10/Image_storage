
export interface Photo {
  id: string;
  url: string;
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
