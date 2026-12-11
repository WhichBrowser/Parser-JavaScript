import Constants = require('../../../../constants');
import { AnalyserContext } from '../../../AnalyserContext';

class Tablet {
  static detectTablet(this: AnalyserContext, ua: string): void {
    Tablet.detectWebTab.call(this, ua);
  }

  /* WeTab */
  static detectWebTab(this: AnalyserContext, ua: string): void {
    if (/WeTab-Browser /iu.test(ua)) {
      this.data.device.manufacturer = 'WeTab';
      this.data.device.model = 'WeTab';
      this.data.device.identified |= Constants.id.MATCH_UA;
      this.data.device.type = Constants.deviceType.TABLET;
      this.data.browser.name = 'WebTab Browser';
      this.data.browser.version = null;
      this.data.os.name = 'MeeGo';
      this.data.os.version = null;
    }
  }
}

export = Tablet;
