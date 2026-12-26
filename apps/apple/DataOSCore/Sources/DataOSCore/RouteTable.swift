import Foundation

public struct Record: Identifiable, Equatable, Sendable {
    public let id: Int
    public let source: String
    public let target: String
    public let group: String
    public let value: Double?
}

public struct DataIssue: LocalizedError {
    public let message: String
    public var errorDescription: String? { message }
    public init(_ message: String) { self.message = message }
}

/// Vertical slice for measuring connections between entities. No imported rows are persisted.
public struct RouteTable: Sendable {
    public let records: [Record]

    public static func example() throws -> RouteTable {
        guard let url = Bundle.module.url(forResource: "Routes", withExtension: "csv") else {
            throw DataIssue("The sample is missing. Check the package resource settings.")
        }
        return try RouteTable(csv: String(contentsOf: url, encoding: .utf8))
    }

    public init(csv: String) throws {
        guard csv.utf8.count <= 2_000_000 else { throw DataIssue("Choose a CSV of 2 MB or less.") }
        var text = csv
        if text.first == "\u{FEFF}" { text.removeFirst() }
        let rows = try Self.readCSV(text)
        guard let header = rows.first,
              header.map({ $0.lowercased() }) == ["source", "target", "group", "value"] else {
            throw DataIssue("Expected these four columns in order — source, target, group, value.")
        }
        guard rows.count > 1 else { throw DataIssue("Add at least one data row.") }
        records = try rows.dropFirst().enumerated().map { index, fields in
            guard fields.count == 4, !fields[0].isEmpty, !fields[1].isEmpty, !fields[2].isEmpty else {
                throw DataIssue("Check data row \(index + 1). Supply two endpoints, a group and a value or blank.")
            }
            let number = Double(fields[3])
            if !fields[3].isEmpty && number?.isFinite != true {
                throw DataIssue("Data row \(index + 1) contains a value that is not a finite number.")
            }
            return Record(id: index + 1, source: fields[0], target: fields[1],
                          group: fields[2], value: number)
        }
    }

    // Handles embedded line breaks and doubled quotes. Trim whitespace for identifier matching.
    private static func readCSV(_ text: String) throws -> [[String]] {
        var output: [[String]] = []
        var fields: [String] = []
        var token = ""
        var quoted = false
        var closed = false

        func finishCell() throws {
            guard fields.count < 4 else { throw DataIssue("Only four columns are supported.") }
            fields.append(token.trimmingCharacters(in: .whitespacesAndNewlines))
            token = ""
            closed = false
        }
        func finishRow() throws {
            try finishCell()
            if fields.count > 1 || fields.first != "" { output.append(fields) }
            fields = []
            if output.count > 10_001 { throw DataIssue("Choose a file with at most 10,000 data rows.") }
        }

        for char in text {
            if quoted {
                if char == "\"" { quoted = false; closed = true } else { token.append(char) }
            } else if char == "," {
                try finishCell()
            } else if char.isNewline {
                try finishRow()
            } else if char == "\"" {
                if closed { token.append("\"") }
                else if !token.isEmpty { throw DataIssue("Unexpected quotation mark.") }
                quoted = true
                closed = false
            } else if closed {
                if !char.isWhitespace { throw DataIssue("Unexpected text after a quoted field.") }
            } else {
                token.append(char)
            }
        }
        guard !quoted else { throw DataIssue("Close the last quoted field.") }
        try finishRow()
        return output
    }
}
