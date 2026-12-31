package uts.sdk.modules.uniForm

import io.dcloud.uniappxv.HostEngine

/** 使用页面缩放比例换算逻辑像素与原生像素。 */
object ValueHelper {
    fun value2px(value: Number): Float {
        return value.toFloat() * HostEngine.getScale()
    }

    fun value2dip(value: Number): Float {
        val scale = HostEngine.getScale()
        return if (scale > 0) value.toFloat() / scale else value.toFloat()
    }
}
