import { useMemo, useRef, useState } from "react";
import { RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import Engine, { Building, GaiaHex, Planet } from "../gp-engine";
import {
  GAIA_PLANET_TOKEN_IMG,
  LOST_PLANET_TOKEN_IMG,
  getPieceImageUrl,
  getSectorImageUrl,
} from "../data/gpRealAssets";
import {
  HEX_SPREAD,
  displayedHexCenter,
  factionColor,
  hexCenter,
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
const STARS = Array.from({ length: 64 }, (_, i) => {
  const s = (n: number) => {
    const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  return {
    x: s(1) * 100,
    y: s(2) * 100,
    r: 0.3 + s(3) * 0.9,
    delay: (s(4) * 3.5).toFixed(2),
    color: i % 5 === 0 ? "#bae6fd" : i % 7 === 0 ? "#e9d5ff" : "#ffffff",
  };
});

/** 실물 섹터 이미지의 SVG 단위 폭·높이 (R=1 flat-top hex 기준: 가로 5*sqrt(3), 세로 8) */
const SECTOR_IMG_W = 5 * Math.sqrt(3);
const SECTOR_IMG_H = 8.0;

/** 섹터가 회전 0일 때 가이아 행성(g)이 있는 위치 집합인지 확인하지 못할 때를 대비한 변환 가이아 판별 */
const INITIAL_GAIA_SECTORS = new Set(["3", "5A", "5B", "6A", "6B", "7A", "7B", "9", "10"]);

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
  const { hexes, sectors, baseViewBox, centerX, centerY, spanW, spanH } = useMemo(() => {
    const allHexes = Array.from(engine.map.grid.values());
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    for (const h of allHexes) {
      const c = displayedHexCenter(h);
      if (c.x - 1.08 < minX) minX = c.x - 1.08;
      if (c.x + 1.08 > maxX) maxX = c.x + 1.08;
      if (c.y - 0.96 < minY) minY = c.y - 0.96;
      if (c.y + 0.96 > maxY) maxY = c.y + 0.96;
    }

    const pad = 0.5;
    const vx = minX - pad;
    const vy = minY - pad;
    const vw = maxX - minX + pad * 2;
    const vh = maxY - minY + pad * 2;

    const placedSectors = (engine.map.placement?.sectors ?? []).map((s) => {
      const center = s.center ? hexCenter(s.center) : { x: 0, y: 0 };
      return {
        sector: s.sector,
        cx: center.x * HEX_SPREAD,
        cy: center.y * HEX_SPREAD,
        // 엔진 회전각 검증 완료 공식: angleDeg = -30 + 60 * s.rotation
        angleDeg: -30 + 60 * s.rotation,
        imgUrl: getSectorImageUrl(s.sector),
      };
    });

    return {
      hexes: allHexes,
      sectors: placedSectors,
      baseViewBox: { x: vx, y: vy, w: vw, h: vh },
      centerX: vx + vw / 2,
      centerY: vy + vh / 2,
      spanW: vw,
      spanH: vh,
    };
  }, [engine.map.grid, engine.map.placement]);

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
          "radial-gradient(circle at 22% 24%, rgba(56, 189, 248, 0.14), transparent 44%), radial-gradient(circle at 78% 70%, rgba(168, 85, 247, 0.16), transparent 46%), #03050f",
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

      {/* 실물 은하 SVG 맵 본체 */}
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
          {/* 실물 3D 피규어 선명화 후광 필터 */}
          <filter id="piece-pop" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="0" stdDeviation="0.06" floodColor="#ffffff" floodOpacity="0.85" />
            <feDropShadow dx="0" dy="0.06" stdDeviation="0.08" floodColor="#000000" floodOpacity="0.95" />
          </filter>
        </defs>

        {/* 1) 실물 은하 섹터 타일 PNG 레이어 (수학적으로 검증된 회전 공식 적용) */}
        {sectors.map((s) => (
          <g
            key={`sector-${s.sector}`}
            transform={`translate(${s.cx.toFixed(3)}, ${s.cy.toFixed(3)}) rotate(${s.angleDeg})`}
            pointerEvents="none"
          >
            <image
              href={s.imgUrl}
              x={-SECTOR_IMG_W / 2}
              y={-SECTOR_IMG_H / 2}
              width={SECTOR_IMG_W}
              height={SECTOR_IMG_H}
              preserveAspectRatio="none"
            />
          </g>
        ))}

        {/* 2) 투명 인터랙티브 헥스 히트박스 + 선택/가능 하이라이트 */}
        {hexes.map((hex) => {
          const c = displayedHexCenter(hex);
          const coord = hex.toString();
          const isSelectable = selectableHexCoords.has(coord);
          const isSelected = selectedCoord === coord;
          return (
            <g
              key={`hit-${coord}`}
              onClick={() => handleHexClick(hex)}
              style={{ cursor: "pointer" }}
            >
              <polygon
                points={hexPolygonPoints(c.x, c.y, 0.97)}
                fill={
                  isSelected
                    ? "rgba(56, 189, 248, 0.25)"
                    : isSelectable
                      ? "rgba(251, 191, 36, 0.14)"
                      : "rgba(0, 0, 0, 0)"
                }
                stroke={
                  isSelected
                    ? "#38bdf8"
                    : isSelectable
                      ? "#fbbf24"
                      : "rgba(255, 255, 255, 0.04)"
                }
                strokeWidth={isSelected ? 0.12 : isSelectable ? 0.085 : 0.02}
              />
            </g>
          );
        })}

        {/* 3) 연방 네온 연결선 레이어 */}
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
                    strokeWidth={0.16}
                    strokeLinecap="round"
                    strokeOpacity={0.9}
                  />
                ));
              })}
            </g>
          );
        })}

        {/* 4) 동적 행성 토큰(가이아 변환/잃어버린 행성) + 실물 3D 입체 피규어 + 위성 */}
        {hexes.map((hex) => {
          const c = displayedHexCenter(hex);
          const coord = hex.toString();
          const planet = hex.data.planet;
          const building = hex.data.building;
          const owner = hex.data.player !== undefined ? engine.players[hex.data.player] : undefined;
          const ownerColor = factionColor(owner?.faction);
          const isSelectable = selectableHexCoords.has(coord);
          const isAdditionalMine = hex.data.additionalMine !== undefined;
          const additionalOwner = isAdditionalMine ? engine.players[hex.data.additionalMine] : undefined;
          const satellites = (hex.data.federations ?? []).filter((pid) => !hex.colonizedBy(pid));
          const isLostPlanet = planet === Planet.Lost;
          // 초차원에서 가이아로 변환된 행성(또는 가이아포머 이후 가이아 행성)은 섹터 이미지의 보라색 위에 가이아 토큰을 덮어줌
          const isDynamicGaia =
            planet === Planet.Gaia &&
            (hex.data.building === Building.GaiaFormer ||
              !INITIAL_GAIA_SECTORS.has(hex.data.sector));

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
                  stroke="#fde047"
                  strokeWidth={0.08}
                  className="hex-selectable-ring"
                />
              )}

              {/* 잃어버린 행성 실물 토큰 */}
              {isLostPlanet && (
                <image
                  href={LOST_PLANET_TOKEN_IMG}
                  x={-0.66}
                  y={-0.66}
                  width={1.32}
                  height={1.32}
                  preserveAspectRatio="xMidYMid meet"
                />
              )}

              {/* 동적 변환 가이아 행성 토큰 */}
              {isDynamicGaia && (
                <image
                  href={GAIA_PLANET_TOKEN_IMG}
                  x={-0.64}
                  y={-0.64}
                  width={1.28}
                  height={1.28}
                  preserveAspectRatio="xMidYMid meet"
                />
              )}

              {/* 실물 3D 입체 건물 피규어 PNG */}
              {building && owner && (
                <g>
                  <circle
                    cx={0}
                    cy={0}
                    r={building === Building.GaiaFormer ? 0.34 : 0.49}
                    fill="rgba(5, 8, 20, 0.35)"
                    stroke={ownerColor}
                    strokeWidth={0.09}
                  />
                  <image
                    href={getPieceImageUrl(owner.faction, building)}
                    x={-0.46}
                    y={-0.5}
                    width={0.92}
                    height={0.92}
                    filter="url(#piece-pop)"
                    style={{ filter: "brightness(1.22)" }}
                    preserveAspectRatio="xMidYMid meet"
                  />
                </g>
              )}

              {/* 란티다 기생 광산 (실물 3D 피규어) */}
              {isAdditionalMine && additionalOwner && (
                <g transform="translate(0.42, -0.34)">
                  <circle
                    cx={0}
                    cy={0}
                    r={0.26}
                    fill="rgba(5, 8, 20, 0.65)"
                    stroke={factionColor(additionalOwner.faction)}
                    strokeWidth={0.055}
                  />
                  <image
                    href={getPieceImageUrl(additionalOwner.faction, Building.Mine)}
                    x={-0.21}
                    y={-0.22}
                    width={0.42}
                    height={0.42}
                    filter="url(#piece-pop)"
                  />
                </g>
              )}

              {/* 실물 3D 위성 피규어 */}
              {satellites.length > 0 && (
                <g>
                  {satellites.map((pid, idx) => {
                    const spl = engine.players[pid];
                    const angle = (idx / Math.max(1, satellites.length)) * Math.PI * 2;
                    const dist = building ? 0.66 : 0.22;
                    return (
                      <g
                        key={`sat-${pid}-${idx}`}
                        transform={`translate(${(Math.cos(angle) * dist).toFixed(3)}, ${(Math.sin(angle) * dist).toFixed(3)})`}
                      >
                        <circle
                          cx={0}
                          cy={0}
                          r={0.18}
                          fill="rgba(5,8,20,0.65)"
                          stroke={factionColor(spl?.faction)}
                          strokeWidth={0.04}
                        />
                        <image
                          href={getPieceImageUrl(spl?.faction, "sat")}
                          x={-0.16}
                          y={-0.16}
                          width={0.32}
                          height={0.32}
                          filter="url(#piece-pop)"
                        />
                      </g>
                    );
                  })}
                </g>
              )}

              {/* 선택 가능 구역 미세 좌표 */}
              {isSelectable && (
                <text
                  x={0}
                  y={0.83}
                  textAnchor="middle"
                  fontSize={0.22}
                  fontWeight={800}
                  fill="#fef08a"
                  stroke="rgba(5,8,20,0.9)"
                  strokeWidth={0.05}
                  paintOrder="stroke"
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
          onClick={() => setZoom((z) => Math.min(2.8, Number((z + 0.4).toFixed(2))))}
          aria-label="확대"
        >
          <ZoomIn size={15} />
        </button>
        <button
          className="gp-pill-btn"
          style={{ width: 34, height: 34, padding: 0, display: "flex", alignItems: "center", justifyContent: "center" }}
          onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.4).toFixed(2))))}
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
            background: "rgba(15, 23, 42, 0.88)",
            border: "1px solid rgba(251, 191, 36, 0.65)",
            borderRadius: 999,
            padding: "4px 10px",
            fontSize: 10,
            fontWeight: 800,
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
