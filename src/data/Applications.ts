import Browser = require('../model/Browser');
import Version = require('../model/Version');

interface ApplicationEntry {
  name: string;
  id?: string;
  regexp: RegExp;
  hidden?: boolean;
  details?: number;
  type?: string;
  subtype?: string;
}

interface IdentifyResult {
  browser: {
    name: string;
    hidden: boolean;
    stock: boolean;
    channel: string;
    type: string;
    version: Version | null;
  };
  device: { type: string } | null;
}

/**
 * Applications utility
 *
 * @internal
 */
class Applications {
  static BOTS: ApplicationEntry[];
  static BOTS_REGEX: RegExp;
  static BROWSERS: Record<string, ApplicationEntry[]>;
  static BROWSERS_REGEX: RegExp;
  static OTHERS: Record<string, ApplicationEntry[]>;
  static OTHERS_REGEX: RegExp;

  /**
   * @param ua the User-Agent string
   */
  static identifyBrowser(ua = ''): IdentifyResult | undefined {
    if (ua.match(Applications.BROWSERS_REGEX)) {
      for (const type of Object.keys(Applications.BROWSERS)) {
        for (const item of Applications.BROWSERS[type]) {
          let match;
          if ((match = ua.match(item.regexp))) {
            return {
              browser: {
                name: item.name,
                hidden: item.hidden || false,
                stock: false,
                channel: '',
                type: type,
                version: match[1]
                  ? new Version({
                      value: match[1],
                      details: item.details || null,
                    })
                  : null,
              },
              device: typeof item.type !== 'undefined' ? { type: item.type } : null,
            };
          }
        }
      }
    }
  }

  /**
   * @param ua the User-Agent string
   */
  static identifyOther(ua = ''): IdentifyResult | undefined {
    if (ua.match(Applications.OTHERS_REGEX)) {
      for (const type of Object.keys(Applications.OTHERS)) {
        for (const item of Applications.OTHERS[type]) {
          let match;
          if ((match = ua.match(item.regexp))) {
            return {
              browser: {
                name: item.name,
                hidden: item.hidden || false,
                stock: false,
                channel: '',
                type: type,
                version: match[1]
                  ? new Version({
                      value: match[1],
                      details: item.details || null,
                    })
                  : null,
              },
              device: typeof item.type !== 'undefined' ? { type: item.type } : null,
            };
          }
        }
      }
    }
  }

  /**
   * @param ua the User-Agent string
   * @param result receives the bot's device subtype, if its entry has one
   */
  static identifyBot(ua = '', result: { subtype?: string } = {}): Browser | undefined {
    result.subtype = undefined;

    if (!ua) {
      return;
    }

    if (ua.match(Applications.BOTS_REGEX)) {
      for (const item of Applications.BOTS) {
        let match;
        if ((match = ua.match(item.regexp))) {
          result.subtype = item.subtype;

          return new Browser({
            name: item.name,
            stock: false,
            version: match[1]
              ? new Version({
                  value: match[1],
                  details: item.details || null,
                })
              : null,
          });
        }
      }
    }
  }
}

Applications.BOTS = require('./applications-bots').BOTS;
Applications.BOTS_REGEX = require('./regexes/applications-bots').BOTS_REGEX;

Applications.BROWSERS = require('./applications-browsers').BROWSERS;
Applications.BROWSERS_REGEX = require('./regexes/applications-browsers').BROWSERS_REGEX;

Applications.OTHERS = require('./applications-others').OTHERS;
Applications.OTHERS_REGEX = require('./regexes/applications-others').OTHERS_REGEX;

export = Applications;
