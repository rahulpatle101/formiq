export const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
export const usdK = (n: number) => (Math.abs(n) >= 1000 ? `$${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k` : usd(n));
export const int = (n: number) => Math.round(n).toLocaleString('en-US');
export const pct = (n: number, digits = 0) => `${(n * 100).toFixed(digits)}%`;
export const sqft = (n: number) => `${int(n)} sq ft`;
