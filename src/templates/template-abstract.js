export default class TemplateAbstract {
  constructor () {
    this.components = {}
    this.load()
  }

  type () {
    return this.constructor.name
  }

  load () {
    return this
  }

  renderContent () {
    return this
  }
}
