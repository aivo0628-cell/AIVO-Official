export class CompatibilityError extends Error {
  constructor(message) {
    super(message);
    this.name = "CompatibilityError";
  }
}

export class CompatibilityMatrix {
  constructor() {
    this._support = new Map();
  }

  set(platform, feature, supported) {
    if (typeof platform !== "string" || platform.trim().length === 0 ||
        typeof feature !== "string" || feature.trim().length === 0) {
      throw new CompatibilityError("Platform and feature are required");
    }
    if (typeof supported !== "boolean") {
      throw new CompatibilityError("Support status must be boolean");
    }
    if (!this._support.has(platform)) this._support.set(platform, new Map());
    this._support.get(platform).set(feature, supported);
  }

  supports(platform, feature) {
    return this._support.get(platform)?.get(feature) === true;
  }

  platformFeatures(platform) {
    const features = this._support.get(platform);
    return features ? Object.fromEntries(features) : null;
  }

  platforms() {
    return [...this._support.keys()];
  }
}
