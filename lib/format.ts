export function formatRibuan(amount: number | string): string {
  const num =
    typeof amount === 'number'
      ? Math.round(amount)
      : Number(String(amount).replace(/\D/g, '') || 0);
  if (Number.isNaN(num)) return '0';
  const sign = num < 0 ? '-' : '';
  const formatted = Math.abs(num)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}${formatted}`;
}

export function parseRibuan(value: string): string {
  return value.replace(/\D/g, '');
}

export function formatRupiah(amount: number): string {
  const rounded = Math.round(amount || 0);
  if (rounded < 0) {
    return `-Rp ${formatRibuan(Math.abs(rounded))}`;
  }
  return `Rp ${formatRibuan(rounded)}`;
}

export function formatDateID(iso: string): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTimeID(iso: string): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
