export type ActivatableChild = {
  id?: string,
  activate: (event: UniPointerEvent) => void,
  // #ifdef WEB
  getElement?: () => Element | null | undefined,
  canShowPointer?: () => boolean,
  setLabelHovered?: (source: object, hovered: boolean) => void,
  // #endif
  getDisabled?: () => boolean
}

export type LabelContext = {
  // #ifdef WEB
  register: (child: ActivatableChild) => (() => void)
  // #endif
  // #ifndef WEB
  register: (child: ActivatableChild) => void
  // #endif
  unregister: (id?: string) => void
}

export type CheckboxGroupContext = {
  modelChecked: (value: string) => boolean | undefined
  register: (value: string, checked: boolean, setChecked: (checked: boolean) => void, previous?: string) => void
  unregister: (value: string) => void
  toggle: (value: string, checked: boolean, emitChange: boolean) => void
  isChecked: (value: string) => boolean
  name: string
}

export type FormField = {
  name: string
  getValue: () => any
  reset?: () => void
}

export type FormContext = {
  registerField: (field: FormField) => void
  unregisterField: (name: string) => void
  submit: (event?: UniPointerEvent) => void
  reset: (event?: UniPointerEvent) => void
}

export type PickerViewColumnApi = {
  setScrollTop : (idx : number) => void,
  getIndex : () => number
}

export type PickerViewContext = {
  itemHeight: () => number,
  containerPaddingPx: () => string,
  registerColumn: (api: PickerViewColumnApi) => number,
  unregisterColumn: (api: PickerViewColumnApi) => void,
  // #ifdef WEB
  getColumnIndex: (col: number) => number,
  // #endif
  onColumnIndexChange: (col: number, index: number) => void,
  maskClass: () => string,
  indicatorClass: () => string,
  maskTopStyle: () => string,
  maskBottomStyle: () => string,
  maskStyle: () => string,
  indicatorStyle: () => string,
}
