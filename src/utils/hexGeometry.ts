import { Direction, Grid } from "hexagrid";
import { CubeCoordinatesPartial } from "hexagrid/src/cubecoordinates";
import { Faction, GaiaHex, Planet, Player, factionPlanet } from "../gp-engine";

/** 연방 경계선 SVG 패스 정보 */
export type FederationLine = { path: string; color: string };

/** 정육각형 세로 간격 상수 (sqrt(3) / 2) */
const V_SPACING = Math.sqrt(3) / 2;

/** 섹터 간 미세 간격 비율 (1%) */
export const HEX_SPREAD = 1.01;

/** 행성별 시각 정보 (3D 구체 그라디언트, 테두리, 반경) */
export interface PlanetVisual {
  radius: number;
  color: string;
  borderColor: string;
  light: string;
  dark: string;
  textColor: string;
}

export const PLANET_VISUALS: Record<Exclude<Planet, Planet.Empty>, PlanetVisual> = {
  [Planet.Swamp]: {
    radius: 0.66,
    color: "#8b5210",
    borderColor: "#b87628",
    light: "#d9a054",
    dark: "#3b2004",
    textColor: "#ffffff",
  },
  [Planet.Desert]: {
    radius: 0.66,
    color: "#e6df1f",
    borderColor: "#b8a918",
    light: "#fffeb8",
    dark: "#8c8208",
    textColor: "#1a1a05",
  },
  [Planet.Terra]: {
    radius: 0.66,
    color: "#2285f2",
    borderColor: "#5eb0ff",
    light: "#b5dcff",
    dark: "#0a3f87",
    textColor: "#ffffff",
  },
  [Planet.Volcanic]: {
    radius: 0.66,
    color: "#ff8c08",
    borderColor: "#ff531a",
    light: "#ffd48c",
    dark: "#9e3700",
    textColor: "#1a0e00",
  },
  [Planet.Oxide]: {
    radius: 0.66,
    color: "#ef2c1f",
    borderColor: "#ff8c7a",
    light: "#ff9b8f",
    dark: "#820b05",
    textColor: "#ffffff",
  },
  [Planet.Titanium]: {
    radius: 0.66,
    color: "#8d93a1",
    borderColor: "#cfd5e2",
    light: "#e3e7f0",
    dark: "#3e424d",
    textColor: "#ffffff",
  },
  [Planet.Ice]: {
    radius: 0.66,
    color: "#eaf7f4",
    borderColor: "#40d9d9",
    light: "#ffffff",
    dark: "#8eb8b0",
    textColor: "#0c2224",
  },
  [Planet.Gaia]: {
    radius: 0.66,
    color: "#16a834",
    borderColor: "#4fe06b",
    light: "#86ed80",
    dark: "#055216",
    textColor: "#ffffff",
  },
  [Planet.Transdim]: {
    radius: 0.54,
    color: "#9d4bff",
    borderColor: "#c88cff",
    light: "#e0c2ff",
    dark: "#4d149c",
    textColor: "#ffffff",
  },
  [Planet.Lost]: {
    radius: 0.56,
    color: "#0e5a8a",
    borderColor: "#7fd1ff",
    light: "#69b9e6",
    dark: "#032136",
    textColor: "#ffffff",
  },
  [Planet.Asteroid]: {
    radius: 0.52,
    color: "#f266ab",
    borderColor: "#d93d8a",
    light: "#ffc0dd",
    dark: "#8c1e58",
    textColor: "#ffffff",
  },
  [Planet.Protoplanet]: {
    radius: 0.52,
    color: "#2ecfc2",
    borderColor: "#1a9e94",
    light: "#a8f0e8",
    dark: "#0d665f",
    textColor: "#0a2624",
  },
};

/** 종족 대표 색상 반환 */
export function factionColor(faction: Faction | "gen" | undefined): string {
  if (!faction || faction === "gen") {
    return "#cbd5e1";
  }
  const planet = factionPlanet(faction);
  if (planet === Planet.Empty) {
    return "#cbd5e1";
  }
  return PLANET_VISUALS[planet]?.color ?? "#cbd5e1";
}

/** 종족 대표 글자 색상 반환 (배경 대비 확보용) */
export function factionTextColor(faction: Faction | undefined): string {
  if (!faction) return "#0f172a";
  const planet = factionPlanet(faction);
  if (planet === Planet.Empty) return "#0f172a";
  return PLANET_VISUALS[planet]?.textColor ?? "#ffffff";
}

/** 색상 밝기 조절 유틸 */
export function lightenDarkenColor(col: string, amt: number): string {
  let usePound = false;
  let hex = col;
  if (hex.startsWith("#")) {
    hex = hex.slice(1);
    usePound = true;
  }
  const num = parseInt(hex, 16);
  const clamp = (v: number) => Math.max(0, Math.min(255, v));
  const r = clamp((num >> 16) + amt);
  const g = clamp(((num >> 8) & 0x00ff) + amt);
  const b = clamp((num & 0x0000ff) + amt);
  const out = ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  return usePound ? `#${out}` : out;
}

/** 큐브 좌표 기준 헥스 중심 위치 계산 */
export function hexCenter(hex: CubeCoordinatesPartial, radius = 1): { x: number; y: number } {
  return {
    x: hex.r * 1.5 * radius,
    y: -(2 * hex.q + hex.r) * V_SPACING * radius,
  };
}

/** 섹터 간 미세 간격이 적용된 화면 표시용 중심 좌표 */
export function displayedHexCenter(hex: GaiaHex): { x: number; y: number } {
  const point = hexCenter(hex);
  const relative = hex.relativeCoordinates;
  if (!relative) {
    return { x: point.x * HEX_SPREAD, y: point.y * HEX_SPREAD };
  }
  const sectorCenter = hexCenter({ q: hex.q - relative.q, r: hex.r - relative.r });
  return {
    x: point.x + sectorCenter.x * (HEX_SPREAD - 1),
    y: point.y + sectorCenter.y * (HEX_SPREAD - 1),
  };
}

/** 정육각형 꼭짓점 6개 좌표 */
export function hexCorners(radius = 1): Array<{ x: number; y: number }> {
  return [
    { x: -radius, y: 0 },
    { x: -radius / 2, y: -V_SPACING * radius },
    { x: radius / 2, y: -V_SPACING * radius },
    { x: radius, y: 0 },
    { x: radius / 2, y: V_SPACING * radius },
    { x: -radius / 2, y: V_SPACING * radius },
  ];
}

/** 꼭짓점 배열을 SVG points 문자열로 변환 */
export function hexPolygonPoints(cx: number, cy: number, radius = 1): string {
  return hexCorners(radius)
    .map((pt) => `${(cx + pt.x).toFixed(3)},${(cy + pt.y).toFixed(3)}`)
    .join(" ");
}

function rotateRight(d: Direction, times: number): Direction {
  if (times === 0) {
    return d;
  }
  return rotateRight(d === Direction.NorthWest ? Direction.North : (2 * d) as Direction, times - 1);
}

/** 특정 헥스에 그려야 할 플레이어의 연방 연결선 SVG 패스 목록 */
export function playerFederationLines(grid: Grid<GaiaHex>, hex: GaiaHex, player: Player): FederationLine[] {
  const directions = Direction.list().filter((d) => grid.neighbour(hex, d)?.federations?.includes(player.player));
  const center = displayedHexCenter(hex);
  const color = lightenDarkenColor(factionColor(player.faction), 35);

  const midpoint = (direction: Direction) => {
    const neighbour = grid.neighbour(hex, direction);
    if (!neighbour) return "0 0";
    const np = displayedHexCenter(neighbour);
    return `${((np.x - center.x) / 2).toFixed(3)} ${((np.y - center.y) / 2).toFixed(3)}`;
  };

  const arcs: FederationLine[] = [];
  const skipped: Direction[] = [];
  for (const direction of directions) {
    const r = rotateRight(direction, 2);
    if (directions.includes(r)) {
      if (!directions.includes(rotateRight(direction, 3))) {
        skipped.push(direction);
      }
      if (!directions.includes(rotateRight(direction, 5))) {
        skipped.push(r);
      }
      arcs.push({
        path: `M ${midpoint(direction)} Q 0 0 ${midpoint(r)}`,
        color,
      });
    }
  }

  const hasBuilding = hex.colonizedBy(player.player);

  return directions
    .flatMap((direction) => {
      const neighbour = grid.neighbour(hex, direction);
      if (!neighbour) return [];
      const connectsBuildings = neighbour.colonizedBy(player.player) && hasBuilding;
      if (!connectsBuildings && skipped.includes(direction)) {
        return [];
      }
      return [
        {
          path: `M 0 0 L ${midpoint(direction)}`,
          color,
        },
      ];
    })
    .concat(arcs);
}
