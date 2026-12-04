export class MicrophoneActivationError extends Error {
  constructor(message) {
    super(message);
    this.name = "MicrophoneActivationError";
  }
}

export class MicrophoneActivationController {
  constructor() {
    this._active = false;
  }

  isActive() {
    return this._active;
  }

  activate(reason) {
    if (typeof reason !== "string" || reason.trim().length === 0) {
      throw new MicrophoneActivationError(
        "Microphone activation requires an explicit reason",
      );
    }

    this._active = true;
    return {
      active: true,
      reason: reason.trim(),
      activatedAt: new Date().toISOString(),
    };
  }

  deactivate(reason) {
    if (typeof reason !== "string" || reason.trim().length === 0) {
      throw new MicrophoneActivationError(
        "Microphone deactivation requires an explicit reason",
      );
    }

    this._active = false;
    return {
      active: false,
      reason: reason.trim(),
      deactivatedAt: new Date().toISOString(),
    };
  }

  assertCanCapture() {
    if (!this._active) {
      throw new MicrophoneActivationError(
        "Microphone capture is disabled until explicit activation",
      );
    }
  }
}
