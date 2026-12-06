export type RoomStatus = "available" | "occupied" | "maintenance";

export type Room = {
  id: string;
  slug: string;
  number: string;
  type: string;
  price: number;
  size: string;
  status: RoomStatus;
  description: string;
  facilities: string[];
  image?: string; // foto utama
  images?: string[];
};
