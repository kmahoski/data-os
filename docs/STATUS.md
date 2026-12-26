# Implementation Status

## Working Baseline

| Surface | Included | Next verification |
| --- | --- | --- |
| Next.js App Router | Typed React workspace, browser imports, live row search, CSV export, group summaries, correlations, plots, network selection and a shared route example | Test edits and filter continuity at small widths |
| Native macOS | SwiftUI, Charts, file import, group selection, summary values and graph metrics | Compile on a Mac and test keyboard and window behavior |
| Native iPadOS and iOS | Universal SwiftUI target with the same local package | Build on both form factors, test Dynamic Type, rotation and split view |
| Standalone demo | Original five-view interaction model, advanced filters, local dataset persistence, type overrides, sorting, SVG and CSV exports | Compare each migrated path before marking parity complete |

The web and Apple clients are functional starters at different levels of completeness. Apple compilation and runtime results are pending.

The web app uses React for navigation and state, and adapted JavaScript modules for the computational and SVG layers. Its imports live in memory. The reference uses a separate browser database when available. Filters, files and UI state are independent between clients. No cloud sync is configured.

Native CSV requires source, target, group and value in that order, up to 10,000 rows and 2 MB. The web app accepts up to 25,000 rows, 100 fields, 400,000 cells and 10 MB per file. The web graph currently derives its node set from edge records.

## Migration Checklist

1. Preserve each dataset's current typed state and filters across dataset changes. Add import preview, column type changes, recoverable persistence and non-destructive cleaning.
2. Complete profile mini-charts, correlation matrix, sorting, accessible search and shortcuts, advanced filters and export formats from the demo. Make the graph inspector searchable beyond its first 50 entries.
3. Expand native import and graph rendering. Check rendering limits, sample assumptions and numerical parity. Verify every route using only local files.
4. Capture evidence as changes land. Record command, platform, result, remaining gaps and next action below. Distinguish simulator builds from device tests.

## Development Log

Append results here. Keep locally identifying file paths and imported records out of this file.
