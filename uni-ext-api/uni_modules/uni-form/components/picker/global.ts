export type PickerValue = number | string | number[]

export class UniPickerElement extends UniTextElement {
  override tagName : string = 'PICKER'
  override nodeName : string = 'PICKER'

  _value : PickerValue = ''

  get value() : PickerValue {
    return this.vm?.getPickerValue() ?? this._value
  }

  set value(val : PickerValue) {
    this._value = val
    this.vm?.setPickerValue(val)
  }
}
