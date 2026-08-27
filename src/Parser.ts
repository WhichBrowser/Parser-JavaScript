import Main = require('./model/Main');
import Analyser = require('./Analyser');
import Cache = require('./Cache');
import { AnalyserOptions } from './Analyser/AnalyserContext';

interface HeadersWithOptions extends Record<string, unknown> {
  headers: Record<string, string> | null;
}

type ParserInput = string | Record<string, string> | HeadersWithOptions;

function hasNestedHeaders(input: Record<string, unknown>): input is HeadersWithOptions {
  return typeof input.headers === 'object' && input.headers !== null;
}

/**
 * Class that parse the user-agent
 */
class Parser extends Main {
  static SIMPLE_CACHE = 'simple';

  cached?: boolean;

  /**
   * Create a new object that contains all the detected information
   *
   * @param  headers   Optional, an object with all of the headers or a string with just the User-Agent header
   * @param  options   Optional, an object with configuration options
   */
  constructor(headers: ParserInput | null = null, options: AnalyserOptions = {}) {
    super();

    if (headers) {
      this.analyse(headers, options);
    }
  }

  /**
   * Analyse the provided headers or User-Agent string
   */
  analyse(headers: ParserInput, options: AnalyserOptions = {}): void {
    let o = options;
    let h: Record<string, string>;
    if (typeof headers === 'string') {
      h = { 'User-Agent': headers };
    } else if (hasNestedHeaders(headers)) {
      h = headers.headers || {};

      headers.headers = null;
      o = Object.assign({}, headers, options);
    } else {
      h = headers;
    }
    const data = Cache.analyseWithCache(h, o, this);
    if (data) {
      if (typeof data === 'object') {
        Object.assign(this, data);
        this.cached = true;
      }
      return;
    }

    const analyser = new Analyser(h, o);
    analyser.setData(this);
    analyser.analyse();
  }
}

export = Parser;
