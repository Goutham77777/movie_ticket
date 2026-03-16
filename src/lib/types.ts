export type Movie = {
  id: string;
  title: string;
  posterId: string;
  imageDataUrl?: string; // base64 data URL for user-uploaded posters
  language: 'Telugu' | 'Tamil' | 'Malayalam' | 'Hindi' | 'English';
  rating: number; // out of 5
  price: number; // price per ticket
};

export type Booking = {
  id: string;
  movieId: string;
  movieTitle: string;
  seats: string[]; // e.g., ["A1", "A2"]
  bookingTime: string; // ISO string
  totalPrice: number;
};

export type Seat = {
  id: string; // e.g., "A1"
  row: string;
  number: number;
};
