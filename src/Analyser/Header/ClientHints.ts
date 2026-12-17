import Constants = require('../../constants');
import DeviceModels = require('../../data/DeviceModels');
import Main = require('../../model/Main');
import type Os = require('../../model/Os');
import Using = require('../../model/Using');
import Version = require('../../model/Version');
import StructuredField = require('./ClientHints/StructuredField');

type Architecture = NonNullable<Os['architecture']>;

interface BrandDefinition {
  name?: string;
  using?: string;
  details?: number;
  rename?: boolean;
}

/**
 * Brands that identify a browser, most specific first. When a list carries several
 * of them, the first one in this table wins, whatever their order in the header,
 * which Chromium shuffles. Browser and app brands come before the brands of the
 * runtimes they embed, so an app that also sends "Microsoft Edge WebView2" or
 * "Android WebView" keeps its own name. "Chromium" and the GREASE brands are not
 * listed, so they never match.
 *
 * - name:     the browser name, the same one the User-Agent analysis uses
 * - using:    the name of the embedded runtime, the browser itself stays unknown
 * - details:  the number of version parts the browser shows
 * - rename:   whether the brand may replace the browser name the User-Agent gave
 */
const BRANDS: Record<string, BrandDefinition> = {
  'Opera GX': { name: 'Opera GX', details: 2, rename: true },
  Brave: { name: 'Brave', rename: true },
  Opera: { name: 'Opera', details: 2, rename: true },
  'Samsung Browser': { name: 'Samsung Internet', rename: true },
  'Samsung Internet': { name: 'Samsung Internet', rename: true },
  YaBrowser: { name: 'Yandex Browser', details: 2, rename: true },
  Yandex: { name: 'Yandex Browser', details: 2, rename: true },
  Whale: { name: 'Whale Browser', rename: true },
  Vivaldi: { name: 'Vivaldi', details: 2, rename: true },
  DuckDuckGo: { name: 'DuckDuckGo', rename: true },
  'Microsoft Edge WebView2': { using: 'Edge WebView2' },
  'Android WebView': { using: 'Chromium WebView' },
  'Microsoft Edge': { name: 'Edge', details: 1, rename: false },
  'Google Chrome': { name: 'Chrome', details: 1, rename: false },
};

/**
 * Browser names the User-Agent gives to any Chromium based browser that does not
 * identify itself, which a more specific brand may replace. Embedders of WebView2,
 * such as DuckDuckGo on Windows, send the Edge User-Agent.
 */
const GENERIC = ['Chrome', 'Chromium', 'Edge'];

/**
 * Sec-CH-UA-Platform values and the operating system name the User-Agent analysis uses.
 * These are all the values MDN documents except "Unknown", which matches no operating
 * system. Chrome on iOS runs on WebKit, so its hints never reach this analyser.
 */
const PLATFORMS: Record<string, string> = {
  Android: 'Android',
  'Chrome OS': 'Chrome OS',
  'Chromium OS': 'Chrome OS',
  iOS: 'iOS',
  Linux: 'Linux',
  macOS: 'OS X',
  Windows: 'Windows',
};

/**
 * Android ABIs, which Sec-CH-UA-Arch can list instead of an architecture, most preferred
 * first, such as "[arm64-v8a, armeabi-v7a, armeabi]"
 */
const ABIS: Record<string, Architecture> = {
  'arm64-v8a': 'arm64',
  'armeabi-v7a': 'arm',
  armeabi: 'arm',
  x86_64: 'x86_64',
  x86: 'x86',
};

/**
 * Sec-CH-UA-Form-Factors values and their device type, most specific first: a
 * list can carry several, such as "Desktop", "XR" for Galaxy XR.
 */
const FORM_FACTORS: Array<[string, string]> = [
  ['XR', Constants.deviceType.HEADSET],
  ['EInk', Constants.deviceType.EREADER],
  ['Watch', Constants.deviceType.WATCH],
  ['Automotive', Constants.deviceType.CAR],
  ['Tablet', Constants.deviceType.TABLET],
  ['Mobile', Constants.deviceType.MOBILE],
  ['Desktop', Constants.deviceType.DESKTOP],
];

const VERSION = /^[0-9]+(\.[0-9]+)*$/;

const major = (version: string | undefined | null): string => ('' + (version ?? '')).split('.')[0];

/**
 * Refines the result of the User-Agent analysis with the User-Agent Client Hints
 * headers (Sec-CH-UA and friends) that Chromium based browsers send.
 *
 * The hints only refine a result the User-Agent already identified as Chromium:
 * they never turn another engine into Chromium, and they never override a value
 * the User-Agent states unless that value is one Chromium freezes in its reduced
 * User-Agent (the Chrome version, Android 10, macOS 10.15.7, Windows NT 10.0).
 *
 * Sec-CH-UA-Mobile is not read: it states a preference for a mobile experience,
 * which a desktop browser can also send, not what the device is.
 *
 * @internal
 */
class ClientHints {
  data: Main;
  hints: Record<string, string>;
  useragent: string;
  platform: string | null;

  constructor(hints: Record<string, string>, data: Main, useragent = '') {
    this.data = data;
    this.hints = hints;
    this.useragent = useragent || '';
    this.platform = StructuredField.parseString(hints['sec-ch-ua-platform']);

    if (this.data.engine.name !== 'Blink') {
      return;
    }

    this.detectBrowser();
    this.detectOperatingSystem();
    this.detectArchitecture();
    this.detectModel();
    this.detectFormFactor();
  }

  /* Browser name and version, from Sec-CH-UA and Sec-CH-UA-Full-Version-List */

  detectBrowser(): void {
    const brands = ClientHints.parseBrands(this.hints['sec-ch-ua']);
    const fullVersions = ClientHints.parseBrands(this.hints['sec-ch-ua-full-version-list']);

    const best = Object.keys(BRANDS).find((brand) => brands.has(brand) || fullVersions.has(brand));

    if (best === undefined) {
      return;
    }

    const definition = BRANDS[best];
    const fullVersion = fullVersions.get(best) || this.getFullVersion(brands.get(best) || '');
    const version = fullVersion || brands.get(best) || null;

    if (definition.using) {
      this.applyUsing(definition.using, version);
      return;
    }

    this.applyBrowser(definition, version, !!fullVersion);
  }

  /**
   * Sec-CH-UA-Full-Version is the deprecated hint that Sec-CH-UA-Full-Version-List replaces.
   * It carries the full version of the browser, so it only counts when it belongs to the
   * same release as the brand version.
   */
  getFullVersion(brandVersion: string): string | null {
    const version = StructuredField.parseString(this.hints['sec-ch-ua-full-version']);

    if (version === null || !VERSION.test(version) || brandVersion === '') {
      return null;
    }

    if (major(version) !== major(brandVersion)) {
      return null;
    }

    return version;
  }

  applyUsing(name: string, version: string | null): void {
    const browser = this.data.browser;

    if (browser.using) {
      return;
    }

    if (!browser.name || !GENERIC.includes(browser.name)) {
      return;
    }

    browser.reset();
    browser.using = new Using({ name, version: version ? new Version({ value: major(version) }) : null });
    browser.type = Constants.browserType.UNKNOWN;
  }

  applyBrowser(definition: BrandDefinition, version: string | null, isFullVersion: boolean): void {
    const browser = this.data.browser;
    const current = browser.name;
    const name = definition.name || '';

    if (browser.using || !current) {
      return;
    }

    /* The User-Agent already names this browser, or a variant of it such as Opera Mobile */

    if (current.startsWith(name)) {
      if (isFullVersion) {
        this.refineVersion(version);
      }

      return;
    }

    /* A more specific variant of the browser the User-Agent names, such as Opera GX for Opera */

    const isVariant = name.startsWith(current);

    if (!definition.rename || (!GENERIC.includes(current) && !isVariant)) {
      return;
    }

    /* A variant shares the version of the browser it is based on, which the User-Agent gives in more detail than Sec-CH-UA */

    if (isVariant && !isFullVersion && version !== null && browser.version && browser.version.value) {
      if (major(version) === major(browser.version.value)) {
        version = browser.version.value;
      }
    }

    /* The browser keeps the Chrome family the User-Agent gives, like the Chromium browsers the User-Agent names */

    const family = browser.family;

    browser.reset({
      name,
      family,
      type: Constants.browserType.BROWSER,
      stock: false,
      channel: '',
      version: version !== null ? new Version({ value: version, details: definition.details ?? null }) : null,
    });
  }

  /**
   * Replace a version from the User-Agent with the full version of the same release.
   * Chromium reduces its version to MAJOR.0.0.0.
   */
  refineVersion(version: string | null): void {
    const current = this.data.browser.version;

    if (version === null || !current || major(version) !== major(current.value)) {
      return;
    }

    current.value = version;
  }

  /**
   * Return the brands of a Sec-CH-UA list as brand => version
   */
  static parseBrands(header: string | undefined): Map<string, string> {
    const result = new Map<string, string>();

    if (header === undefined) {
      return result;
    }

    for (const item of StructuredField.parseList(header)) {
      if (!result.has(item.value)) {
        const version = typeof item.params.v === 'string' ? item.params.v : '';
        result.set(item.value, VERSION.test(version) ? version : '');
      }
    }

    return result;
  }

  /**
   * Whether Sec-CH-UA-Platform names the operating system the User-Agent analysis found,
   * and, when a platform is given, whether it is that platform
   */
  platformMatches(platform?: string): boolean {
    if (this.platform === null || !Object.prototype.hasOwnProperty.call(PLATFORMS, this.platform)) {
      return false;
    }

    if (platform !== undefined && this.platform !== platform) {
      return false;
    }

    return this.data.os.name === PLATFORMS[this.platform];
  }

  /* Operating system version, from Sec-CH-UA-Platform and Sec-CH-UA-Platform-Version */

  detectOperatingSystem(): void {
    const version = StructuredField.parseString(this.hints['sec-ch-ua-platform-version']);

    if (!this.platformMatches() || version === null || !VERSION.test(version)) {
      return;
    }

    const os = this.data.os;

    /*
     * Windows reports the Windows.Foundation.UniversalApiContract version: 13 and up is
     * Windows 11, 1 to 10 is Windows 10. 0 is Windows 7, 8 or 8.1, which a browser that
     * sends Windows NT 10.0 does not identify, so it keeps the Windows 10 the User-Agent gives.
     */

    if (this.platform === 'Windows' && os.version && os.version.value === '10.0') {
      os.version = new Version({ value: '10.0', alias: parseInt(major(version), 10) >= 13 ? '11' : '10' });
    }

    /* Chromium freezes macOS at 10.15.7 */

    if (this.platform === 'macOS' && os.version && os.version.value === '10.15.7') {
      os.version = new Version({ value: version, details: 2 });
    }

    /* Chromium freezes Android at 10 in the reduced User-Agent, together with the model K */

    if (this.platform === 'Android' && /Android 10; K\)/u.test(this.useragent)) {
      os.version = new Version({ value: version.replace(/(\.0)+$/, '') });
    }
  }

  /**
   * Processor architecture of the operating system, from Sec-CH-UA-Arch, Sec-CH-UA-Bitness
   * and Sec-CH-UA-WoW64. Chromium freezes the User-Agent at Win64; x64 on every Windows
   * computer, so the architecture is only set from the hints, and only when the platform
   * hint names the same operating system as the User-Agent. A 32-bit browser on 64-bit
   * Windows reports WoW64, and the operating system is then x86_64, whatever the bitness.
   */
  detectArchitecture(): void {
    if (!this.platformMatches()) {
      return;
    }

    const arch = (StructuredField.parseString(this.hints['sec-ch-ua-arch']) || '').trim().toLowerCase();
    const bitness = StructuredField.parseString(this.hints['sec-ch-ua-bitness']);
    const wow64 = StructuredField.parseBoolean(this.hints['sec-ch-ua-wow64']);

    /* A list of Android ABIs names the architecture with its first, preferred, entry */

    const abiList = /^\[([^,\]]*)/.exec(arch);

    if (abiList) {
      const abi = abiList[1].trim();

      if (Object.prototype.hasOwnProperty.call(ABIS, abi)) {
        this.data.os.architecture = ABIS[abi];
      }

      return;
    }

    if (arch !== 'x86' && arch !== 'arm') {
      return;
    }

    let architecture: Architecture | null = null;

    if (arch === 'x86' && wow64 === true) {
      architecture = 'x86_64';
    } else if (bitness === '64') {
      architecture = arch === 'x86' ? 'x86_64' : 'arm64';
    } else if (bitness === '32') {
      architecture = arch;
    }

    if (architecture !== null) {
      this.data.os.architecture = architecture;
    }
  }

  /**
   * Device model, from Sec-CH-UA-Model. Chromium replaces the Android model with K in its reduced User-Agent, and sends it
   * in Sec-CH-UA-Model. The model goes through the device database, like a model in
   * the User-Agent, and is shown as it is if the database does not know it.
   */
  detectModel(): void {
    let model = StructuredField.parseString(this.hints['sec-ch-ua-model']);

    if (!this.platformMatches('Android') || model === null || model.trim() === '') {
      return;
    }

    if (this.data.device.model) {
      return;
    }

    model = model.trim();

    this.data.device.model = model;
    this.data.device.identified |= Constants.id.PATTERN;

    const device = DeviceModels.identify('android', model);

    if (device.identified) {
      device.identified |= this.data.device.identified;
      this.data.device = device;
    }
  }

  /**
   * Device type, from Sec-CH-UA-Form-Factors. Chromium sends the same desktop-class
   * User-Agent for desktops, large tablets, Samsung DeX and headsets, so the form factor
   * replaces a desktop or missing type, and keeps the manufacturer and model. A type the
   * User-Agent states otherwise stays.
   */
  detectFormFactor(): void {
    const values = StructuredField.parseList(this.hints['sec-ch-ua-form-factors']).map((item) => item.value);
    const match = FORM_FACTORS.find(([formFactor]) => values.includes(formFactor));

    if (!match) {
      return;
    }

    const type = match[1];
    const current = this.data.device.type;

    if (current === type) {
      return;
    }

    if (current && current !== Constants.deviceType.DESKTOP) {
      return;
    }

    /* Samsung Internet guesses Samsung DeX from its desktop-class User-Agent, which another form factor rules out */

    if (this.data.device.manufacturer === 'Samsung' && this.data.device.model === 'DeX') {
      this.data.device.reset();
    }

    this.data.device.type = type;
  }
}

export = ClientHints;
