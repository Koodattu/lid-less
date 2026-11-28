import CoreGraphics
import LidLessCore
import XCTest
@testable import LidLess

final class DisplaySleepTests: XCTestCase {
    private let armed = SessionController.State.armed(until: 60)
    private let active = SessionController.State.active(until: 1800)

    func testOnlyRequestsSleepWithASingleBuiltInDisplay() {
        func shouldSleep(_ displays: [CGDirectDisplayID]) -> Bool {
            DisplaySleep.shouldRequest(from: armed, to: active, onlineDisplays: { displays }, isBuiltIn: { $0 == 1 })
        }
        XCTAssertTrue(shouldSleep([1]))
        XCTAssertFalse(shouldSleep([]))
        XCTAssertFalse(shouldSleep([2]))
        XCTAssertFalse(shouldSleep([1, 2]))
        XCTAssertFalse(shouldSleep([2, 1]))
    }

    func testOnlyChecksDisplaysWhenAClosedLidSessionBegins() {
        for (previous, current) in [(.idle, armed), (armed, armed), (armed, .idle), (active, active), (active, .idle)] {
            XCTAssertFalse(DisplaySleep.shouldRequest(from: previous, to: current, onlineDisplays: {
                XCTFail("Display lookup outside the transition to active")
                return [1]
            }))
        }
    }
}
