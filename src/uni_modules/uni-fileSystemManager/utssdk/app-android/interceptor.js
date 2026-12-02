function restoreStatsMethods (stats) {
    stats.isFile = function () {
        return this.mIsFile
    }
    stats.isDirectory = function () {
        return !this.mIsFile
    }
}

function wrapStatsCallback (callback) {
    return function (result) {
        if (result != null && result.stats != null) {
            if (Array.isArray(result.stats)) {
                result.stats.forEach(fileStats => {
                    restoreStatsMethods(fileStats.stats)
                })
            } else {
                restoreStatsMethods(result.stats)
            }
        }
        return callback.call(this, result)
    }
}

function wrapStatMethod (originalMethod) {
    return function (options) {
        if (options == null) {
            return originalMethod.call(this, options)
        }

        const wrappedOptions = Object.assign({}, options)
        for (const name of ['success', 'complete']) {
            if (typeof options[name] === 'function') {
                wrappedOptions[name] = wrapStatsCallback(options[name])
            }
        }
        return originalMethod.call(this, wrappedOptions)
    }
}

export function initGetFileSystemManager (originalGetFileSystemManager) {
    return function (...args) {
        const fileSystemManager = originalGetFileSystemManager.apply(this, args)
        fileSystemManager.stat = wrapStatMethod(fileSystemManager.stat)
        fileSystemManager.fstat = wrapStatMethod(fileSystemManager.fstat)
        // TODO v2通道上暂时如此处理返回interface数组的场景，v3通道会处理此问题，届时此拦截器可全部删除
        const oldStatSync = fileSystemManager.statSync
        fileSystemManager.statSync = function (...args) {
            const stats = oldStatSync(...args)
            stats.map(fileStats => restoreStatsMethods(fileStats))
            return stats
        }
        return fileSystemManager
    }
}
