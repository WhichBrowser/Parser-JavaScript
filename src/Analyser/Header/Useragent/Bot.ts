import Constants = require('../../../constants');
import Applications = require('../../../data/Applications');
import { AnalyserContext } from '../../AnalyserContext';

class Bot {
  static detectBot(this: AnalyserContext, ua: string): AnalyserContext {
    /* Detect bots based on url in the UA string */
    if (/\+https?:\/\//iu.test(ua)) {
      this.data.browser.reset();
      this.data.os.reset();
      this.data.engine.reset();
      this.data.device.reset();
      this.data.device.type = Constants.deviceType.BOT;
    }
    /* Detect bots based on common markers */
    if (/(?:Bot|Robot|Spider|Crawler)([/);]|$)/iu.test(ua) && !/CUBOT/iu.test(ua)) {
      this.data.browser.reset();
      this.data.os.reset();
      this.data.engine.reset();
      this.data.device.reset();
      this.data.device.type = Constants.deviceType.BOT;
    }
    /* Detect based on a predefined list or markers */
    const found: { subtype?: string } = {};
    const bot = Applications.identifyBot(ua, found);
    if (bot) {
      this.data.browser = bot;
      this.data.os.reset();
      this.data.engine.reset();
      this.data.device.reset();
      this.data.device.type = Constants.deviceType.BOT;
      if (found.subtype) {
        this.data.device.subtype = found.subtype;
      }
    }
    return this;
  }
}

export = Bot;
