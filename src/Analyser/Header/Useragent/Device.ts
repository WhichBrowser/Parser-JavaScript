import { AnalyserContext } from '../../AnalyserContext';
import Appliance = require('./Device/Appliance');
import Cars = require('./Device/Cars');
import Ereader = require('./Device/Ereader');
import Gaming = require('./Device/Gaming');
import Gps = require('./Device/Gps');
import Media = require('./Device/Media');
import Mobile = require('./Device/Mobile');
import Pda = require('./Device/Pda');
import Phone = require('./Device/Phone');
import Printer = require('./Device/Printer');
import Signage = require('./Device/Signage');
import Tablet = require('./Device/Tablet');
import Television = require('./Device/Television');

class Device {
  static detectDevice(this: AnalyserContext, ua: string): AnalyserContext {
    Appliance.detectAppliance.call(this, ua);
    Cars.detectCars.call(this, ua);
    Gps.detectGps.call(this, ua);
    Ereader.detectEreader.call(this, ua);
    Gaming.detectGaming.call(this, ua);
    Television.detectTelevision.call(this, ua);
    Signage.detectSignage.call(this, ua);
    Media.detectMedia.call(this, ua);
    Pda.detectPda.call(this, ua);
    Printer.detectPrinter.call(this, ua);
    Tablet.detectTablet.call(this, ua);
    Phone.detectPhone.call(this, ua);
    Mobile.detectMobile.call(this, ua);
    return this;
  }
}

export = Device;
