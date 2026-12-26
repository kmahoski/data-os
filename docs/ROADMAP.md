# Execution Plan

## Milestone 1 · Open the Same Dataset Twice

Ship a complete workflow in every client. Preview a small local dataset, confirm the inferred schema, select a group, inspect the related rows, save the analysis and reopen it. Preserve source values and show the original row count. The details below are planned work unless recorded in STATUS.

1. **Browser.** Move workspace state into a per-dataset store with stable dataset, field and row IDs. Build a validated import preview with delimiter, header, locale, type override and endpoint mapping. Retain drafts until confirmation. Store versioned local snapshots in IndexedDB with a clear storage indicator, explicit deletion, undo, portable export and tested recovery. Keep default samples separate from user data. Preserve in-memory use if persistence is unavailable.
2. **Apple.** First verify the current Swift package and both XcodeGen schemes. Replace the restricted route schema with an arbitrary table model. Split decoding, inference, typed cells, graph projections and undoable operations into testable modules. Import CSV through the system picker and demonstrate the same route fixture in a sandboxed document. Use SwiftUI navigation and Charts. Support pointer and keyboard selection on macOS, a split view on iPad, and a stack on iPhone. Handle cancellation and security-scoped resources.
3. **Verification.** Add invalid and partial file tests. Reject invalid restores without overwriting the current project. Preserve the West selection, totals and graph settings after restart. A canceled preview leaves the previous workspace unchanged. CSV exported to spreadsheets must neutralize potential formula cells. Test Unicode, quotes, newlines and locale changes.

## Milestone 2 · Analyze Mixed Tables

Make numeric, categorical, Boolean, text, identifier and temporal fields editable with clear invalid/missing counts. Implement search, sorting, range and set filters, AND/OR groups, reset, filter chips and accessible pagination or virtualization. Include non-destructive trim, rename, type conversion, null normalization, duplicate review and derived fields with a reversible operation history. Support typed JSON and TSV alongside CSV. Add summary export, quartile and outlier views, category cross-tabs, grouped statistics, Pearson and rank correlations with counts, distributions, box plots and legends. Show sample size and exact method in context.

## Milestone 3 · Explore Relationships and Time

Link table selections, charts and graph neighborhoods in both directions. Offer node and edge import, ID mapping, separate attributes, explicit handling of isolated nodes, graph component breakdown, degree distribution and link counts. Show graph limits clearly. Add timeline aggregation, range selection, interval and gap diagnostics, rolling summaries and irregular-sampling warnings. Preserve raw observations. Add saved, annotated views and reproducible chart export with labels, units and source information.

## Milestone 4 · Release Quality

Compare with the bundled local reference at 390, 768, 1024 and 1440 pixels. Keep the sidebar, clear active dataset, neutral surfaces, teal accent, compact labels, legible figure captions and clear hierarchy. Charts need keyboard access, readable labels, a table alternative and non-color cues. Check focus return, reduced motion, high contrast, VoiceOver, system text scaling and long filenames. Define benchmark budgets from measurements. Use browser workers or Swift tasks with cancellation for heavier analyses. Document observed performance, recovery and limitations. Ship no placeholder controls.
