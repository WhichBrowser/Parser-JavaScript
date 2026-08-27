import Constants = require('../../../../constants');
import { AnalyserContext } from '../../../AnalyserContext';

class Gps {
  static detectGps(this: AnalyserContext, ua: string): void {
    if (!/Nuvi/iu.test(ua)) {
      return;
    }

    Gps.detectGarmin.call(this, ua);
  }

  /* Garmin Nuvi */
  static detectGarmin(this: AnalyserContext, ua: string): void {
    if (/Nuvi/u.test(ua) && /Qtopia/u.test(ua)) {
      this.data.device.setIdentification({
        manufacturer: 'Garmin',
        model: 'Nuvi',
        type: Constants.deviceType.GPS,
      });
    }
  }
}

export = Gps;
