import NameVersion = require('./primitive/NameVersion');
import Family = require('./Family');
import Version = require('./Version');

/** The processor architectures of an operating system */
type Architecture = 'x86' | 'x86_64' | 'arm' | 'arm64';

interface OsProperties {
  name?: string | null;
  alias?: string | null;
  version?: Version | null;
  family?: Family | null;
  edition?: string | null;
  hidden?: boolean;
  build?: string | null;
  architecture?: Architecture | null;
}

/**
 * Class that represents an OS
 *
 * @internal
 */
class Os extends NameVersion {
  family?: Family | null;
  edition?: string | null;
  hidden?: boolean;
  build?: string | null;
  /** The processor architecture. Only set from the User-Agent Client Hints */
  architecture?: Architecture | null;

  /**
   * constructor
   *
   * @internal
   */
  constructor(properties: OsProperties = {}) {
    super(Object.assign({}, { hidden: false }, properties));
  }

  /**
   * Set the properties to the default values
   *
   * @internal
   */
  reset(properties: OsProperties | null = null): void {
    super.reset();
    this.family = null;
    this.edition = null;
    this.architecture = null;
    this.hidden = false;
    if (properties) {
      this.set(properties);
    }
  }

  /**
   * Return the name of the operating system family
   */
  getFamily(): string {
    if (this.family) {
      return this.family.getName();
    }
    return this.getName();
  }

  /**
   * Is the operating from the specified family
   */
  isFamily(name: string): boolean {
    if (this.getName() === name) {
      return true;
    }
    if (this.family) {
      if (this.family.getName() === name) {
        return true;
      }
    }
    return false;
  }

  /**
   * Get the name and version in a human readable format
   */
  toString(): string {
    if (this.hidden) {
      return '';
    }

    return `${this.getName()}${this.version && !this.version.hidden ? ` ${this.getVersion()}` : ''}${
      this.edition ? ` ${this.edition}` : ''
    }`.trim();
  }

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
    if (this.family) {
      result.family = this.family.toObject();
    }
    if (this.alias) {
      result.alias = this.alias;
    }
    if (this.edition) {
      result.edition = this.edition;
    }
    const versionObj = this.version ? this.version.toObject() : undefined;
    if (versionObj && (typeof versionObj === 'string' ? versionObj.length : Object.keys(versionObj).length)) {
      result.version = versionObj;
    }
    if (this.architecture) {
      result.architecture = this.architecture;
    }
    return result;
  }
}

export = Os;
