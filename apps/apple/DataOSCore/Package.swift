// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "DataOSCore",
    platforms: [.macOS(.v14), .iOS(.v17)],
    products: [.library(name: "DataOSCore", targets: ["DataOSCore"])],
    targets: [
        .target(name: "DataOSCore", resources: [.process("Resources")]),
        .testTarget(name: "DataOSCoreTests", dependencies: ["DataOSCore"])
    ]
)
