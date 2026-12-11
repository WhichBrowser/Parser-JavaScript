import Constants = require('../../../../constants');
import { AnalyserContext } from '../../../AnalyserContext';

class Appliance {
  static detectAppliance(this: AnalyserContext, ua: string): void {
    Appliance.detectIOpener.call(this, ua);
    Appliance.detectWebLight.call(this, ua);
  }

  /* Netpliance i-Opener */
  static detectIOpener(this: AnalyserContext, ua: string): void {
    if (/I-Opener [0-9.]+; Netpliance/u.test(ua)) {
      this.data.os.reset();
      this.data.device.setIdentification({
        manufacturer: 'Netpliance',
        model: 'i-Opener',
        type: Constants.deviceType.DESKTOP,
      });
    }
  }

  /* KOMATSU WebLight */
  static detectWebLight(this: AnalyserContext, ua: string): void {
    if (/KOMATSU.*WL\//u.test(ua)) {
      this.data.os.reset();
      this.data.device.setIdentification({
        manufacturer: 'KOMATSU',
        model: 'WebLight',
        type: Constants.deviceType.DESKTOP,
      });
    }
  }
}

export = Appliance;
