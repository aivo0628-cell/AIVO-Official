export class ObservabilityError extends Error {
  constructor(message) {
    super(message);
    this.name = "ObservabilityError";
  }
}

export class Observability {
  constructor() {
    this._counters = new Map();
    this._gauges = new Map();
    this._spans = [];
  }

  increment(name, amount = 1) {
    this._metricName(name);
    if (!Number.isFinite(amount) || amount < 0) {
      throw new ObservabilityError("Counter increment must be non-negative");
    }
    this._counters.set(name, (this._counters.get(name) || 0) + amount);
  }

  gauge(name, value) {
    this._metricName(name);
    if (!Number.isFinite(value)) {
      throw new ObservabilityError("Gauge value must be finite");
    }
    this._gauges.set(name, value);
  }

  startSpan(name) {
    this._metricName(name);
    const span = {
      name,
      startedAt: new Date().toISOString(),
      endedAt: null,
    };
    this._spans.push(span);
    return {
      end: () => {
        if (span.endedAt === null) span.endedAt = new Date().toISOString();
      },
    };
  }

  snapshot() {
    return {
      counters: Object.fromEntries(this._counters),
      gauges: Object.fromEntries(this._gauges),
      spans: this._spans.map((span) => ({ ...span })),
    };
  }

  _metricName(name) {
    if (typeof name !== "string" || name.trim().length === 0) {
      throw new ObservabilityError("Metric name is required");
    }
  }
}
