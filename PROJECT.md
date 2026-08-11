# Project

## Product objective

Provide one reliable view of personal, business, and combined finances across bank, credit, investment, asset, and liability data.

## Core rules

- Preserve source financial facts; store user classifications and corrections separately.
- Normalize every provider behind a `FinancialProvider` contract.
- Use positive amounts for inflows and negative amounts for outflows in the normalized ledger.
- Eliminate matched owned-account transfers from Combined income and spending.
- Never invent financial data or unsupported insights.
- Every generated insight must cite its supporting records and calculation window.
- Treat CSV import as a permanent provider with duplicate detection and rollback.

## Initial institutions

Chase personal and business banking/cards, Fidelity brokerage and retirement, Citi checking, and Marcus savings.

## Release boundary

Phase 0 contains infrastructure only. The first usable release will add authentication policy, accounts, CSV imports, transactions, scope classification, deterministic summaries, and a dashboard.
