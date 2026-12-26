# Data OS

Explore the same observations as a table, a statistical sample and a network. Pick an airport, inspect the routes touching it, then compare the resulting measurements by group. Imports and calculations stay on your device.

The included examples run without an account, hosted database or API key.

## Run the Web App

Use Node 24 and npm. From the repository root run

```sh
npm --prefix apps/web ci
npm --prefix apps/web run dev
```

Open [localhost:3000](http://localhost:3000). Try **Global Flights → JFK → Show related rows**. Expect 916 records. Clear the filters and choose **Iris Flowers → Statistics** to compare sepal length across species.

Use the import dialog for CSV, TSV or JSON. Reloading the React app clears its in-memory imports. Preserve important data in the original file or export a copy. The [reference interface](reference/demo/index.html) is a separate buildless snapshot. Open it locally for additional interactions.

## Run on Apple Devices

Use the [native build guide](apps/apple/README.md) with Xcode and XcodeGen on a Mac. The Mac target uses SwiftUI and the mobile target supports both iPhone and iPad. The starter imports four-column route CSVs. Use [routes.csv](fixtures/routes.csv) in either app.

## Check Results

```sh
node --test tests/reference.test.mjs
npm --prefix apps/web test
npm --prefix apps/web run typecheck
npm --prefix apps/web run build
swift test --package-path apps/apple/DataOSCore
```

Check [what works today](docs/STATUS.md), the [analysis conventions](docs/ANALYSIS.md), the [implementation plan](docs/ROADMAP.md) and [third-party credits](NOTICE.md). Task shortcuts are available in VS Code. Keep real imports and local settings out of commits.
