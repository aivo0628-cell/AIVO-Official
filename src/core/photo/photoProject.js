export class PhotoProjectError extends Error {
  constructor(message) {
    super(message);
    this.name = "PhotoProjectError";
  }
}

export class PhotoProject {
  constructor({ id, name }) {
    if (typeof id !== "string" || id.trim().length === 0) {
      throw new PhotoProjectError("Photo project id is required");
    }
    if (typeof name !== "string" || name.trim().length === 0) {
      throw new PhotoProjectError("Photo project name is required");
    }
    this.id = id;
    this.name = name;
    this.assets = new Map();
  }

  addAsset(asset) {
    if (!asset || typeof asset.id !== "string" || asset.id.trim().length === 0) {
      throw new PhotoProjectError("Asset id is required");
    }
    if (typeof asset.source !== "string" || asset.source.trim().length === 0) {
      throw new PhotoProjectError("Asset source is required");
    }
    if (!Number.isInteger(asset.width) || asset.width < 1 ||
        !Number.isInteger(asset.height) || asset.height < 1) {
      throw new PhotoProjectError("Asset dimensions must be positive integers");
    }
    this.assets.set(asset.id, { ...asset });
  }

  getAsset(id) {
    const asset = this.assets.get(id);
    return asset ? { ...asset } : null;
  }

  removeAsset(id) {
    return this.assets.delete(id);
  }

  assetIds() {
    return [...this.assets.keys()];
  }
}
