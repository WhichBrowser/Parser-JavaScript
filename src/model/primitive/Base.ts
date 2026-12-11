/**
 * @internal
 */
class Base {
  constructor(defaults?: object | null) {
    defaults && this.set(defaults);
  }

  /**
   * Set the properties of the object the the values specified in the object
   *
   * @internal
   */
  set(properties: object): void {
    Object.assign(this, properties);
  }
}

export = Base;
