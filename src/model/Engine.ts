import NameVersion = require('./primitive/NameVersion');

/**
 * @internal
 */
class Engine extends NameVersion {
  /**
   * Get an object with all defined properties
   *
   * @internal
   */
  toObject(): Record<string, unknown> {
    const result: Record<string, unknown> = {};

    if (this.name) {
      result.name = this.name;
    }

    const versionObj = this.version ? this.version.toObject() : undefined;
    if (versionObj && (typeof versionObj === 'string' ? versionObj.length : Object.keys(versionObj).length)) {
      result.version = versionObj;
    }

    return result;
  }
}

export = Engine;
