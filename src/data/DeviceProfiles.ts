type ProfileEntry = [string | null, string | null, string | null, string?];

/**
 * DeviceProfiles utility
 *
 * @internal
 */
class DeviceProfiles {
  static PROFILES: Record<string, ProfileEntry>;

  static identify(url: string): ProfileEntry | false {
    return DeviceProfiles.PROFILES[url] || false;
  }
}
DeviceProfiles.PROFILES = require('../../data/profiles').PROFILES;

export = DeviceProfiles;
