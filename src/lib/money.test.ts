import { describe, expect, it } from "vitest";
import { parseMoneyToMinor } from "./money";

describe("parseMoneyToMinor", () => {
  it.each([
    ["12.34", 1234],
    ["$1,234.50", 123450],
    ["(42.10)", -4210],
    ["-0.01", -1],
    ["5", 500],
  ])("parses %s", (input, expected) => expect(parseMoneyToMinor(input)).toBe(expected));

  it.each(["", "12.345", "abc", "1e3"])("rejects %s", (input) => expect(parseMoneyToMinor(input)).toBeNull());
});
