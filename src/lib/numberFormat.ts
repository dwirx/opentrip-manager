export const parseNumberInput = (value: string): number => {
  const digits = value.replace(/\D/g, "");
  return digits ? Number(digits) : 0;
};

export const formatNumberInput = (value: number | string | null | undefined): string => {
  const numeric = typeof value === "number" ? value : parseNumberInput(String(value ?? ""));
  if (!Number.isFinite(numeric) || numeric <= 0) return "";
  return Math.round(numeric).toLocaleString("id-ID");
};
