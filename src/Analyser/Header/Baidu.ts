import Main = require('../../model/Main');

/**
 * Class for baidu detection
 */
class Baidu {
  data: Main;

  constructor(header: string, data: Main) {
    this.data = data;
    if (!this.data.browser.name || this.data.browser.name !== 'Baidu Browser') {
      this.data.browser.name = 'Baidu Browser';
      this.data.browser.version = null;
      this.data.browser.stock = false;
    }
  }
}

export = Baidu;
