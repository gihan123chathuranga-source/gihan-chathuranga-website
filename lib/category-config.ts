/**
 * Presentation metadata for the WordPress categories.
 *
 * IDs come from the WordPress site and are authoritative. Names, slugs, counts
 * and descriptions are always taken from the live REST API when it is reachable;
 * the values here are only used for ordering, icons, short taglines and as a
 * fallback if the API is temporarily unavailable. No article data lives here.
 */

export type IconKey =
  | "aviation" | "business" | "virus" | "package" | "education" | "film"
  | "food" | "design" | "health" | "history" | "tech" | "news"
  | "psychology" | "science" | "travel" | "folder";

export type CategoryMeta = {
  id: number;
  name: string;
  slug: string;
  parent?: number;
  icon: IconKey;
  note: string;
};

export const CATEGORY_META: CategoryMeta[] = [
  { id: 223, name: "Aviation", slug: "aviation", icon: "aviation", note: "Flight, aircraft and the people who fly" },
  { id: 9, name: "Business Advice", slug: "business-advice", icon: "business", note: "Practical thinking for work and growth" },
  { id: 12, name: "Coronavirus", slug: "coronavirus", icon: "virus", note: "Updates and understanding of the pandemic" },
  { id: 22, name: "Dropshipping", slug: "dropshipping", icon: "package", note: "Building and running online stores" },
  { id: 14, name: "Education", slug: "education", icon: "education", note: "How people learn and teach well" },
  { id: 218, name: "Films", slug: "films", icon: "film", note: "Cinema, stories and screen culture" },
  { id: 222, name: "Horror", slug: "horror", parent: 218, icon: "film", note: "Fear on film" },
  { id: 219, name: "Telugu", slug: "telugu", parent: 218, icon: "film", note: "Telugu cinema" },
  { id: 28, name: "Foods", slug: "foods", icon: "food", note: "Flavours, recipes and food culture" },
  { id: 5, name: "Graphic Designing", slug: "graphic-designing", icon: "design", note: "Visual craft, tools and ideas" },
  { id: 6, name: "Health tips", slug: "health-tips", icon: "health", note: "Everyday habits for a healthier life" },
  { id: 27, name: "History", slug: "history", icon: "history", note: "Events and ideas that shaped today" },
  { id: 3, name: "Information Technology", slug: "information-technology", icon: "tech", note: "Tools, code and the systems behind them" },
  { id: 7, name: "News", slug: "news", icon: "news", note: "What is happening and why it matters" },
  { id: 10, name: "Psychology", slug: "psychology", icon: "psychology", note: "Mind, behaviour and everyday choices" },
  { id: 4, name: "Science & Technology", slug: "science-technology", icon: "science", note: "Discoveries and innovations explained" },
  { id: 8, name: "Sri Lankan Attractions", slug: "sri-lankan-attractions", icon: "travel", note: "Places worth visiting across the island" },
];

export const SITE_URL = "https://www.gihanchathuranga.com";
