export class VideoGenerationError extends Error {
  constructor(message) {
    super(message);
    this.name = "VideoGenerationError";
  }
}

export class VideoGenerationService {
  constructor() {
    this._providers = new Map();
    this._jobs = new Map();
  }

  registerProvider(provider) {
    if (!provider || typeof provider.id !== "string" || provider.id.trim().length === 0) {
      throw new VideoGenerationError("Provider id is required");
    }
    if (typeof provider.generate !== "function") {
      throw new VideoGenerationError("Provider must implement generate()");
    }
    if (this._providers.has(provider.id)) {
      throw new VideoGenerationError(`Provider already registered: ${provider.id}`);
    }
    this._providers.set(provider.id, provider);
  }

  async submit({ providerId, prompt, settings = {} }) {
    if (typeof prompt !== "string" || prompt.trim().length === 0) {
      throw new VideoGenerationError("Generation prompt is required");
    }
    const provider = providerId ? this._providers.get(providerId) : null;
    if (!provider) {
      throw new VideoGenerationError(
        providerId ? `Unknown video provider: ${providerId}` : "No video provider was selected",
      );
    }
    const id = `video-job-${this._jobs.size + 1}`;
    const job = {
      id,
      providerId,
      prompt,
      settings: { ...settings },
      status: "queued",
      result: null,
    };
    this._jobs.set(id, job);
    try {
      job.status = "running";
      const result = await provider.generate({ prompt, settings });
      if (!result || typeof result !== "object" || typeof result.url !== "string") {
        throw new VideoGenerationError("Provider returned no usable video result");
      }
      job.status = "complete";
      job.result = { ...result };
      return this._snapshot(job);
    } catch (error) {
      job.status = "failed";
      job.error = error instanceof Error ? error.message : String(error);
      throw error;
    }
  }

  get(id) {
    const job = this._jobs.get(id);
    return job ? this._snapshot(job) : null;
  }

  providerIds() {
    return [...this._providers.keys()];
  }

  _snapshot(job) {
    return {
      id: job.id,
      providerId: job.providerId,
      prompt: job.prompt,
      settings: { ...job.settings },
      status: job.status,
      result: job.result ? { ...job.result } : null,
      ...(job.error ? { error: job.error } : {}),
    };
  }
}
