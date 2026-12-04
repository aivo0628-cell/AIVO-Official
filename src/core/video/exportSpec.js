export class ExportSpecError extends Error {
  constructor(message) {
    super(message);
    this.name = "ExportSpecError";
  }
}

export class ExportSpec {
  constructor({ format = "mp4", width, height, fps = 30, bitrateKbps = 8000 }) {
    if (!["mp4", "webm", "mov"].includes(format)) {
      throw new ExportSpecError(`Unsupported export format: ${format}`);
    }
    if (!Number.isInteger(width) || width < 1 || !Number.isInteger(height) || height < 1) {
      throw new ExportSpecError("Valid export dimensions are required");
    }
    if (!Number.isFinite(fps) || fps < 1) {
      throw new ExportSpecError("Export FPS must be positive");
    }
    if (!Number.isInteger(bitrateKbps) || bitrateKbps < 1) {
      throw new ExportSpecError("Export bitrate must be positive");
    }
    this.format = format;
    this.width = width;
    this.height = height;
    this.fps = fps;
    this.bitrateKbps = bitrateKbps;
  }

  snapshot() {
    return {
      format: this.format,
      width: this.width,
      height: this.height,
      fps: this.fps,
      bitrateKbps: this.bitrateKbps,
    };
  }
}
