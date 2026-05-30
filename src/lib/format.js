export function formatTnd(n, decimals = 3) {
  const v = Number(n) || 0;
  return v.toLocaleString('fr-FR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

export function tnd(n, decimals = 3) {
  return `${formatTnd(n, decimals)} DT`;
}

export function compactTnd(n) {
  const v = Number(n) || 0;
  if (v >= 1000) return `${(v / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 1 })}k DT`;
  return `${formatTnd(v, 0)} DT`;
}

export function formatDate(iso, opts) {
  const dt = new Date(iso);
  return dt.toLocaleDateString('fr-FR', opts || { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDateTime(iso) {
  const dt = new Date(iso);
  return (
    dt.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) +
    ' · ' +
    dt.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
  );
}

export function initials(first, last) {
  return `${(first || '')[0] || ''}${(last || '')[0] || ''}`.toUpperCase();
}
