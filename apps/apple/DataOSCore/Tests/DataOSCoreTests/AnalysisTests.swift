import XCTest
@testable import DataOSCore

final class AnalysisTests: XCTestCase {
    func testNumericAndCategoryProfile() throws {
        let profile = Profile(try RouteTable.example().records)
        XCTAssertEqual(profile.count, 5)
        XCTAssertEqual(profile.missing, 1)
        XCTAssertEqual(profile.groups, ["East": 3, "West": 3])
        XCTAssertEqual(try XCTUnwrap(profile.mean), 3, accuracy: 1e-12)
        XCTAssertEqual(try XCTUnwrap(profile.sampleSD), 2.5.squareRoot(), accuracy: 1e-12)
        XCTAssertEqual([profile.minimum, profile.q1, profile.median, profile.q3, profile.maximum],
                       [1, 2, 3, 4, 5])
    }

    func testUndirectedNetwork() throws {
        let graph = Network(try RouteTable.example().records)
        XCTAssertEqual(graph.frequency.count, 4)
        XCTAssertEqual(graph.frequency[Link("A", "B")], 3)
        XCTAssertEqual(graph.degree.count, 6)
        XCTAssertEqual(graph.degree["A"], 2)
        XCTAssertEqual(graph.components, 2)
        XCTAssertEqual(graph.density, 4.0 / 15.0, accuracy: 1e-12)
    }

    func testFilteredNetworkAndFractionalQuartiles() throws {
        let west = try RouteTable.example().records.filter { $0.group == "West" }
        let values = Profile(west)
        XCTAssertEqual(values.q1, 3.5)
        XCTAssertEqual(values.median, 4)
        XCTAssertEqual(values.q3, 4.5)
        XCTAssertEqual(Network(west).components, 1)
    }

    func testSparseValuesAndSelfLinks() throws {
        let data = try RouteTable(csv: "source,target,group,value\nA,A,East,\nB,C,West,0")
        XCTAssertNil(Profile(data.records).sampleSD)
        XCTAssertNil(Profile([]).median)
        XCTAssertEqual(Profile(data.records).mean, 0)
        XCTAssertEqual(Network(data.records).degree, ["B": 1, "C": 1])
        XCTAssertEqual(Network([]).density, 0)
    }

    func testQuotedInputAndErrors() throws {
        let data = try RouteTable(csv: "\u{FEFF}source,target,group,value\r\n\"A, B\",C,\"X\"\"Y\",7")
        XCTAssertEqual(data.records.first?.source, "A, B")
        XCTAssertEqual(data.records.first?.group, "X\"Y")
        XCTAssertThrowsError(try RouteTable(csv: "source,target,group,value\nA,B,East,NaN"))
        XCTAssertThrowsError(try RouteTable(csv: "source,target,group,value\nA,B,East"))
        XCTAssertThrowsError(try RouteTable(csv: "source,target,group,value\nA,B,\"East,3"))
    }
}
