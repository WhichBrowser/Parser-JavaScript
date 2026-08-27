const chromeVersions = require('../../data/browsers-chrome.js') as {
  DESKTOP: Record<string, string>;
  MOBILE: Record<string, string>;
};

/**
 * Chrome utility
 *
 * @internal
 */
class Chrome {
  static DESKTOP: Record<string, string>;
  static MOBILE: Record<string, string>;

  static getChannel(platform: string, version: string): string | undefined {
    version = version.split('.').slice(0, 3).join('.');

    switch (platform) {
      case 'desktop':
        return Chrome.DESKTOP[version];
      case 'mobile':
        return Chrome.MOBILE[version];
    }

    // return 'canary';
  }
}
Chrome.DESKTOP = chromeVersions.DESKTOP;
Chrome.MOBILE = chromeVersions.MOBILE;

export = Chrome;
