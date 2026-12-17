const { describe, it } = (exports.lab = require('@hapi/lab').script());
const expect = require('@hapi/code').expect;
const Parser = require('../../src/Parser');
const Main = require('../../src/model/Main');
const ClientHints = require('../../src/Analyser/Header/ClientHints');
const StructuredField = require('../../src/Analyser/Header/ClientHints/StructuredField');

describe('Client Hints', () => {
  describe('StructuredField', () => {
    it('parses a list of brands', () => {
      expect(StructuredField.parseList('"Not)A;Brand";v="8", "Chromium";v="138", "Brave";v="138"')).to.equal([
        { value: 'Not)A;Brand', params: { v: '8' } },
        { value: 'Chromium', params: { v: '138' } },
        { value: 'Brave', params: { v: '138' } },
      ]);
    });

    it('parses escapes and skips other item types', () => {
      expect(
        StructuredField.parseList('"A \\"quoted\\" brand";v="1";primary, token;v="2", ("inner" "list"), "Last";v=3')
      ).to.equal([
        { value: 'A "quoted" brand', params: { v: '1', primary: true } },
        { value: 'Last', params: { v: '3' } },
      ]);
    });

    it('skips commas inside other items', () => {
      expect(StructuredField.parseList('token;x="a, b", ("in, ner" "list"), "Brave";v="1"')).to.equal([
        { value: 'Brave', params: { v: '1' } },
      ]);
    });

    it('stops at malformed input', () => {
      expect(StructuredField.parseList('"Chromium";v="138" "Brave";v="138"')).to.equal([
        { value: 'Chromium', params: { v: '138' } },
      ]);
      expect(StructuredField.parseList('"Unterminated')).to.equal([]);
      expect(StructuredField.parseList('')).to.equal([]);
    });

    it('parses a string', () => {
      expect(StructuredField.parseString('"Windows"')).to.equal('Windows');
      expect(StructuredField.parseString('""')).to.equal('');
      expect(StructuredField.parseString('Windows')).to.be.null();
      expect(StructuredField.parseString('"Windows" trailing')).to.be.null();
      expect(StructuredField.parseString('')).to.be.null();
    });

    it('parses a boolean', () => {
      expect(StructuredField.parseBoolean('?1')).to.be.true();
      expect(StructuredField.parseBoolean('?0')).to.be.false();
      expect(StructuredField.parseBoolean('1')).to.be.null();
    });
  });

  describe('Parser', () => {
    it('names the app over its runtime, in any order', () => {
      const useragent =
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Safari/537.36 Edg/132.0.0.0';

      for (const brands of [
        '"Chromium";v="132", "Microsoft Edge WebView2";v="132", "DuckDuckGo";v="132"',
        '"DuckDuckGo";v="132", "Microsoft Edge WebView2";v="132", "Chromium";v="132"',
      ]) {
        const result = new Parser({ 'User-Agent': useragent, 'Sec-CH-UA': brands });
        expect(result.toString()).to.equal('DuckDuckGo 132 on Windows 10/11');
      }
    });

    it('keeps a model the User-Agent names', () => {
      const result = new Parser({
        'User-Agent':
          'Mozilla/5.0 (Linux; Android 10; SM-G960F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36',
        'Sec-CH-UA-Platform': '"Android"',
        'Sec-CH-UA-Model': '"Pixel 8"',
      });

      expect(result.device.manufacturer).to.equal('Samsung');
      expect(result.device.model).to.equal('Galaxy S9');
    });

    it('reads the model only on Android', () => {
      const result = new Parser({
        'User-Agent':
          'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36',
        'Sec-CH-UA-Platform': '"Linux"',
        'Sec-CH-UA-Model': '"SM-A125U"',
      });

      expect(result.toString()).to.equal('Chrome 140 on Android 10');
    });

    it('picks the most specific form factor, in any order', () => {
      for (const formFactors of ['"Desktop", "XR"', '"XR", "Desktop"']) {
        const result = new Parser({
          'User-Agent':
            'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
          'Sec-CH-UA-Form-Factors': formFactors,
        });

        expect(result.device.type).to.equal('headset');
      }
    });

    it('keeps the manufacturer and model when the form factor changes the type', () => {
      const data = new Main();
      data.engine.name = 'Blink';
      data.device.set({ type: 'desktop', manufacturer: 'Lenovo', model: 'ThinkPad X13' });

      new ClientHints({ 'sec-ch-ua-form-factors': '"Tablet"' }, data);

      expect(data.device.type).to.equal('tablet');
      expect(data.device.manufacturer).to.equal('Lenovo');
      expect(data.device.model).to.equal('ThinkPad X13');
    });

    it('drops the Samsung DeX guess for another form factor only', () => {
      const useragent =
        'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Safari/537.36';

      const headset = new Parser({ 'User-Agent': useragent, 'Sec-CH-UA-Form-Factors': '"XR"' });
      expect(headset.toString()).to.equal('Samsung Internet 29.0 on Android');
      expect(headset.device.type).to.equal('headset');

      const desktop = new Parser({ 'User-Agent': useragent, 'Sec-CH-UA-Form-Factors': '"Desktop"' });
      expect(desktop.toString()).to.equal('Samsung Internet 29.0 on a Samsung DeX running Android');
    });

    it('does not replace a mobile type with the form factor', () => {
      const result = new Parser({
        'User-Agent':
          'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36',
        'Sec-CH-UA-Form-Factors': '"XR"',
      });

      expect(result.device.type).to.equal('mobile');
    });

    it('refines the version with the deprecated Sec-CH-UA-Full-Version', () => {
      /* The Sec-CH-UA-Full-Version example from MDN */
      const headers = {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/96.0.0.0 Safari/537.36',
        'Sec-CH-UA': '" Not A;Brand";v="99", "Chromium";v="96", "Google Chrome";v="96"',
        'Sec-CH-UA-Mobile': '?0',
        'Sec-CH-UA-Full-Version': '"96.0.4664.110"',
        'Sec-CH-UA-Platform': '"Windows"',
      };

      expect(new Parser(headers).browser.version.value).to.equal('96.0.4664.110');

      headers['Sec-CH-UA-Full-Version'] = '"95.0.4638.69"';
      expect(new Parser(headers).browser.version.value).to.equal('96.0.0.0');
    });

    it('prefers the full version list over the deprecated Sec-CH-UA-Full-Version', () => {
      const result = new Parser({
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/98.0.0.0 Safari/537.36',
        'Sec-CH-UA': '" Not A;Brand";v="99", "Chromium";v="98", "Google Chrome";v="98"',
        'Sec-CH-UA-Full-Version': '"98.0.4750.1"',
        'Sec-CH-UA-Full-Version-List':
          '" Not A;Brand";v="99.0.0.0", "Chromium";v="98.0.4750.0", "Google Chrome";v="98.0.4750.0"',
      });

      expect(result.browser.version.value).to.equal('98.0.4750.0');
    });

    it('does not change another engine', () => {
      const result = new Parser({
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:135.0) Gecko/20100101 Firefox/135.0',
        'Sec-CH-UA': '"Chromium";v="135", "Brave";v="135", "Not-A.Brand";v="8"',
        'Sec-CH-UA-Platform': '"Windows"',
        'Sec-CH-UA-Platform-Version': '"15.0.0"',
      });

      expect(result.toString()).to.equal('Firefox 135.0 on Windows 10/11');
    });

    it('does not override another platform', () => {
      const result = new Parser({
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
        'Sec-CH-UA': '"Chromium";v="140", "Google Chrome";v="140", "Not=A?Brand";v="24"',
        'Sec-CH-UA-Platform': '"Linux"',
        'Sec-CH-UA-Platform-Version': '"15.0.0"',
      });

      expect(result.toString()).to.equal('Chrome 140 on Windows 10/11');
    });

    it('keeps Windows 10 for the platform version of Windows 7, 8 or 8.1', () => {
      const result = new Parser({
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
        'Sec-CH-UA': '"Chromium";v="140", "Google Chrome";v="140", "Not=A?Brand";v="24"',
        'Sec-CH-UA-Platform': '"Windows"',
        'Sec-CH-UA-Platform-Version': '"0.3.0"',
      });

      expect(result.toString()).to.equal('Chrome 140 on Windows 10');
    });

    it('sets the macOS version only over the frozen 10.15.7', () => {
      const result = new Parser({
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
        'Sec-CH-UA': '"Chromium";v="140", "Google Chrome";v="140", "Not=A?Brand";v="24"',
        'Sec-CH-UA-Platform': '"macOS"',
        'Sec-CH-UA-Platform-Version': '"15.0.0"',
      });

      expect(result.os.version).to.not.exist();
    });

    it('does not rename a browser the User-Agent identifies', () => {
      const result = new Parser({
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 YaBrowser/26.3.0.0 Safari/537.36',
        'Sec-CH-UA': '"Chromium";v="144", "Brave";v="144", "Not(A:Brand";v="8"',
      });

      expect(result.toString()).to.equal('Yandex Browser 26.3 on Windows 10/11');
    });

    it('ignores malformed values', () => {
      const result = new Parser({
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
        'Sec-CH-UA': 'Brave',
        'Sec-CH-UA-Full-Version-List': '"Google Chrome";v="not-a-version"',
        'Sec-CH-UA-Platform': '"Windows"',
        'Sec-CH-UA-Platform-Version': '"eleven"',
      });

      expect(result.toString()).to.equal('Chrome 140 on Windows 10/11');
    });
  });
});
