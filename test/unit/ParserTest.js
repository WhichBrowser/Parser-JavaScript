const { describe, it } = (exports.lab = require('@hapi/lab').script());
const expect = require('@hapi/code').expect;
const Parser = require('../../src/Parser');

describe('Parser Class', () => {
  describe('Creating Parse with string', () => {
    it('should work', () => {
      const parser = new Parser('Mozilla/4.0 (compatible; MSIE 6.0; Windows NT 5.0; InfoPath.1)');

      expect(parser).to.be.instanceOf(Parser);

      expect(parser.isBrowser('Internet Explorer', '=', '6.0')).to.be.true();
    });
  });

  describe('Creating Parse with headers object', () => {
    it('should work', () => {
      const parser = new Parser({ 'User-Agent': 'Mozilla/4.0 (compatible; MSIE 6.0; Windows NT 5.0; InfoPath.1)' });

      expect(parser).to.be.instanceOf(Parser);

      expect(parser.isBrowser('Internet Explorer', '=', '6.0')).to.be.true();
    });
  });

  describe('Creating Parse with a useragent made to cause excessive backtracking', () => {
    const blanks = ' '.repeat(300);
    const useragents = {
      FOMA: `(FOMA ${'$'.repeat(30)}`,
      'Windows Phone desktop mode': `Windows NT 6.2; Touch; WPDesktop;${blanks};${blanks};${blanks};x) like Gecko`,
      Tizen: `Tizen ${blanks}${blanks}x; ${blanks}x;)`,
      HbbTV: `${'HbbTV/1.1 ('.repeat(20)};${blanks};${blanks}x`,
      SmartTV: `${' SmartTV/1.0 ('.repeat(20)}${blanks};${blanks}x`,
      Hybridcast: `${'Hybridcast/1.0 ('.repeat(20)};${blanks};${blanks}x`,
      DTVNetBrowser: `${'DTVNetBrowser/1.0 ('.repeat(20)}${blanks};${blanks}x`,
    };

    Object.keys(useragents).forEach((name) => {
      it(`should be fast for ${name}`, () => {
        const start = Date.now();
        const parser = new Parser({ 'User-Agent': useragents[name] });

        expect(parser).to.be.instanceOf(Parser);
        expect(Date.now() - start).to.be.below(1000);
      });
    });
  });

  describe('Creating Parse with options', () => {
    it('should work', () => {
      const parser = new Parser({
        headers: { 'User-Agent': 'Mozilla/4.0 (compatible; MSIE 6.0; Windows NT 5.0; InfoPath.1)' },
      });

      expect(parser).to.be.instanceOf(Parser);

      expect(parser.isBrowser('Internet Explorer', '=', '6.0')).to.be.true();
    });
  });

  describe('Creating Parse without arguments', () => {
    it('an calling analyse should work', () => {
      const parser = new Parser();
      parser.analyse('Mozilla/4.0 (compatible; MSIE 6.0; Windows NT 5.0; InfoPath.1)');

      expect(parser).to.be.instanceOf(Parser);

      expect(parser.isBrowser('Internet Explorer', '=', '6.0')).to.be.true();
    });
  });
});
