interface VersionEntry {
  value: string;
}

const Darwins = require('../../data/os-darwin') as {
  DARWIN: { OSX: Record<string, VersionEntry>; IOS: Record<string, VersionEntry> };
};

/**
 * Darwin utility
 *
 * @internal
 */
class Darwin {
  static OSK: Record<string, VersionEntry>;
  static IOS: Record<string, VersionEntry>;

  static getVersion(platform: string, version: string): VersionEntry | undefined {
    version = version.split('.').slice(0, 3).join('.');

    switch (platform) {
      case 'osx':
        return Darwin.OSK[version];
      case 'ios':
        return Darwin.IOS[version];
    }
  }
}
Darwin.OSK = Darwins.DARWIN.OSX;
Darwin.IOS = Darwins.DARWIN.IOS;

export = Darwin;
