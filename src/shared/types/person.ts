export interface Person {
  id: string;
  name: string;
  age: number;
  photo: string;
  bio: string;
  city: string;
  college: string;
  interests: string[];
  distanceKm?: number;
  sharedInterests?: number;
}
