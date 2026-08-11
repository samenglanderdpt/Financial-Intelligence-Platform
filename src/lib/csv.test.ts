import { describe, expect, it } from "vitest";
import { parseCsv, validateTransactionRows } from "./csv";

describe("parseCsv", () => {
  it("handles quoted commas and escaped quotes", () => {
    const result = parseCsv('Date,Description,Amount\n2026-08-01,"Store, Inc.",12.50\n2026-08-02,"A ""quote""",-4');
    expect(result.rows[0].Description).toBe("Store, Inc.");
    expect(result.rows[1].Description).toBe('A "quote"');
  });
});

describe("validateTransactionRows", () => {
  it("normalizes institution-positive expenses to negative outflows", async () => {
    const result = await validateTransactionRows([{ Date: "2026-08-01", Description: "Costco", Amount: "25.10" }], { date: "Date", description: "Description", amount: "Amount" }, "outflow-positive");
    expect(result.accepted[0].amountMinor).toBe(-2510);
    expect(result.accepted[0].fingerprint).toHaveLength(64);
  });

  it("keeps two otherwise identical same-day purchases distinct and stable", async () => {
    const rows = [
      { Date: "8/1/2026", Description: "Coffee", Amount: "5.00" },
      { Date: "8/1/2026", Description: "Coffee", Amount: "5.00" },
    ];
    const first = await validateTransactionRows(rows, { date: "Date", description: "Description", amount: "Amount" }, "outflow-positive");
    const second = await validateTransactionRows(rows, { date: "Date", description: "Description", amount: "Amount" }, "outflow-positive");
    expect(first.accepted[0].fingerprint).not.toBe(first.accepted[1].fingerprint);
    expect(first.accepted.map((row) => row.fingerprint)).toEqual(second.accepted.map((row) => row.fingerprint));
  });
});
