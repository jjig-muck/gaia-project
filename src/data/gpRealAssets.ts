import {
  AdvTechTile,
  Booster,
  Building,
  Faction,
  Federation,
  FinalTile,
  Planet,
  ScoringTile,
  TechTile,
  factionPlanet,
} from "../gp-engine";

/** 종족의 고향 행성 코드 → 실물 피규어 색상 접두어 */
const PLANET_PIECE_PREFIX: Partial<Record<Planet, string>> = {
  [Planet.Desert]: "desert",
  [Planet.Ice]: "ice",
  [Planet.Oxide]: "oxide",
  [Planet.Swamp]: "swamp",
  [Planet.Terra]: "terra",
  [Planet.Titanium]: "titanium",
  [Planet.Volcanic]: "volcanic",
};

/** 섹터 ID ("1".."10", "5A", "5B" 등) → 실물 섹터 PNG URL */
export function getSectorImageUrl(sectorId: string): string {
  const clean = sectorId.trim().toUpperCase();
  if (clean === "5A") return "./assets/real/sectors/sector5.png";
  if (clean === "5B") return "./assets/real/sectors/sector5b.png";
  if (clean === "6A") return "./assets/real/sectors/sector6.png";
  if (clean === "6B") return "./assets/real/sectors/sector6b.png";
  if (clean === "7A") return "./assets/real/sectors/sector7.png";
  if (clean === "7B") return "./assets/real/sectors/sector7b.png";
  const num = clean.replace(/[^0-9]/g, "");
  return `./assets/real/sectors/sector${num || "1"}.png`;
}

/** 건물 또는 위성 → 실물 3D 입체 피규어 PNG URL */
export function getPieceImageUrl(
  faction: Faction | undefined,
  building: Building | "sat"
): string {
  if (building === Building.SpaceStation) {
    return "./assets/buildings/space-station.svg";
  }
  const planet = faction ? factionPlanet(faction) : Planet.Terra;
  const prefix = PLANET_PIECE_PREFIX[planet] ?? "terra";
  let code = "mine";
  switch (building) {
    case Building.Mine:
      code = "mine";
      break;
    case Building.TradingStation:
      code = "ts";
      break;
    case Building.ResearchLab:
      code = "lab";
      break;
    case Building.Academy1:
    case Building.Academy2:
      code = "ac";
      break;
    case Building.PlanetaryInstitute:
      code = "pi";
      break;
    case Building.GaiaFormer:
      code = "gf";
      break;
    case "sat":
      code = "sat";
      break;
    default:
      code = "mine";
  }
  return `./assets/real/pieces/${prefix}-${code}.png`;
}

/** 실물 연구 보드판 URL */
export const RESEARCH_BOARD_IMG = "./assets/real/boards/research_board.png";

/** 동적 변환 가이아 행성 / 잃어버린 행성 토큰 URL */
export const GAIA_PLANET_TOKEN_IMG = "./assets/real/tiles/gaia-planet.png";
export const LOST_PLANET_TOKEN_IMG = "./assets/real/tiles/lost-planet.png";

/** 라운드 부스터 10종 실물 PNG 매핑 */
export const BOOSTER_IMG: Partial<Record<Booster, string>> = {
  [Booster.Booster1]: "./assets/real/tiles/BOOknw.png",
  [Booster.Booster2]: "./assets/real/tiles/BOOpwt.png",
  [Booster.Booster3]: "./assets/real/tiles/BOOqic.png",
  [Booster.Booster4]: "./assets/real/tiles/BOOter.png",
  [Booster.Booster5]: "./assets/real/tiles/BOOnav.png",
  [Booster.Booster6]: "./assets/real/tiles/BOOmin.png",
  [Booster.Booster7]: "./assets/real/tiles/BOOtrs.png",
  [Booster.Booster8]: "./assets/real/tiles/BOOlab.png",
  [Booster.Booster9]: "./assets/real/tiles/BOOpia.png",
  [Booster.Booster10]: "./assets/real/tiles/BOOgai.png",
};

/** 기본 기술 타일 9종 실물 PNG 매핑 */
export const TECH_TILE_IMG: Record<TechTile, string> = {
  [TechTile.Tech1]: "./assets/real/tiles/TECqic.png",
  [TechTile.Tech2]: "./assets/real/tiles/TECtyp.png",
  [TechTile.Tech3]: "./assets/real/tiles/TECpia.png",
  [TechTile.Tech4]: "./assets/real/tiles/TECvps.png",
  [TechTile.Tech5]: "./assets/real/tiles/TECore.png",
  [TechTile.Tech6]: "./assets/real/tiles/TECknw.png",
  [TechTile.Tech7]: "./assets/real/tiles/TECgai.png",
  [TechTile.Tech8]: "./assets/real/tiles/TECcre.png",
  [TechTile.Tech9]: "./assets/real/tiles/TECpow.png",
};

/** 고급 기술 타일 15종 실물 PNG 매핑 */
export const ADV_TECH_IMG: Partial<Record<string, string>> = {
  [AdvTechTile.AdvTech1]: "./assets/real/tiles/ADVfedP.png",
  [AdvTechTile.AdvTech2]: "./assets/real/tiles/ADVstp.png",
  [AdvTechTile.AdvTech3]: "./assets/real/tiles/ADVqic.png",
  [AdvTechTile.AdvTech4]: "./assets/real/tiles/ADVminV.png",
  [AdvTechTile.AdvTech5]: "./assets/real/tiles/ADVlab.png",
  [AdvTechTile.AdvTech6]: "./assets/real/tiles/ADVsecO.png",
  [AdvTechTile.AdvTech7]: "./assets/real/tiles/ADVtyp.png",
  [AdvTechTile.AdvTech8]: "./assets/real/tiles/ADVgai.png",
  [AdvTechTile.AdvTech9]: "./assets/real/tiles/ADVtrsV.png",
  [AdvTechTile.AdvTech10]: "./assets/real/tiles/ADVsecV.png",
  [AdvTechTile.AdvTech11]: "./assets/real/tiles/ADVore.png",
  [AdvTechTile.AdvTech12]: "./assets/real/tiles/ADVfedV.png",
  [AdvTechTile.AdvTech13]: "./assets/real/tiles/ADVknw.png",
  [AdvTechTile.AdvTech14]: "./assets/real/tiles/ADVminB.png",
  [AdvTechTile.AdvTech15]: "./assets/real/tiles/ADVtrsB.png",
};

/** 연방 토큰 7종 실물 PNG 매핑 */
export const FEDERATION_IMG: Record<Federation, string> = {
  [Federation.Fed1]: "./assets/real/tiles/FEDvps.png",
  [Federation.Fed2]: "./assets/real/tiles/FEDqic.png",
  [Federation.Fed3]: "./assets/real/tiles/FEDpwt.png",
  [Federation.Fed4]: "./assets/real/tiles/FEDore.png",
  [Federation.Fed5]: "./assets/real/tiles/FEDcre.png",
  [Federation.Fed6]: "./assets/real/tiles/FEDknw.png",
  [Federation.Gleens]: "./assets/real/tiles/FEDgle.png",
};

/** 라운드 점수 타일 10종 실물 PNG 매핑 */
export const SCORING_TILE_IMG: Partial<Record<ScoringTile, string>> = {
  [ScoringTile.Score1]: "./assets/real/tiles/RNDter.png",
  [ScoringTile.Score2]: "./assets/real/tiles/RNDstp.png",
  [ScoringTile.Score3]: "./assets/real/tiles/RNDmin.png",
  [ScoringTile.Score4]: "./assets/real/tiles/RNDfed.png",
  [ScoringTile.Score5]: "./assets/real/tiles/RNDtrs4.png",
  [ScoringTile.Score6]: "./assets/real/tiles/RNDgai4.png",
  [ScoringTile.Score7]: "./assets/real/tiles/RNDpia.png",
  [ScoringTile.Score8]: "./assets/real/tiles/RNDtrs3.png",
  [ScoringTile.Score9]: "./assets/real/tiles/RNDgai3.png",
  [ScoringTile.Score10]: "./assets/real/tiles/RNDpia.png",
};

/** 최종 점수 타일 6종 실물 PNG 매핑 */
export const FINAL_TILE_IMG: Partial<Record<FinalTile, string>> = {
  [FinalTile.Structure]: "./assets/real/tiles/FINbld.png",
  [FinalTile.StructureFed]: "./assets/real/tiles/FINfed.png",
  [FinalTile.PlanetType]: "./assets/real/tiles/FINtyp.png",
  [FinalTile.Gaia]: "./assets/real/tiles/FINgai.png",
  [FinalTile.Sector]: "./assets/real/tiles/FINsec.png",
  [FinalTile.Satellite]: "./assets/real/tiles/FINsat.png",
};

/** 기술 타일 ID로 기본/고급 실물 PNG URL 통합 조회 */
export function getAnyTechImgUrl(tileId: string): string | undefined {
  return (TECH_TILE_IMG as Record<string, string>)[tileId] ?? ADV_TECH_IMG[tileId];
}
