interface VersionEntry {
  value: string;
}

const CFNetworks = require('../../data/os-cfnetwork') as {
  CFNetwork: { OSX: Record<string, VersionEntry>; IOS: Record<string, VersionEntry> };
};

/**
 * CFNetwork utility
 *
 * @internal
 */
class CFNetwork {
  static OSK: Record<string, VersionEntry>;
  static IOS: Record<string, VersionEntry>;

  static getVersion(platform: string, version: string): VersionEntry | undefined {
    switch (platform) {
      case 'osx':
        return CFNetwork.OSK[version];
      case 'ios':
        return CFNetwork.IOS[version];
    }
  }
}
CFNetwork.OSK = CFNetworks.CFNetwork.OSX;
CFNetwork.IOS = CFNetworks.CFNetwork.IOS;

export = CFNetwork;
