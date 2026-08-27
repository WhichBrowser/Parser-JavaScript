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

    let versionObj;
    if (this.version && Object.keys((versionObj = this.version.toObject()) as any).length) {
      result.version = versionObj;
    }

    return result;
  }
}

export = Engine;
