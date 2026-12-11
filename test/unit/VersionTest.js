const { describe, it } = (exports.lab = require('@hapi/lab').script());
const expect = require('@hapi/code').expect;
const Version = require('../../src/model/Version');

describe('Version Class', () => {
  describe('is()', () => {
    const version = new Version({ value: '10.7.4' });

    it('should compare every part both versions have', () => {
      expect(version.is('>', '10.7.3')).to.be.true();
      expect(version.is('<', '10.7.5')).to.be.true();
      expect(version.is('>=', '10.7.4')).to.be.true();
      expect(version.is('<=', '10.7.3')).to.be.false();
      expect(version.is('=', '10.7.3')).to.be.false();
      expect(new Version({ value: '1.2.3.4' }).is('>', '1.2.3.3')).to.be.true();
    });

    it('should only compare as many parts as the shorter version has', () => {
      expect(version.is('10.7.4')).to.be.true();
      expect(version.is('10.7')).to.be.true();
      expect(version.is('10')).to.be.true();
      expect(version.is('10.0')).to.be.false();
      expect(version.is('>', '10')).to.be.false();
      expect(version.is('>', '10.7')).to.be.false();
      expect(new Version({ value: '27' }).is('>=', '26.1.2')).to.be.true();
    });

    it('should compare numbers as well as strings', () => {
      expect(version.is('>', 10)).to.be.false();
      expect(version.is('>', 9)).to.be.true();
      expect(version.is('<', 10.8)).to.be.true();
    });

    it('should reject unknown operators', () => {
      expect(version.is('=>', '10.7')).to.be.false();
    });
  });
});
