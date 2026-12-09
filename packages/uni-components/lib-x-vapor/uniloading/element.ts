// vapor 临时处理
class UniViewElementImpl extends UniElement {}
export class UniLoadingElement extends UniViewElementImpl {
  get uniTagName(): string {
    return 'LOADING'
  }
}
