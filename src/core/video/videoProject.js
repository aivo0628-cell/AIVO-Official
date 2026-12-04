export class VideoProjectError extends Error {
  constructor(message) {
    super(message);
    this.name = "VideoProjectError";
  }
}

export class VideoProject {
  constructor({ id, name, fps = 30, width = 1920, height = 1080 } = {}) {
    if (typeof id !== "string" || id.trim().length === 0) {
      throw new VideoProjectError("Project id is required");
    }
    if (typeof name !== "string" || name.trim().length === 0) {
      throw new VideoProjectError("Project name is required");
    }
    if (!Number.isFinite(fps) || fps < 1) {
      throw new VideoProjectError("FPS must be positive");
    }
    if (!Number.isInteger(width) || width < 1 || !Number.isInteger(height) || height < 1) {
      throw new VideoProjectError("Valid output dimensions are required");
    }
    this.id = id;
    this.name = name;
    this.fps = fps;
    this.width = width;
    this.height = height;
    this.assets = new Map();
  }

  addAsset(asset) {
    if (!asset || typeof asset.id !== "string" || asset.id.trim().length === 0) {
      throw new VideoProjectError("Asset id is required");
    }
    if (!["video", "audio", "image"].includes(asset.type)) {
      throw new VideoProjectError(`Unsupported asset type: ${asset.type}`);
    }
    if (typeof asset.source !== "string" || asset.source.trim().length === 0) {
      throw new VideoProjectError("Asset source is required");
    }
    this.assets.set(asset.id, { ...asset });
  }

  getAsset(id) {
    const asset = this.assets.get(id);
    return asset ? { ...asset } : null;
  }

  assetIds() {
    return [...this.assets.keys()];
  }

  snapshot() {
    return {
      id: this.id,
      name: this.name,
      fps: this.fps,
      width: this.width,
      height: this.height,
      assets: [...this.assets.values()].map((asset) => ({ ...asset })),
    };
  }
}
