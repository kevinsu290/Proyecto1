export function areaHeron(a, b, c) {
  const s = (a + b + c) / 2;
  if (a <= 0 || b <= 0 || c <= 0) return null;
  if (a + b <= c || a + c <= b || b + c <= a) return null;
  const A = Math.sqrt(s * (s - a) * (s - b) * (s - c));
  return Number.isFinite(A) ? parseFloat(A.toFixed(2)) : null;
}

// Si hay exactamente 3 colindancias con medidas, intentamos Herón.
export function areaDesdeColindancias(colindancias = []) {
  const lados = colindancias.map(c => Number(c.medida_m)).filter(n => Number.isFinite(n));
  if (lados.length === 3) return areaHeron(lados[0], lados[1], lados[2]);
  return null;
}
