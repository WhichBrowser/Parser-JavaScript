import Constants = require('../constants');

const {
  MANUFACTURERS: { TELEVISION, GENERIC },
} = require('../../data/manufacturer-names') as {
  MANUFACTURERS: { TELEVISION: Record<string, string>; GENERIC: Record<string, string> };
};

/**
 * Manufacturers utility
 *
 * @internal
 */
class Manufacturers {
  static TELEVISION: Record<string, string>;
  static GENERIC: Record<string, string>;

  static identify(type: string, name: string): string {
    name = name.trim().replace(/^CUS:/u, '');

    if (type === Constants.deviceType.TELEVISION) {
      if (Manufacturers.TELEVISION[name]) {
        return Manufacturers.TELEVISION[name];
      }
    }
    if (Manufacturers.GENERIC[name]) {
      return Manufacturers.GENERIC[name];
    }

    return name;
  }
}

Manufacturers.TELEVISION = TELEVISION;
Manufacturers.GENERIC = GENERIC;

export = Manufacturers;
