import Browser = require('./Browser');
import Engine = require('./Engine');
import Os = require('./Os');
import Device = require('./Device');
import Constants = require('../constants');

/**
 * Main class
 */
class Main {
  browser: Browser;
  engine: Engine;
  os: Os;
  device: Device;
  camouflage: boolean;
  features: unknown[];

  /**
   * Create default objects
   */
  constructor() {
    this.browser = new Browser();
    this.engine = new Engine();
    this.os = new Os();
    this.device = new Device();
    this.camouflage = false;
    this.features = [];
  }

  /**
   * Check the name of a property and optionally is a specific version
   *
   * @internal
   */
  isX(x: 'browser' | 'engine' | 'os', name?: string, operator?: string, version?: number | string): boolean {
    if (typeof name === 'undefined') {
      return false;
    }

    if (!this[x].name) {
      return false;
    }

    if (this[x].name !== name) {
      return false;
    }

    if (typeof operator !== 'undefined' && typeof version !== 'undefined') {
      if (typeof this[x].version === 'undefined' || this[x].version === null) {
        return false;
      }

      if (!this[x].version.is(operator, version)) {
        return false;
      }
    }

    return true;
  }

  /**
   * Check the name of the browser and optionally is a specific version
   */
  isBrowser(name?: string, operator?: string, version?: number | string): boolean {
    return this.isX('browser', name, operator, version);
  }

  isEngine(name?: string, operator?: string, version?: number | string): boolean {
    return this.isX('engine', name, operator, version);
  }

  isOs(name?: string, operator?: string, version?: number | string): boolean {
    return this.isX('os', name, operator, version);
  }

  /**
   * Check if the detected browser is of the specified type
   */
  isDevice(model: string): boolean {
    return !!(
      (this.device.series && this.device.series === model) ||
      (this.device.model && this.device.model === model)
    );
  }

  /**
   * Get the type and subtype, separated by a semicolon (if applicable)
   */
  getType(): string {
    return `${this.device.type}${this.device.subtype ? `:${this.device.subtype}` : ''}`;
  }

  /**
   * Check if the detected browser is of the specified type
   */
  isType(...args: string[]): boolean {
    for (let i = 0; i < args.length; i++) {
      if (args[i].includes(':')) {
        const [type, subtype] = args[i].split(':');
        if (type === this.device.type && subtype === this.device.subtype) {
          return true;
        }
      } else {
        if (args[i] === this.device.type) {
          return true;
        }
      }
    }

    return false;
  }

  /**
   * Check if the detected browser is a mobile device
   */
  isMobile(): boolean {
    return this.isType(
      Constants.deviceType.MOBILE,
      Constants.deviceType.TABLET,
      Constants.deviceType.EREADER,
      Constants.deviceType.MEDIA,
      Constants.deviceType.WATCH,
      Constants.deviceType.CAMERA,
      `${Constants.deviceType.GAMING}:${Constants.deviceSubType.PORTABLE}`
    );
  }

  /**
   * Check if a browser was detected
   */
  isDetected(): boolean {
    return this.browser.isDetected() || this.os.isDetected() || this.engine.isDetected() || this.device.isDetected();
  }

  /**
   * Return the input string prefixed with 'a' or 'an' depending on the first letter of the string
   *
   * @internal
   */
  static a(str: string): string {
    return `${/^[aeiou]/i.test(str) ? 'an ' : 'a '}${str}`;
  }

  /**
   * Get a human readable string of the whole browser identification
   */
  toString(): string {
    const prefix = this.camouflage ? 'an unknown browser that imitates ' : '';
    const browser = this.browser.toString();
    const os = this.os.toString();
    const engine = this.engine.toString();
    let device = this.device.toString();

    if (!device && !os && this.device.type === 'television') {
      device = 'television';
    }

    if (!device && this.device.type === 'emulator') {
      device = 'emulator';
    }

    if (browser && os && device) {
      return `${prefix}${browser} on ${Main.a(device)} running ${os}`;
    }

    if (browser && !os && device) {
      return `${prefix}${browser} on ${Main.a(device)}`;
    }

    if (browser && os && !device) {
      return `${prefix}${browser} on ${os}`;
    }

    if (!browser && os && device) {
      return `${prefix}${Main.a(device)} running ${os}`;
    }

    if (browser && !os && !device) {
      return `${prefix}${browser}`;
    }

    if (!browser && !os && device) {
      return `${prefix}${Main.a(device)}`;
    }

    if (this.device.type === 'desktop' && os && engine && !device) {
      return `an unknown browser based on ${engine} running on ${os}`;
    }

    if (this.browser.stock && os && !device) {
      return os;
    }

    if (this.browser.stock && engine && !device) {
      return `an unknown browser based on ${engine}`;
    }

    if (this.device.type === 'bot') {
      return 'an unknown bot';
    }

    return 'an unknown browser';
  }

  /**
   * Get an object of all defined properties
   */
  toObject(): Record<string, unknown> {
    const properties: Array<'browser' | 'engine' | 'os' | 'device'> = ['browser', 'engine', 'os', 'device'];

    const result = properties.reduce((acc: Record<string, unknown>, value) => {
      const temp = this[value].toObject();
      if (Object.keys(temp).length) {
        acc[value] = temp;
      }
      return acc;
    }, {});

    if (this.camouflage) {
      result.camouflage = true;
    }

    return result;
  }
}

export = Main;
