import NameVersion = require('./primitive/NameVersion');
import Constants = require('../constants');
import type BrowserType = require('../constants/browserType');
import Using = require('./Using');
import Family = require('./Family');
import Version = require('./Version');

interface BrowserProperties {
  name?: string | null;
  alias?: string | null;
  version?: Version | null;
  using?: Using | null;
  family?: Family | null;
  channel?: string | null;
  stock?: boolean;
  hidden?: boolean;
  mode?: string | null;
  type?: BrowserType | '';
}

/**
 * Represents a Browser
 *
 * @internal
 */
class Browser extends NameVersion {
  channel?: string | null;
  using?: Using | null;
  family?: Family | null;
  stock?: boolean;
  hidden?: boolean;
  mode?: string | null;
  type?: BrowserType | '';

  /**
   * constructor
   *
   * @internal
   */
  constructor(properties: BrowserProperties = {}) {
    super(Object.assign({}, { stock: true, hidden: false, mode: '', type: '' }, properties));
  }

  /**
   * Set the properties to the default values
   *
   * @internal
   */
  reset(properties: BrowserProperties | null = null): void {
    super.reset();

    this.channel = null;
    this.using = null;
    this.family = null;

    this.stock = true;
    this.hidden = false;
    this.mode = '';
    this.type = '';

    properties && this.set(properties);
  }

  /**
   * Get the name in a human readable format
   */
  getName(): string {
    const name = super.getName();
    return name ? `${name}${this.channel ? ` ${this.channel}` : ''}` : '';
  }

  /**
   * Is the browser from the specified family
   */
  isFamily(name: string): boolean {
    return this.getName() === name || (!!this.family && this.family.getName() === name);
  }

  /**
   * Is the browser using the specified webview
   */
  isUsing(name: string): boolean {
    return !!this.using && this.using.getName() === name;
  }

  /**
   * Get a combined name and version number in a human readable format
   */
  toString(): string {
    if (this.hidden) {
      return '';
    }
    const result = `${this.getName()} ${!!this.version && !this.version.hidden ? this.getVersion() : ''}`.trim();

    if (!result && this.using) {
      return this.using.toString();
    }

    return result;
  }

  /**
   * Get object with all defined properties
   *
   * @internal
   */
  toObject(): Record<string, unknown> {
    const result: Record<string, unknown> = {};

    if (this.name) {
      result.name = this.name;
    }

    if (this.alias) {
      result.alias = this.alias;
    }

    if (this.using) {
      result.using = this.using.toObject();
    }

    if (this.family) {
      result.family = this.family.toObject();
    }

    const versionObj = this.version ? this.version.toObject() : undefined;
    if (versionObj && (typeof versionObj === 'string' ? versionObj.length : Object.keys(versionObj).length)) {
      result.version = versionObj;
    }

    if (this.type && this.type !== Constants.browserType.UNKNOWN) {
      result.type = this.type;
    }

    return result;
  }
}

export = Browser;
