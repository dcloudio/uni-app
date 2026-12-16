//
//  UniNetWorkManager.swift
//
//
//  Created by Fred on 2025/7/31.
//

import Foundation
import Network
import CoreTelephony

// MARK: - 网络类型
public enum UniNetConnectionType: Int {
    case unknown = 0
    case none = 1
    case wifi = 2
    case cellular2G = 3
    case cellular3G = 4
    case cellular4G = 5
    case cellular5G = 6
    case ethernet = 7
    case loopback = 8

    func description() -> String {
        switch self {
        case .unknown:
            return "unknown"
        case .none:
            return "none"
        case .wifi:
            return "wifi"
        case .cellular2G:
            return "2g"
        case .cellular3G:
            return "3g"
        case .cellular4G:
            return "4g"
        case .cellular5G:
            return "5g"
        case .ethernet:
            return "ethernet"
        case .loopback:
            return "loopback"
        }
    }
}

// MARK:  - 代理方法
public protocol UniNetworkTypeDelegate: AnyObject {
    func networkTypeDidChange(from oldType: UniNetConnectionType, to newType: UniNetConnectionType)
    func networkDidBecomeAvailable()
    func networkDidBecomeUnavailable()
}

// MARK: - UniNetWorkManager 类
public class UniNetWorkManager {

    public static let shared = UniNetWorkManager()

    private struct NetworkStatus: Equatable {
        let connectionType: UniNetConnectionType
        let isConnected: Bool
    }

    // pathQueue 持有监视器并解析系统路径。
    private let pathQueue = DispatchQueue(label: "com.uninetmanager.networkqueue", qos: .utility)
    private var networkMonitor: NWPathMonitor?
    private let telephonyNetworkInfo = CTTelephonyNetworkInfo()

    // 锁内只更新订阅和状态，监视器操作与业务回调均在锁外执行。
    private let stateLock = NSLock()
    private var monitorGeneration: UUID?
    private var networkStatus: NetworkStatus?
    private var networkStatusListeners: [NSNumber: (Bool, String) -> Void] = [:]
    private var nextNetworkStatusListenerID = 0

    private var lastPathStatus = NetworkStatus(connectionType: .unknown, isConnected: false)
    private var isTypeMonitoringEnabled = false
    private weak var networkTypeDelegate: UniNetworkTypeDelegate?
    private var typeChangedCallback: ((UniNetConnectionType, UniNetConnectionType) -> Void)?
    private var availabilityChangedCallback: ((Bool) -> Void)?

    public var isNetworkAvailable: Bool {
        withStateLock { lastPathStatus.isConnected }
    }

    public var currentNetworkType: UniNetConnectionType {
        withStateLock { lastPathStatus.connectionType }
    }

    public var typeDelegate: UniNetworkTypeDelegate? {
        get { withStateLock { networkTypeDelegate } }
        set { withStateLock { networkTypeDelegate = newValue } }
    }

    /// 网络类型变化回调
    public var onNetworkTypeChanged: ((UniNetConnectionType, UniNetConnectionType) -> Void)? {
        get { withStateLock { typeChangedCallback } }
        set {
            let previous = withStateLock {
                let previous = typeChangedCallback
                typeChangedCallback = newValue
                return previous
            }
            withExtendedLifetime(previous) {}
        }
    }

    /// 网络连接状态回调
    public var onNetworkAvailabilityChanged: ((Bool) -> Void)? {
        get { withStateLock { availabilityChangedCallback } }
        set {
            let previous = withStateLock {
                let previous = availabilityChangedCallback
                availabilityChangedCallback = newValue
                return previous
            }
            withExtendedLifetime(previous) {}
        }
    }

    private init() {}

    deinit {
        networkMonitor?.cancel()
    }
}

// MARK: - Public API
extension UniNetWorkManager {

    // MARK: - Network Type Monitoring

    public func addNetworkStatusListener(_ listener: @escaping (Bool, String) -> Void) -> NSNumber {
        withStateLock {
            nextNetworkStatusListenerID += 1
            let id = NSNumber(value: nextNetworkStatusListenerID)
            networkStatusListeners[id] = listener
            if let status = networkStatus {
                deliverNetworkStatus(status, to: [id])
            }
            startNetworkMonitor()
            return id
        }
    }

    public func removeNetworkStatusListener(_ id: NSNumber) {
        let removed = withStateLock {
            let removed = networkStatusListeners.removeValue(forKey: id)
            stopNetworkMonitorIfUnused()
            return removed
        }
        withExtendedLifetime(removed) {}
    }

    public func removeAllNetworkStatusListeners() {
        let removed = withStateLock {
            let removed = networkStatusListeners
            networkStatusListeners = [:]
            stopNetworkMonitorIfUnused()
            return removed
        }
        withExtendedLifetime(removed) {}
    }

    /// 开启网络类型切换监听
    public func startNetworkTypeMonitoring() {
        withStateLock {
            isTypeMonitoringEnabled = true
            startNetworkMonitor()
        }
    }

    /// 关闭网络类型切换监听
    public func stopNetworkTypeMonitoring() {
        withStateLock {
            isTypeMonitoringEnabled = false
            stopNetworkMonitorIfUnused()
        }
    }

    /// 停止所有监听
    public func stopAllMonitoring() {
        stopNetworkTypeMonitoring()
    }

    /// 是否是wifi连接
    public func isConnectWifi() -> Bool {
        return currentNetworkType == .wifi
    }

    /// 获取当前网络类型描述
    public func getCurrentNetworkDescription() -> String {
        return currentNetworkType.description()
    }

    /// 配置网络类型变化回调
    /// - Parameter callback: 回调闭包，参数为 (旧类型, 新类型)
    public func onNetworkTypeChange(_ callback: @escaping (UniNetConnectionType, UniNetConnectionType) -> Void) {
        onNetworkTypeChanged = callback
    }

    /// 配置网络连接状态变化回调
    /// - Parameter callback: 回调闭包，参数为是否连接 (true: 已连接, false: 已断开)
    public func onNetworkAvailabilityChange(_ callback: @escaping (Bool) -> Void) {
        onNetworkAvailabilityChanged = callback
    }

    /// 清除所有闭包回调
    public func clearAllCallbacks() {
        let previous = withStateLock {
            let previous = (typeChangedCallback, availabilityChangedCallback)
            typeChangedCallback = nil
            availabilityChangedCallback = nil
            return previous
        }
        withExtendedLifetime(previous) {}
    }

    // MARK: - Chain Configuration

    /// 链式配置网络监听回调
    /// - Returns: 配置构建器
    public func configure() -> UniNetworkCallbackBuilder {
        return UniNetworkCallbackBuilder(manager: self)
    }
}

// MARK: - 支持链式调用写法
public class UniNetworkCallbackBuilder {
    private weak var manager: UniNetWorkManager?

    init(manager: UniNetWorkManager) {
        self.manager = manager
    }

    /// 配置网络类型变化回调
    @discardableResult
    public func onTypeChange(_ callback: @escaping (UniNetConnectionType, UniNetConnectionType) -> Void) -> UniNetworkCallbackBuilder {
        manager?.onNetworkTypeChanged = callback
        return self
    }

    /// 配置网络连接状态变化回调
    @discardableResult
    public func onAvailabilityChange(_ callback: @escaping (Bool) -> Void) -> UniNetworkCallbackBuilder {
        manager?.onNetworkAvailabilityChanged = callback
        return self
    }

    /// 开始监听网络类型变化
    @discardableResult
    public func startTypeMonitoring() -> UniNetworkCallbackBuilder {
        manager?.startNetworkTypeMonitoring()
        return self
    }

    /// 开始所有监听
    @discardableResult
    public func startAllMonitoring() -> UniNetworkCallbackBuilder {
        manager?.startNetworkTypeMonitoring()
        return self
    }
}

// MARK: - Private Implementation
private extension UniNetWorkManager {

    func withStateLock<T>(_ work: () -> T) -> T {
        stateLock.lock()
        defer { stateLock.unlock() }
        return work()
    }

    // MARK: - Network Monitor Setup

    // 启停请求在状态锁内按顺序入队，实际启停在 pathQueue 执行。
    func startNetworkMonitor() {
        guard monitorGeneration == nil else { return }

        let generation = UUID()
        monitorGeneration = generation
        pathQueue.async { [weak self] in
            guard let self = self else { return }

            let monitor = NWPathMonitor()
            self.networkMonitor = monitor
            monitor.pathUpdateHandler = { [weak self] path in
                self?.handleNetworkPathUpdate(path, generation: generation)
            }
            monitor.start(queue: self.pathQueue)
        }
    }

    func stopNetworkMonitorIfUnused() {
        guard !isTypeMonitoringEnabled,
              networkStatusListeners.isEmpty,
              monitorGeneration != nil else { return }

        monitorGeneration = nil
        networkStatus = nil
        pathQueue.async { [weak self] in
            self?.networkMonitor?.cancel()
            self?.networkMonitor = nil
        }
    }

    func handleNetworkPathUpdate(_ path: NWPath, generation: UUID) {
        let isConnected = path.status == .satisfied
        let connectionType = isNetworkAccessDenied(path)
            ? UniNetConnectionType.none
            : networkType(for: path, isConnected: isConnected)
        withStateLock {
            guard monitorGeneration == generation else { return }

            let resolvedType = connectionType ?? fallbackCellularNetworkType()
            let status = NetworkStatus(connectionType: resolvedType, isConnected: isConnected)
            let oldStatus = lastPathStatus
            lastPathStatus = status
            publishNetworkStatus(status)
            notifyNativeListeners(from: oldStatus, to: status, generation: generation)
        }
    }

    private func notifyNativeListeners(from oldStatus: NetworkStatus, to status: NetworkStatus, generation: UUID) {
        guard oldStatus != status else { return }

        // 通知网络可用性变化
        DispatchQueue.main.async { [weak self] in
            guard let self = self,
                  self.withStateLock({ self.monitorGeneration == generation }) else { return }

            if oldStatus.isConnected != status.isConnected {
                if status.isConnected {
                    self.typeDelegate?.networkDidBecomeAvailable()
                    self.onNetworkAvailabilityChanged?(true)
                } else {
                    self.typeDelegate?.networkDidBecomeUnavailable()
                    self.onNetworkAvailabilityChanged?(false)
                }
            }

            // 通知网络类型变化
            if oldStatus.connectionType != status.connectionType {
                self.typeDelegate?.networkTypeDidChange(from: oldStatus.connectionType, to: status.connectionType)
                self.onNetworkTypeChanged?(oldStatus.connectionType, status.connectionType)
            }
        }
    }

    private func publishNetworkStatus(_ status: NetworkStatus) {
        guard networkStatus != status else { return }

        networkStatus = status
        deliverNetworkStatus(status, to: Array(networkStatusListeners.keys))
    }

    private func deliverNetworkStatus(_ status: NetworkStatus, to ids: [NSNumber]) {
        guard !ids.isEmpty else { return }

        DispatchQueue.main.async { [weak self] in
            guard let self = self else { return }
            for id in ids {
                // 主线程派发前重新取回调，处理取消监听和回调中的取消操作。
                let listener = self.withStateLock { self.networkStatusListeners[id] }
                listener?(status.isConnected, status.connectionType.description())
            }
        }
    }

    // MARK: - Network Type Detection

    func networkType(for path: NWPath, isConnected: Bool) -> UniNetConnectionType? {
        if path.usesInterfaceType(.wifi) {
            return .wifi
        } else if path.usesInterfaceType(.cellular) {
            return cellularNetworkType()
        } else if path.usesInterfaceType(.wiredEthernet) {
            return .ethernet
        } else if path.usesInterfaceType(.loopback) {
            return .loopback
        }
        return isConnected ? .unknown : UniNetConnectionType.none
    }

    func cellularNetworkType() -> UniNetConnectionType? {
        // 定义网络技术类型
        let typeStrings2G = [
            CTRadioAccessTechnologyEdge,
            CTRadioAccessTechnologyGPRS,
            CTRadioAccessTechnologyCDMA1x
        ]
        let typeStrings3G = [
            CTRadioAccessTechnologyHSDPA,
            CTRadioAccessTechnologyWCDMA,
            CTRadioAccessTechnologyHSUPA,
            CTRadioAccessTechnologyCDMAEVDORev0,
            CTRadioAccessTechnologyCDMAEVDORevA,
            CTRadioAccessTechnologyCDMAEVDORevB,
            CTRadioAccessTechnologyeHRPD
        ]
        // 获取当前蜂窝网络技术
        let currentRadioAccessTechnology = telephonyNetworkInfo.serviceCurrentRadioAccessTechnology?.values.first

        guard let technology = currentRadioAccessTechnology, !technology.isEmpty else {
            return nil
        }

        // 根据技术字符串确定网络类型
        if typeStrings2G.contains(technology) {
            return .cellular2G
        } else if typeStrings3G.contains(technology) {
            return .cellular3G
        } else if technology == CTRadioAccessTechnologyNRNSA || technology == CTRadioAccessTechnologyNR {
            return .cellular5G
        }
        return .cellular4G
    }

    // 制式信息缺失时沿用当前监视器最近识别的蜂窝制式。
    private func fallbackCellularNetworkType() -> UniNetConnectionType {
        switch networkStatus?.connectionType {
        case .cellular2G: return .cellular2G
        case .cellular3G: return .cellular3G
        case .cellular5G: return .cellular5G
        default: return .cellular4G
        }
    }

    private func isNetworkAccessDenied(_ path: NWPath) -> Bool {
        guard path.status == .unsatisfied else { return false }
        let reason = path.unsatisfiedReason
        return reason == .wifiDenied || reason == .cellularDenied
    }
}

// MARK: - Extensions for convenience
extension UniNetWorkManager {

    /// 获取网络状态摘要
    public func getNetworkStatusSummary() -> String {
        withStateLock {
            guard lastPathStatus.isConnected else {
                return "❌ 网络不可用"
            }

            return "✅ \(lastPathStatus.connectionType.description())"
        }
    }
}
