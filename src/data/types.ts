import type { BrandId } from "./brands";

export const categories = [
  { id: "tops", label: "Tops" },
  { id: "knitwear", label: "Knitwear" },
  { id: "dresses", label: "Dresses" },
  { id: "bottoms", label: "Bottoms" },
  { id: "outerwear", label: "Outerwear" },
  { id: "shoes", label: "Shoes" },
  { id: "bags", label: "Bags" },
  { id: "accessories", label: "Accessories" },
] as const;

export type CategoryId = (typeof categories)[number]["id"];

export type Audience = "women" | "men";

export type Silhouette =
  | "tee"
  | "shirt"
  | "knit"
  | "dress"
  | "trousers"
  | "skirt"
  | "coat"
  | "jacket"
  | "sneaker"
  | "boot"
  | "loafer"
  | "bag"
  | "scarf"
  | "glasses"
  | "belt"
  | "cap";

export type Product = {
  id: string;
  name: string;
  brand: BrandId;
  category: CategoryId;
  audience: Audience[];
  price: number;
  was?: number;
  ground: string;
  ink: string;
  silhouette: Silhouette;
};
