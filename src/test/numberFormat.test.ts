import { describe, expect, it } from "vitest";
import { formatNumberInput, parseNumberInput } from "@/lib/numberFormat";

describe("number input formatting", () => {
  it("formats typed digits with Indonesian thousand separators", () => {
    expect(formatNumberInput(18000)).toBe("18.000");
    expect(formatNumberInput(1250000)).toBe("1.250.000");
  });

  it("parses formatted values back to plain numbers", () => {
    expect(parseNumberInput("18.000")).toBe(18000);
    expect(parseNumberInput("Rp 1.250.000")).toBe(1250000);
  });

  it("treats empty and non-numeric input as zero", () => {
    expect(parseNumberInput("")).toBe(0);
    expect(parseNumberInput("abc")).toBe(0);
  });
});
