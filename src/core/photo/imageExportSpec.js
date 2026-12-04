export class ImageExportSpecError extends Error {
  constructor(message) {
    super(message);
    this.name = "ImageExportSpecError";
  }
}

export class ImageExportSpec {
  constructor({ format = "png", width, height, quality = 90 }) {
    if (!["png", "jpeg", "webp", "avif"].includes(format)) {
      throw new ImageExportSpecError(`Unsupported image format: ${format}`);
    }
    if (!Number.isInteger(width) || width < 1 || !Number.isInteger(height) || height < 1) {
      throw new ImageExportSpecError("Valid export dimensions are required");
    }
    if (!Number.isInteger(quality) || quality < 1 || quality > 100) {
      throw new ImageExportSpecError("Image quality must be between 1 and 100");
    }
    this.format = format;
    this.width = width;
    this.height = height;
    this.quality = quality;
  }

  snapshot() {
    return {
      format: this.format,
      width: this.width,
      height: this.height,
      quality: this.quality,
    };
  }
}
