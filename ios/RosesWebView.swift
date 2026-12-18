import Darwin
import SwiftUI
import UIKit
import WebKit

/// Serves the bundled web app on 127.0.0.1 only.
/// A file URL is not a reliable place for the camera. Loopback HTTP is a secure
/// context, stays on this device, and does not listen on the local network.
/// Accepted sockets are made blocking again. Darwin copies this listener's
/// O_NONBLOCK onto them, and answering EAGAIN with "Bad request" blanked the app.
final class LocalWebServer {
    enum ServeError: Error {
        case socket
        case option
        case bind
        case listen
    }

    let root: URL
    private(set) var port: UInt16 = 0
    private var listenFD: Int32 = -1
    private var source: DispatchSourceRead?
    private let queue = DispatchQueue(label: "roses.loopback")

    init(root: URL) {
        self.root = root
    }

    func start() throws {
        if listenFD >= 0 { return }
        let fd = socket(AF_INET, SOCK_STREAM, 0)
        if fd < 0 { throw ServeError.socket }

        var yes: Int32 = 1
        if setsockopt(fd, SOL_SOCKET, SO_REUSEADDR, &yes, socklen_t(MemoryLayout<Int32>.size)) != 0 {
            close(fd)
            throw ServeError.option
        }
        var addr = sockaddr_in()
        addr.sin_len = UInt8(MemoryLayout<sockaddr_in>.size)
        addr.sin_family = sa_family_t(AF_INET)
        addr.sin_port = 0
        addr.sin_addr.s_addr = inet_addr("127.0.0.1")
        let bound = withUnsafePointer(to: &addr) { pointer in
            pointer.withMemoryRebound(to: sockaddr.self, capacity: 1) { raw in
                bind(fd, raw, socklen_t(MemoryLayout<sockaddr_in>.size))
            }
        }
        if bound != 0 {
            close(fd)
            throw ServeError.bind
        }
        if listen(fd, 64) != 0 {
            close(fd)
            throw ServeError.listen
        }
        var boundAddr = sockaddr_in()
        var length = socklen_t(MemoryLayout<sockaddr_in>.size)
        let named = withUnsafeMutablePointer(to: &boundAddr) { pointer in
            pointer.withMemoryRebound(to: sockaddr.self, capacity: 1) { raw in
                getsockname(fd, raw, &length)
            }
        }
        if named != 0 {
            close(fd)
            throw ServeError.bind
        }
        let flags = fcntl(fd, F_GETFL, 0)
        _ = fcntl(fd, F_SETFL, flags | O_NONBLOCK)

        port = UInt16(bigEndian: boundAddr.sin_port)
        listenFD = fd
        let reader = DispatchSource.makeReadSource(fileDescriptor: fd, queue: queue)
        reader.setEventHandler { [weak self] in
            self?.acceptPending()
        }
        reader.setCancelHandler {
            close(fd)
        }
        reader.resume()
        source = reader
    }

    func stop() {
        source?.cancel()
        source = nil
        listenFD = -1
    }

    deinit {
        stop()
    }

    private func acceptPending() {
        while listenFD >= 0 {
            var clientAddr = sockaddr_in()
            var length = socklen_t(MemoryLayout<sockaddr_in>.size)
            let client = withUnsafeMutablePointer(to: &clientAddr) { pointer in
                pointer.withMemoryRebound(to: sockaddr.self, capacity: 1) { raw in
                    accept(listenFD, raw, &length)
                }
            }
            if client < 0 {
                let err = errno
                if err == EINTR { continue }
                return
            }
            Self.prepareClient(client)
            let root = self.root
            DispatchQueue.global(qos: .userInitiated).async {
                LocalWebServer.serve(client: client, root: root)
                close(client)
            }
        }
    }

    /// The listener stays nonblocking so accept can drain it. Darwin's accept copies
    /// those file flags onto the new socket and sets SS_NBIO. WKWebView's network
    /// process writes the request after the handshake, so the first read often
    /// returns EAGAIN, or only the first packet of the header. Either one is a
    /// request that has not finished yet.
    private static func prepareClient(_ client: Int32) {
        let flags = fcntl(client, F_GETFL, 0)
        if flags >= 0 {
            _ = fcntl(client, F_SETFL, flags & ~O_NONBLOCK)
        }
        var nosig: Int32 = 1
        _ = setsockopt(client, SOL_SOCKET, SO_NOSIGPIPE, &nosig, socklen_t(MemoryLayout<Int32>.size))
        var timeout = timeval(tv_sec: 8, tv_usec: 0)
        _ = setsockopt(client, SOL_SOCKET, SO_RCVTIMEO, &timeout, socklen_t(MemoryLayout<timeval>.size))
        _ = setsockopt(client, SOL_SOCKET, SO_SNDTIMEO, &timeout, socklen_t(MemoryLayout<timeval>.size))
    }

    private static let ioWaitNanos: UInt64 = 8_000_000_000

    private static func ioTimedOut(since start: UInt64) -> Bool {
        return DispatchTime.now().uptimeNanoseconds &- start >= ioWaitNanos
    }

    /// Polls until the socket is ready or the same 8 second budget as the socket timeouts runs out.
    private static func waitForIO(_ fd: Int32, events: Int32, since start: UInt64) -> Bool {
        while true {
            let elapsed = DispatchTime.now().uptimeNanoseconds &- start
            if elapsed >= ioWaitNanos { return false }
            let remainMs64 = (ioWaitNanos &- elapsed) / 1_000_000
            let capped = min(max(remainMs64, UInt64(1)), UInt64(Int32.max))
            let remainMs = Int32(capped)
            var state = pollfd(fd: fd, events: Int16(events), revents: 0)
            let ready = poll(&state, 1, remainMs)
            if ready > 0 { return true }
            if ready == 0 { return false }
            let err = errno
            if err == EINTR { continue }
            return false
        }
    }

    /// Reads until the header terminator, the peer closes, or the deadline.
    /// A short read or EAGAIN is not a bad request.
    private static func readRequestHeader(client: Int32) -> Data? {
        var buffer = Data()
        var tmp = [UInt8](repeating: 0, count: 4096)
        let separator = Data([13, 10, 13, 10])
        let start = DispatchTime.now().uptimeNanoseconds
        var blocked = 0
        while buffer.count < 16384 && !ioTimedOut(since: start) {
            let (n, err): (Int, Int32) = tmp.withUnsafeMutableBytes { raw in
                guard let base = raw.baseAddress else { return (-1, EINVAL) }
                let count = read(client, base, raw.count)
                if count < 0 { return (-1, errno) }
                return (count, 0)
            }
            if n > 0 {
                blocked = 0
                buffer.append(contentsOf: tmp.prefix(n))
                if buffer.range(of: separator) != nil { return buffer }
                continue
            }
            if n == 0 { return nil }
            if err == EINTR { continue }
            if err == EAGAIN || err == EWOULDBLOCK {
                blocked += 1
                if blocked > 64 { return nil }
                if !waitForIO(client, events: POLLIN, since: start) { return nil }
                continue
            }
            return nil
        }
        if buffer.range(of: separator) != nil { return buffer }
        return nil
    }

    private static func serve(client: Int32, root: URL) {
        guard let buffer = readRequestHeader(client: client),
              let headerEnd = buffer.range(of: Data([13, 10, 13, 10])),
              let header = String(data: buffer.subdata(in: 0..<headerEnd.lowerBound), encoding: .utf8),
              let requestLine = header.split(separator: "\r\n", maxSplits: 1, omittingEmptySubsequences: false).first
        else {
            send(client, status: 400, mime: "text/plain; charset=utf-8", body: Data("Bad request".utf8), includeBody: true)
            return
        }
        let parts = requestLine.split(separator: " ")
        guard parts.count >= 2 else {
            send(client, status: 400, mime: "text/plain; charset=utf-8", body: Data("Bad request".utf8), includeBody: true)
            return
        }
        let method = String(parts[0])
        guard method == "GET" || method == "HEAD" else {
            send(client, status: 405, mime: "text/plain; charset=utf-8", body: Data("Method not allowed".utf8), includeBody: method != "HEAD")
            return
        }
        var path = String(parts[1])
        if let query = path.firstIndex(of: "?") { path = String(path[..<query]) }
        if let hash = path.firstIndex(of: "#") { path = String(path[..<hash]) }
        path = path.removingPercentEncoding ?? path
        if path.isEmpty || path == "/" { path = "/index.html" }
        let relative = String(path.dropFirst())
        if relative.isEmpty || relative.contains("..") || relative.contains("\\") || relative.hasPrefix("/") {
            send(client, status: 403, mime: "text/plain; charset=utf-8", body: Data("Forbidden".utf8), includeBody: method != "HEAD")
            return
        }
        let rootPath = root.path.hasSuffix("/") ? String(root.path.dropLast()) : root.path
        let file = root.appendingPathComponent(relative)
        let filePath = file.path
        guard filePath == rootPath || filePath.hasPrefix(rootPath + "/") else {
            send(client, status: 403, mime: "text/plain; charset=utf-8", body: Data("Forbidden".utf8), includeBody: method != "HEAD")
            return
        }
        guard let body = try? Data(contentsOf: file), !body.isEmpty || FileManager.default.fileExists(atPath: filePath) else {
            send(client, status: 404, mime: "text/plain; charset=utf-8", body: Data("Not found".utf8), includeBody: method != "HEAD")
            return
        }
        send(client, status: 200, mime: mimeType(file.pathExtension), body: body, includeBody: method != "HEAD")
    }

    private static func mimeType(_ ext: String) -> String {
        switch ext.lowercased() {
        case "html": return "text/html; charset=utf-8"
        case "css": return "text/css; charset=utf-8"
        case "js": return "text/javascript; charset=utf-8"
        case "svg": return "image/svg+xml"
        case "png": return "image/png"
        case "jpg", "jpeg": return "image/jpeg"
        case "gif": return "image/gif"
        case "webp": return "image/webp"
        case "webm": return "video/webm"
        case "mp4": return "video/mp4"
        case "json": return "application/json"
        case "txt": return "text/plain; charset=utf-8"
        default: return "application/octet-stream"
        }
    }

    private static func send(_ fd: Int32, status: Int, mime: String, body: Data, includeBody: Bool) {
        let reason: String
        switch status {
        case 200: reason = "OK"
        case 400: reason = "Bad Request"
        case 403: reason = "Forbidden"
        case 404: reason = "Not Found"
        case 405: reason = "Method Not Allowed"
        default: reason = "Error"
        }
        let header = "HTTP/1.1 \(status) \(reason)\r\nContent-Type: \(mime)\r\nContent-Length: \(body.count)\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n"
        var payload = Data(header.utf8)
        if includeBody { payload.append(body) }
        writeAll(fd, payload)
    }

    /// Writes the whole response. A blocking socket waits in write; EAGAIN, from a
    /// send timeout or a socket that is still nonblocking, waits for room instead
    /// of cutting the page off.
    private static func writeAll(_ fd: Int32, _ payload: Data) {
        let start = DispatchTime.now().uptimeNanoseconds
        payload.withUnsafeBytes { raw in
            guard let base = raw.baseAddress else { return }
            var offset = 0
            var blocked = 0
            while offset < raw.count && !ioTimedOut(since: start) {
                let n = write(fd, base.advanced(by: offset), raw.count - offset)
                let err = errno
                if n > 0 {
                    offset += n
                    blocked = 0
                    continue
                }
                if n == 0 { return }
                if err == EINTR { continue }
                if err == EAGAIN || err == EWOULDBLOCK {
                    blocked += 1
                    if blocked > 64 { return }
                    if !waitForIO(fd, events: POLLOUT, since: start) { return }
                    continue
                }
                return
            }
        }
    }
}

private final class ScriptProxy: NSObject, WKScriptMessageHandler {
    weak var owner: RosesWebView.Coordinator?
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        owner?.userContentController(userContentController, didReceive: message)
    }
}

struct RosesWebView: UIViewRepresentable {
    func makeCoordinator() -> Coordinator {
        Coordinator()
    }

    func makeUIView(context: Context) -> WKWebView {
        context.coordinator.makeWebView()
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {
        context.coordinator.pushSafeArea(uiView)
    }

    final class Coordinator: NSObject, WKScriptMessageHandler, WKNavigationDelegate, WKUIDelegate {
        private var server: LocalWebServer?
        private let proxy = ScriptProxy()
        private weak var webView: WKWebView?
        private var showedLoadError = false

        override init() {
            super.init()
            proxy.owner = self
        }

        deinit {
            server?.stop()
            let controller = webView?.configuration.userContentController
            controller?.removeScriptMessageHandler(forName: "rosesShare")
            controller?.removeScriptMessageHandler(forName: "rosesHaptic")
        }

        func makeWebView() -> WKWebView {
            let configuration = WKWebViewConfiguration()
            configuration.allowsInlineMediaPlayback = true
            configuration.mediaTypesRequiringUserActionForPlayback = []
            configuration.allowsAirPlayForMediaPlayback = true
            let preferences = WKWebpagePreferences()
            preferences.allowsContentJavaScript = true
            configuration.defaultWebpagePreferences = preferences
            let script = WKUserScript(
                source: "window.ROSES_IOS_APP = true;",
                injectionTime: .atDocumentStart,
                forMainFrameOnly: true
            )
            configuration.userContentController.addUserScript(script)
            configuration.userContentController.add(proxy, name: "rosesShare")
            configuration.userContentController.add(proxy, name: "rosesHaptic")

            let webView = WKWebView(frame: .zero, configuration: configuration)
            webView.navigationDelegate = self
            webView.uiDelegate = self
            webView.allowsBackForwardNavigationGestures = false
            webView.isOpaque = true
            let cream = UIColor(red: 251.0 / 255.0, green: 246.0 / 255.0, blue: 241.0 / 255.0, alpha: 1)
            webView.backgroundColor = cream
            webView.scrollView.backgroundColor = cream
            webView.scrollView.contentInsetAdjustmentBehavior = .never
            webView.scrollView.bounces = false
            webView.scrollView.keyboardDismissMode = .interactive
            if #available(iOS 16.4, *) {
                webView.isInspectable = false
            }
            self.webView = webView
            loadWebApp(into: webView)
            return webView
        }

        private func loadWebApp(into webView: WKWebView) {
            guard let root = Self.webRoot() else {
                webView.loadHTMLString(Self.notice("The app files are not in this build."), baseURL: nil)
                return
            }
            let required = ["index.html", "app.js", "live-net.js", "styles.css", "clips.js", "support.js"]
            let missing = required.filter { !FileManager.default.fileExists(atPath: root.appendingPathComponent($0).path) }
            if !missing.isEmpty {
                webView.loadHTMLString(Self.notice("This build is missing public live files: \(missing.joined(separator: ", "))."), baseURL: nil)
                return
            }
            let server = LocalWebServer(root: root)
            do {
                try server.start()
                self.server = server
                if let url = URL(string: "http://127.0.0.1:\(server.port)/index.html") {
                    webView.load(URLRequest(url: url))
                }
            } catch {
                webView.loadHTMLString(Self.notice("Roses could not open on this device."), baseURL: nil)
            }
        }

        private static func webRoot() -> URL? {
            if let index = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "web") {
                return index.deletingLastPathComponent()
            }
            let candidates = ["web/index.html", "Resources/web/index.html"]
            if let resourceURL = Bundle.main.resourceURL {
                for relative in candidates {
                    let index = resourceURL.appendingPathComponent(relative)
                    if FileManager.default.fileExists(atPath: index.path) {
                        return index.deletingLastPathComponent()
                    }
                }
            }
            return nil
        }

        private static func notice(_ message: String) -> String {
            return """
            <!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
            <title>Roses</title></head><body style="margin:0;background:#fbf6f1;color:#2a1c1f;font-family:-apple-system,sans-serif">
            <main style="padding:48px 24px;max-width:28rem"><h1 style="font-weight:600">Roses</h1><p>\(message)</p></main></body></html>
            """
        }

        func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
            if message.name == "rosesHaptic" {
                let styleName = (message.body as? [String: Any])?["style"] as? String
                let style: UIImpactFeedbackGenerator.FeedbackStyle
                switch styleName {
                case "heavy": style = .heavy
                case "medium": style = .medium
                default: style = .light
                }
                let generator = UIImpactFeedbackGenerator(style: style)
                generator.prepare()
                generator.impactOccurred()
                return
            }
            guard message.name == "rosesShare" else { return }
            let body = message.body as? [String: Any]
            let text = (body?["text"] as? String) ?? "Roses"
            let urlString = body?["url"] as? String
            var items: [Any] = [text]
            if let urlString, let url = URL(string: urlString) {
                items.append(url)
            } else if let urlString, !urlString.isEmpty {
                items.append(urlString)
            }
            DispatchQueue.main.async {
                self.presentShare(items: items)
            }
        }

        private func presentShare(items: [Any]) {
            let controller = UIActivityViewController(activityItems: items, applicationActivities: nil)
            guard let presenter = topViewController() else { return }
            if let popover = controller.popoverPresentationController {
                popover.sourceView = presenter.view
                popover.sourceRect = CGRect(x: presenter.view.bounds.midX, y: presenter.view.bounds.midY, width: 1, height: 1)
                popover.permittedArrowDirections = []
            }
            presenter.present(controller, animated: true)
        }

        private func topViewController() -> UIViewController? {
            let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
            let window = scenes.flatMap { $0.windows }.first { $0.isKeyWindow } ?? scenes.flatMap { $0.windows }.first
            var top = window?.rootViewController
            while let presented = top?.presentedViewController {
                top = presented
            }
            return top
        }

        private func showLoadError(on webView: WKWebView) {
            if showedLoadError { return }
            showedLoadError = true
            webView.loadHTMLString(Self.notice("Roses could not load its pages from this device."), baseURL: nil)
        }

        func pushSafeArea(_ webView: WKWebView) {
            let insets = webView.safeAreaInsets
            let js = "document.documentElement.style.setProperty('--sat','\(insets.top)px');document.documentElement.style.setProperty('--sab','\(insets.bottom)px');document.documentElement.style.setProperty('--sal','\(insets.left)px');document.documentElement.style.setProperty('--sar','\(insets.right)px');"
            webView.evaluateJavaScript(js, completionHandler: nil)
        }

        func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
            pushSafeArea(webView)
        }

        func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
            let ns = error as NSError
            if ns.domain == NSURLErrorDomain && ns.code == NSURLErrorCancelled { return }
            showLoadError(on: webView)
        }

        func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
            let ns = error as NSError
            if ns.domain == NSURLErrorDomain && ns.code == NSURLErrorCancelled { return }
            if webView.url == nil { showLoadError(on: webView) }
        }

        func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            if navigationAction.navigationType == .linkActivated, let url = navigationAction.request.url, Self.shouldOpenOutside(url) {
                UIApplication.shared.open(url)
                decisionHandler(.cancel)
                return
            }
            decisionHandler(.allow)
        }

        func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
            if let url = navigationAction.request.url {
                if Self.shouldOpenOutside(url) {
                    UIApplication.shared.open(url)
                } else {
                    webView.load(navigationAction.request)
                }
            }
            return nil
        }

        func webView(_ webView: WKWebView, requestMediaCapturePermissionFor origin: WKSecurityOrigin, initiatedByFrame frame: WKFrameInfo, type: WKMediaCaptureType, decisionHandler: @escaping (WKPermissionDecision) -> Void) {
            switch type {
            case .camera, .microphone, .cameraAndMicrophone:
                decisionHandler(.grant)
            @unknown default:
                decisionHandler(.prompt)
            }
        }

        private static func shouldOpenOutside(_ url: URL) -> Bool {
            guard let scheme = url.scheme?.lowercased(), scheme == "http" || scheme == "https" else { return false }
            let host = (url.host ?? "").lowercased()
            return host != "127.0.0.1" && host != "localhost"
        }
    }
}
