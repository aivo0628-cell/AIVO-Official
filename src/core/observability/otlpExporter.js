export class OtlpExporterError extends Error {
  constructor(message) {
    super(message);
    this.name = "OtlpExporterError";
  }
}

export class OtlpExporter {
  constructor({
    endpoint = null,
    timeoutMs = 5000,
    retries = 2,
    retryDelayMs = 10,
    fetchImpl = globalThis.fetch,
  } = {}) {
    if (endpoint !== null) this._validateEndpoint(endpoint);
    if (!Number.isInteger(timeoutMs) || timeoutMs < 1) {
      throw new OtlpExporterError("OTLP timeout must be positive");
    }
    if (!Number.isInteger(retries) || retries < 0) {
      throw new OtlpExporterError("OTLP retries must be non-negative");
    }
    if (!Number.isInteger(retryDelayMs) || retryDelayMs < 0) {
      throw new OtlpExporterError("OTLP retry delay must be non-negative");
    }
    if (typeof fetchImpl !== "function") {
      throw new OtlpExporterError("A fetch implementation is required");
    }
    this.endpoint = endpoint;
    this.timeoutMs = timeoutMs;
    this.retries = retries;
    this.retryDelayMs = retryDelayMs;
    this.fetchImpl = fetchImpl;
  }

  encode(snapshot) {
    if (!snapshot || typeof snapshot !== "object") {
      throw new OtlpExporterError("Observability snapshot is required");
    }
    if (!snapshot.counters || typeof snapshot.counters !== "object" ||
        !snapshot.gauges || typeof snapshot.gauges !== "object" ||
        !Array.isArray(snapshot.spans)) {
      throw new OtlpExporterError("Invalid observability snapshot");
    }

    const counterMetrics = Object.entries(snapshot.counters).map(([name, value]) => ({
      name,
      sum: { dataPoints: [{ asDouble: value }] },
    }));
    const gaugeMetrics = Object.entries(snapshot.gauges).map(([name, value]) => ({
      name,
      gauge: { dataPoints: [{ asDouble: value }] },
    }));
    const spanRecords = snapshot.spans.map((span) => ({
      name: span.name,
      startTimeUnixNano: span.startedAt,
      endTimeUnixNano: span.endedAt,
    }));

    return {
      resourceMetrics: [{
        scopeMetrics: [{ metrics: [...counterMetrics, ...gaugeMetrics] }],
      }],
      resourceSpans: [{
        scopeSpans: [{ spans: spanRecords }],
      }],
    };
  }

  async export(snapshot) {
    if (!this.endpoint) {
      throw new OtlpExporterError("OTLP endpoint is required");
    }
    const payload = this.encode(snapshot);
    let lastError;
    for (let attempt = 0; attempt <= this.retries; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeoutMs);
      try {
        const response = await this.fetchImpl(this.endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
        if (!response || typeof response.ok !== "boolean") {
          throw new OtlpExporterError("Invalid OTLP HTTP response");
        }
        if (!response.ok) {
          throw new OtlpExporterError(`OTLP export failed: HTTP ${response.status}`);
        }
        return payload;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        if (attempt < this.retries) {
          await new Promise((resolve) => setTimeout(resolve, this.retryDelayMs));
        }
      } finally {
        clearTimeout(timer);
      }
    }
    throw lastError;
  }

  _validateEndpoint(endpoint) {
    let parsed;
    try {
      parsed = new URL(endpoint);
    } catch {
      throw new OtlpExporterError("OTLP endpoint must be a valid URL");
    }
    if (!["http:", "https:"].includes(parsed.protocol)) {
      throw new OtlpExporterError("OTLP endpoint must use HTTP or HTTPS");
    }
  }
}
