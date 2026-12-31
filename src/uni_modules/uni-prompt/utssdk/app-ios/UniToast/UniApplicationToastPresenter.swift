import Foundation
import UIKit

public enum UniApplicationToastPresenter {
    private static var window: UIWindow?
    private static var dismissWorkItem: DispatchWorkItem?
    private static weak var pageView: UIView?
    private static weak var pageToastView: UIView?
    private static var pageDismissWorkItem: DispatchWorkItem?

    private final class PageToastOverlayView: UIView {
        weak var contentView: UIView?

        override func layoutSubviews() {
            super.layoutSubviews()
            guard let contentView else { return }
            contentView.center = CGPoint(x: bounds.midX, y: bounds.midY)
        }
    }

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

    /// Shows a toast inside the current uvue page container.
    /// The page owns the overlay, so destroying the page removes the toast with it.
    public static func showPage(
        text: String,
        pageView: UIView?,
        iconImage: UIImage?,
        loading: Bool,
        duration: CGFloat,
        mask: Bool
    ) {
        DispatchQueue.main.async {
            pageDismissWorkItem?.cancel()
            removePageOnMain()
            MCToast.clearAllToast()
            guard let pageView else { return }

            let overlay = PageToastOverlayView(frame: pageView.bounds)
            overlay.autoresizingMask = [.flexibleWidth, .flexibleHeight]
            overlay.isUserInteractionEnabled = mask

            let label = UILabel()
            label.text = text
            label.numberOfLines = 2
            label.lineBreakMode = .byCharWrapping
            label.font = MCToastConfig.shared.text.font
            label.textAlignment = .center
            label.textColor = .white

            let configuredSize = MCToastConfig.shared.background.size
            let hasIconContent = loading || iconImage != nil
            let horizontalInset = MCToastConfig.shared.spacing.margin + MCToastConfig.shared.spacing.padding
            let textMaxWidth = max(0, pageView.bounds.width - horizontalInset * 2)
            let contentMaxWidth = hasIconContent ? max(0, configuredSize.width - 20) : textMaxWidth
            let labelSize = labelMetrics(text: text, font: label.font, maxWidth: contentMaxWidth)
            let labelWidth = hasIconContent ? contentMaxWidth : labelSize.width
            label.frame = CGRect(x: 0, y: 0, width: labelWidth, height: labelSize.height)

            let panelWidth = hasIconContent
                ? configuredSize.width
                : labelWidth + 2 * MCToastConfig.shared.spacing.padding
            let iconSize: CGSize = {
                let configured = MCToastConfig.shared.icon.size
                if configured.width > configuredSize.width || configured.height > configuredSize.height {
                    return CGSize(width: 40, height: 40)
                }
                return configured
            }()
            let panelHeight: CGFloat
            if loading || iconImage != nil {
                panelHeight = max(configuredSize.height - 20 + labelSize.height, iconSize.height + labelSize.height + 35)
            } else {
                panelHeight = labelSize.height + 30
            }

            let panel = MCToast.createMainView(frame: CGRect(x: 0, y: 0, width: panelWidth, height: panelHeight))
            if loading {
                let indicator = UIActivityIndicatorView(style: .whiteLarge)
                indicator.startAnimating()
                indicator.frame = CGRect(
                    x: (panelWidth - iconSize.width) / 2,
                    y: 16,
                    width: iconSize.width,
                    height: iconSize.height
                )
                panel.addSubview(indicator)
                label.frame.origin.y = indicator.frame.maxY + 10
            } else if let iconImage {
                let imageView = UIImageView(image: iconImage)
                imageView.contentMode = .scaleAspectFit
                imageView.frame = CGRect(
                    x: (panelWidth - iconSize.width) / 2,
                    y: 16,
                    width: iconSize.width,
                    height: iconSize.height
                )
                panel.addSubview(imageView)
                label.frame.origin.y = imageView.frame.maxY + 10
            } else {
                label.frame.origin.y = (panelHeight - labelSize.height) / 2
            }
            label.frame.origin.x = (panelWidth - labelWidth) / 2
            panel.addSubview(label)
            overlay.contentView = panel
            overlay.addSubview(panel)
            pageView.addSubview(overlay)

            self.pageView = pageView
            self.pageToastView = overlay
            if duration > 0 {
                let workItem = DispatchWorkItem {
                    if self.pageToastView === overlay {
                        removePageOnMain()
                    }
                }
                pageDismissWorkItem = workItem
                DispatchQueue.main.asyncAfter(deadline: .now() + Double(duration), execute: workItem)
            }
        }
    }

    public static func removePage() {
        DispatchQueue.main.async {
            pageDismissWorkItem?.cancel()
            removePageOnMain()
        }
    }

    public static func remove() {
        DispatchQueue.main.async {
            dismissWorkItem?.cancel()
            removeOnMain()
        }
    }

    private static func removePageOnMain() {
        pageToastView?.removeFromSuperview()
        pageToastView = nil
        pageView = nil
        pageDismissWorkItem = nil
    }

    private static func removeOnMain() {
        window?.isHidden = true
        window?.removeFromSuperview()
        window = nil
        dismissWorkItem = nil
    }
}
