export class ImageGenerationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ImageGenerationError";
  }
}

export class ImageGenerationService {
  constructor() {
    this._providers = new Map();
  }

  registerProvider(provider) {
    if (!provider || typeof provider.id !== "string" || provider.id.trim().length === 0) {
      throw new ImageGenerationError("Provider id is required");
    }
    if (typeof provider.generate !== "function") {
      throw new ImageGenerationError("Provider must implement generate()");
    }
    if (this._providers.has(provider.id)) {
      throw new ImageGenerationError(`Provider already registered: ${provider.id}`);
    }
    this._providers.set(provider.id, provider);
  }

  async generate({ providerId, prompt, settings = {} }) {
    if (typeof prompt !== "string" || prompt.trim().length === 0) {
      throw new ImageGenerationError("Image prompt is required");
    }
    const provider = providerId ? this._providers.get(providerId) : null;
    if (!provider) {
      throw new ImageGenerationError(
        providerId ? `Unknown image provider: ${providerId}` : "No image provider was selected",
      );
    }
    const result = await provider.generate({ prompt, settings });
    if (!result || typeof result !== "object" || typeof result.url !== "string") {
      throw new ImageGenerationError("Provider returned no usable image result");
    }
    return { providerId, prompt, result: { ...result }, settings: { ...settings } };
  }

  providerIds() {
    return [...this._providers.keys()];
  }
}
