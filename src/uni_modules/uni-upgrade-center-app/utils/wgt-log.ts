import { UniUpgradeCenterResult } from './call-check-version'

/**
 * WGT 安装过程日志总开关。
 * 改为 false 后，下载、校验、安装完成和已是最新等 WGT 日志都会关闭。
 */
export const ENABLE_WGT_INSTALL_LOG = true

function getWgtPackageKind(packageInfo : UniUpgradeCenterResult) : string {
  return packageInfo.wgt_diff == null ? '全量' : '差量'
}

export function logWgtInstall(message : string, packageInfo : UniUpgradeCenterResult) : void {
  if (!ENABLE_WGT_INSTALL_LOG) return
  console.log(`[uni-upgrade-center-app] WGT [${getWgtPackageKind(packageInfo)}] ${message}`, packageInfo.version)
}
