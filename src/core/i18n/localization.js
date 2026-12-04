export class LocalizationError extends Error {
  constructor(message) {
    super(message);
    this.name = "LocalizationError";
  }
}

export class Localization {
  constructor({ fallbackLocale = "en" } = {}) {
    this.fallbackLocale = fallbackLocale;
    this._catalogs = new Map();
  }

  addLocale(locale, catalog) {
    if (typeof locale !== "string" || locale.trim().length === 0) {
      throw new LocalizationError("Locale is required");
    }
    if (catalog === null || typeof catalog !== "object" || Array.isArray(catalog)) {
      throw new LocalizationError("Catalog must be an object");
    }
    this._catalogs.set(locale, { ...catalog });
  }

  translate(locale, key, variables = {}) {
    if (typeof key !== "string" || key.trim().length === 0) {
      throw new LocalizationError("Translation key is required");
    }
    if (variables === null || typeof variables !== "object" || Array.isArray(variables)) {
      throw new LocalizationError("Variables must be an object");
    }

    const selected =
      this._catalogs.get(locale)?.[key] ??
      this._catalogs.get(this.fallbackLocale)?.[key];
    if (typeof selected !== "string") {
      throw new LocalizationError(`Missing translation: ${locale}.${key}`);
    }
    return selected.replace(/\{\{(\w+)\}\}/g, (_match, name) =>
      Object.hasOwn(variables, name) ? String(variables[name]) : `{{${name}}}`,
    );
  }

  locales() {
    return [...this._catalogs.keys()];
  }
}
