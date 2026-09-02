export interface StructuredLog {
  timestamp: string;
  requestId: string;
  method: string;
  path: string;
  statusCode: number;
  latencyMs: number;
  modelUsed?: string;
  tokensEstimate?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  cacheHit?: boolean;
  error?: string;
  clientCountry?: string;
  networkType?: string;
}

export interface LatencyPercentiles {
  count: number;
  avg: number;
  min: number;
  max: number;
  p50: number;
  p90: number;
  p95: number;
  p99: number;
}

export interface ModelStats {
  calls: number;
  successes: number;
  failures: number;
  fallbacksTriggered: number;
  avgLatencyMs: number;
  estimatedCostUsd: number;
}

class ObservabilityService {
  private logs: StructuredLog[] = [];
  private readonly MAX_LOGS = 200;
  private endpointLatencies: Map<string, number[]> = new Map();
  private modelMetrics: Map<string, ModelStats> = new Map();
  private errorCounts: Map<string, number> = new Map();

  constructor() {
    this.initModelMetrics('gemini-3.7-flash');
    this.initModelMetrics('gemini-3.1-flash-lite');
    this.initModelMetrics('gemini-flash-latest');
    this.initModelMetrics('local_resilience_engine');
  }

  private initModelMetrics(model: string) {
    this.modelMetrics.set(model, {
      calls: 0,
      successes: 0,
      failures: 0,
      fallbacksTriggered: 0,
      avgLatencyMs: 0,
      estimatedCostUsd: 0,
    });
  }

  public recordRequest(log: StructuredLog): void {
    this.logs.unshift(log);
    if (this.logs.length > this.MAX_LOGS) {
      this.logs.pop();
    }

    // Endpoint latency
    const normalizedPath = this.normalizePath(log.path);
    if (!this.endpointLatencies.has(normalizedPath)) {
      this.endpointLatencies.set(normalizedPath, []);
    }
    const latList = this.endpointLatencies.get(normalizedPath)!;
    latList.push(log.latencyMs);
    if (latList.length > 300) latList.shift();

    // Model metrics
    if (log.modelUsed) {
      if (!this.modelMetrics.has(log.modelUsed)) {
        this.initModelMetrics(log.modelUsed);
      }
      const stats = this.modelMetrics.get(log.modelUsed)!;
      stats.calls++;
      if (log.statusCode >= 200 && log.statusCode < 400) {
        stats.successes++;
      } else {
        stats.failures++;
      }
      stats.avgLatencyMs = Math.round(
        (stats.avgLatencyMs * (stats.calls - 1) + log.latencyMs) / stats.calls
      );

      if (log.tokensEstimate) {
        // Flash models approx $0.10 / 1M tokens
        stats.estimatedCostUsd += (log.tokensEstimate.totalTokens / 1_000_000) * 0.1;
      }
    }

    // Error capture
    if (log.error || log.statusCode >= 400) {
      const errKey = log.error || `HTTP_${log.statusCode}`;
      this.errorCounts.set(errKey, (this.errorCounts.get(errKey) || 0) + 1);
    }

    // Output JSON log in production/cloud format
    console.log(
      JSON.stringify({
        level: log.statusCode >= 500 ? 'ERROR' : log.statusCode >= 400 ? 'WARN' : 'INFO',
        ...log,
      })
    );
  }

  public recordFallback(fromModel: string, toModel: string, reason: string): void {
    if (this.modelMetrics.has(fromModel)) {
      this.modelMetrics.get(fromModel)!.fallbacksTriggered++;
    }
    console.warn(
      JSON.stringify({
        level: 'WARN',
        event: 'AI_FALLBACK_TRIGGERED',
        timestamp: new Date().toISOString(),
        fromModel,
        toModel,
        reason,
      })
    );
  }

  private normalizePath(path: string): string {
    return path.replace(/\/api\/v1\//, '').split('?')[0];
  }

  public getPercentiles(latencies: number[]): LatencyPercentiles {
    if (latencies.length === 0) {
      return { count: 0, avg: 0, min: 0, max: 0, p50: 0, p90: 0, p95: 0, p99: 0 };
    }
    const sorted = [...latencies].sort((a, b) => a - b);
    const sum = sorted.reduce((acc, v) => acc + v, 0);
    const avg = Math.round(sum / sorted.length);

    const getP = (p: number) => {
      const idx = Math.min(Math.floor(sorted.length * p), sorted.length - 1);
      return sorted[idx];
    };

    return {
      count: sorted.length,
      avg,
      min: sorted[0],
      max: sorted[sorted.length - 1],
      p50: getP(0.5),
      p90: getP(0.9),
      p95: getP(0.95),
      p99: getP(0.99),
    };
  }

  public getDashboardMetrics() {
    const allLatencies: number[] = [];
    const endpointBreakdown: Record<string, LatencyPercentiles> = {};

    this.endpointLatencies.forEach((lats, endpoint) => {
      endpointBreakdown[endpoint] = this.getPercentiles(lats);
      allLatencies.push(...lats);
    });

    const globalPercentiles = this.getPercentiles(allLatencies);

    const modelBreakdown: Record<string, ModelStats> = {};
    this.modelMetrics.forEach((stats, model) => {
      modelBreakdown[model] = {
        ...stats,
        estimatedCostUsd: Math.round(stats.estimatedCostUsd * 10000) / 10000,
      };
    });

    const topErrors = Array.from(this.errorCounts.entries())
      .map(([error, count]) => ({ error, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      timestamp: new Date().toISOString(),
      global: {
        totalRequestsRecorded: this.logs.length,
        latency: globalPercentiles,
      },
      models: modelBreakdown,
      endpoints: endpointBreakdown,
      topErrors,
      recentLogs: this.logs.slice(0, 30),
    };
  }
}

export const observability = new ObservabilityService();
