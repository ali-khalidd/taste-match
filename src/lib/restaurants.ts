"use server";

import { Restaurant } from "./types";

const cuisineMap: Record<string, string> = {
  italian: "Italian",
  japanese: "Japanese",
  sushi: "Japanese",
  chinese: "Chinese",
  mexican: "Mexican",
  indian: "Indian",
  thai: "Thai",
  mediterranean: "Mediterranean",
  greek: "Mediterranean",
  american: "American",
  burger: "American",
  french: "French",
  korean: "Korean",
  vietnamese: "Vietnamese",
  "middle eastern": "Middle Eastern",
  lebanese: "Middle Eastern",
  seafood: "Seafood",
  vegetarian: "Vegetarian",
  vegan: "Vegan",
  bbq: "BBQ",
  steak: "Steakhouse",
  pizza: "Pizza",
  bakery: "Bakery",
  cafe: "Cafe",
  coffee: "Cafe",
  bar: "Bar",
};

function mapCuisine(raw?: string): string {
  if (!raw) return "Restaurant";
  const first = raw.split(/[,;]/)[0].trim().toLowerCase();
  return cuisineMap[first] ?? first.charAt(0).toUpperCase() + first.slice(1);
}

function buildAddress(tags: Record<string, string>): string {
  const parts: string[] = [];
  if (tags["addr:housenumber"]) parts.push(tags["addr:housenumber"]);
  if (tags["addr:street"]) parts.push(tags["addr:street"]);
  if (tags["addr:city"]) parts.push(tags["addr:city"]);
  if (parts.length > 0) return parts.join(", ");
  return tags["addr:full"] ?? "Address not available";
}

export async function searchNearbyRestaurants(
  lat: number,
  lng: number,
  radius: number = 5000,
  maxPrice?: number
): Promise<Restaurant[]> {
  // Use a POST request and query only nodes — this is much more reliable on the
  // public Overpass API than GET requests with nwr filters.
  const query = `[out:json][timeout:25];
node["amenity"~"restaurant|fast_food|cafe|food_court"](around:${radius},${lat},${lng});
out 50;`;

  const res = await fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    next: { revalidate: 3600 },
    headers: {
      "User-Agent": "TasteMatch/1.0 (student project)",
      Accept: "application/json",
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: query,
  });
  if (!res.ok) {
    console.error("Overpass API failed:", res.status, await res.text());
    return [];
  }

  const data = await res.json();
  const elements = data.elements ?? [];

  return elements.slice(0, 50).map((element: any): Restaurant => {
    const tags = element.tags ?? {};

    return {
      id: `osm-${element.type}-${element.id}`,
      googlePlaceId: `osm-${element.type}-${element.id}`,
      name: tags.name ?? `${mapCuisine(tags.cuisine)} Restaurant`,
      address: buildAddress(tags),
      cuisineType: mapCuisine(tags.cuisine),
      priceLevel: tags["price_level"] ? parseInt(tags["price_level"], 10) : 2,
      rating: tags.rating ? parseFloat(tags.rating) : 0,
      photoUrl: undefined,
      lat: element.lat,
      lng: element.lon,
    };
  });
}
