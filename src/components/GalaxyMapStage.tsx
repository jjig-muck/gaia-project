import { useMemo, useRef, useState } from "react";
import { RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import Engine, { Building, GaiaHex, Planet } from "../gp-engine";
import { BUILDING_KO } from "../data/gpKoDict";
import {
  PLANET_VISUALS,
  displayedHexCenter,
  factionColor,
  hexPolygonPoints,
  playerFederationLines,
} from "../utils/hexGeometry";

interface GalaxyMapStageProps {
  engine: Engine;
  selectableHexCoords: Set<string>;
  selectedCoord: string | null;
  onHexTap: (hex: GaiaHex) => void;
}

/** 배경 별 좌표 생성 (결정론적 의사 난수) */
const STARS = Array.from({ length: 72 }, (_, i) => {
  const s = (n: number) => {
    const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  return {
    x: s(1) * 100,
    y: s(2) * 100,
    r: 0.35 + s(3) * 1.1,
    delay: (s(4) * 3.5).toFixed(2),
    color: i % 5 === 0 ? "#bae6fd" : i % 7 === 0 ? "#e9d5ff" : "#ffffff",
  };
});

export function GalaxyMapStage({
  engine,
  selectableHexCoords,
  selectedCoord,
  onHexTap,
}: GalaxyMapStageProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number; moved: boolean } | null>(
    null
  );

  // 모든 헥스 좌표 및 전체 바운딩 박스 계산
  const { hexes, baseViewBox, centerX, centerY, spanW, spanH } = useMemo(() => {
    const allHexes = Array.from(engine.map.grid.values());
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    for (const h of allHexes) {
      const c = displayedHexCenter(h);
      if (c.x - 1.1 < minX) minX = c.x - 1.1;
      if (c.x + 1.1 > maxX) maxX = c.x + 1.1;
      if (c.y - 1.0 < minY) minY = c.y - 1.0;
      if (c.y + 1.0 > maxY) maxY = c.y + 1.0;
    }

    const pad = 0.7;
    const vx = minX - pad;
    const vy = minY - pad;
    const vw = maxX - minX + pad * 2;
    const vh = maxY - minY + pad * 2;

    return {
      hexes: allHexes,
      baseViewBox: { x: vx, y: vy, w: vw, h: vh },
      centerX: vx + vw / 2,
      centerY: vy + vh / 2,
      spanW: vw,
      spanH: vh,
    };
  }, [engine.map.grid]);

  // 현재 줌·팬이 적용된 viewBox
  const viewBoxStr = useMemo(() => {
    const w = baseViewBox.w / zoom;
    const h = baseViewBox.h / zoom;
    const x = centerX - w / 2 - pan.x;
    const y = centerY - h / 2 - pan.y;
    return `${x.toFixed(3)} ${y.toFixed(3)} ${w.toFixed(3)} ${h.toFixed(3)}`;
  }, [baseViewBox, centerX, centerY, zoom, pan]);

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.hypot(dx, dy) > 6) {
      dragRef.current.moved = true;
    }
    if (dragRef.current.moved) {
      const rect = e.currentTarget.getBoundingClientRect();
      const scaleX = spanW / zoom / Math.max(1, rect.width);
      const scaleY = spanH / zoom / Math.max(1, rect.height);
      setPan({
        x: Math.max(-spanW * 0.45, Math.min(spanW * 0.45, dragRef.current.origX + dx * scaleX)),
        y: Math.max(-spanH * 0.45, Math.min(spanH * 0.45, dragRef.current.origY + dy * scaleY)),
      });
    }
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const handleHexClick = (hex: GaiaHex) => {
    if (dragRef.current?.moved) return;
    onHexTap(hex);
  };

  return (
    <div
      style={{
        position: "relative",
        flex: 1,
        width: "100%",
        overflow: "hidden",
        background:
          "radial-gradient(circle at 22% 24%, rgba(56, 189, 248, 0.16), transparent 44%), radial-gradient(circle at 78% 70%, rgba(168, 85, 247, 0.18), transparent 46%), radial-gradient(circle at 50% 45%, rgba(16, 185, 129, 0.08), transparent 55%), #040713",
        touchAction: "none",
      }}
    >
      {/* 배경 별빛 레이어 */}
      <svg
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
        }}
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid slice"
      >
        {STARS.map((st, idx) => (
          <circle
            key={idx}
            cx={st.x}
            cy={st.y}
            r={st.r * 0.18}
            fill={st.color}
            className="star-twinkle"
            style={{ animationDelay: `${st.delay}s` }}
          />
        ))}
      </svg>

      {/* 은하 SVG 맵 본체 */}
      <svg
        viewBox={viewBoxStr}
        style={{
          width: "100%",
          height: "100%",
          display: "block",
          userSelect: "none",
          cursor: "grab",
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <defs>
          {(Object.keys(PLANET_VISUALS) as Array<Exclude<Planet, Planet.Empty>>).map((p) => {
            const v = PLANET_VISUALS[p];
            return (
              <radialGradient key={p} id={`planet-grad-${p}`} cx="32%" cy="28%" r="72%">
                <stop offset="0%" stopColor={v.light} />
                <stop offset="46%" stopColor={v.color} />
                <stop offset="100%" stopColor={v.dark} />
              </radialGradient>
            );
          })}
          <filter id="glow-select" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="0.14" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* 1) 기본 헥스 타일 배경 */}
        {hexes.map((hex) => {
          const c = displayedHexCenter(hex);
          const coord = hex.toString();
          const isSelectable = selectableHexCoords.has(coord);
          const isSelected = selectedCoord === coord;
          return (
            <g
              key={`base-${coord}`}
              onClick={() => handleHexClick(hex)}
              style={{ cursor: "pointer" }}
            >
              <polygon
                points={hexPolygonPoints(c.x, c.y, 0.99)}
                fill={
                  isSelected
                    ? "rgba(56, 189, 248, 0.24)"
                    : isSelectable
                      ? "rgba(52, 211, 153, 0.14)"
                      : "rgba(12, 20, 44, 0.62)"
                }
                stroke={
                  isSelected
                    ? "#38bdf8"
                    : isSelectable
                      ? "#fbbf24"
                      : "rgba(148, 163, 184, 0.22)"
                }
                strokeWidth={isSelected ? 0.11 : isSelectable ? 0.08 : 0.032}
              />
            </g>
          );
        })}

        {/* 2) 연방 연결선 레이어 */}
        {hexes.map((hex) => {
          const feds = hex.federations;
          if (!feds || feds.length === 0) return null;
          const c = displayedHexCenter(hex);
          return (
            <g key={`fed-${hex.toString()}`} transform={`translate(${c.x}, ${c.y})`} pointerEvents="none">
              {feds.map((pid) => {
                const pl = engine.players[pid];
                if (!pl) return null;
                const lines = playerFederationLines(engine.map.grid, hex, pl);
                return lines.map((line, i) => (
                  <path
                    key={`${pid}-${i}`}
                    d={line.path}
                    fill="none"
                    stroke={line.color}
                    strokeWidth={0.14}
                    strokeLinecap="round"
                    strokeOpacity={0.85}
                  />
                ));
              })}
            </g>
          );
        })}

        {/* 3) 행성 구체 + 건물 + 위성 + 가이아포머 */}
        {hexes.map((hex) => {
          const c = displayedHexCenter(hex);
          const coord = hex.toString();
          const planet = hex.data.planet;
          const visual = planet !== Planet.Empty ? PLANET_VISUALS[planet] : undefined;
          const building = hex.data.building;
          const owner = hex.data.player !== undefined ? engine.players[hex.data.player] : undefined;
          const ownerColor = factionColor(owner?.faction);
          const isSelectable = selectableHexCoords.has(coord);
          const isAdditionalMine = hex.data.additionalMine !== undefined;
          const additionalOwner = isAdditionalMine ? engine.players[hex.data.additionalMine] : undefined;
          const satellites = (hex.data.federations ?? []).filter((pid) => !hex.colonizedBy(pid));

          return (
            <g
              key={`obj-${coord}`}
              transform={`translate(${c.x}, ${c.y})`}
              onClick={() => handleHexClick(hex)}
              style={{ cursor: "pointer" }}
            >
              {/* 선택 가능 헥스 맥동 링 */}
              {isSelectable && (
                <polygon
                  points={hexPolygonPoints(0, 0, 0.91)}
                  fill="none"
                  stroke="#fbbf24"
                  strokeWidth={0.075}
                  className="hex-selectable-ring"
                />
              )}

              {/* 행성 3D 구체 */}
              {visual && (
                <g>
                  <circle
                    cx={0}
                    cy={0}
                    r={visual.radius}
                    fill={`url(#planet-grad-${planet})`}
                    stroke={visual.borderColor}
                    strokeWidth={0.045}
                  />
                  {/* 가이아 행성/초차원 행성 미묘한 대기광 */}
                  {(planet === Planet.Gaia || planet === Planet.Transdim || planet === Planet.Lost) && (
                    <circle
                      cx={0}
                      cy={0}
                      r={visual.radius + 0.08}
                      fill="none"
                      stroke={planet === Planet.Gaia ? "#4ade80" : planet === Planet.Lost ? "#7dd3fc" : "#c084fc"}
                      strokeWidth={0.03}
                      strokeOpacity={0.55}
                    />
                  )}
                </g>
              )}

              {/* 건물 렌더링 (공식 SVG) */}
              {building && owner && (
                <g>
                  {/* 종족 소유권 광채 링 */}
                  <circle
                    cx={0}
                    cy={0}
                    r={building === Building.GaiaFormer ? 0.36 : 0.48}
                    fill="rgba(5, 8, 20, 0.65)"
                    stroke={ownerColor}
                    strokeWidth={0.08}
                  />
                  <image
                    href={`./assets/buildings/${BUILDING_KO[building]?.svg ?? "mine.svg"}`}
                    x={-0.36}
                    y={-0.36}
                    width={0.72}
                    height={0.72}
                    preserveAspectRatio="xMidYMid meet"
                  />
                </g>
              )}

              {/* 란티다 기생 광산 표시 */}
              {isAdditionalMine && additionalOwner && (
                <g transform="translate(0.36, -0.34)">
                  <circle
                    cx={0}
                    cy={0}
                    r={0.22}
                    fill={factionColor(additionalOwner.faction)}
                    stroke="#0b1120"
                    strokeWidth={0.04}
                  />
                  <image
                    href="./assets/buildings/mine.svg"
                    x={-0.14}
                    y={-0.14}
                    width={0.28}
                    height={0.28}
                  />
                </g>
              )}

              {/* 위성 점 표시 */}
              {satellites.length > 0 && (
                <g>
                  {satellites.map((pid, idx) => {
                    const spl = engine.players[pid];
                    const angle = (idx / Math.max(1, satellites.length)) * Math.PI * 2;
                    const dist = building ? 0.68 : 0.24;
                    return (
                      <circle
                        key={`sat-${pid}-${idx}`}
                        cx={Math.cos(angle) * dist}
                        cy={Math.sin(angle) * dist}
                        r={0.14}
                        fill={factionColor(spl?.faction)}
                        stroke="#ffffff"
                        strokeWidth={0.035}
                      />
                    );
                  })}
                </g>
              )}

              {/* 미세 좌표 라벨 (행성이 있거나 선택 가능할 때만 은은하게 표시) */}
              {(visual || isSelectable) && (
                <text
                  x={0}
                  y={0.82}
                  textAnchor="middle"
                  fontSize={0.2}
                  fontWeight={700}
                  fill={isSelectable ? "#fde68a" : "rgba(226,232,240,0.52)"}
                  pointerEvents="none"
                >
                  {coord}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* 우측 상단 줌 컨트롤 */}
      <div
        style={{
          position: "absolute",
          top: 10,
          right: 10,
          display: "flex",
          flexDirection: "column",
          gap: 6,
          zIndex: 15,
        }}
      >
        <button
          className="gp-pill-btn"
          style={{ width: 34, height: 34, padding: 0, display: "flex", alignItems: "center", justifyContent: "center" }}
          onClick={() => setZoom((z) => Math.min(2.6, Number((z + 0.35).toFixed(2))))}
          aria-label="확대"
        >
          <ZoomIn size={15} />
        </button>
        <button
          className="gp-pill-btn"
          style={{ width: 34, height: 34, padding: 0, display: "flex", alignItems: "center", justifyContent: "center" }}
          onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.35).toFixed(2))))}
          aria-label="축소"
        >
          <ZoomOut size={15} />
        </button>
        <button
          className="gp-pill-btn"
          style={{ width: 34, height: 34, padding: 0, display: "flex", alignItems: "center", justifyContent: "center" }}
          onClick={() => {
            setZoom(1);
            setPan({ x: 0, y: 0 });
          }}
          aria-label="지도 초기화"
        >
          <RotateCcw size={14} />
        </button>
      </div>

      {/* 좌측 상단 선택 가능 헥스 안내 칩 */}
      {selectableHexCoords.size > 0 && (
        <div
          style={{
            position: "absolute",
            top: 10,
            left: 10,
            background: "rgba(15, 23, 42, 0.86)",
            border: "1px solid rgba(251, 191, 36, 0.55)",
            borderRadius: 999,
            padding: "4px 10px",
            fontSize: 10,
            fontWeight: 700,
            color: "#fde68a",
            pointerEvents: "none",
            zIndex: 15,
          }}
        >
          선택 가능 구역 {selectableHexCoords.size}곳
        </div>
      )}
    </div>
  );
}
