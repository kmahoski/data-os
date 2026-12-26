import SwiftUI
import Charts
import UniformTypeIdentifiers
import DataOSCore

@main
struct DataApplication: App {
    var body: some Scene {
        WindowGroup {
            Workspace()
                .tint(.teal)
                #if os(macOS)
                .frame(minWidth: 640, minHeight: 560)
                #endif
        }
    }
}

private struct Workspace: View {
    @State private var table: RouteTable?
    @State private var name = "Sample routes"
    @State private var group: String?
    @State private var showImporter = false
    @State private var loading = false
    @State private var issue: String?

    var body: some View {
        NavigationStack {
            List {
                Section {
                    Text(name).font(.headline)
                    if loading { ProgressView("Reading rows…") }
                    if let table {
                        Picker("Group", selection: $group) {
                            Text("All groups").tag(nil as String?)
                            ForEach(Set(table.records.map(\.group)).sorted(), id: \.self) { label in
                                Text(label).tag(Optional(label))
                            }
                        }
                        .pickerStyle(.menu)
                    }
                    Text("Import a local CSV with columns source, target, group, value. A blank value is allowed.")
                        .font(.footnote).foregroundStyle(.secondary)
                    if let issue { Text(issue).foregroundStyle(.red) }
                } header: { Text("Dataset") }
                if let table {
                    Analysis(rows: table.records.filter { group == nil || $0.group == group })
                        .id(group)
                }
            }
            .navigationTitle("Data OS")
            .toolbar {
                ToolbarItemGroup(placement: .primaryAction) {
                    Button("Reset", systemImage: "arrow.counterclockwise") { reset() }
                        .disabled(loading)
                    Button("Import CSV", systemImage: "square.and.arrow.down") { showImporter = true }
                        .disabled(loading)
                }
            }
        }
        .onAppear { if table == nil { reset() } }
        .fileImporter(isPresented: $showImporter, allowedContentTypes: [.commaSeparatedText, .plainText]) { result in
            switch result {
            case let .success(url): load(url)
            case let .failure(error): issue = error.localizedDescription
            }
        }
    }

    private func reset() {
        do {
            table = try RouteTable.example()
            group = nil
            issue = nil
            name = "Sample routes"
        } catch { issue = error.localizedDescription }
    }

    private func load(_ url: URL) {
        loading = true
        issue = nil
        Task { @MainActor in
            defer { loading = false }
            do {
                let imported = try await Task.detached(priority: .userInitiated) {
                    let scoped = url.startAccessingSecurityScopedResource()
                    defer { if scoped { url.stopAccessingSecurityScopedResource() } }
                    let handle = try FileHandle(forReadingFrom: url)
                    defer { try? handle.close() }
                    let bytes = try handle.read(upToCount: 2_000_001) ?? Data()
                    guard bytes.count <= 2_000_000 else { throw DataIssue("Choose a CSV of 2 MB or less.") }
                    guard let csv = String(data: bytes, encoding: .utf8) else {
                        throw DataIssue("Use a UTF-8 CSV file.")
                    }
                    return try RouteTable(csv: csv)
                }.value
                table = imported
                group = nil
                name = url.lastPathComponent
            } catch { issue = error.localizedDescription }
        }
    }
}

private struct Analysis: View {
    let rows: [Record]
    let profile: Profile
    let network: Network

    init(rows: [Record]) {
        self.rows = rows
        profile = Profile(rows)
        network = Network(rows)
    }

    private func format(_ value: Double?) -> String {
        value?.formatted(.number.precision(.fractionLength(0...3))) ?? "—"
    }

    var body: some View {
        Section("Descriptive statistics") {
            LabeledContent("Rows", value: rows.count.formatted())
            LabeledContent("Valid values", value: profile.count.formatted())
            LabeledContent("Missing values", value: profile.missing.formatted())
            LabeledContent("Mean", value: format(profile.mean))
            LabeledContent("Sample SD", value: format(profile.sampleSD))
            LabeledContent("Minimum", value: format(profile.minimum))
            LabeledContent("First quartile", value: format(profile.q1))
            LabeledContent("Median", value: format(profile.median))
            LabeledContent("Third quartile", value: format(profile.q3))
            LabeledContent("Maximum", value: format(profile.maximum))
        }
        Section("Rows by group") {
            let labels = Array(profile.groups.keys.sorted().prefix(10))
            Chart(labels, id: \.self) { label in
                BarMark(x: .value("Rows", profile.groups[label, default: 0]),
                        y: .value("Group", label))
                    .foregroundStyle(.teal)
                    .cornerRadius(4)
            }
            .frame(height: max(96, CGFloat(labels.count) * 34))
            if profile.groups.count > labels.count {
                Text("Showing the first ten groups alphabetically.").font(.caption)
            }
        }
        Section("Undirected network") {
            LabeledContent("Nodes", value: network.degree.count.formatted())
            LabeledContent("Unique edges", value: network.frequency.count.formatted())
            LabeledContent("Components", value: network.components.formatted())
            LabeledContent("Density", value: network.density.formatted(.percent.precision(.fractionLength(2))))
            Text("Reverse and repeated links merge. Self-links are excluded. Degree is the number of distinct neighbors.")
                .font(.footnote).foregroundStyle(.secondary)
            if !network.degree.isEmpty {
                let hubs = Array(network.degree.keys.sorted { a, b in
                    let u = network.degree[a, default: 0]
                    let v = network.degree[b, default: 0]
                    return u == v ? a < b : u > v
                }.prefix(8))
                Chart(hubs, id: \.self) { node in
                    BarMark(x: .value("Degree", network.degree[node, default: 0]),
                            y: .value("Node", node))
                        .foregroundStyle(.indigo)
                        .cornerRadius(4)
                }
                .frame(height: max(96, CGFloat(hubs.count) * 32))
                Text("Up to eight nodes ranked by degree.").font(.caption)
            }
        }
        Section("Records") {
            ForEach(rows.prefix(30)) { row in
                VStack(alignment: .leading, spacing: 5) {
                    Text("\(row.source)  ·  \(row.target)").font(.headline)
                    Text("\(row.group)  ·  \(format(row.value))")
                        .font(.subheadline).foregroundStyle(.secondary)
                }
            }
            if rows.count > 30 {
                Text("Showing the first 30 rows. Summaries use every filtered row.").font(.footnote)
            }
        }
    }
}
