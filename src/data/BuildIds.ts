import Version = require('../model/Version');

type BuildEntry = string | Record<string, unknown>;

/**
 * BuildIds utility
 *
 * @internal
 */
class BuildIds {
  static ANDROID_BUILDS: Record<string, BuildEntry>;

  static identify(id: string): Version | undefined {
    const build = BuildIds.ANDROID_BUILDS[id];
    if (build) {
      if (typeof build === 'object') {
        return new Version(build);
      } else {
        return new Version({ value: build });
      }
    }
  }
}
BuildIds.ANDROID_BUILDS = (
  require('../../data/build-android') as { ANDROID_BUILDS: Record<string, BuildEntry> }
).ANDROID_BUILDS;

export = BuildIds;
