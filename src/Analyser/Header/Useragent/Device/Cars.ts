import Constants = require('../../../../constants');
import { AnalyserContext } from '../../../AnalyserContext';

class Cars {
  static detectCars(this: AnalyserContext, ua: string): void {
    if (!/Car/iu.test(ua)) {
      return;
    }
    Cars.detectTesla.call(this, ua);
  }

  /* Tesla S */
  static detectTesla(this: AnalyserContext, ua: string): void {
    if (/QtCarBrowser/u.test(ua)) {
      this.data.os.reset();
      this.data.device.setIdentification({
        manufacturer: 'Tesla',
        model: 'Model S',
        type: Constants.deviceType.CAR,
      });
    }
  }
}

export = Cars;
