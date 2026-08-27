import Constants = require('../constants');
import Baidu = require('./Header/Baidu');
import BrowserId = require('./Header/BrowserId');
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
