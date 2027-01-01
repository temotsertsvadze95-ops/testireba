export const zones = [
  { id: "tbilisi", name: "თბილისი" },
  { id: "region", name: "რეგიონი" },
] as const;
export type Zone = (typeof zones)[number]["id"];
export type Delivery = Record<Zone, number>; // tetri
