export class BenchmarkError extends Error {
  constructor(message) {
    super(message);
    this.name = "BenchmarkError";
  }
}

export class BenchmarkRunner {
  constructor({ now = () => process.hrtime.bigint() } = {}) {
    this.now = now;
  }

  async measure(name, operation) {
    if (typeof name !== "string" || name.trim().length === 0) {
      throw new BenchmarkError("Benchmark name is required");
    }
    if (typeof operation !== "function") {
      throw new BenchmarkError("Benchmark operation is required");
    }
    const started = this.now();
    const result = await operation();
    const ended = this.now();
    let elapsedMs;
    if (typeof started === "bigint" && typeof ended === "bigint") {
      elapsedMs = Number(ended - started) / 1_000_000;
    } else {
      elapsedMs = ended - started;
    }
    return { name, elapsedMs, result };
  }
}
