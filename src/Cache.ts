import Analyser = require('./Analyser');
import Crypto = require('crypto');
import Main = require('./model/Main');
import type ParserType = require('./Parser');
import { AnalyserOptions } from './Analyser/AnalyserContext';

interface CachedData {
  browser: Main['browser'];
  engine: Main['engine'];
  os: Main['os'];
  device: Main['device'];
  camouflage: Main['camouflage'];
  features: Main['features'];
}

const simpleCache = new Map<string, { data: CachedData; expires: number }>();
let cacheCleanerInterval: NodeJS.Timeout | null;
let actualCacheCheckInterval: number | null;

/**
 * Class that enable caching of results
 */
class Cache {
  /**
   * Analyse the provided headers or User-Agent string
   *
   * @return  Returns true if the cache is active but no match found, return the match if found
   */
  static analyseWithCache(
    headers: Record<string, string>,
    options: AnalyserOptions,
    that: Main
  ): boolean | CachedData {
    if (options.cache) {
      const Parser: typeof ParserType = require('./Parser');
      options.cacheExpires =
        typeof options.cacheExpires !== 'undefined' && options.cacheExpires <= 0
          ? Number.MAX_SAFE_INTEGER
          : options.cacheExpires || 900;
      options.cacheCheckInterval = Math.max(
        options.cacheCheckInterval || parseInt(String(options.cacheExpires / 5), 10),
        1
      );
      switch (options.cache) {
        case Parser.SIMPLE_CACHE: {
          /* Should set the clearCache interval only if cacheExpires is > 0 and it hasn't yet initializated
           or the cacheCheckInterval has changed */
          if (
            (!cacheCleanerInterval || actualCacheCheckInterval !== options.cacheCheckInterval) &&
            options.cacheExpires
          ) {
            if (cacheCleanerInterval) {
              clearInterval(cacheCleanerInterval);
            }
            cacheCleanerInterval = setInterval(Cache.clearCache, options.cacheCheckInterval * 1000);
            /* A referenced timer keeps the Node.js process alive forever once the cache is used.
             * unref() is missing where setInterval returns a plain number (browser bundles). */
            if (typeof cacheCleanerInterval.unref === 'function') {
              cacheCleanerInterval.unref();
            }
          }
          actualCacheCheckInterval = options.cacheCheckInterval;
          const cacheKey = Crypto.createHash('sha256').update(JSON.stringify(headers)).digest('hex');
          if (simpleCache.has(cacheKey)) {
            const hit = simpleCache.get(cacheKey);
            if (hit) {
              hit.expires = Cache.getExpirationTime(options);
              return hit.data;
            }
          } else {
            const analyser = new Analyser(headers, options);
            analyser.setData(that);
            analyser.analyse();
            simpleCache.set(cacheKey, {
              data: {
                browser: that.browser,
                engine: that.engine,
                os: that.os,
                device: that.device,
                camouflage: that.camouflage,
                features: that.features,
              },
              expires: Cache.getExpirationTime(options),
            });
          }
        }
      }
      return true;
    }
    return false;
  }

  /**
   * Check if data in cache is expired
   */
  static clearCache(): void {
    simpleCache.forEach((v, k) => {
      if (v.expires < +new Date()) {
        simpleCache.delete(k);
      }
    });
  }

  /**
   * Compute the expiration time
   */
  static getExpirationTime(options: AnalyserOptions): number {
    /* only ever called from analyseWithCache(), after it has already normalized cacheExpires */
    return options.cacheExpires === Number.MAX_SAFE_INTEGER
      ? Number.MAX_SAFE_INTEGER
      : +new Date() + options.cacheExpires! * 1000;
  }

  /**
   * Reset the class state. Used only for test purpose
   */
  static resetClassState(): void {
    simpleCache.clear();
    if (cacheCleanerInterval) {
      clearInterval(cacheCleanerInterval);
    }
    cacheCleanerInterval = null;
    actualCacheCheckInterval = null;
  }
}

export = Cache;
