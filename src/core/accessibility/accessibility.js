export class AccessibilityError extends Error {
  constructor(message) {
    super(message);
    this.name = "AccessibilityError";
  }
}

export class AccessibilityChecks {
  contrastRatio(foreground, background) {
    const first = this._luminance(foreground);
    const second = this._luminance(background);
    const lighter = Math.max(first, second);
    const darker = Math.min(first, second);
    return (lighter + 0.05) / (darker + 0.05);
  }

  meetsTextContrast(foreground, background, { largeText = false } = {}) {
    const ratio = this.contrastRatio(foreground, background);
    return largeText ? ratio >= 3 : ratio >= 4.5;
  }

  validateLabels(controls) {
    if (!Array.isArray(controls)) {
      throw new AccessibilityError("Controls must be an array");
    }
    const unlabeled = controls
      .filter((control) => {
        const label = control && (control.label || control["aria-label"]);
        return typeof label !== "string" || label.trim().length === 0;
      })
      .map((control) => control && control.id ? control.id : "unnamed");
    return { valid: unlabeled.length === 0, unlabeled };
  }

  _luminance(hex) {
    if (typeof hex !== "string" || !/^#[0-9a-f]{6}$/i.test(hex)) {
      throw new AccessibilityError("Colors must use 6-digit hex format");
    }
    const channels = [1, 3, 5].map((offset) =>
      parseInt(hex.slice(offset, offset + 2), 16) / 255,
    );
    const linear = channels.map((channel) =>
      channel <= 0.03928
        ? channel / 12.92
        : ((channel + 0.055) / 1.055) ** 2.4,
    );
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  }
}
