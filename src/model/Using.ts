import NameVersion = require('./primitive/NameVersion');

/**
 * @internal
 */
class Using extends NameVersion {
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
      result.version = this.version.toObject();
    }

    return result;
  }
}

export = Using;
