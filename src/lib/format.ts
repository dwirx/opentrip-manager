export const formatRupiah = (n: number): string => {
  if (!isFinite(n)) n = 0;
  return "Rp" + Math.round(n).toLocaleString("id-ID");
};

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
