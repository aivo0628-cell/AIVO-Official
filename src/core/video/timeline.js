export class TimelineError extends Error {
  constructor(message) {
    super(message);
    this.name = "TimelineError";
  }
}

export class Timeline {
  constructor({ duration = 0 } = {}) {
    if (!Number.isFinite(duration) || duration < 0) {
      throw new TimelineError("Duration must be non-negative");
    }
    this.duration = duration;
    this._tracks = new Map();
  }

  addTrack(id) {
    if (typeof id !== "string" || id.trim().length === 0) {
      throw new TimelineError("Track id is required");
    }
    if (this._tracks.has(id)) {
      throw new TimelineError(`Track already exists: ${id}`);
    }
    this._tracks.set(id, []);
  }

  addClip({ trackId, id, assetId, start, duration }) {
    const track = this._tracks.get(trackId);
    if (!track) throw new TimelineError(`Track not found: ${trackId}`);
    if (typeof id !== "string" || id.trim().length === 0) {
      throw new TimelineError("Clip id is required");
    }
    if (typeof assetId !== "string" || assetId.trim().length === 0) {
      throw new TimelineError("Asset id is required");
    }
    if (!Number.isFinite(start) || start < 0 || !Number.isFinite(duration) || duration <= 0) {
      throw new TimelineError("Clip start and duration must be valid");
    }
    if (track.some((clip) => start < clip.start + clip.duration && clip.start < start + duration)) {
      throw new TimelineError("Clip overlaps another clip on the track");
    }

    track.push({ id, assetId, start, duration });
    track.sort((left, right) => left.start - right.start);
    this.duration = Math.max(this.duration, start + duration);
  }

  trim(id, duration) {
    for (const track of this._tracks.values()) {
      const clip = track.find((item) => item.id === id);
      if (clip) {
        if (!Number.isFinite(duration) || duration <= 0) {
          throw new TimelineError("Trim duration must be positive");
        }
        clip.duration = duration;
        return { ...clip };
      }
    }
    throw new TimelineError(`Clip not found: ${id}`);
  }

  remove(id) {
    for (const track of this._tracks.values()) {
      const index = track.findIndex((clip) => clip.id === id);
      if (index >= 0) {
        track.splice(index, 1);
        return true;
      }
    }
    return false;
  }

  track(id) {
    const track = this._tracks.get(id);
    return track ? track.map((clip) => ({ ...clip })) : null;
  }

  trackIds() {
    return [...this._tracks.keys()];
  }
}
