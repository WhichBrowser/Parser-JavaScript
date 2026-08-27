import Application = require('./Useragent/Application');
import Bot = require('./Useragent/Bot');
import Browser = require('./Useragent/Browser');
import Device = require('./Useragent/Device');
import Engine = require('./Useragent/Engine');
import Os = require('./Useragent/Os');
import Using = require('./Useragent/Using');
import Main = require('../../model/Main');
import { AnalyserOptions } from '../AnalyserContext';

class Useragent {
  data: Main;
  options: AnalyserOptions;

  constructor(header: string, data: Main, options: AnalyserOptions) {
    this.data = data;
    this.options = options;
    /* Make sure we do not have a duplicate concatenated useragent string */

    header = header.replace(/^(Mozilla\/[0-9]\.[0-9].{20,})\s+Mozilla\/[0-9]\.[0-9].*$/iu, '$1');
    /* Detect the basic information */
    Os.detectOperatingSystem.call(this, header);
    Device.detectDevice.call(this, header);
    Browser.detectBrowser.call(this, header);
    Application.detectApplication.call(this, header);
    Using.detectUsing.call(this, header);
    Engine.detectEngine.call(this, header);
    /* Detect bots */
    if (typeof this.options.detectBots === 'undefined' || this.options.detectBots === true) {
      Bot.detectBot.call(this, header);
    }
    /* Refine some of the information */
    Browser.refineBrowser.call(this, header);
    Os.refineOperatingSystem.call(this, header);
  }

  static removeKnownPrefixes(ua: string): string {
    ua = ua.replace(/^OneBrowser\/[0-9.]+\//, '');
    ua = ua.replace(/^MQQBrowser\/[0-9.]+\//, '');
    return ua;
  }
}

export = Useragent;
