export function driveImgUrl(fileId?: string | null) {
  if (!fileId) return null;
  const id = String(fileId).trim();
  if (!id) return null;
  return `https://drive.google.com/thumbnail?id=${id}&sz=w800`;
}

export function mapsUrl(pluscodeOrUrl?: string | null) {
  if (!pluscodeOrUrl) return null;
  const s = pluscodeOrUrl.trim();
  if (!s) return null;
  if (s.startsWith("http://") || s.startsWith("https://")) return s;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s)}`;
}

export function normalizePhone(raw?: string | null) {
  if (!raw) return null;
  const digits = raw.replace(/[^\d+]/g, "");
  if (!digits) return null;
  if (digits.startsWith("+")) return digits;
  if (digits.length === 9) return `+51${digits}`;
  return digits;
}

export function fmtDate(dateStr?: string | null) {
  if (!dateStr) return "—";
  const d = new Date(`${dateStr}T00:00:00-05:00`);
  return d.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "America/Lima",
  });
}

export function fmtMoney(value?: number | null) {
  if (value == null) return "—";
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
  }).format(value);
}