import CoreGraphics
import Foundation
import os
import LidLessCore

enum DisplaySleep {
    static func shouldRequest(from previous: SessionController.State, to current: SessionController.State,
                              onlineDisplays: () -> [CGDirectDisplayID] = onlineDisplaySample,
                              isBuiltIn: (CGDirectDisplayID) -> Bool = { CGDisplayIsBuiltin($0) != 0 }) -> Bool {
        guard case .armed = previous, case .active = current else { return false }
        let displays = onlineDisplays()
        return displays.count == 1 && isBuiltIn(displays[0])
    }

    private static func onlineDisplaySample() -> [CGDirectDisplayID] {
        // Two slots distinguish a lone panel from any setup with multiple online displays, including mirrors.
        var displays = [CGDirectDisplayID](repeating: 0, count: 2)
        var count: UInt32 = 0
        guard CGGetOnlineDisplayList(2, &displays, &count) == .success else { return [] }
        return Array(displays.prefix(Int(count)))
    }

    static func request() {
        let command = Process()
        command.executableURL = URL(fileURLWithPath: "/usr/bin/pmset")
        command.arguments = ["displaysleepnow"]
        command.terminationHandler = { process in
            if process.terminationStatus != 0 {
                Logger().error("Display sleep request exited with status \(process.terminationStatus)")
            }
        }
        do { try command.run() }
        catch { Logger().error("Could not launch display sleep request: \(error.localizedDescription)") }
    }
}
