import { camelize } from '@vue/shared'
import { isAttributeNode, isDirectiveNode, isElementNode } from '../../../vite'
import {
  addStaticClass,
  createAttributeNode,
  isPropNameEquals,
  renameProp,
} from '../../utils'
import {
  type ElementNode,
  type RootNode,
  type TemplateChildNode,
  type TransformContext,
  isStaticExp,
} from '@vue/compiler-core'

export interface TransformMPBuiltInTagOptions {
  propRename?: Record<string, Record<string, string>>
  propAdd?: Record<
    string,
    {
      name: string
      value: string
    }[]
  >
  tagRename?: Record<string, string>
  classAdd?: Record<string, string>
}

export const defaultTransformMPBuiltInTagOptions: TransformMPBuiltInTagOptions =
  {
    propRename: {
      checkbox: {
        // "backgroundColor": "",
        // "borderColor": "",
        // "activeBackgroundColor": "",
        // "activeBorderColor": "",
        foreColor: 'color',
      },
      radio: {
        // "backgroundColor": "",
        // "borderColor": "",
        activeBackgroundColor: 'color',
        // "activeBorderColor": "",
        // "foreColor": ""
      },
      slider: {
        backgroundColor: 'backgroundColor',
        activeBackgroundColor: 'activeColor',
        foreColor: 'block-color',
      },
      switch: {
        // "backgroundColor": "",
        activeBackgroundColor: 'color',
        // "foreColor": "",
        // "activeForeColor": ""
      },
      'rich-text': {
        selectable: 'user-select',
      },
      text: {
        selectable: 'user-select',
      },
    },
    propAdd: {
      canvas: [
        {
          name: 'type',
          value: '2d',
        },
      ],
      'scroll-view': [
        {
          name: 'enable-flex',
          value: 'true',
        },
        {
          name: 'enhanced',
          value: 'true',
        },
      ],
      'list-view': [
        {
          name: 'enable-flex',
          value: 'true',
        },
        {
          name: 'enhanced',
          value: 'true',
        },
      ],
    },
    tagRename: {
      'list-view': 'scroll-view',
      'sticky-section': 'view',
      'sticky-header': 'view',
    },
    classAdd: {
      'sticky-header': 'uni-sticky-header',
      'sticky-section': 'uni-sticky-section',
    },
  }

export type MPElementNode = ElementNode & { uniTagName?: string }

// 小程序渲染使用宿主标签，UniElement 保留模板中的组件名。
export function renameMPElement(node: MPElementNode, tag: string) {
  node.uniTagName ??= node.tag
  node.tag = tag
}

export function createMPBuiltInTagTransform(
  options: TransformMPBuiltInTagOptions
) {
  return function (
    node: RootNode | TemplateChildNode,
    context: TransformContext
  ) {
    if (!isElementNode(node)) {
      return
    }
    if (options.classAdd && node.tag in options.classAdd) {
      addStaticClass(node, options.classAdd[node.tag])
    }
    if (options.propRename && node.tag in options.propRename) {
      const propMap = options.propRename[node.tag]
      node.props.forEach((prop) => {
        if (isAttributeNode(prop)) {
          const propName = camelize(prop.name)
          if (propName in propMap && propMap[propName]) {
            renameProp(propMap[propName], prop)
          }
        } else if (isDirectiveNode(prop)) {
          if (!prop.rawName || !prop.arg || !isStaticExp(prop.arg)) {
            return
          }
          const propName = camelize(prop.rawName.slice(1))
          if (propName in propMap && propMap[propName]) {
            renameProp(propMap[propName], prop)
          }
        }
      })
    }
    if (options.propAdd && node.tag in options.propAdd) {
      const add = options.propAdd[node.tag]
      add.forEach(({ name, value }) => {
        if (node.props.some((item) => isPropNameEquals(item, name))) {
          return
        }
        node.props.push(createAttributeNode(name, value))
      })
    }
    if (options.tagRename && node.tag in options.tagRename) {
      renameMPElement(node, options.tagRename[node.tag])
    }
  }
}

export const transformMPBuiltInTag = createMPBuiltInTagTransform(
  defaultTransformMPBuiltInTagOptions
)
