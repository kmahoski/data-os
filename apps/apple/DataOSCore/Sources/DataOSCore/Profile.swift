import Foundation

public struct Profile: Sendable {
    public let count: Int
    public let missing: Int
    public let minimum: Double?
    public let q1: Double?
    public let median: Double?
    public let q3: Double?
    public let maximum: Double?
    public let mean: Double?
    public let sampleSD: Double?
    public let groups: [String: Int]

    public init(_ rows: [Record]) {
        let values = rows.compactMap(\.value).sorted()
        count = values.count
        missing = rows.count - values.count
        groups = Dictionary(grouping: rows, by: \.group).mapValues { $0.count }
        minimum = values.first
        maximum = values.last
        func quantile(_ p: Double) -> Double? {
            guard !values.isEmpty else { return nil }
            let h = p * Double(values.count - 1)
            let lower = Int(h)
            let t = h - Double(lower)
            if t == 0 { return values[lower] }
            return values[lower] * (1 - t) + values[lower + 1] * t
        }
        q1 = quantile(0.25)
        median = quantile(0.5)
        q3 = quantile(0.75)
        guard !values.isEmpty else {
            mean = nil
            sampleSD = nil
            return
        }

        // Normalize before summation to handle large finite inputs.
        let scale = max(abs(values[0]), abs(values[values.count - 1]))
        let normalized = scale > 0 ? values.map { $0 / scale } : values
        let average = normalized.reduce(0.0, +) / Double(count)
        mean = average * scale
        if count < 2 { sampleSD = nil; return }
        let ss = normalized.reduce(0.0) { sum, v in sum + (v - average) * (v - average) }
        let sd = sqrt(ss / Double(count - 1)) * scale
        sampleSD = sd.isFinite ? sd : nil
    }
}

public struct Link: Hashable, Sendable {
    public let first: String
    public let second: String

    public init(_ a: String, _ b: String) {
        first = min(a, b)
        second = max(a, b)
    }
}

public struct Network: Sendable {
    public let frequency: [Link: Int]
    public let degree: [String: Int]
    public let components: Int
    public let density: Double

    /// Repeated and reversed pairs count as one edge. Self-links contribute no nodes or edges.
    public init(_ rows: [Record]) {
        var weights: [Link: Int] = [:]
        var nodes = Set<String>()
        for row in rows where row.source != row.target {
            let edge = Link(row.source, row.target)
            weights[edge, default: 0] += 1
            nodes.insert(row.source)
            nodes.insert(row.target)
        }
        self.init(nodes: nodes, weights: weights)
    }

    init(nodes: Set<String>, weights: [Link: Int]) {
        frequency = weights
        var adjacency = Dictionary(uniqueKeysWithValues: nodes.map { ($0, [String]()) })
        for link in weights.keys {
            adjacency[link.first, default: []].append(link.second)
            adjacency[link.second, default: []].append(link.first)
        }
        degree = adjacency.mapValues { $0.count }
        let n = Double(nodes.count)
        density = n < 2 ? 0 : 2.0 * Double(weights.count) / (n * (n - 1))

        var remaining = nodes
        var count = 0
        while let start = remaining.popFirst() {
            count += 1
            var queue = [start]
            while let current = queue.popLast() {
                for other in adjacency[current] ?? [] where remaining.remove(other) != nil {
                    queue.append(other)
                }
            }
        }
        components = count
    }
}
