/**
 * Catalogue photos are stored as bare URLs. For the stock-photo CDN we can ask for
 * an exact crop, which keeps product grids light; any other URL is used as-is.
 */
export function sized(url: string | undefined | null, width: number, height: number): string {
  if (!url) return "";
  if (url.includes("images.pexels.com") && !url.includes("?")) {
    return `${url}?auto=compress&cs=tinysrgb&fit=crop&w=${width}&h=${height}`;
  }
  return url;
}
