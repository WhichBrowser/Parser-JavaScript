import Constants = require('../../../../constants');
import { AnalyserContext } from '../../../AnalyserContext';

class Phone {
  static detectPhone(this: AnalyserContext, ua: string): void {
    Phone.detectNttTeless.call(this, ua);
    Phone.detectSnom.call(this, ua);
  }

  /* NTT Teless */
  static detectNttTeless(this: AnalyserContext, ua: string): void {
    if (/Product=NTT\/Teless/iu.test(ua)) {
      this.data.device.manufacturer = 'NTT';
      this.data.device.model = 'Teless';
      this.data.device.identified |= Constants.id.MATCH_UA;
      this.data.device.type = Constants.deviceType.MOBILE;
      this.data.device.subtype = Constants.deviceSubType.DESKTOP;
    }
  }

  /* SNOM */
  static detectSnom(this: AnalyserContext, ua: string): void {
    let match;
    if ((match = /snom(.+)-SIP/iu.exec(ua))) {
      this.data.device.manufacturer = 'SNOM';
      this.data.device.model = match[1] + ' IP Telephone';
      this.data.device.identified |= Constants.id.MATCH_UA;
      this.data.device.type = Constants.deviceType.MOBILE;
      this.data.device.subtype = Constants.deviceSubType.DESKTOP;
    }
  }
}

export = Phone;
