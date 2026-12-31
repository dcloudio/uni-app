import Foundation

public final class RequestHandle {
    private let cancelBlock: () -> Void
    fileprivate init(_ cancelBlock: @escaping () -> Void) { self.cancelBlock = cancelBlock }
    public func cancel() { cancelBlock() }
}

public final class RequestRetrier {
    private struct Policy {
        let request: URLRequest
        let deadline: Date
        var reusedWithoutResponse = false

        init?(_ request: URLRequest) {
            guard #available(iOS 13.0, macOS 10.15, *), request.httpMethod == "POST",
                  request.httpBodyStream == nil, request.timeoutInterval > 0 else { return nil }
            self.request = request
            deadline = Date().addingTimeInterval(request.timeoutInterval)
        }

        mutating func record(_ metrics: URLSessionTaskMetrics) {
            reusedWithoutResponse = false
            guard #available(iOS 13.0, macOS 10.15, *), metrics.redirectCount == 0 else { return }
            let loads = metrics.transactionMetrics.filter { $0.resourceFetchType == .networkLoad }
            guard loads.count == 1, let load = loads.first else { return }
            reusedWithoutResponse = load.isReusedConnection && load.responseStartDate == nil &&
                load.responseEndDate == nil && load.response == nil &&
                load.countOfResponseHeaderBytesReceived == 0 && load.countOfResponseBodyBytesReceived == 0 &&
                load.countOfResponseBodyBytesAfterDecoding == 0
        }

        func retry(_ task: URLSessionTask, _ error: NSError?) -> URLRequest? {
            guard reusedWithoutResponse, error?.domain == NSURLErrorDomain,
                  error?.code == NSURLErrorNetworkConnectionLost, task.state != .canceling,
                  task.response == nil, task.countOfBytesReceived == 0,
                  task.currentRequest?.url == request.url, task.currentRequest?.httpMethod == "POST" else { return nil }
            let remaining = min(deadline.timeIntervalSinceNow, request.timeoutInterval)
            guard remaining > 0 else { return nil }
            var next = request
            next.timeoutInterval = remaining
            return next
        }
    }

    private final class Entry {
        let listener: AnyObject
        var task: URLSessionDataTask
        var policy: Policy?
        var cancelled = false

        init(_ listener: AnyObject, _ task: URLSessionDataTask, _ policy: Policy?) {
            self.listener = listener
            self.task = task
            self.policy = policy
        }
    }

    private let lock = NSLock()
    private var entries: [ObjectIdentifier: Entry] = [:]

    public init() {}

    public func start(_ session: URLSession, _ request: URLRequest, _ listener: AnyObject,
                      _ enabled: Bool = false) -> RequestHandle {
        let task = session.dataTask(with: request)
        let entry = Entry(listener, task, enabled ? Policy(request) : nil)
        lock.lock()
        entries[ObjectIdentifier(task)] = entry
        lock.unlock()
        task.resume()

        return RequestHandle { [weak self, weak entry] in
            guard let self = self, let entry = entry else { return }
            self.lock.lock()
            guard !entry.cancelled, self.entries[ObjectIdentifier(entry.task)] === entry else {
                self.lock.unlock()
                return
            }
            entry.cancelled = true
            entry.policy = nil
            let task = entry.task
            self.lock.unlock()
            task.cancel()
        }
    }

    public func record(_ task: URLSessionTask, _ metrics: URLSessionTaskMetrics) {
        lock.lock()
        entries[ObjectIdentifier(task)]?.policy?.record(metrics)
        lock.unlock()
    }

    public func response(_ task: URLSessionTask) -> AnyObject? {
        lock.lock()
        defer { lock.unlock() }
        guard let entry = entries[ObjectIdentifier(task)], !entry.cancelled else { return nil }
        entry.policy = nil
        return entry.listener
    }

    public struct Completion {
        public let listener: AnyObject
        public let error: NSError?
    }

    public func complete(_ session: URLSession, _ task: URLSessionTask, _ error: Error?) -> Completion? {
        let failure = error as NSError?
        lock.lock()
        guard let entry = entries.removeValue(forKey: ObjectIdentifier(task)) else {
            lock.unlock()
            return nil
        }
        // cancel() 在锁外执行。取消先于完成登记时，即使系统回报成功，也不能交付已丢弃部分数据的响应。
        if entry.cancelled {
            lock.unlock()
            return Completion(listener: entry.listener, error: URLError(.cancelled) as NSError)
        }
        guard let request = entry.policy?.retry(task, failure) else {
            lock.unlock()
            return Completion(listener: entry.listener, error: failure)
        }

        let configuration = session.configuration
        configuration.timeoutIntervalForResource = min(configuration.timeoutIntervalForResource, request.timeoutInterval)
        let retrySession = URLSession(configuration: configuration, delegate: session.delegate,
                                      delegateQueue: session.delegateQueue)
        let next = retrySession.dataTask(with: request)
        // 替换与启动在同一临界区内，取消只能命中旧任务或已启动的新任务。
        entry.task = next
        entry.policy = nil
        entries[ObjectIdentifier(next)] = entry
        next.resume()
        lock.unlock()
        retrySession.finishTasksAndInvalidate()
        return nil
    }
}
