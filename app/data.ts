export const img = (id: string, w = 900) => `https://images.unsplash.com/photo-${id}?w=${w}&q=75&auto=format&fit=crop`;

export const categories = [
  { name: "Cricket", photo: "1531415074968-036ba1b575da" },
  { name: "Football", photo: "1579952363873-27f3bade9f55" },
  { name: "Basketball", photo: "1546519638-68e109498ffc" },
  { name: "Badminton", photo: "1626224583764-f87db24ac4ea" },
  { name: "Tennis", photo: "1622279457486-62dcc4a431d6" },
  { name: "Volleyball", photo: "1612872087720-bb876e2e67d1" },
  { name: "Fitness & Gym", photo: "1571019613454-1cb2f99b2d8b" },
  { name: "Running", photo: "1552674605-db6ffd4facb5" },
  { name: "Outdoor Sports", photo: "1551632811-561732d1e306" },
];

export type Product = { id: number; name: string; sport: string; price: number; was?: number; rating: number; reviews: number; sizes: string[]; photo: string; fresh?: boolean };

// Sample data. Replace with API calls when a backend exists.
export const products: Product[] = [
  { id: 1, name: "Velocity Knit Runner", sport: "Running", price: 129, was: 160, rating: 4.8, reviews: 412, sizes: ["7", "8", "9", "10"], photo: "1542291026-7eec264c27ff" },
  { id: 2, name: "Strike Pro Match Ball", sport: "Football", price: 49, was: 65, rating: 4.7, reviews: 238, sizes: ["4", "5"], photo: "1579952363873-27f3bade9f55" },
  { id: 3, name: "Seamer Leather Ball", sport: "Cricket", price: 24, rating: 4.6, reviews: 151, sizes: ["Junior", "Senior"], photo: "1531415074968-036ba1b575da" },
  { id: 4, name: "Arena Indoor Basketball", sport: "Basketball", price: 59, was: 70, rating: 4.9, reviews: 307, sizes: ["6", "7"], photo: "1546519638-68e109498ffc" },
  { id: 5, name: "Clay Court Racket", sport: "Tennis", price: 189, rating: 4.8, reviews: 96, sizes: ["L2", "L3", "L4"], photo: "1554068865-24cecd4e34b8", fresh: true },
  { id: 6, name: "Core Training Tights", sport: "Fitness & Gym", price: 54, was: 68, rating: 4.5, reviews: 521, sizes: ["S", "M", "L"], photo: "1571019613454-1cb2f99b2d8b", fresh: true },
  { id: 7, name: "Trail 38L Pack", sport: "Outdoor Sports", price: 140, rating: 4.7, reviews: 188, sizes: ["One size"], photo: "1551632811-561732d1e306", fresh: true },
  { id: 8, name: "Track Sprint Kit", sport: "Running", price: 72, rating: 4.6, reviews: 74, sizes: ["S", "M", "L", "XL"], photo: "1461896836934-ffe607ba8211", fresh: true },
];
