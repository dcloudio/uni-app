<template>
    <scroll-view>
        <navigator url="/pages/sub/test/test">test</navigator>
        <navigator url="/pages/interceptor/interceptor">拦截器示例</navigator>
        <test-com></test-com>
        <view>
            <view>3:{{ invalidStatic }}</view>
            <image src="./static/pages-index-static_invalid-static.jpg" />
        </view>
        <view>
            <view>4:{{ logo }}</view>
            <image src="../../static/static_logo.png" />
            <image :src="versionedLogo" />
        </view>
    </scroll-view>
</template>
<script>
import invalidStatic from './static/pages-index-static_invalid-static.jpg'
import logo from '../../static/static_logo.png'
import versionedLogo from '../../static/static_logo.png?v=123'
export default {
    data() {
        return {
            invalidStatic,
            versionedLogo,
            logo
        }
    }
}
</script>