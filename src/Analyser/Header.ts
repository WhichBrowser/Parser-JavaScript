import Constants = require('../constants');
import Version = require('../model/Version');
import Baidu = require('./Header/Baidu');
import BrowserId = require('./Header/BrowserId');
import ClientHints = require('./Header/ClientHints');
import OperaMini = require('./Header/OperaMini');
import Puffin = require('./Header/Puffin');
import UCBrowserNew = require('./Header/UCBrowserNew');
import UCBrowserOld = require('./Header/UCBrowserOld');
import Useragent = require('./Header/Useragent');
import Wap = require('./Header/Wap');
import { AnalyserRootContext } from './AnalyserContext';

class Header {
  static analyseHeaders(this: AnalyserRootContext): AnalyserRootContext {
    /* Analyse the main useragent header */
    let header;
    if ((header = Header.getHeader.call(this, 'User-Agent'))) {
      Header.analyseUserAgent.call(this, header);
    }

    /* Analyse secondary useragent headers */

    if ((header = Header.getHeader.call(this, 'X-Original-User-Agent'))) {
      Header.additionalUserAgent.call(this, header);
    }

    if ((header = Header.getHeader.call(this, 'X-Device-User-Agent'))) {
      Header.additionalUserAgent.call(this, header);
    }

    if ((header = Header.getHeader.call(this, 'Device-Stock-UA'))) {
      Header.additionalUserAgent.call(this, header);
    }

    if ((header = Header.getHeader.call(this, 'X-OperaMini-Phone-UA'))) {
      Header.additionalUserAgent.call(this, header);
    }

    if ((header = Header.getHeader.call(this, 'X-UCBrowser-Device-UA'))) {
      Header.additionalUserAgent.call(this, header);
    }

    /* Analyse browser specific headers */

    if ((header = Header.getHeader.call(this, 'X-OperaMini-Phone'))) {
      Header.analyseOperaMiniPhone.call(this, header);
    }

    if ((header = Header.getHeader.call(this, 'X-UCBrowser-Phone-UA'))) {
      Header.analyseOldUCUserAgent.call(this, header);
    }

    if ((header = Header.getHeader.call(this, 'X-UCBrowser-UA'))) {
      Header.analyseNewUCUserAgent.call(this, header);
    }

    if ((header = Header.getHeader.call(this, 'X-Puffin-UA'))) {
      Header.analysePuffinUserAgent.call(this, header);
    }

    if ((header = Header.getHeader.call(this, 'Baidu-FlyFlow'))) {
      Header.analyseBaiduHeader.call(this, header);
    }

    /* Analyse Android WebView browser ids */

    if ((header = Header.getHeader.call(this, 'X-Requested-With'))) {
      Header.analyseBrowserId.call(this, header);
    }

    /* Analyse WAP profile header */

    if ((header = Header.getHeader.call(this, 'X-Wap-Profile'))) {
      Header.analyseWapProfile.call(this, header);
    }

    /* The Windows 10/11 rule and the Client Hints describe the browser of a person, never a bot */

    if (this.data.device.type !== Constants.deviceType.BOT) {
      /* Windows NT 10.0 is Windows 10 or Windows 11, this runs before the Client Hints which can tell them apart */

      Header.analyseWindowsVersion.call(this);

      /* Analyse User-Agent Client Hints headers */

      const hints = Header.getClientHints.call(this);
      if (Object.keys(hints).length) {
        Header.analyseClientHints.call(this, hints);
      }
    }

    return this;
  }

  static analyseUserAgent(this: AnalyserRootContext, header: string): void {
    new Useragent(header, this.data, this.options);
  }

  static analyseBaiduHeader(this: AnalyserRootContext, header: string): void {
    new Baidu(header, this.data);
  }

  static analyseOperaMiniPhone(this: AnalyserRootContext, header: string): void {
    new OperaMini(header, this.data);
  }

  static analyseBrowserId(this: AnalyserRootContext, header: string): void {
    new BrowserId(header, this.data);
  }

  static analysePuffinUserAgent(this: AnalyserRootContext, header: string): void {
    new Puffin(header, this.data);
  }

  static analyseNewUCUserAgent(this: AnalyserRootContext, header: string): void {
    new UCBrowserNew(header, this.data);
  }

  static analyseOldUCUserAgent(this: AnalyserRootContext, header: string): void {
    new UCBrowserOld(header, this.data);
  }

  static analyseWapProfile(this: AnalyserRootContext, header: string): void {
    new Wap(header, this.data);
  }

  static analyseClientHints(this: AnalyserRootContext, hints: Record<string, string>): void {
    new ClientHints(hints, this.data, Header.getHeader.call(this, 'User-Agent'));
  }

  /**
   * The User-Agent reports Windows 11 as Windows NT 10.0, so the version is either 10 or 11.
   * Windows 11 came out in October 2021, when Chrome 94 and Firefox 93 were current: these
   * versions and later ones report Windows 10/11. Older versions report Windows 10, which is
   * a guess: they also run on Windows 11 when they were never updated, but most of them
   * run on the Windows 10 they were installed on.
   */
  static analyseWindowsVersion(this: AnalyserRootContext): void {
    const os = this.data.os;

    if (os.name !== 'Windows' || !os.version || os.version.value !== '10.0' || os.version.alias !== '10') {
      return;
    }

    let recent = false;
    let match;

    if (
      this.data.isEngine('Blink') &&
      (match = /Chrome\/([0-9]+)/u.exec(Header.getHeader.call(this, 'User-Agent') || ''))
    ) {
      recent = parseInt(match[1], 10) >= 94;
    }

    if (this.data.isEngine('Gecko') && this.data.engine.version) {
      recent = this.data.engine.version.is('>=', '93');
    }

    if (recent) {
      os.version = new Version({ value: '10.0', alias: '10/11' });
    }
  }

  static additionalUserAgent(this: AnalyserRootContext, ua: string): void {
    const Parser = require('../Parser');
    const extra = new Parser(ua);

    if (extra.device.type !== Constants.deviceType.DESKTOP) {
      if (extra.os.name) {
        this.data.os = extra.os;
      }

      if (extra.device.identified) {
        this.data.device = extra.device;
      }
    }
  }

  static getClientHints(this: AnalyserRootContext): Record<string, string> {
    const hints: Record<string, string> = {};

    for (const header of Object.keys(this.headers)) {
      const name = header.toLowerCase();
      const value = this.headers[header];

      if (name.startsWith('sec-ch-ua') && !(name in hints) && typeof value === 'string') {
        hints[name] = value.substring(0, 1024);
      }
    }

    return hints;
  }

  static getHeader(this: AnalyserRootContext, h: string): string | undefined {
    /* Find the header that matches */
    for (const header of Object.keys(this.headers)) {
      if (h.toLowerCase() === header.toLowerCase()) {
        /* And return the first 1024 bytes */
        return (this.headers[header] || '').substring(0, 1024);
      }
    }
  }
}

export = Header;
