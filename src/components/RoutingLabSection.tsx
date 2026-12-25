import React, { useMemo, useState } from 'react';
import { Activity, Lock, RotateCcw, ServerCrash, Server } from 'lucide-react';
import {
  CLUSTER_NODES,
  ClusterNode,
  ORIGIN_NODES,
  OriginNode,
} from '../data/labData';

// Compact geographic continent polygons ([lon, lat]) used to render the
// stylized dot-matrix world lattice without external map libraries.
const CONTINENT_POLYGONS: [number, number][][] = [
  // North America
  [
    [-168, 66], [-145, 70], [-115, 70], [-95, 68], [-82, 62], [-64, 60],
    [-55, 50], [-65, 44], [-75, 36], [-80, 26], [-85, 29], [-96, 28],
    [-97, 20], [-88, 16], [-82, 9], [-78, 8], [-84, 10], [-93, 15],
    [-106, 21], [-115, 31], [-124, 42], [-131, 52], [-145, 60], [-163, 56],
  ],
  // Greenland
  [
    [-52, 62], [-34, 66], [-20, 74], [-22, 82], [-50, 82], [-68, 76], [-56, 68],
  ],
  // South America
  [
    [-78, 10], [-62, 10], [-50, 1], [-35, -6], [-38, -16], [-45, -24],
    [-54, -34], [-64, -44], [-68, -54], [-74, -50], [-72, -32], [-71, -18],
    [-81, -4],
  ],
  // Europe
  [
    [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [6, 60],
    [14, 68], [28, 70], [42, 66], [48, 54], [38, 46], [28, 41], [20, 40],
    [14, 45], [10, 44], [3, 42], [-4, 36],
  ],
  // UK & Ireland
  [
    [-10, 52], [-6, 58], [1, 57], [2, 51], [-5, 50],
  ],
  // Africa
  [
    [-17, 15], [-6, 35], [10, 36], [24, 32], [33, 30], [42, 12], [51, 11],
    [41, -4], [40, -16], [32, -26], [26, -34], [18, -34], [13, -20],
    [10, -4], [3, 5], [-8, 5], [-16, 11],
  ],
  // Asia
  [
    [28, 42], [44, 44], [46, 56], [56, 66], [82, 72], [116, 72], [148, 69],
    [172, 64], [156, 54], [140, 46], [130, 36], [122, 32], [120, 22],
    [110, 20], [108, 12], [102, 4], [98, 12], [90, 22], [80, 10], [72, 18],
    [66, 25], [56, 26], [54, 16], [44, 14], [36, 32], [28, 37],
  ],
  // Japan
  [
    [130, 31], [136, 34], [141, 37], [145, 44], [141, 44], [137, 37], [132, 33],
  ],
  // Australia
  [
    [114, -22], [124, -15], [136, -12], [146, -18], [153, -28], [150, -37],
    [140, -38], [130, -33], [116, -34], [113, -26],
  ],
  // Maritime SE Asia / Indonesia stylized
  [
    [96, 4], [105, -5], [118, -8], [126, -4], [118, 2], [108, 1], [100, 3],
  ],
];

const MAP_WIDTH = 960;
const MAP_HEIGHT = 440;

function project(lon: number, lat: number): [number, number] {
  const x = ((lon + 180) / 360) * MAP_WIDTH;
  const clampedLat = Math.max(-60, Math.min(82, lat));
  const y = ((82 - clampedLat) / (82 - -60)) * MAP_HEIGHT;
  return [x, y];
}

function pointInPolygon(lon: number, lat: number, poly: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    const intersect =
      yi > lat !== yj > lat &&
      lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function haversineKm(a: { lon: number; lat: number }, b: { lon: number; lat: number }): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

function buildArcPath(x1: number, y1: number, x2: number, y2: number): string {
  const mx = (x1 + x2) / 2;
  const dist = Math.hypot(x2 - x1, y2 - y1);
  const lift = Math.min(130, Math.max(36, dist * 0.28));
  const my = Math.min(y1, y2) - lift;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

interface RouteLogEntry {
  id: number;
  time: string;
  message: string;
  tone: 'normal' | 'warn' | 'error';
}

export const RoutingLabSection: React.FC = () => {
  const [originId, setOriginId] = useState<string>('ldn');
  const [offlineIds, setOfflineIds] = useState<string[]>([]);
  const [euResidencyLock, setEuResidencyLock] = useState<boolean>(false);
  const [logs, setLogs] = useState<RouteLogEntry[]>([
    {
      id: 1,
      time: '00:00.0',
      message: 'Anycast control plane active across 4 regional clusters.',
      tone: 'normal',
    },
  ]);

  const mapDots = useMemo(() => {
    const dots: { x: number; y: number; key: string }[] = [];
    const lonStep = 4.2;
    const latStep = 4.2;
    for (let lat = -54; lat <= 80; lat += latStep) {
      for (let lon = -170; lon <= 174; lon += lonStep) {
        if (CONTINENT_POLYGONS.some((poly) => pointInPolygon(lon, lat, poly))) {
          const [x, y] = project(lon, lat);
          dots.push({ x, y, key: `${lon}_${lat}` });
        }
      }
    }
    return dots;
  }, []);

  const origin: OriginNode =
    ORIGIN_NODES.find((o) => o.id === originId) ?? ORIGIN_NODES[0];

  const routing = useMemo(() => {
    const ranked = CLUSTER_NODES.map((cluster) => {
      const distanceKm = Math.round(haversineKm(origin, cluster));
      // Approximate fiber RTT (speed of light in glass ~200km/ms, round trip + peering overhead)
      const rttMs = Math.max(8, Math.round(distanceKm / 92 + 9));
      const ttftMs = Math.round(92 + cluster.baseQueueMs + rttMs * 0.65);
      const isOffline = offlineIds.includes(cluster.id);
      const blockedByResidency = euResidencyLock && cluster.jurisdiction !== 'EU';
      return { cluster, distanceKm, rttMs, ttftMs, isOffline, blockedByResidency };
    }).sort((a, b) => a.rttMs - b.rttMs);

    const eligible = ranked.filter((r) => !r.isOffline && !r.blockedByResidency);
    const active = eligible[0] ?? null;
    const backup = eligible[1] ?? null;
    const failedNearest = ranked[0]?.isOffline ? ranked[0] : null;

    return { ranked, active, backup, failedNearest };
  }, [origin, offlineIds, euResidencyLock]);

  const appendLog = (message: string, tone: RouteLogEntry['tone'] = 'normal') => {
    const stamp = new Date().toLocaleTimeString('en-US', {
      hour12: false,
      minute: '2-digit',
      second: '2-digit',
    });
    setLogs((prev) => [{ id: Date.now() + Math.random(), time: stamp, message, tone }, ...prev].slice(0, 4));
  };

  const toggleCluster = (cluster: ClusterNode) => {
    const goingDown = !offlineIds.includes(cluster.id);
    setOfflineIds((prev) =>
      goingDown ? [...prev, cluster.id] : prev.filter((id) => id !== cluster.id)
    );
    if (goingDown) {
      appendLog(
        `Circuit breaker tripped on ${cluster.code}. Rerouting active traffic in <1.8s.`,
        'warn'
      );
    } else {
      appendLog(`${cluster.code} restored to healthy anycast rotation.`, 'normal');
    }
  };

  const handleToggleResidency = () => {
    const next = !euResidencyLock;
    setEuResidencyLock(next);
    appendLog(
      next
        ? 'EU residency pin enabled: cross-border egress outside eu-central-1 blocked.'
        : 'EU residency pin disabled: global geo-affinity routing resumed.',
      next ? 'warn' : 'normal'
    );
  };

  const handleReset = () => {
    setOfflineIds([]);
    setEuResidencyLock(false);
    setOriginId('ldn');
    appendLog('Topology reset to baseline active-active health.', 'normal');
  };

  const [ox, oy] = project(origin.lon, origin.lat);

  return (
    <section
      id="routing-lab"
      className="relative z-20 w-full py-20 sm:py-28 px-6 border-t border-outline-variant/60 bg-surface-container-lowest/80"
    >
      <div className="max-w-7xl mx-auto flex flex-col gap-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl flex flex-col gap-3">
            <p className="text-[13px] font-medium text-primary-container tracking-[0.02em] inline-flex items-center gap-2">
              <Activity className="w-3.5 h-3.5" aria-hidden="true" />
              Interactive Topology Simulator
            </p>
            <h2 className="font-display font-medium text-[30px] sm:text-[42px] leading-[1.12] tracking-[-0.015em] text-on-surface text-balance">
              Test regional failover live
            </h2>
            <p className="text-[15px] sm:text-[16px] leading-[1.6] text-on-surface-variant max-w-[62ch]">
              Choose your caller origin and click any cluster node to simulate an outage.
              Toggle EU residency pinning to verify compliance circuit-breaking never leaks traffic.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleToggleResidency}
              aria-pressed={euResidencyLock}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-[13px] font-medium border transition-colors ${
                euResidencyLock
                  ? 'bg-secondary-container border-primary-container text-on-surface'
                  : 'bg-surface-container border-outline-variant text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              EU Residency Pin: {euResidencyLock ? 'ON' : 'OFF'}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-medium bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>

        {/* Origin Selector */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[12px] uppercase tracking-[0.08em] text-on-surface-variant mr-2 font-mono">
            Caller Origin
          </span>
          {ORIGIN_NODES.map((item) => {
            const active = item.id === originId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setOriginId(item.id);
                  appendLog(`Origin switched to ${item.city} (${item.jurisdiction}).`, 'normal');
                }}
                className={`px-3.5 py-1.5 rounded-full text-[13px] font-medium border transition-colors ${
                  active
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface-container/70 text-on-surface-variant border-outline-variant hover:text-on-surface hover:border-outline'
                }`}
              >
                {item.city}
              </button>
            );
          })}
        </div>

        {/* Main Simulator Frame */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive Dot-Matrix Map */}
          <div className="lg:col-span-8 relative rounded-2xl bg-surface-container/65 border border-outline-variant/80 overflow-hidden p-4 sm:p-5 flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-outline-variant/50 text-[12px] font-mono text-on-surface-variant">
              <span className="inline-flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${
                    routing.active ? 'bg-primary-container' : 'bg-error'
                  }`}
                />
                {routing.active
                  ? `ACTIVE ROUTE · ${origin.city.toUpperCase()} → ${routing.active.cluster.code.toUpperCase()}`
                  : 'COMPLIANCE HOLD · NO ELIGIBLE CLUSTER IN JURISDICTION'}
              </span>
              <span>
                {routing.active ? `${routing.active.ttftMs}ms TTFT` : 'FAIL-CLOSED'}
              </span>
            </div>

            <svg
              viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
              className="w-full h-auto my-2 select-none"
              role="img"
              aria-label="Global inference cluster routing map"
            >
              {/* Subtle graticule lines */}
              {[110, 220, 330].map((y) => (
                <line
                  key={`lat-${y}`}
                  x1={0}
                  y1={y}
                  x2={MAP_WIDTH}
                  y2={y}
                  stroke="#2E2838"
                  strokeOpacity="0.35"
                  strokeDasharray="2 6"
                />
              ))}
              {[192, 384, 576, 768].map((x) => (
                <line
                  key={`lon-${x}`}
                  x1={x}
                  y1={0}
                  x2={x}
                  y2={MAP_HEIGHT}
                  stroke="#2E2838"
                  strokeOpacity="0.35"
                  strokeDasharray="2 6"
                />
              ))}

              {/* Dot-matrix continents */}
              <g>
                {mapDots.map((dot) => (
                  <circle
                    key={dot.key}
                    cx={dot.x}
                    cy={dot.y}
                    r={1.7}
                    fill="#3E3552"
                    fillOpacity="0.82"
                  />
                ))}
              </g>

              {/* Standby / blocked faint arcs */}
              {routing.ranked.map((entry) => {
                const [cx, cy] = project(entry.cluster.lon, entry.cluster.lat);
                const isSelected = routing.active?.cluster.id === entry.cluster.id;
                if (isSelected) return null;
                return (
                  <path
                    key={`idle-${entry.cluster.id}`}
                    d={buildArcPath(ox, oy, cx, cy)}
                    fill="none"
                    stroke={entry.isOffline ? '#FFB4AB' : '#7D7483'}
                    strokeOpacity={entry.isOffline ? 0.28 : 0.16}
                    strokeWidth={1.2}
                    strokeDasharray="3 5"
                  />
                );
              })}

              {/* Active primary packet arc */}
              {routing.active && (() => {
                const [tx, ty] = project(
                  routing.active.cluster.lon,
                  routing.active.cluster.lat
                );
                const d = buildArcPath(ox, oy, tx, ty);
                return (
                  <g>
                    <path
                      d={d}
                      fill="none"
                      stroke="#C084FC"
                      strokeOpacity="0.28"
                      strokeWidth="5"
                    />
                    <path
                      d={d}
                      fill="none"
                      stroke="#E879F9"
                      strokeWidth="2"
                      strokeDasharray="8 8"
                      className="animate-packet-flow"
                    />
                  </g>
                );
              })()}

              {/* Origin Node */}
              <g transform={`translate(${ox}, ${oy})`}>
                <circle r="11" fill="#F5F2F8" fillOpacity="0.14" />
                <circle r="5" fill="#F5F2F8" stroke="#08080C" strokeWidth="2" />
                <text
                  x="0"
                  y="-15"
                  textAnchor="middle"
                  fill="#F5F2F8"
                  fontSize="11"
                  fontFamily="Source Code Pro, monospace"
                >
                  {origin.city}
                </text>
              </g>

              {/* Cluster Nodes (clickable to toggle outage) */}
              {CLUSTER_NODES.map((cluster) => {
                const [cx, cy] = project(cluster.lon, cluster.lat);
                const isOffline = offlineIds.includes(cluster.id);
                const isActive = routing.active?.cluster.id === cluster.id;
                const blocked = euResidencyLock && cluster.jurisdiction !== 'EU';
                const nodeColor = isOffline
                  ? '#FFB4AB'
                  : isActive
                  ? '#E879F9'
                  : blocked
                  ? '#5B5368'
                  : '#C084FC';

                return (
                  <g
                    key={cluster.id}
                    transform={`translate(${cx}, ${cy})`}
                    role="button"
                    tabIndex={0}
                    aria-label={`${cluster.city} (${cluster.code}): ${isOffline ? 'offline, click to restore' : 'online, click to simulate outage'}`}
                    onClick={() => toggleCluster(cluster)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleCluster(cluster);
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                  >
                    {isActive && (
                      <circle
                        r="18"
                        fill="none"
                        stroke="#E879F9"
                        strokeOpacity="0.55"
                        strokeWidth="1.5"
                        className="animate-pulse-ring"
                      />
                    )}
                    <circle r="11" fill={nodeColor} fillOpacity="0.18" />
                    <circle
                      r="5.5"
                      fill={nodeColor}
                      stroke="#08080C"
                      strokeWidth="2"
                    />
                    <text
                      x="0"
                      y="21"
                      textAnchor="middle"
                      fill={isOffline ? '#FFB4AB' : '#F5F2F8'}
                      fontSize="10.5"
                      fontFamily="Source Code Pro, monospace"
                    >
                      {cluster.code}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-outline-variant/50 text-[12px] text-on-surface-variant">
              <span>Click any cluster dot above or card on the right to inject a fault.</span>
              <span className="font-mono">Illustrative great-circle model</span>
            </div>
          </div>

          {/* Right Panel: Cluster Health + Live Telemetry Log */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            <div className="flex flex-col gap-2.5">
              {routing.ranked.map((entry) => {
                const isSelected = routing.active?.cluster.id === entry.cluster.id;
                return (
                  <button
                    key={entry.cluster.id}
                    type="button"
                    onClick={() => toggleCluster(entry.cluster)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors ${
                      entry.isOffline
                        ? 'bg-surface-container-lowest border-error/50'
                        : isSelected
                        ? 'bg-surface-container-high border-primary-container'
                        : 'bg-surface-container/60 border-outline-variant/80 hover:border-outline'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {entry.isOffline ? (
                          <ServerCrash className="w-4 h-4 text-error shrink-0" />
                        ) : (
                          <Server
                            className={`w-4 h-4 shrink-0 ${
                              isSelected ? 'text-secondary' : 'text-primary-container'
                            }`}
                          />
                        )}
                        <span className="text-[14px] font-medium text-on-surface truncate">
                          {entry.cluster.city}
                        </span>
                      </div>
                      <span
                        className={`font-mono text-[11px] px-2 py-0.5 rounded-full ${
                          entry.isOffline
                            ? 'bg-error/15 text-error'
                            : entry.blockedByResidency
                            ? 'bg-surface-container-highest text-on-surface-variant'
                            : isSelected
                            ? 'bg-primary-container/20 text-primary-container'
                            : 'bg-surface-container-highest text-on-surface-variant'
                        }`}
                      >
                        {entry.isOffline
                          ? 'OFFLINE'
                          : entry.blockedByResidency
                          ? 'PIN-BLOCKED'
                          : isSelected
                          ? 'PRIMARY'
                          : 'STANDBY'}
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between font-mono text-[12px] text-on-surface-variant tabular-nums">
                      <span>{entry.cluster.code}</span>
                      <span>
                        {entry.isOffline ? '—' : `${entry.ttftMs}ms · ${entry.rttMs}ms RTT`}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Circuit Breaker Log */}
            <div className="flex-1 rounded-xl bg-surface-container-lowest border border-outline-variant/80 p-4 flex flex-col gap-2.5 min-h-[150px]">
              <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.06em] text-on-surface-variant">
                <span>Control Plane Events</span>
                <span>{offlineIds.length} degraded</span>
              </div>
              <div className="flex flex-col gap-2 font-mono text-[12px] leading-[1.45]">
                {logs.map((entry) => (
                  <div key={entry.id} className="flex gap-2">
                    <span className="text-outline shrink-0 tabular-nums">{entry.time}</span>
                    <span
                      className={
                        entry.tone === 'error'
                          ? 'text-error'
                          : entry.tone === 'warn'
                          ? 'text-secondary'
                          : 'text-on-surface/85'
                      }
                    >
                      {entry.message}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
