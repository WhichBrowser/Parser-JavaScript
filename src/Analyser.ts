import Main = require('./model/Main');
import Camouflage = require('./Analyser/Camouflage');
import Corrections = require('./Analyser/Corrections');
import Derive = require('./Analyser/Derive');
import Header = require('./Analyser/Header');
import { AnalyserOptions } from './Analyser/AnalyserContext';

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
    Header.analyseHeaders.call(this);
    Derive.deriveInformation.call(this);
    Corrections.applyCorrections.call(this);
    Camouflage.detectCamouflage.call(this);
    Derive.deriveDeviceSubType.call(this);
  }
}

export = Analyser;
