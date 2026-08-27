import NameVersion = require('./primitive/NameVersion');

/**
 * @internal
 */
class Family extends NameVersion {
  /**
   * Get an object with all defined properties
   *
   * @internal
   */
  toObject(): Record<string, unknown> | string {
    const result: Record<string, unknown> = {};
    if (this.name && !this.version) {
      return this.name;
    }

    if (this.name) {
      result.name = this.name;
    }

    if (this.version) {
      let version: unknown = this.version.toObject();
      if (typeof version === 'string' && !version.includes('.')) {
        version = Number(version);
      }
      result.version = version;
    }

    return result;
  }
}

export = Family;
