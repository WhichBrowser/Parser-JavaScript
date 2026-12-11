import Version = require('../../../model/Version');
import { AnalyserContext } from '../../AnalyserContext';

class Engine {
  static detectEngine(this: AnalyserContext, ua: string): AnalyserContext {
    Engine.detectWebkit.call(this, ua);
    Engine.detectKHTML.call(this, ua);
    Engine.detectGecko.call(this, ua);
    Engine.detectServo.call(this, ua);
    Engine.detectGoanna.call(this, ua);
    Engine.detectPresto.call(this, ua);
    Engine.detectTrident.call(this, ua);
    Engine.detectEdgeHTMLUseragent.call(this, ua);
    Engine.detectFlow.call(this, ua);
    return this;
  }

  /* WebKit */
  static detectWebkit(this: AnalyserContext, ua: string): void {
    let match;
    if ((match = /WebKit\/([0-9.]*)/iu.exec(ua))) {
      this.data.engine.name = 'Webkit';
      this.data.engine.version = new Version({ value: match[1] });
      if ((match = /(?:Chrome|Chromium)\/([0-9]*)/u.exec(ua))) {
        if (parseInt(match[1], 10) >= 27) {
          this.data.engine.reset({ name: 'Blink' });
        }
      }
    }
    if ((match = /Browser\/AppleWebKit\/?([0-9.]*)/iu.exec(ua))) {
      this.data.engine.name = 'Webkit';
      this.data.engine.version = new Version({ value: match[1] });
    }
    if (/AppleWebkit\(like Gecko\)/iu.test(ua)) {
      this.data.engine.name = 'Webkit';
    }
    if (/CoralWebkit/iu.test(ua)) {
      this.data.engine.version = null;
    }
  }

  /* KHTML */
  static detectKHTML(this: AnalyserContext, ua: string): void {
    let match;
    if ((match = /KHTML\/([0-9.]*)/u.exec(ua))) {
      this.data.engine.name = 'KHTML';
      this.data.engine.version = new Version({ value: match[1] });
    }
  }

  /* Gecko */
  static detectGecko(this: AnalyserContext, ua: string): void {
    let match;
    if (/Gecko/u.test(ua) && !/like Gecko/iu.test(ua)) {
      this.data.engine.name = 'Gecko';
      if ((match = /; rv:([^);]+)[);]/u.exec(ua))) {
        this.data.engine.version = new Version({ value: match[1], details: 3 });
      }
    }
  }

  /* Servo */
  static detectServo(this: AnalyserContext, ua: string): void {
    let match;
    if ((match = /Servo\/([0-9.]*)/u.exec(ua))) {
      this.data.engine.name = 'Servo';
      this.data.engine.version = new Version({ value: match[1] });
    }
  }

  /* Goanna */
  static detectGoanna(this: AnalyserContext, ua: string): void {
    let match;
    if (/Goanna/u.test(ua)) {
      this.data.engine.name = 'Goanna';
      if ((match = /Goanna\/([0-9]\.[0-9.]+)/u.exec(ua))) {
        this.data.engine.version = new Version({ value: match[1] });
      }
      if (/Goanna\/20[0-9]{6,6}/u.test(ua) && (match = /; rv:([^);]+)[);]/u.exec(ua))) {
        this.data.engine.version = new Version({ value: match[1] });
      }
    }
  }

  /* Presto */
  static detectPresto(this: AnalyserContext, ua: string): void {
    let match;
    if ((match = /Presto\/([0-9.]*)/u.exec(ua))) {
      this.data.engine.name = 'Presto';
      this.data.engine.version = new Version({ value: match[1] });
    }
  }

  /* Trident */
  static detectTrident(this: AnalyserContext, ua: string): void {
    let match;
    if ((match = /Trident\/([0-9.]*)/u.exec(ua))) {
      this.data.engine.name = 'Trident';
      this.data.engine.version = new Version({ value: match[1] });
      if (this.data.browser.version && this.data.browser.name && this.data.browser.name === 'Internet Explorer') {
        if (this.data.engine.version.toNumber() >= 7 && this.data.browser.version.toFloat() < 11) {
          this.data.browser.version = new Version({ value: '11.0' });
          this.data.browser.mode = 'compat';
        }
        if (this.data.engine.version.toNumber() === 6 && this.data.browser.version.toFloat() < 10) {
          this.data.browser.version = new Version({ value: '10.0' });
          this.data.browser.mode = 'compat';
        }
        if (this.data.engine.version.toNumber() === 5 && this.data.browser.version.toFloat() < 9) {
          this.data.browser.version = new Version({ value: '9.0' });
          this.data.browser.mode = 'compat';
        }
        if (this.data.engine.version.toNumber() === 4 && this.data.browser.version.toFloat() < 8) {
          this.data.browser.version = new Version({ value: '8.0' });
          this.data.browser.mode = 'compat';
        }
      }
      if (
        this.data.os.version &&
        this.data.os.name &&
        this.data.os.name === 'Windows Phone' &&
        this.data.browser.name &&
        this.data.browser.name === 'Mobile Internet Explorer'
      ) {
        if (this.data.engine.version.toNumber() === 7 && this.data.os.version.toFloat() < 8.1) {
          this.data.os.version = new Version({ value: '8.1', details: 2 });
        }
        if (this.data.engine.version.toNumber() === 5 && this.data.os.version.toFloat() < 7.5) {
          this.data.os.version = new Version({ value: '7.5', details: 2 });
        }
      }
    }
  }

  /* EdgeHTML */
  static detectEdgeHTMLUseragent(this: AnalyserContext, ua: string): void {
    let match;
    if ((match = /Edge\/([0-9.]*)/u.exec(ua))) {
      this.data.engine.name = 'EdgeHTML';
      this.data.engine.version = new Version({ value: match[1], hidden: true });
    }
  }

  /* Flow */
  static detectFlow(this: AnalyserContext, ua: string): void {
    let match;
    if ((match = /EkiohFlow\/([0-9.]*)/u.exec(ua))) {
      this.data.engine.name = 'EkiohFlow';
      this.data.engine.version = new Version({ value: match[1] });
    }
  }
}

export = Engine;
