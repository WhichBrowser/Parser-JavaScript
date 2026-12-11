import Base = require('./primitive/Base');
import Constants = require('../constants');
import type Id = require('../constants/id');
import type Flag = require('../constants/flag');
import type DeviceModelsType = require('../data/DeviceModels');

interface IdentifyModelDefaults {
  manufacturer?: string;
  model?: string | ((model: string) => string);
  carrier?: string;
  type?: string;
}

interface DeviceProperties {
  manufacturer?: string | null;
  model?: string | null;
  series?: string | null;
  carrier?: string | null;
  identifier?: string | null;
  flag?: Flag;
  type?: string;
  subtype?: string;
  identified?: Id;
  generic?: boolean;
  hidden?: boolean;
}

/**
 * Represents a Device
 *
 * @internal
 */
class Device extends Base {
  manufacturer?: string | null;
  model?: string | null;
  series?: string | null;
  carrier?: string | null;
  identifier?: string | null;
  flag?: Flag | null;
  type?: string;
  subtype?: string;
  /* Always set by the constructor's defaults (via Base.set()'s Object.assign, which TS can't
   * trace through) - never actually undefined once a Device exists. */
  identified!: Id;
  generic?: boolean;
  hidden?: boolean;

  /**
   * constructor
   *
   * @internal
   */
  constructor(properties: DeviceProperties = {}) {
    super(
      Object.assign(
        {},
        {
          type: '',
          subtype: '',
          identified: Constants.id.NONE,
          generic: true,
          hidden: false,
        },
        properties
      )
    );
  }

  /**
   * Set the properties to the default values
   *
   * @internal
   */
  reset(properties: DeviceProperties | null = null): void {
    this.manufacturer = null;
    this.model = null;
    this.series = null;
    this.carrier = null;
    this.identifier = null;
    this.type = '';
    this.subtype = '';
    this.identified = Constants.id.NONE;
    this.generic = true;
    this.hidden = false;
    properties && this.set(properties);
  }

  /**
   * Identify the manufacturer and model based on a pattern
   *
   * @param   pattern   The regular expression that defines the group that matches the model
   * @param   subject   The string the regular expression is matched with
   * @param   defaults  An optional object of properties to set together
   */
  identifyModel(pattern: RegExp, subject: string, defaults: IdentifyModelDefaults = {}): void {
    let match;
    if ((match = subject.match(pattern))) {
      const DeviceModels: typeof DeviceModelsType = require('../data/DeviceModels');
      this.manufacturer = defaults.manufacturer || null;
      this.model = DeviceModels.cleanup(match[1]);
      this.identifier = match[0].replace(
        / (Mozilla|Opera|Obigo|AU.Browser|UP.Browser|Build|Java|PPC|AU-MIC.*)$/giu,
        ''
      );
      this.identifier = match[0].replace(/_(TD|GPRS|LTE|BLEU|CMCC|CUCC)$/giu, '');
      if (defaults.model) {
        if (typeof defaults.model === 'function') {
          this.model = defaults.model(this.model);
        } else {
          this.model = defaults.model;
        }
      }
      this.generic = false;
      this.identified = this.identified || Constants.id.PATTERN;
      if (defaults.carrier) {
        this.carrier = defaults.carrier;
      }
      if (defaults.type) {
        this.type = defaults.type;
      }
    }
  }

  /**
   * Declare an positive identification
   *
   * @param  properties  An object, the key of an element determines the name of the property
   */
  setIdentification(properties: DeviceProperties): void {
    this.reset(properties);
    if (this.model) {
      this.generic = false;
    }

    this.identified = this.isIdentified() ? this.identified : Constants.id.MATCH_UA;
  }

  /**
   * Get the name of the carrier in a human readable format
   */
  getCarrier(): string {
    return this.isIdentified() && this.carrier ? this.carrier : '';
  }

  /**
   * Get the name of the manufacturer in a human readable format
   */
  getManufacturer(): string {
    return this.isIdentified() && this.manufacturer ? this.manufacturer : '';
  }

  /**
   * Get the name of the model in a human readable format
   */
  getModel(): string {
    if (this.isIdentified()) {
      return `${this.model ? `${this.model} ` : ''}${this.series || ''}`.trim();
    }
    return this.model || '';
  }

  /**
   * Get the combined name of the manufacturer and model in a human readable format
   */
  toString(): string {
    if (this.hidden) {
      return '';
    }

    if (this.isIdentified()) {
      const model = this.getModel();
      let manufacturer = this.getManufacturer();
      if (manufacturer !== '' && model.startsWith(manufacturer)) {
        manufacturer = '';
      }
      return `${manufacturer} ${model}`.trim();
    }
    return this.model ? `unrecognized device (${this.model})` : '';
  }

  /**
   * Check if device information is detected
   */
  isDetected(): boolean {
    return !!this.type || !!this.model || !!this.manufacturer;
  }

  /**
   * Get an object of all defined properties
   *
   * @internal
   */
  toObject(): Record<string, unknown> {
    const result: Record<string, unknown> = {};
    if (this.type) {
      result.type = this.type;
    }

    if (this.subtype) {
      result.subtype = this.subtype;
    }
    if (this.manufacturer) {
      result.manufacturer = this.manufacturer;
    }
    if (this.model) {
      result.model = this.model;
    }
    if (this.series) {
      result.series = this.series;
    }
    if (this.carrier) {
      result.carrier = this.carrier;
    }
    return result;
  }

  /**
   * Evaluate if identified is set
   *
   * @internal
   */
  isIdentified(): boolean {
    return typeof this.identified !== 'undefined' && this.identified !== Constants.id.NONE;
  }
}

export = Device;
