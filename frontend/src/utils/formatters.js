export function formatPrice(amount) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function getDiscountPercent(price, previousPrice) {
  if (!previousPrice || previousPrice <= price) return 0;
  return Math.round(((previousPrice - price) / previousPrice) * 100);
}

export function createFallbackImage(label = "AETHER") {
  const safeLabel = String(label).replace(/[<>&"']/g, "").slice(0, 28);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#101522"/>
        <stop offset="100%" stop-color="#151C2B"/>
      </linearGradient>
    </defs>
    <rect width="800" height="800" fill="url(#g)"/>
    <circle cx="400" cy="360" r="130" fill="none" stroke="#2563FF" stroke-opacity="0.35" stroke-width="2"/>
    <circle cx="400" cy="360" r="85" fill="none" stroke="#4385FF" stroke-opacity="0.55" stroke-width="1.5"/>
    <text x="400" y="555" text-anchor="middle" fill="#9CA8BC" font-family="Inter, sans-serif" font-size="22" letter-spacing="4">${safeLabel.toUpperCase()}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
