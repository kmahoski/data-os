# Analysis Contract

## Inputs and Types

Keep original labels, raw cell text and order. Identify columns by stable IDs for saved work. The reference accepts headered CSV and TSV, JSON records and graph objects with links or edges. Graph import currently extracts edge records only. Record this limitation in import previews. Add native schema mapping before attempting larger files.

A blank, whitespace-only or null cell is missing. Zero and false are observations. Count parse failures separately from blanks. Preserve IDs with leading zeros. Track label and unit overrides without reinterpreting stored source cells. Interpret ISO wall times without a zone as UTC. Use the same strict calendar validation for every view.

## Statistics and Graphs

- Count valid values, missing values, unique observed values and exact repeated rows separately. Duplicate count is the number of extra copies. Category percentages use nonmissing records. Group summaries state their denominators.
- Compute numeric metrics from finite observations. Sample SD uses n − 1 and is undefined for fewer than two values. Quartiles interpolate linearly at (n − 1)p in sorted data. Pearson correlation uses pairwise complete observations and is undefined with zero variance. Report undefined values with a dash. Round only for display.
- A simple undirected graph merges repeated and reverse pairs, records their frequency, trims case-sensitive identifiers and excludes missing endpoints and self-links. Degree counts distinct neighbors. Density is 2m / (n(n − 1)) for n ≥ 2 and zero otherwise. The current baseline includes only nodes in retained valid pairs. A related-row selection must use the same endpoint rule.
- Row filters apply before aggregation. The web renderer limits drawings to 220 nodes and 1,100 edges and scatter plots to 3,500 complete pairs. Metrics always use all eligible observations. Approximate coloring does not establish a scientific community assignment.

## Portable Checks

Use the root fixture and the identically named native resource apart from capitalization. Six records include three East and three West. The five observations have a mean and median of 3, quartiles 2 and 4 and sample SD √2.5. There are six nodes, four edges, two components and density 4/15. A has degree two. A–B occurs three times.

Select West to get three rows, one missing measurement, mean 4, median 4, quartiles 3.5 and 4.5, four nodes, three edges and one component. Require exact counts and relative or absolute tolerance of 1e−9 for ordinary floating-point results. Also test empty selections, constant series, large offsets, invalid dates, quoted delimiters, blank identifiers, repeated links and self-links.
