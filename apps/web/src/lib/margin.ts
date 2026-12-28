/** Trade price arithmetic. MRP includes GST; margins are a percentage of the price that party sells at (excluding GST). */
export function tradePrices(o: { mrp: number; gst: number; retailer: number; stockist: number; net?: number }) {
  const base = o.mrp / (1 + o.gst / 100);
  const ptr = base * (1 - o.retailer / 100);
  const pts = ptr * (1 - o.stockist / 100);
  const margin = o.net && o.net > 0 ? pts - o.net : null;
  return { base, ptr, pts, margin, marginPct: margin === null ? null : (margin / pts) * 100 };
}
