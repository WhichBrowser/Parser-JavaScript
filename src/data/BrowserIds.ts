/**
 * BrowserIds utility
 *
 * @internal
 */
class BrowserIds {
  static ANDROID_BROWSERS: Record<string, string>;

  static identify(model: string): string | undefined {
    return BrowserIds.ANDROID_BROWSERS[model];
  }
}
BrowserIds.ANDROID_BROWSERS = (
  require('../../data/id-android') as { ANDROID_BROWSERS: Record<string, string> }
).ANDROID_BROWSERS;

export = BrowserIds;
