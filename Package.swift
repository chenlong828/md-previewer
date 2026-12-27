// swift-tools-version:5.9
import PackageDescription

let package = Package(
    name: "MDPreview",
    platforms: [.macOS("14.4")],
    targets: [
        .executableTarget(
            name: "MDPreview",
            path: "Sources/MDPreview"
        )
    ]
)
