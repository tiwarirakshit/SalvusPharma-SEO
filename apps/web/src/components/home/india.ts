// Approximate India outline and state centroids (lon, lat) for the dotted territory map. Decorative geometry only.
const OUTLINE: [number, number][] = [
  [68.8, 23.5], [69.2, 22.3], [70.5, 20.9], [72.5, 21.0], [72.8, 19.8], [73.0, 17.5], [74.0, 14.8], [74.9, 12.9], [76.2, 9.9], [77.2, 8.1],
  [78.2, 8.9], [79.3, 10.3], [79.9, 11.7], [80.3, 13.3], [80.1, 15.4], [82.3, 16.9], [84.8, 19.2], [86.9, 21.2], [88.9, 21.9], [88.7, 24.0],
  [88.1, 25.2], [88.0, 26.4], [89.0, 26.2], [89.8, 26.0], [92.0, 25.0], [92.4, 24.0], [92.2, 22.4], [93.2, 22.0], [93.4, 23.5], [94.3, 23.9],
  [94.6, 25.2], [95.2, 26.2], [96.2, 27.3], [97.3, 28.3], [96.2, 29.2], [94.5, 29.3], [92.5, 27.9], [91.6, 27.0], [89.8, 27.3], [88.9, 27.3],
  [88.1, 27.8], [84.5, 27.3], [81.5, 28.8], [80.3, 30.1], [79.0, 31.0], [78.8, 32.6], [78.5, 34.0], [77.0, 35.5], [75.5, 36.8], [74.2, 35.2],
  [74.5, 34.2], [74.3, 32.8], [75.4, 32.2], [74.8, 31.2], [74.3, 30.0], [73.2, 29.0], [71.9, 27.9], [70.5, 26.6], [70.0, 25.0], [68.8, 24.4],
];
export const CENTROIDS: Record<string, [number, number]> = {
  bihar: [85.3, 25.6], gujarat: [71.6, 22.7], karnataka: [76.0, 14.8], 'madhya-pradesh': [78.0, 23.5], maharashtra: [76.0, 19.4], punjab: [75.3, 31.0],
  rajasthan: [73.8, 26.6], 'tamil-nadu': [78.4, 11.0], 'uttar-pradesh': [80.8, 26.9], 'west-bengal': [87.9, 23.3], haryana: [76.2, 29.2], delhi: [77.1, 28.6],
  kerala: [76.5, 10.4], 'andhra-pradesh': [79.7, 15.9], telangana: [79.0, 17.9], odisha: [84.5, 20.5], assam: [92.8, 26.3], jharkhand: [85.5, 23.6],
  chhattisgarh: [82.0, 21.5], uttarakhand: [79.1, 30.1], 'himachal-pradesh': [77.3, 31.9], 'jammu-and-kashmir': [75.0, 33.8], goa: [74.0, 15.4],
};
export const MAP_W = 470, MAP_H = 500;
const K = 15.5;
export const project = ([lon, lat]: [number, number]): [number, number] => [Math.round((lon - 68) * K * 10) / 10 + 4, Math.round((37.5 - lat) * K * 10) / 10 + 4];

const inside = (x: number, y: number) => {
  let c = false;
  for (let i = 0, j = OUTLINE.length - 1; i < OUTLINE.length; j = i++) {
    const [xi, yi] = OUTLINE[i], [xj, yj] = OUTLINE[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
export function indiaDots(step = 0.42): [number, number][] {
  const out: [number, number][] = [];
  let row = 0;
  for (let lat = 37; lat > 7.5; lat -= step * 0.9, row++)
    for (let lon = 68 + (row % 2 ? step / 2 : 0); lon < 98; lon += step) if (inside(lon, lat)) out.push(project([lon, lat]));
  return out;
}
