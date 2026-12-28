const {
  isInHBuilderX
} = require('../util')
const { resolveHBuilderXPluginPath } = require('../hbx/pluginPaths')
module.exports = {
  resolveHBuilderXPluginPath,
  isInHBuilderX () {
    return isInHBuilderX
  }
}
