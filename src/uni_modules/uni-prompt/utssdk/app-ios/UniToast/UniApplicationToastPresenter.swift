import Foundation
import UIKit

public enum UniApplicationToastPresenter {
    private static var window: UIWindow?
    private static var dismissWorkItem: DispatchWorkItem?

    private static func labelMetrics(text: String, font: UIFont, maxWidth: CGFloat) -> (width: CGFloat, height: CGFloat) {
        guard maxWidth > 0 else { return (0, ceil(font.lineHeight)) }

        let probe = UILabel()
        probe.text = text
        probe.font = font
        probe.numberOfLines = 0
        probe.lineBreakMode = .byCharWrapping
        let naturalSize = probe.sizeThatFits(CGSize(width: CGFloat.greatestFiniteMagnitude, height: CGFloat.greatestFiniteMagnitude))
        let lineHeight = ceil(font.lineHeight)
        let twoLineHeight = lineHeight * 2
        if naturalSize.width <= maxWidth && naturalSize.height <= twoLineHeight + 1 {
            return (max(naturalSize.width, 1), max(lineHeight, naturalSize.height))
        }
        let constrainedSize = probe.sizeThatFits(CGSize(width: maxWidth, height: CGFloat.greatestFiniteMagnitude))
        return (maxWidth, min(twoLineHeight, max(lineHeight, constrainedSize.height)))
    }

    public static func show(text: String, position: String, duration: CGFloat, mask: Bool) {
        DispatchQueue.main.async {
            dismissWorkItem?.cancel()
            removeOnMain()

            let label = UILabel()
            label.text = text
            label.numberOfLines = 2
            label.lineBreakMode = .byCharWrapping
            label.font = MCToastConfig.shared.text.font
            label.textAlignment = .center
            label.textColor = .white

            let maxLabelWidth = kScreenWidth - (MCToastConfig.shared.spacing.margin + MCToastConfig.shared.spacing.padding) * 2
            let labelSize = labelMetrics(text: text, font: label.font, maxWidth: maxLabelWidth)
            label.frame = CGRect(x: 0, y: 0, width: labelSize.width, height: labelSize.height)

            let frame = CGRect(
                x: 0,
                y: 0,
                width: label.frame.width + 2 * MCToastConfig.shared.spacing.padding,
                height: label.frame.height + 30
            )
            let respond = mask ? MCToast.MCToastRespond.noRespond : MCToast.MCToastRespond.default
            let toastWindow = MCToast.createWindow(respond: respond, frame: frame)
            let mainView = MCToast.createMainView(frame: frame)

            let safeArea = MCToast.safeAreaInsets()
            let safeTop = safeArea.top
            let safeBottom = safeArea.bottom
            let safeHeight = max(0, kScreenHeight - safeTop - safeBottom)
            let edgeMargin: CGFloat = 64
            let mainY: CGFloat
            if position == "top" {
                mainY = safeTop + edgeMargin
            } else if position == "bottom" {
                mainY = kScreenHeight - safeBottom - edgeMargin - frame.height
            } else {
                mainY = (kScreenHeight - frame.height) / 2
            }

            if mask {
                mainView.frame = CGRect(
                    x: (toastWindow.bounds.width - frame.width) / 2,
                    y: mainY,
                    width: frame.width,
                    height: frame.height
                )
            } else {
                toastWindow.frame = CGRect(
                    x: (kScreenWidth - frame.width) / 2,
                    y: mainY,
                    width: frame.width,
                    height: frame.height
                )
                mainView.frame = toastWindow.bounds
            }
            toastWindow.addSubview(mainView)
            mainView.addSubview(label)
            label.center = CGPoint(x: mainView.frame.width / 2, y: mainView.frame.height / 2)

            window = toastWindow
            if duration > 0 {
                let workItem = DispatchWorkItem {
                    if window === toastWindow {
                        removeOnMain()
                    }
                }
                dismissWorkItem = workItem
                DispatchQueue.main.asyncAfter(
                    deadline: .now() + Double(duration),
                    execute: workItem
                )
            }
        }
    }

    public static func remove() {
        DispatchQueue.main.async {
            dismissWorkItem?.cancel()
            removeOnMain()
        }
    }

    private static func removeOnMain() {
        window?.isHidden = true
        window?.removeFromSuperview()
        window = nil
        dismissWorkItem = nil
    }
}
