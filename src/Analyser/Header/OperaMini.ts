import Constants = require('../../constants');
import DeviceModels = require('../../data/DeviceModels');
import Main = require('../../model/Main');

class OperaMini {
  data: Main;

  constructor(header: string, data: Main) {
    this.data = data;
    const [manufacturer = '', model = ''] = header.split(' # ');
    if (manufacturer !== '?' && model !== '?') {
      if (this.data.device.identified < Constants.id.PATTERN) {
        if (this.identifyBasedOnModel(model)) {
          return;
        }
        this.data.device.manufacturer = manufacturer;
        this.data.device.model = model;
        this.data.device.identified = Constants.id.INFER;
      }
    }
  }

  identifyBasedOnModel(model: string): boolean | undefined {
    let device = DeviceModels.identify('bada', model);
    if (device.identified) {
      device.identified |= this.data.device.identified;
      this.data.device = device;
      if (!this.data.os.name || this.data.os.name !== 'Bada') {
        this.data.os.name = 'Bada';
        this.data.os.version = null;
      }
      return true;
    }
    device = DeviceModels.identify('blackberry', model);
    if (device.identified) {
      device.identified |= this.data.device.identified;
      this.data.device = device;
      if (!this.data.os.name || this.data.os.name !== 'BlackBerry OS') {
        this.data.os.name = 'BlackBerry OS';
        this.data.os.version = null;
      }
      return true;
    }
    device = DeviceModels.identify('wm', model);
    if (device.identified) {
      device.identified |= this.data.device.identified;
      this.data.device = device;
      if (!this.data.os.name || this.data.os.name !== 'Windows Mobile') {
        this.data.os.name = 'Windows Mobile';
        this.data.os.version = null;
      }
      return true;
    }
  }
}

export = OperaMini;
