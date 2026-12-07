/**
 * UA 检测操作系统
 *
 * 返回结果如下：
 *
 * {
 *    name: 'mac',     // 判断多个浏览器时，便于用 name 去 switch
 *    mac: true,       // 判断某一个浏览器时，便于 if (mac) { ... }
 *    version: '8.0'   // 版本号，string 类型
 * }
 *
 */

import type { OS } from '../types/type'
import { each } from '../util/array'

/**
 * linux 发行版太多了，很多是没有版本信息的，只匹配 Linux 标识
 */

// 优先判断移动版，因为移动版通常会带着 PC 的标识，反过来则不会
const list = [
  [ 'harmony', /harmonyos ([\d_.]+)/ ],
  [ 'harmony', /openharmony ([\d_.]+)/ ],
  [ 'iphone', /iphone os ([\d_.]+)/ ],
  [ 'ipad', /ipad; cpu os ([\d_.]+)/ ],
  [ 'itouch', /itouch; cpu os ([\d_.]+)/ ],
  [ 'android', /android ([\d_.]+)/ ],
  [ 'wp', /windows phone ([\d_.]+)/ ],
  [ 'windows', /windows nt ([\d_.]+)/ ],
  [ 'linux', /linux/ ],
  [ 'mac', /mac os x ([\d_.]+)/ ]
]

const iosMap = {
  iphone: 1,
  ipad: 1,
  itouch: 1
}

/**
 * 获取 UA 的结构化信息
 *
 * @inner
 * @param {string} ua
 * @return {Object}
 */
function parseUA(ua: string): OS {

  let name: string
  let version: string

  each(
    list,
    (item) => {
      let match = (item[1] as RegExp).exec(ua)
      if (match) {
        name = item[0] as string
        version = match[1]
        if (version) {
          version = version.replace(/_/g, '.')
        }
        return false
      }
    }
  )

  return {
    name: name || '',
    version: version || '',
    mobile: ua.indexOf('mobile') > -1
  }
}

const os = parseUA((typeof navigator === 'object' && navigator.userAgent || '').toLowerCase())

// iPadOS 13+ 的 Safari 默认请求桌面网站，UA 和 Mac Safari 一样是 Mac OS X 10_15_7
// Mac 没有触摸屏，maxTouchPoints 为 0，以此区分 iPad
// iPadOS Safari 的 Version 与系统版本一致，拿它作为 iOS 版本号；没有 Version 的仍按 mac 处理
if (os.name === 'mac'
  && typeof navigator === 'object'
  && navigator.maxTouchPoints > 1
) {
  const match = /version\/([\d_.]+)/.exec(navigator.userAgent.toLowerCase())
  if (match) {
    os.name = 'ipad'
    os.version = match[1].replace(/_/g, '.')
  }
}

if (os.name) {
  os[os.name] = true
  if (iosMap[os.name]) {
    os.ios = true
  }
}

export default os
