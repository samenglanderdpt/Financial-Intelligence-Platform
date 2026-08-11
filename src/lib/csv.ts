import { parse, parseISO, isValid } from "date-fns";
import { parseMoneyToMinor } from "./money";

export type CsvMapping = {
  date: string;
  description: string;
  amount: string;
  merchant?: string;
};

export type ValidatedTransaction = {
  rowNumber: number;
  transactionDate: string;
  description: string;
  merchantName: string | null;
  amountMinor: number;
  sourceData: Record<string, string>;
  fingerprint: string;
};

export type RejectedTransaction = {
  rowNumber: number;
  sourceData: Record<string, string>;
  errorCode: string;
  errorMessage: string;
};

export function parseCsv(text: string): { headers: string[]; rows: Record<string, string>[] } {
  const records: string[][] = [];
  let record: string[] = [];
  let field = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (character === '"') {
      if (quoted && text[index + 1] === '"') {
        field += '"';
        index += 1;
      } else quoted = !quoted;
    } else if (character === "," && !quoted) {
      record.push(field);
      field = "";
    } else if ((character === "\n" || character === "\r") && !quoted) {
      if (character === "\r" && text[index + 1] === "\n") index += 1;
      record.push(field);
      if (record.some((value) => value.trim())) records.push(record);
      record = [];
      field = "";
    } else field += character;
  }
  if (quoted) throw new Error("CSV contains an unclosed quoted field.");
  record.push(field);
  if (record.some((value) => value.trim())) records.push(record);
  if (records.length === 0) throw new Error("CSV is empty.");

  const headers = records[0].map((header) => header.trim().replace(/^\uFEFF/, ""));
  if (headers.some((header) => !header)) throw new Error("Every CSV column must have a header.");
  if (new Set(headers).size !== headers.length) throw new Error("CSV headers must be unique.");

  return {
    headers,
    rows: records.slice(1).map((values) => Object.fromEntries(headers.map((header, index) => [header, values[index]?.trim() ?? ""]))),
  };
}

function normalizeDate(value: string) {
  const trimmed = value.trim();
  const candidates = [parseISO(trimmed), parse(trimmed, "M/d/yyyy", new Date(0)), parse(trimmed, "M/d/yy", new Date(0))];
  const valid = candidates.find((candidate) => isValid(candidate));
  return valid ? [valid.getFullYear(), String(valid.getMonth() + 1).padStart(2, "0"), String(valid.getDate()).padStart(2, "0")].join("-") : null;
}

async function sha256(value: string) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function validateTransactionRows(rows: Record<string, string>[], mapping: CsvMapping, amountDirection: "inflow-positive" | "outflow-positive") {
  const accepted: ValidatedTransaction[] = [];
  const rejected: RejectedTransaction[] = [];
  const occurrences = new Map<string, number>();

  for (const [index, row] of rows.entries()) {
    const rowNumber = index + 2;
    const transactionDate = normalizeDate(row[mapping.date] ?? "");
    const description = (row[mapping.description] ?? "").trim();
    const parsedAmount = parseMoneyToMinor(row[mapping.amount] ?? "");
    if (!transactionDate || !description || parsedAmount === null || parsedAmount === 0) {
      rejected.push({
        rowNumber,
        sourceData: row,
        errorCode: "invalid_required_field",
        errorMessage: [!transactionDate && "date", !description && "description", (parsedAmount === null || parsedAmount === 0) && "non-zero amount"].filter(Boolean).join(", ") + " is invalid.",
      });
      continue;
    }
    const amountMinor = amountDirection === "outflow-positive" ? -parsedAmount : parsedAmount;
    const merchantName = mapping.merchant ? (row[mapping.merchant] || null) : null;
    const fingerprintBase = [transactionDate, amountMinor, description.toLowerCase(), merchantName?.toLowerCase() ?? ""].join("|");
    const occurrence = (occurrences.get(fingerprintBase) ?? 0) + 1;
    occurrences.set(fingerprintBase, occurrence);
    const fingerprint = await sha256(`${fingerprintBase}|${occurrence}`);
    accepted.push({ rowNumber, transactionDate, description, merchantName, amountMinor, sourceData: row, fingerprint });
  }
  return { accepted, rejected };
}

export async function fileChecksum(text: string) {
  return sha256(text.replaceAll("\r\n", "\n"));
}
