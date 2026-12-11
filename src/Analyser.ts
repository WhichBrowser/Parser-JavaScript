import Main = require('./model/Main');
import Camouflage = require('./Analyser/Camouflage');
import Corrections = require('./Analyser/Corrections');
import Derive = require('./Analyser/Derive');
import Header = require('./Analyser/Header');
import { AnalyserOptions, AnalyserRootContext } from './Analyser/AnalyserContext';

/**
 * Class that parse the user-agent
 */
class Analyser {
  headers: Record<string, string>;
  options: AnalyserOptions;
  data?: Main;

  /**
   * Create a Analyser instance
   */
  constructor(headers: Record<string, string> = {}, options: AnalyserOptions = {}) {
    this.headers = headers;
    this.options = options;
  }

  /**
   * set data to data property
   */
  setData(data: Main): void {
    this.data = data;
  }

  /**
   * return data from data property
   */
  getData(): Main | undefined {
    return this.data;
  }

  /**
   * Analyse the provided headers or User-Agent string
   */
  analyse(): void {
    if (!this.data) {
      this.data = new Main();
    }
    /* `data` is optional across this instance's lifecycle (unset until setData()/the guard
     * above runs), but is guaranteed set from here on - TS can't see that through `this` once
     * it's passed whole to .call(), so it's asserted once here instead of at every call site. */
    const context = this as AnalyserRootContext;
    Header.analyseHeaders.call(context);
    Derive.deriveInformation.call(context);
    Corrections.applyCorrections.call(context);
    Camouflage.detectCamouflage.call(context);
    Derive.deriveDeviceSubType.call(context);
  }
}

export = Analyser;
