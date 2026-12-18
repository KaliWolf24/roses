import SwiftUI

@main
struct RosesApp: App {
    var body: some Scene {
        WindowGroup {
            RosesWebView()
                .ignoresSafeArea()
                .preferredColorScheme(.light)
        }
    }
}
