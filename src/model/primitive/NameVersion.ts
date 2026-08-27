import Base = require('./Base');
import Version = require('../Version');

interface IdentifyVersionDefaults {
  value?: string | number;
  hidden?: boolean;
  nickname?: string;
  alias?: string;
  details?: number | null;
  builds?: boolean;
  type?: 'underscore' | 'legacy';
}

/**
 * Class representing a NameVersion.
 * @extends Base
 */
class NameVersion extends Base {
  name?: string | null;
  alias?: string | null;
  version?: Version | null;

  /**
   * Set the properties to the default values
   *
   * @internal
   */
  reset(properties: Record<string, unknown> | null = null): void {
    this.name = null;
    this.alias = null;
    this.version = null;
    properties && this.set(properties);
  }

  /**
   * Identify the version based on a pattern
   *
   * @param   pattern   The regular expression that defines the group that matches the version string
   * @param   subject   The string the regular expression is matched with
   * @param   defaults  An optional array of properties to set together with the value
   */
  identifyVersion(pattern: RegExp, subject: string, defaults: IdentifyVersionDefaults = {}): void {
    let match;
    let version: string;
    if ((match = pattern.exec(subject)) !== null) {
      version = match[1];

      if (defaults.type) {
        switch (defaults.type) {
          case 'underscore':
            version = version.replace(/_/g, '.');
            break;
          case 'legacy':
            version = version.replace(/([0-9])([0-9])/, '$1.$2');
            break;
        }
      }

      this.version = new Version(Object.assign({}, defaults, { value: version }));
    }
  }

  /**
   * Get the name in a human readable format
   */
  getName(): string {
    return this.alias || this.name || '';
  }

  /**
   * Get the version in a human readable format
   */
  getVersion(): string {
    return this.version ? this.version.toString() : '';
  }

  /**
   * Is a name detected?
   */
  isDetected(): boolean {
    return !!this.name;
  }

  /**
   * Get the name and version in a human readable format
   */
  toString(): string {
    return `${this.getName()} ${this.version && !this.version.hidden ? this.getVersion() : ''}`.trim();
  }
}

export = NameVersion;
