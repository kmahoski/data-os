# Data OS for Apple Platforms

This directory contains a native macOS app and a universal iPhone and iPad app. Both use SwiftUI, Swift Charts and the repository's local `DataOSCore` package. App data stays in memory. Closing the window or resetting the sample discards its imported table.

## Build on a Mac

Use a full Xcode installation with Swift 5.9 or later, macOS 14 and iOS 17 SDKs or newer, and XcodeGen. The deployment floors are macOS 14 and iOS/iPadOS 17. Run these commands from this directory, after the repository's initial setup.

```sh
swift test --package-path DataOSCore
xcodegen generate
xcodebuild -project DataOS.xcodeproj -scheme DataOSMac -configuration Debug -destination 'platform=macOS' CODE_SIGNING_ALLOWED=NO build
xcodebuild -project DataOS.xcodeproj -scheme DataOSMobile -configuration Debug -destination 'generic/platform=iOS Simulator' CODE_SIGNING_ALLOWED=NO build
open DataOS.xcodeproj
```

The source of truth for both targets and their schemes is `project.yml`. Regenerate the project after adding files or changing the spec. The generic build checks compilation only. In Xcode run the Mac scheme, then the mobile scheme on an installed iPhone simulator and an iPad simulator. Check the smallest supported window, large Dynamic Type, VoiceOver chart labels, pointer and keyboard navigation, split view, importing and resetting. No signing team or device deployment is required for these checks. The bundle IDs are development defaults.

## Reproduce the Sample

The sample is `DataOSCore/Sources/DataOSCore/Resources/Routes.csv`. The importer currently accepts UTF-8 CSV with these four headers in this order and up to 10,000 data rows within 2,000,000 bytes.

```csv
source,target,group,value
A,B,East,1
B,A,East,2
A,C,West,3
C,D,West,
E,F,East,4
A,B,West,5
```

- Endpoints and group are required. Trimmed values are case-sensitive. Blank measurements are missing. Invalid numbers and malformed CSV should leave the previous table intact.
- All six rows contribute to group counts. The five observed measurements have mean 3, median 3, quartiles 2 and 4, and sample standard deviation √2.5. Quantiles use linear interpolation at `(n − 1) × p`. Sample SD uses `n − 1`. Undefined statistics display a dash.
- Reverse and repeated edges collapse. Self-links do not contribute nodes. Expect six nodes, four edges, two components and density 4/15. A–B occurs three times.
- Select West. Expect three rows, two measurements, median 4, one component and density 1/2. Reset returns to the full fixture.

## Current Scope

The app shows summary values, a category chart, network metrics, a top-eight degree chart and the first 30 records. The measurements and network use every selected row. Chart labels and the record preview have display limits.

The next step is a column-mapping preview and a typed table model for arbitrary input. Keep the four-column fixture as the regression check. Full graph drawing, arbitrary schemas, saved workspaces, additional file formats and export remain to be implemented. Run the package tests and all three UI destinations before claiming Apple support is verified.
