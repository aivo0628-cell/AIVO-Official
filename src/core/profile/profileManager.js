export class ProfileError extends Error {
  constructor(message) {
    super(message);
    this.name = "ProfileError";
  }
}

export class ProfileManager {
  constructor() {
    this._profiles = new Map();
  }

  create({ id, displayName, preferences = {} }) {
    this._requireText(id, "id");
    this._requireText(displayName, "displayName");
    if (preferences === null || typeof preferences !== "object" || Array.isArray(preferences)) {
      throw new ProfileError("Preferences must be an object");
    }
    if (this._profiles.has(id)) {
      throw new ProfileError(`Profile already exists: ${id}`);
    }
    const profile = {
      id,
      displayName,
      preferences: { ...preferences },
      createdAt: new Date().toISOString(),
      updatedAt: null,
    };
    this._profiles.set(id, profile);
    return this.get(id);
  }

  get(id) {
    const profile = this._profiles.get(id);
    return profile
      ? { ...profile, preferences: { ...profile.preferences } }
      : null;
  }

  update({ id, displayName, preferences }) {
    const profile = this._profiles.get(id);
    if (!profile) {
      throw new ProfileError(`Profile not found: ${id}`);
    }
    if (displayName !== undefined) {
      this._requireText(displayName, "displayName");
      profile.displayName = displayName;
    }
    if (preferences !== undefined) {
      if (preferences === null || typeof preferences !== "object" || Array.isArray(preferences)) {
        throw new ProfileError("Preferences must be an object");
      }
      profile.preferences = { ...profile.preferences, ...preferences };
    }
    profile.updatedAt = new Date().toISOString();
    return this.get(id);
  }

  delete(id) {
    if (!this._profiles.delete(id)) {
      throw new ProfileError(`Profile not found: ${id}`);
    }
  }

  list() {
    return [...this._profiles.values()].map((profile) => ({
      ...profile,
      preferences: { ...profile.preferences },
    }));
  }

  replaceAll(profiles) {
    if (!Array.isArray(profiles)) {
      throw new ProfileError("Profiles must be an array");
    }
    this._profiles.clear();
    for (const profile of profiles) {
      if (!profile || typeof profile.id !== "string" ||
          typeof profile.displayName !== "string") {
        throw new ProfileError("Invalid restored profile");
      }
      this._profiles.set(profile.id, {
        id: profile.id,
        displayName: profile.displayName,
        preferences:
          profile.preferences &&
          typeof profile.preferences === "object" &&
          !Array.isArray(profile.preferences)
            ? { ...profile.preferences }
            : {},
        createdAt: profile.createdAt || new Date().toISOString(),
        updatedAt: profile.updatedAt || null,
      });
    }
  }

  _requireText(value, field) {
    if (typeof value !== "string" || value.trim().length === 0) {
      throw new ProfileError(`${field} is required`);
    }
  }
}
