# Project Map

| Path | Responsibility |
| --- | --- |
| apps/web/app | Next.js App Router, client state, React controls, SVG lifecycle and responsive styling |
| apps/web/lib | Dataset types, import, descriptive engine, graph builder, renderers and local examples |
| apps/web/test | Node regression checks against analytical modules and native resources |
| apps/apple/App | Shared native views, platform controls and file access |
| apps/apple/DataOSCore | Swift package with pure data processing, fixtures and XCTest cases |
| apps/apple/project.yml | XcodeGen targets and shared schemes |
| fixtures and tests | Platform-independent acceptance CSV and tests of the original demo |
| reference/demo | Offline design reference with five views and self-contained assets |

## Evolution

A document should own immutable raw records, a versioned schema and a small sequence of transformations. Derive a view by applying filters, graph projection and an optional row selection. Aggregate the complete view before drawing samples or paging. Allocate stable IDs for datasets, fields, rows, analysis results and saved selections. Annotate each export with method, units, included row count and exclusion policy. Use one strict UTC date parser throughout. Keep original strings for round-trip export.

For the first portable format use a versioned JSON manifest and a local table payload. Persist chart choices, graph endpoints, row predicates, transformations, schema overrides and units using field IDs. Validate format, size, referential integrity and required fields before replacing a document. Require explicit confirmation for overwrite. Reject unsupported versions with a useful message. Retain recoverable backups. Prefer file exchange between platforms before any optional synchronization. Never assume a shared live store.

## Reference Differences

The browser reference stores imports in IndexedDB, exposes type changes, detailed filters, dataset management, table sorting and SVG export. The React starter has its own typed state, imported JS modules and session-only data. The native core deliberately starts with four fields. Use the reference to reproduce behaviors where appropriate while testing for better accessibility, strict date handling and valid incident rows. Do not treat inconsistencies in the reference as numerical specifications.
