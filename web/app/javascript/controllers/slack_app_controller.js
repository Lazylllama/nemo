import { Controller } from "@hotwired/stimulus"
import { enabled, setEnabled } from "lib/slack_app"

export default class extends Controller {
  connect() {
    this.element.checked = enabled()
  }

  toggle() {
    setEnabled(this.element.checked)
  }
}
