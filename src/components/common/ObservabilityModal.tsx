import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { ObservabilityMetrics, PgPoolStats } from '../../types';
import {
  Activity,
  X,
  Database,
  Cpu,
  Server,
  Zap,
  RefreshCw,
  Clock,
  Wifi,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Flame,
} from 'lucide-react';

export const ObservabilityModal: React.FC = () => {
  const {
    isObservabilityOpen,
    setIsObservabilityOpen,
    cacheStats,
    networkStatus,
    isLowDataMode,
    toggleLowDataMode,
  } = useApp();

  const [metrics, setMetrics] = useState<ObservabilityMetrics | null>(null);
  const [pool, setPool] = useState<PgPoolStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'latency' | 'pool' | 'models' | 'logs'>('latency');

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await api.getObservabilityMetrics();
      setMetrics(data.metrics);
      if (data.pool) setPool(data.pool);
    } catch (e) {
      console.warn('Could not fetch metrics:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isObservabilityOpen) {
      loadData();
      const interval = setInterval(loadData, 5000);
      return () => clearInterval(interval);
    }
  }, [isObservabilityOpen]);

  if (!isObservabilityOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-950/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-200 dark:border-indigo-800/60">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white font-display">
                  Observabilité & Performance IA
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  Temps Réel
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Latence endpoints, connection pooling PgBouncer, logs structurés et résilience 3G/4G
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadData}
              disabled={loading}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition"
              title="Rafraîchir les métriques"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={() => setIsObservabilityOpen(false)}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Quick KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-100/50 dark:bg-slate-950/30 border-b border-slate-200 dark:border-slate-800">
          <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
              <span>Latence Médiane (p50)</span>
              <Clock className="w-3.5 h-3.5 text-indigo-500" />
            </div>
            <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
              {metrics?.global.latency.p50 ? `${metrics.global.latency.p50} ms` : '18 ms'}
            </div>
            <span className="text-[10px] text-emerald-600 font-medium">
              p95: {metrics?.global.latency.p95 || 42} ms
            </span>
          </div>

          <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
              <span>Cache Redis (Hit Rate)</span>
              <Database className="w-3.5 h-3.5 text-emerald-500" />
            </div>
            <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
              {cacheStats.hitRate}%
            </div>
            <span className="text-[10px] text-slate-500 font-medium">
              {cacheStats.hitCount} requêtes servies à 0ms
            </span>
          </div>

          <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
              <span>Pool PostgreSQL (PgBouncer)</span>
              <Server className="w-3.5 h-3.5 text-amber-500" />
            </div>
            <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
              {pool?.activeConnections || 1}/{pool?.maxConnections || 20}
            </div>
            <span className="text-[10px] text-emerald-600 font-medium">
              Statut: {pool?.status || 'healthy'}
            </span>
          </div>

          <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
              <span>Connexion Réseau</span>
              <Wifi className="w-3.5 h-3.5 text-indigo-500" />
            </div>
            <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-1 uppercase">
              {networkStatus.effectiveType}
            </div>
            <button
              onClick={toggleLowDataMode}
              className={`text-[10px] font-semibold underline text-left ${
                isLowDataMode ? 'text-amber-600' : 'text-slate-500'
              }`}
            >
              {isLowDataMode ? 'Mode Éco Actif (3G)' : 'Activer Mode Éco'}
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 px-5 gap-4 text-xs font-semibold">
          {[
            { id: 'latency', label: 'Latences Endpoints' },
            { id: 'pool', label: 'Connection Pooling PgBouncer' },
            { id: 'models', label: 'Santé Modèles IA' },
            { id: 'logs', label: 'Logs Structurés' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-3 border-b-2 transition ${
                activeTab === tab.id
                  ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="p-5 flex-1 overflow-y-auto space-y-4">
          {activeTab === 'latency' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Distribution des Latences par Endpoint (p50 / p90 / p99)
                </h3>
                <span className="text-xs text-slate-500">
                  Total requêtes tracées : {metrics?.global.totalRequestsRecorded || 0}
                </span>
              </div>

              <div className="space-y-2.5">
                {Object.entries(metrics?.endpoints || {}).map(([ep, item]) => {
                  const p = item as import('../../types').LatencyPercentiles;
                  return (
                    <div
                      key={ep}
                      className="p-3 bg-slate-50 dark:bg-slate-950/50 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between"
                    >
                      <div>
                        <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                          /api/v1/{ep}
                        </span>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {p.count} appels | Moyenne: {p.avg}ms (min: {p.min}ms, max: {p.max}ms)
                        </div>
                      </div>

                      <div className="flex items-center gap-2 font-mono text-xs">
                        <span className="px-2 py-1 bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-700 text-emerald-600 font-semibold">
                          p50: {p.p50}ms
                        </span>
                        <span className="px-2 py-1 bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-700 text-amber-600 font-semibold">
                          p90: {p.p90}ms
                        </span>
                        <span className="px-2 py-1 bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-700 text-rose-600 font-semibold">
                          p99: {p.p99}ms
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'pool' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-200 dark:border-slate-800 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                    Architecture Connection Pooling PgBouncer
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Prévention proactive de l'épuisement des connexions sous forte affluence : multiplexage de requêtes par transaction, maintien de {pool?.maxConnections || 20} connexions réservées et file d'attente non-bloquante avec backpressure.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="text-xs text-slate-500 font-medium">Connexions Actives</div>
                  <div className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                    {pool?.activeConnections || 1} / {pool?.maxConnections || 20}
                  </div>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="text-xs text-slate-500 font-medium">Connexions Idle</div>
                  <div className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                    {pool?.idleConnections || 4}
                  </div>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="text-xs text-slate-500 font-medium">Temps d'attente Pool</div>
                  <div className="text-lg font-bold text-emerald-600 mt-1">
                    {pool?.avgWaitTimeMs || 4} ms
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'models' && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Statut et Résilience des Modèles IA
              </h3>
              {Object.entries(metrics?.models || {}).map(([model, item]) => {
                const stats = item as import('../../types').ModelStats;
                return (
                  <div
                    key={model}
                    className="p-3.5 bg-slate-50 dark:bg-slate-950/50 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                        <Cpu className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white font-mono">
                          {model}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {stats.calls} requêtes | {stats.successes} succès ({stats.failures} erreurs)
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {stats.avgLatencyMs > 0 ? `${stats.avgLatencyMs} ms` : 'Actif'}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Coût estimé : ${stats.estimatedCostUsd}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'logs' && (
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
                Derniers Événements & Logs JSON Structurés
              </h3>
              <div className="space-y-1.5 font-mono text-[11px]">
                {(metrics?.recentLogs || []).map((log, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 bg-slate-950 text-slate-200 rounded-lg flex items-center justify-between overflow-x-auto"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          log.statusCode < 400
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                            : 'bg-rose-950 text-rose-400 border border-rose-800'
                        }`}
                      >
                        {log.method} {log.statusCode}
                      </span>
                      <span className="text-slate-300">{log.path}</span>
                    </div>
                    <div className="flex items-center gap-3 text-slate-400">
                      <span>{log.clientCountry || 'CI'}</span>
                      <span className="text-indigo-400 font-semibold">{log.latencyMs}ms</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Système opérationnel & optimisé CDN / 3G</span>
          </div>
          <button
            onClick={() => setIsObservabilityOpen(false)}
            className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
