import {
  AdvTechTile,
  BoardAction,
  Booster,
  Building,
  Condition,
  Faction,
  Federation,
  FinalTile,
  LogEntry,
  Phase,
  Planet,
  ResearchField,
  Resource,
  ScoringTile,
  SubPhase,
  TechTile,
} from "../gp-engine";
import { AutomaDifficulty } from "../gp-engine/src/automa";

/** 본판 14개 종족 한국어 정보 */
export interface FactionKoInfo {
  name: string;
  planet: Planet;
  summary: string;
  passive: string;
  piEffect: string;
  asset: string;
}

export const BASE_FACTIONS: Faction[] = [
  Faction.Terrans,
  Faction.Lantids,
  Faction.Xenos,
  Faction.Gleens,
  Faction.Taklons,
  Faction.Ambas,
  Faction.HadschHallas,
  Faction.Ivits,
  Faction.Geodens,
  Faction.BalTaks,
  Faction.Firaks,
  Faction.Bescods,
  Faction.Nevlas,
  Faction.Itars,
];

export const FACTION_KO: Record<Faction, FactionKoInfo> = {
  [Faction.Terrans]: {
    name: "테란",
    planet: Planet.Terra,
    summary: "가이아 프로젝트 특화 · 전환 강자",
    passive: "가이아 단계에서 가이아 영역의 파워 토큰을 2구역으로 옮기며, 가이아 영역 토큰을 자유롭게 자원으로 변환합니다.",
    piEffect: "행성 의회: 가이아 영역의 파워 토큰을 크레딧/광석/지식/QIC로 즉시 교환 가능",
    asset: "terrans.jpg",
  },
  [Faction.Lantids]: {
    name: "란티다",
    planet: Planet.Terra,
    summary: "기생 광산 · 상대 행성 공존",
    passive: "다른 플레이어가 이미 점유한 행성에도 기생 광산을 지을 수 있습니다(연방 파워 계산 제외).",
    piEffect: "행성 의회: 상대 행성에 광산을 지을 때마다 지식 +2 획득",
    asset: "lantids.jpg",
  },
  [Faction.Xenos]: {
    name: "제노스",
    planet: Planet.Desert,
    summary: "초기 광산 3개 · QIC 부자",
    passive: "초기 배치에서 광산 3개를 짓고 시작하며, 행성 의회 배치 시 추가 QIC를 얻습니다.",
    piEffect: "행성 의회: 매 라운드 QIC +1 수입, 연방 결성 요구 파워 7 → 6",
    asset: "xenos.jpg",
  },
  [Faction.Gleens]: {
    name: "글린",
    planet: Planet.Desert,
    summary: "가이아 행성 점수 · 점프 능력",
    passive: "항해 1단계로 시작. 행성 의회 전에는 QIC 대신 광석을 얻고, 사거리·가이아 개척 비용을 QIC 대신 광석으로 낼 수 있음. 가이아 행성 개척 시 +2점",
    piEffect: "행성 의회: 특수 연방 타일(광석 1·지식 1·크레딧 2)을 즉시 획득",
    asset: "gleens.jpg",
  },
  [Faction.Taklons]: {
    name: "타클론",
    planet: Planet.Swamp,
    summary: "브레인스톤 · 파워 충전 천재",
    passive: "파워 3으로 취급되는 특수 브레인스톤 토큰을 운용합니다.",
    piEffect: "행성 의회: 파워 충전 시 토큰 1개를 추가로 충전(브레인스톤 순환 시너지 극대화)",
    asset: "taklons.jpg",
  },
  [Faction.Ambas]: {
    name: "엠바스",
    planet: Planet.Swamp,
    summary: "행성 의회 위치 교환 · 광석 강자",
    passive: "초기 수입이 넉넉하며 행성 의회 능력을 통해 유연한 연방 확장이 가능합니다.",
    piEffect: "행성 의회: 라운드당 1회 행성 의회와 광산의 위치를 서로 맞바꿀 수 있음",
    asset: "ambas.jpg",
  },
  [Faction.HadschHallas]: {
    name: "하드쉬 할라스",
    planet: Planet.Oxide,
    summary: "크레딧 자유 변환 · 경제 마스터",
    passive: "행성 의회를 지으면 파워 대신 풍부한 크레딧으로 광석·지식·QIC를 즉시 교환합니다.",
    piEffect: "행성 의회: 크레딧으로 자유 변환 가능 (3c→1o, 4c→1k, 4c→1q)",
    asset: "hadsch-hallas.jpg",
  },
  [Faction.Ivits]: {
    name: "이빗",
    planet: Planet.Oxide,
    summary: "초기 행성 의회 · 우주 정거장",
    passive: "행성 의회 1개만 놓고 게임을 시작하며, 라운드당 1회 우주 정거장(파워 1)을 설치해 연방을 이어갑니다.",
    piEffect: "행성 의회: 라운드당 1회 특수 행동으로 우주 정거장 배치",
    asset: "ivits.jpg",
  },
  [Faction.Geodens]: {
    name: "지오덴",
    planet: Planet.Volcanic,
    summary: "행성 다양성 · 테라포밍 고수",
    passive: "행성 의회 이후 처음 개척하는 행성 유형마다 지식 +3을 획득합니다.",
    piEffect: "행성 의회: 새로운 유형의 행성 개척 시 지식 +3 획득",
    asset: "geodens.jpg",
  },
  [Faction.BalTaks]: {
    name: "발타크",
    planet: Planet.Volcanic,
    summary: "가이아포머 → QIC 변환",
    passive: "항해 대신 가이아포머를 1개씩 QIC로 전환해 사거리와 보드 액션을 폭발적으로 활용합니다.",
    piEffect: "행성 의회: 라운드당 1회 크레딧 +4 특수 행동 및 가이아포머 전환 운용",
    asset: "baltaks.jpg",
  },
  [Faction.Firaks]: {
    name: "피락스",
    planet: Planet.Titanium,
    summary: "연구소 강등 · 연구 트랙 폭주",
    passive: "연구소를 교역소로 강등시키면서 연구 트랙을 무료로 1칸 전진하는 특수 행동을 매 라운드 수행합니다.",
    piEffect: "행성 의회: 라운드당 1회 연구소→교역소 강등 + 연구 1칸 전진",
    asset: "firaks.jpg",
  },
  [Faction.Bescods]: {
    name: "베스코즈",
    planet: Planet.Titanium,
    summary: "최하위 연구 무료 업그레이드",
    passive: "교역소와 연구소의 수입이 서로 바뀌어 있어 지식 확보가 빠르고, 특수 행동으로 최저 연구 트랙을 무료 상승시킵니다.",
    piEffect: "행성 의회: 회색(티타늄) 행성의 모든 건물이 +1 파워로 계산됨",
    asset: "bescods.jpg",
  },
  [Faction.Nevlas]: {
    name: "네블라스",
    planet: Planet.Ice,
    summary: "파워 2배 효율 · 지식 연금술",
    passive: "3구역의 파워 토큰을 가이아 영역으로 옮기며 지식으로 즉시 변환할 수 있습니다.",
    piEffect: "행성 의회: 3구역 파워 토큰 1개의 가치가 2파워로 적용됨",
    asset: "nevlas.jpg",
  },
  [Faction.Itars]: {
    name: "아이타",
    planet: Planet.Ice,
    summary: "파워 소각→가이아 영역 · 기술 타일",
    passive: "파워를 소각할 때 버리는 대신 가이아 영역으로 보내며, 가이아 단계에서 기술 타일로 교환할 수 있습니다.",
    piEffect: "행성 의회: 가이아 단계마다 가이아 영역 토큰 4개를 기술 타일 1개로 교환 가능",
    asset: "itars.jpg",
  },
  [Faction.Tinkeroids]: { name: "팅커로이드", planet: Planet.Asteroid, summary: "확장 종족", passive: "", piEffect: "", asset: "tinkeroids.jpg" },
  [Faction.Darkanians]: { name: "다카니안", planet: Planet.Asteroid, summary: "확장 종족", passive: "", piEffect: "", asset: "darkanians.jpg" },
  [Faction.Moweyds]: { name: "모웨이드", planet: Planet.Protoplanet, summary: "확장 종족", passive: "", piEffect: "", asset: "mowyeds.jpg" },
  [Faction.SpaceGiants]: { name: "우주 거인", planet: Planet.Protoplanet, summary: "확장 종족", passive: "", piEffect: "", asset: "space-giants.jpg" },
};

/** 행성 종류 한국어명 */
export const PLANET_KO: Record<Planet, string> = {
  [Planet.Empty]: "빈 우주",
  [Planet.Terra]: "테라 (파랑)",
  [Planet.Desert]: "사막 (노랑)",
  [Planet.Swamp]: "늪지 (갈색)",
  [Planet.Oxide]: "산화물 (빨강)",
  [Planet.Volcanic]: "화산 (주황)",
  [Planet.Titanium]: "티타늄 (회색)",
  [Planet.Ice]: "얼음 (하양)",
  [Planet.Gaia]: "가이아 (초록)",
  [Planet.Transdim]: "초차원 (보라)",
  [Planet.Lost]: "잃어버린 행성",
  [Planet.Asteroid]: "소행성",
  [Planet.Protoplanet]: "원시 행성",
};

/** 행성 짧은 한국어명 */
export const PLANET_SHORT_KO: Record<Planet, string> = {
  [Planet.Empty]: "우주",
  [Planet.Terra]: "테라",
  [Planet.Desert]: "사막",
  [Planet.Swamp]: "늪지",
  [Planet.Oxide]: "산화물",
  [Planet.Volcanic]: "화산",
  [Planet.Titanium]: "티타늄",
  [Planet.Ice]: "얼음",
  [Planet.Gaia]: "가이아",
  [Planet.Transdim]: "초차원",
  [Planet.Lost]: "잃어버린 행성",
  [Planet.Asteroid]: "소행성",
  [Planet.Protoplanet]: "원시 행성",
};

/** 건물 한국어명 및 SVG 파일명 */
export const BUILDING_KO: Record<Building, { name: string; short: string; svg: string; power: string }> = {
  [Building.Mine]: { name: "광산", short: "광산", svg: "mine.svg", power: "1" },
  [Building.TradingStation]: { name: "교역소", short: "교역소", svg: "trading-station.svg", power: "2" },
  [Building.ResearchLab]: { name: "연구소", short: "연구소", svg: "research-lab.svg", power: "2" },
  [Building.PlanetaryInstitute]: { name: "행성 의회", short: "의회", svg: "planetary-institute.svg", power: "3" },
  [Building.Academy1]: { name: "아카데미 (지식)", short: "아카데미(K)", svg: "academy.svg", power: "3" },
  [Building.Academy2]: { name: "아카데미 (QIC)", short: "아카데미(Q)", svg: "academy.svg", power: "3" },
  [Building.GaiaFormer]: { name: "가이아포머", short: "포머", svg: "gaiaformer.svg", power: "0" },
  [Building.SpaceStation]: { name: "우주 정거장", short: "정거장", svg: "space-station.svg", power: "1" },
};

/** 연구 트랙 한국어명 및 색상/단계별 보상 */
export const RESEARCH_KO: Record<
  ResearchField,
  { name: string; short: string; color: string; steps: string[] }
> = {
  [ResearchField.Terraforming]: {
    name: "테라포밍",
    short: "테라",
    color: "#f59e0b",
    steps: ["1삽 = 광석 3", "광석 +2", "1삽 = 광석 2", "1삽 = 광석 1 · 파워 3충전", "광석 +2", "보드 위 테라포밍 연방 토큰 즉시 획득"],
  },
  [ResearchField.Navigation]: {
    name: "항해",
    short: "항해",
    color: "#38bdf8",
    steps: ["사거리 1", "QIC +1", "사거리 2", "QIC +1 · 파워 3충전", "사거리 3", "사거리 4 · 잃어버린 행성"],
  },
  [ResearchField.Intelligence]: {
    name: "인공지능",
    short: "AI",
    color: "#a78bfa",
    steps: ["기본", "QIC +1", "QIC +1", "QIC +2 · 파워 3충전", "QIC +2", "QIC +4"],
  },
  [ResearchField.GaiaProject]: {
    name: "가이아 프로젝트",
    short: "가이아",
    color: "#34d399",
    steps: ["잠김", "포머 +1 (비용 6pw)", "파워 토큰 +3", "포머 +1 (비용 4pw) · 파워 3충전", "포머 +1 (비용 3pw)", "즉시 +4점 · 가이아당 +1점"],
  },
  [ResearchField.Economy]: {
    name: "경제",
    short: "경제",
    color: "#facc15",
    steps: ["기본", "매 라운드 +2c·1pw", "매 라운드 +2c·1o·2pw", "매 라운드 +3c·1o·3pw · 파워 3충전", "매 라운드 +4c·2o·4pw", "즉시 +6c·3o·6pw"],
  },
  [ResearchField.Science]: {
    name: "과학",
    short: "과학",
    color: "#60a5fa",
    steps: ["기본", "매 라운드 +1k", "매 라운드 +2k", "매 라운드 +3k · 파워 3충전", "매 라운드 +4k", "즉시 +9k"],
  },
};

/** 라운드 부스터 한국어 정보 */
export const BOOSTER_KO: Record<Booster, { title: string; effect: string }> = {
  [Booster.Booster1]: { title: "지식·광석 부스터", effect: "수입: 지식 +1, 광석 +1" },
  [Booster.Booster2]: { title: "광석·토큰 부스터", effect: "수입: 광석 +1, 파워 토큰 +2" },
  [Booster.Booster3]: { title: "QIC·크레딧 부스터", effect: "수입: QIC +1, 크레딧 +2" },
  [Booster.Booster4]: { title: "테라포밍 액션 부스터", effect: "수입: 크레딧 +2 · 특수: 1삽 무료" },
  [Booster.Booster5]: { title: "사거리 +3 부스터", effect: "수입: 파워 충전 +2 · 특수: 이번 턴 사거리 +3" },
  [Booster.Booster6]: { title: "광산 패스 부스터", effect: "수입: 광석 +1 · 패스: 광산당 +1점" },
  [Booster.Booster7]: { title: "교역소 패스 부스터", effect: "수입: 광석 +1 · 패스: 교역소당 +2점" },
  [Booster.Booster8]: { title: "연구소 패스 부스터", effect: "수입: 지식 +1 · 패스: 연구소당 +3점" },
  [Booster.Booster9]: { title: "대형건물 패스 부스터", effect: "수입: 파워 충전 +4 · 패스: 의회/아카데미당 +4점" },
  [Booster.Booster10]: { title: "가이아 패스 부스터", effect: "수입: 크레딧 +4 · 패스: 가이아 행성당 +1점" },
  [Booster.LostFleetFormer]: { title: "포머 부스터", effect: "수입: 광석 +1 · 패스: 포머당 +3점" },
  [Booster.LostFleetPlanet]: { title: "행성유형 부스터", effect: "수입: 광석 +1 · 패스: 행성 유형당 +1점" },
  [Booster.LostFleetDeep]: { title: "심우주 부스터", effect: "수입: 크레딧 +3 · 패스: 심우주당 +2점" },
  [Booster.LostFleetInstant]: { title: "즉시 가이아포밍 부스터", effect: "수입: 파워 충전 +2 · 특수: 즉시 가이아포밍" },
};

/** 기본 기술 타일 9종 한국어 설명 */
export const TECH_TILE_KO: Record<TechTile, { title: string; effect: string }> = {
  [TechTile.Tech1]: { title: "광석 & QIC", effect: "즉시 광석 +1, QIC +1" },
  [TechTile.Tech2]: { title: "행성 유형 지식", effect: "즉시 보유한 행성 유형당 지식 +1" },
  [TechTile.Tech3]: { title: "대형건물 강화", effect: "의회/아카데미의 파워 가치가 4로 상승" },
  [TechTile.Tech4]: { title: "즉시 승점 7", effect: "즉시 승점 +7" },
  [TechTile.Tech5]: { title: "광석·파워 수입", effect: "매 라운드 광석 +1, 파워 충전 +1" },
  [TechTile.Tech6]: { title: "지식·크레딧 수입", effect: "매 라운드 지식 +1, 크레딧 +1" },
  [TechTile.Tech7]: { title: "가이아 개척 보너스", effect: "가이아 행성에 광산 건설 시 +3점" },
  [TechTile.Tech8]: { title: "크레딧 수입", effect: "매 라운드 크레딧 +4" },
  [TechTile.Tech9]: { title: "파워 충전 액션", effect: "라운드당 1회: 파워 4 충전" },
};

/** 고급 기술 타일 15종 한국어 설명 */
export const ADV_TECH_KO: Record<string, { title: string; effect: string }> = {
  [AdvTechTile.AdvTech1]: { title: "연방 패스 점수", effect: "패스 시 연방 토큰당 +3점" },
  [AdvTechTile.AdvTech2]: { title: "연구 전진 점수", effect: "연구 트랙 전진마다 +2점" },
  [AdvTechTile.AdvTech3]: { title: "QIC·크레딧 액션", effect: "라운드당 1회: QIC +1, 크레딧 +5" },
  [AdvTechTile.AdvTech4]: { title: "광산 즉시 점수", effect: "즉시 보유 광산당 +2점" },
  [AdvTechTile.AdvTech5]: { title: "연구소 패스 점수", effect: "패스 시 연구소당 +3점" },
  [AdvTechTile.AdvTech6]: { title: "섹터 광석", effect: "즉시 진출한 섹터당 광석 +1" },
  [AdvTechTile.AdvTech7]: { title: "행성유형 패스 점수", effect: "패스 시 행성 유형당 +1점" },
  [AdvTechTile.AdvTech8]: { title: "가이아 즉시 점수", effect: "즉시 가이아 행성당 +2점" },
  [AdvTechTile.AdvTech9]: { title: "교역소 즉시 점수", effect: "즉시 교역소당 +4점" },
  [AdvTechTile.AdvTech10]: { title: "섹터 즉시 점수", effect: "즉시 진출한 섹터당 +2점" },
  [AdvTechTile.AdvTech11]: { title: "광석 3 액션", effect: "라운드당 1회: 광석 +3" },
  [AdvTechTile.AdvTech12]: { title: "연방 즉시 점수", effect: "즉시 연방 토큰당 +5점" },
  [AdvTechTile.AdvTech13]: { title: "지식 3 액션", effect: "라운드당 1회: 지식 +3" },
  [AdvTechTile.AdvTech14]: { title: "광산 건설 보너스", effect: "광산 건설마다 +3점" },
  [AdvTechTile.AdvTech15]: { title: "교역소 건설 보너스", effect: "교역소 건설마다 +3점" },
  [AdvTechTile.AsteroidPass]: { title: "소행성 패스 점수", effect: "패스 시 소행성당 +2점" },
  [AdvTechTile.Big]: { title: "대형건물 점수", effect: "즉시 의회/아카데미당 +6점" },
  [AdvTechTile.Deep]: { title: "심우주 점수", effect: "즉시 심우주당 +4점" },
  [AdvTechTile.DeepPass]: { title: "심우주 패스 점수", effect: "패스 시 심우주당 +2점" },
  [AdvTechTile.QAction]: { title: "함선 QIC 점수", effect: "함선 QIC 액션마다 +4점" },
  [AdvTechTile.Terra]: { title: "테라포밍 점수", effect: "테라포밍 1삽마다 +2점" },
};

/** 연방 토큰 한국어 설명 */
export const FEDERATION_KO: Record<Federation, { title: string; reward: string; green: boolean }> = {
  [Federation.Fed1]: { title: "승점 12 연방 (회색)", reward: "승점 +12 (재점수 불가)", green: false },
  [Federation.Fed2]: { title: "QIC 연방 (초록)", reward: "승점 +8, QIC +1", green: true },
  [Federation.Fed3]: { title: "토큰 연방 (초록)", reward: "승점 +8, 파워 토큰 +2", green: true },
  [Federation.Fed4]: { title: "광석 연방 (초록)", reward: "승점 +7, 광석 +2", green: true },
  [Federation.Fed5]: { title: "크레딧 연방 (초록)", reward: "승점 +7, 크레딧 +6", green: true },
  [Federation.Fed6]: { title: "지식 연방 (초록)", reward: "승점 +6, 지식 +2", green: true },
  [Federation.Gleens]: { title: "글린 특수 연방", reward: "광석 +1, 지식 +1, 크레딧 +2", green: true },
};

/** 라운드 점수 타일 한국어 설명 */
export const SCORING_TILE_KO: Record<ScoringTile, { title: string; short: string }> = {
  [ScoringTile.Score1]: { title: "테라포밍 1삽당 +2점", short: "테라 +2" },
  [ScoringTile.Score2]: { title: "연구 트랙 전진당 +2점", short: "연구 +2" },
  [ScoringTile.Score3]: { title: "광산 건설당 +2점", short: "광산 +2" },
  [ScoringTile.Score4]: { title: "연방 결성당 +5점", short: "연방 +5" },
  [ScoringTile.Score5]: { title: "교역소 건설당 +4점", short: "교역 +4" },
  [ScoringTile.Score6]: { title: "가이아 광산당 +4점", short: "가이아 +4" },
  [ScoringTile.Score7]: { title: "의회/아카데미당 +5점", short: "대형 +5" },
  [ScoringTile.Score8]: { title: "교역소 건설당 +3점", short: "교역 +3" },
  [ScoringTile.Score9]: { title: "가이아 광산당 +3점", short: "가이아 +3" },
  [ScoringTile.Score10]: { title: "의회/아카데미당 +5점", short: "대형 +5" },
  [ScoringTile.LfLab4]: { title: "연구소당 +4점", short: "연구소 +4" },
  [ScoringTile.LfSector3]: { title: "신규 섹터당 +3점", short: "섹터 +3" },
  [ScoringTile.LfPlanet3]: { title: "신규 행성유형당 +3점", short: "행성 +3" },
};

/** 최종 점수 타일 한국어 설명 */
export const FINAL_TILE_KO: Record<FinalTile, { title: string; desc: string }> = {
  [FinalTile.Structure]: { title: "총 건물 수", desc: "맵 위 모든 건물 개수 (1위 18 / 2위 12 / 3위 6)" },
  [FinalTile.StructureFed]: { title: "연방 건물 수", desc: "연방에 포함된 건물 개수" },
  [FinalTile.PlanetType]: { title: "행성 유형 수", desc: "개척한 서로 다른 행성 종류 수" },
  [FinalTile.Gaia]: { title: "가이아 행성 수", desc: "개척한 가이아(초록) 행성 개수" },
  [FinalTile.Sector]: { title: "진출 섹터 수", desc: "건물이 있는 은하 섹터 개수" },
  [FinalTile.Satellite]: { title: "위성 수", desc: "연방 연결에 사용한 위성(우주정거장 포함) 개수" },
  [FinalTile.Asteroid]: { title: "소행성 수", desc: "개척한 소행성 개수" },
  [FinalTile.PlanetaryInstituteAcademyDistance]: { title: "의회~아카데미 거리", desc: "행성 의회와 아카데미 간 거리" },
  [FinalTile.DeepSpaceSector]: { title: "심우주 섹터 수", desc: "진출한 심우주 섹터 개수" },
};

/** 보드 액션 (파워 7종 / QIC 3종) 한국어 설명 */
export const BOARD_ACTION_KO: Record<BoardAction, { title: string; cost: string; reward: string; kind: "power" | "qic" }> = {
  [BoardAction.Power1]: { title: "지식 +3", cost: "파워 7", reward: "지식 +3", kind: "power" },
  [BoardAction.Power2]: { title: "테라포밍 2삽", cost: "파워 5", reward: "2삽 무료 개척", kind: "power" },
  [BoardAction.Power3]: { title: "광석 +2", cost: "파워 4", reward: "광석 +2", kind: "power" },
  [BoardAction.Power4]: { title: "크레딧 +7", cost: "파워 4", reward: "크레딧 +7", kind: "power" },
  [BoardAction.Power5]: { title: "지식 +2", cost: "파워 4", reward: "지식 +2", kind: "power" },
  [BoardAction.Power6]: { title: "테라포밍 1삽", cost: "파워 3", reward: "1삽 무료 개척", kind: "power" },
  [BoardAction.Power7]: { title: "파워 토큰 +2", cost: "파워 3", reward: "파워 토큰 +2", kind: "power" },
  [BoardAction.Qic1]: { title: "기술 타일 1개", cost: "QIC 4", reward: "원하는 기술 타일 획득", kind: "qic" },
  [BoardAction.Qic2]: { title: "연방 재점수", cost: "QIC 3", reward: "보유 연방 타일 보상 재획득", kind: "qic" },
  [BoardAction.Qic3]: { title: "행성유형 승점", cost: "QIC 2", reward: "즉시 +3점 & 행성 유형당 +1점", kind: "qic" },
};

/** 오토마 난이도 한국어 정보 */
export const AUTOMA_DIFFICULTY_KO: Record<AutomaDifficulty, { name: string; desc: string }> = {
  automalein: { name: "입문 (오토마라인)", desc: "초기 0점 · 카드 1장 제거" },
  automa: { name: "표준 (오토마)", desc: "초기 10점 · 공식 기본 밸런스" },
  automaechtig: { name: "강함 (오토메히티히)", desc: "초기 10점 · 강화 카드 1장 추가" },
  ultoma: { name: "매우 강함 (울토마)", desc: "초기 10점 · 강화 카드 2장 추가" },
  alptrauma: { name: "악몽 (알프트라우마)", desc: "초기 10점 · 모든 득점 +1 보너스" },
};

/** 오토마 지원 7종족 */
export const AUTOMA_FACTIONS: Faction[] = [
  Faction.Terrans,
  Faction.Xenos,
  Faction.Taklons,
  Faction.HadschHallas,
  Faction.Geodens,
  Faction.Firaks,
  Faction.Itars,
];

/** 단계 한국어명 */
export const PHASE_KO: Record<Phase, string> = {
  [Phase.SetupInit]: "게임 초기화",
  [Phase.SetupBoard]: "은하 배치",
  [Phase.SetupFactionBan]: "종족 금지",
  [Phase.SetupFaction]: "종족 선택",
  [Phase.SetupAuction]: "종족 경매",
  [Phase.SetupSilentBid]: "비공개 입찰",
  [Phase.SetupPreferenceBid]: "선호도 입찰",
  [Phase.SetupBuilding]: "초기 광산 배치",
  [Phase.SetupBooster]: "초기 부스터 선택",
  [Phase.BeginGame]: "게임 시작",
  [Phase.RoundStart]: "라운드 시작",
  [Phase.RoundIncome]: "수입 단계",
  [Phase.RoundGaia]: "가이아 단계",
  [Phase.RoundMove]: "행동 단계",
  [Phase.RoundLeech]: "파워 충전",
  [Phase.RoundFinish]: "라운드 종료",
  [Phase.EndGame]: "최종 점수 계산",
};

/** 서브 단계 한국어 안내 */
export const SUBPHASE_KO: Record<SubPhase, string> = {
  [SubPhase.BeforeMove]: "주요 행동 1회를 실행하거나 패스하세요.",
  [SubPhase.AfterMove]: "자유 변환을 마치면 [턴 종료] 버튼을 누르세요.",
  [SubPhase.UpgradeResearch]: "전진시킬 연구 트랙을 선택하세요.",
  [SubPhase.PlaceLostPlanet]: "잃어버린 행성을 배치할 빈 우주 칸을 선택하세요.",
  [SubPhase.ChooseTechTile]: "획득할 기술 타일을 선택하세요.",
  [SubPhase.CoverTechTile]: "고급 기술로 덮을 기존 기본 기술을 선택하세요.",
  [SubPhase.ChooseFederationTile]: "연방 토큰을 선택하세요.",
  [SubPhase.RescoreFederationTile]: "보상을 다시 받을 연방 토큰을 선택하세요.",
  [SubPhase.BrainStone]: "브레인스톤을 보낼 파워 구역을 선택하세요.",
  [SubPhase.BuildMine]: "광산을 건설할 행성을 선택하세요.",
  [SubPhase.BuildMineOrGaiaFormer]: "광산 또는 가이아포머를 건설하세요.",
  [SubPhase.SpaceStation]: "우주 정거장을 설치할 우주 칸을 선택하세요.",
  [SubPhase.PISwap]: "행성 의회와 위치를 바꿀 광산을 선택하세요.",
  [SubPhase.DowngradeLab]: "교역소로 강등시킬 연구소를 선택하세요.",
  [SubPhase.InstantGaiaforming]: "즉시 가이아포밍할 행성을 선택하세요.",
  [SubPhase.SpaceshipBuildMine]: "광산을 건설하세요.",
  [SubPhase.SpaceshipUpgradeBuilding]: "건물을 업그레이드하세요.",
  [SubPhase.FederationTokenBuildMine]: "광산을 건설하세요.",
  [SubPhase.SpaceshipTechTileBuildMine]: "광산을 건설하세요.",
  [SubPhase.ChooseArtifactToken]: "유물 토큰을 선택하세요.",
  [SubPhase.PlacePowerRing]: "파워 링을 배치하세요.",
};

/** 자원 코드 -> 한국어 이름 */
export const RESOURCE_KO: Record<string, string> = {
  [Resource.Credit]: "크레딧",
  [Resource.Ore]: "광석",
  [Resource.Knowledge]: "지식",
  [Resource.Qic]: "QIC",
  [Resource.VictoryPoint]: "승점",
  [Resource.ChargePower]: "파워 충전",
  [Resource.PayPower]: "파워 지불",
  [Resource.GainToken]: "파워 토큰",
  [Resource.GainTokenGaiaArea]: "가이아 토큰",
  [Resource.GainTokenArea3]: "3구역 토큰",
  [Resource.MoveTokenFromArea3ToGaia]: "3구역→가이아 토큰",
  [Resource.MoveTokenToGaiaArea]: "토큰→가이아",
  [Resource.MoveTokenFromGaiaAreaToArea1]: "가이아→1구역 토큰",
  [Resource.GaiaFormer]: "가이아포머",
  [Resource.TechTile]: "기술 타일",
  [Resource.RescoreFederation]: "연방 재점수",
  [Resource.TemporaryStep]: "테라포밍 삽",
  [Resource.TemporaryRange]: "임시 사거리",
  [Resource.SpaceStation]: "우주 정거장",
  [Resource.DowngradeLab]: "연구소 강등",
  [Resource.PISwap]: "의회 위치 교환",
  [Resource.UpgradeLowest]: "최하위 연구 +1",
  [Resource.UpgradeTerraforming]: "테라포밍 +1",
  [Resource.UpgradeNavigation]: "항해 +1",
  [Resource.UpgradeIntelligence]: "AI +1",
  [Resource.UpgradeGaiaProject]: "가이아 +1",
  [Resource.UpgradeEconomy]: "경제 +1",
  [Resource.UpgradeScience]: "과학 +1",
  [Resource.TerraformCostDiscount]: "삽 비용 할인",
  [Resource.Range]: "사거리",
  [Resource.BurnToken]: "토큰 소각",
  [Resource.BowlToken]: "토큰",
  [Resource.Brainstone]: "브레인스톤",
  [Resource.InstantGaiaforming]: "즉시 가이아포밍",
  pt: "행성 유형",
  s: "섹터",
  g: "가이아 행성",
  m: "광산",
  ts: "교역소",
  lab: "연구소",
  PA: "대형건물",
};

/** 조건 코드 -> 한국어 */
const CONDITION_KO: Record<string, string> = {
  [Condition.Mine]: "광산당",
  [Condition.TradingStation]: "교역소당",
  [Condition.ResearchLab]: "연구소당",
  [Condition.BigBuilding]: "대형건물당",
  [Condition.Federation]: "연방당",
  [Condition.Gaia]: "가이아당",
  [Condition.PlanetType]: "행성 유형당",
  [Condition.TechTile]: "기술 타일당",
  [Condition.Sector]: "섹터당",
  [Condition.Structure]: "건물당",
  [Condition.StructureFed]: "연방 건물당",
  [Condition.Satellite]: "위성당",
  [Condition.MineOnGaia]: "가이아 광산 시",
  [Condition.AdvanceResearch]: "연구 전진 시",
  [Condition.TerraformStep]: "테라포밍 1삽 시",
  [Condition.GaiaFormer]: "포머당",
};

/** 보상/비용 문자열의 각 수량에 배수를 곱한 문자열 반환 (tech 등 비수량 토큰 포함 시 null) */
export function scaleRewardString(raw: string, multiplier: number): string | null {
  if (!raw || multiplier < 1) return null;
  const parts = raw
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) return null;
  const scaled: string[] = [];
  for (const part of parts) {
    const m = /^(\d*)([a-zA-Z->]+)$/.exec(part);
    if (!m) return null;
    const code = m[2];
    if (!RESOURCE_KO[code] || code === "tech" || code === "fed") return null;
    const base = m[1] ? Number(m[1]) : 1;
    if (!Number.isFinite(base) || base <= 0) return null;
    scaled.push(`${base * multiplier}${code}`);
  }
  return scaled.join(",");
}

/** "~" 또는 "3o,4c" 형식의 비용/보상 문자열을 한국어로 변환 */
export function formatRewardStringKo(raw: string | undefined): string {
  if (!raw || raw === "~" || raw === "0") return "무료";
  const parts = raw
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);

  return parts
    .map((token) => {
      if (token === "up-lowest") return "최하위 연구 +1";
      if (token === "down-lab") return "연구소→교역소 강등";
      if (token === "swap-PI") return "의회↔광산 위치 교환";
      if (token === "space-station") return "우주 정거장 배치";
      if (token === "instant-gaiaforming") return "즉시 가이아포밍";
      if (token === "tech") return "기술 타일 1개";
      if (token === "fed" || token === ">fed") return "연방 재점수";
      if (token.startsWith("up-")) {
        const key = token.slice(3);
        const f = ResearchField.values(0).find((rf) => rf === key);
        return f ? `${RESEARCH_KO[f].short} +1` : token;
      }
      if (token.startsWith("pay-")) {
        const sub = token.slice(4);
        return formatSingleAmountKo(sub);
      }
      if (token.startsWith("range+")) {
        return `사거리 +${token.slice(6)}`;
      }
      if (token.includes(">")) {
        const [cond, rew] = token.split(">").map((s) => s.trim());
        if (!cond) return formatSingleAmountKo(rew);
        return `${CONDITION_KO[cond] ?? cond} ${formatSingleAmountKo(rew)}`;
      }
      return formatSingleAmountKo(token);
    })
    .join(" · ");
}

function formatSingleAmountKo(part: string): string {
  const m = /^(\d*)([a-zA-Z->]+)$/.exec(part.trim());
  if (!m) return part;
  const count = m[1] ? Number(m[1]) : 1;
  const code = m[2];
  const label = RESOURCE_KO[code];
  if (!label) return part;
  if (code === "c") return `크레딧 ${count}`;
  if (code === "o") return `광석 ${count}`;
  if (code === "k") return `지식 ${count}`;
  if (code === "q") return `QIC ${count}`;
  if (code === "pw") return `파워 ${count}`;
  if (code === "vp") return `${count}점`;
  if (code === "t") return `토큰 ${count}`;
  if (code === "tg") return `가이아 토큰 ${count}`;
  if (code === "t-a3") return `3구역 토큰 ${count}`;
  if (code === "ta3") return `3구역 토큰 ${count}`;
  if (code === "step") return `테라포밍 ${count}삽`;
  if (code === "r" || code === "range") return `사거리 +${count}`;
  if (code === "gf") return `가이아포머 ${count}`;
  return `${label} ${count}`;
}

/** 엔진의 특수 행동 문자열(spec/income) 한국어 변환 */
export function formatEventKo(spec: string): string {
  if (!spec) return "";
  const cleaned = spec.replace(/^=>\s*/, "").replace(/^\+\s*/, "");
  if (cleaned === "step") return "테라포밍 1삽 무료";
  if (cleaned.startsWith("range+")) return `임시 사거리 +${cleaned.slice(6)}`;
  if (cleaned === "down-lab") return "연구소→교역소 강등 + 연구 1칸";
  if (cleaned === "swap-PI") return "행성 의회 ↔ 광산 위치 교환";
  if (cleaned === "space-station") return "우주 정거장 배치";
  if (cleaned === "up-lowest") return "최하위 연구 트랙 +1칸";
  if (cleaned === "4pw") return "파워 4 충전";
  if (cleaned === "4c") return "크레딧 +4";
  if (cleaned === "q,5c") return "QIC +1 · 크레딧 +5";
  if (cleaned === "3o") return "광석 +3";
  if (cleaned === "3k") return "지식 +3";
  if (cleaned === "instant-gaiaforming") return "즉시 가이아포밍";
  return formatRewardStringKo(cleaned);
}

/** 오토마 행동 토큰(lastActions 원소)을 한국어 로그 문장으로 변환 */
export function formatAutomaActionKo(action: string): string {
  const parts = action.trim().split(/\s+/);
  const kind = parts[0];
  if (kind === "build") {
    const b = BUILDING_KO[parts[1] as Building]?.name ?? parts[1];
    return `오토마: ${parts[2] ?? ""}에 ${b} 건설`;
  }
  if (kind === "up") {
    const f = RESEARCH_KO[parts[1] as ResearchField]?.name ?? parts[1];
    return `오토마: ${f} 연구 트랙 +1 전진`;
  }
  if (kind === "remove") {
    const key = parts[1]?.replace("adv-", "") as ResearchField;
    const f = RESEARCH_KO[key]?.name ?? parts[1];
    return `오토마: ${f} 고급 기술 타일 제거`;
  }
  if (kind === "block") {
    const ba = BOARD_ACTION_KO[parts[1] as BoardAction];
    return `오토마: 보드 액션 [${ba ? `${ba.cost}→${ba.title}` : parts[1]}] 선점`;
  }
  if (kind === "pass") {
    const boo = BOOSTER_KO[parts[1] as Booster];
    return boo ? `오토마: 라운드 패스 (${boo.title} 선택)` : "오토마: 라운드 패스";
  }
  return `오토마: ${action}`;
}

/** 엔진의 로그 엔트리(LogEntry) 또는 이동 문자열을 한국어 요약으로 변환 */
export function formatLogEntryKo(entry: LogEntry, moveStr?: string): string | null {
  if (entry.phase === Phase.RoundIncome && entry.round) {
    return `=== ${entry.round}라운드 시작 ===`;
  }
  if (entry.phase === Phase.RoundGaia) {
    return "가이아 단계가 진행되었습니다.";
  }
  if (moveStr) {
    const m = moveStr.trim();
    if (m.includes(" booster ")) {
      const b = m.split(" booster ")[1].split(" ")[0] as Booster;
      return `부스터 선택: ${BOOSTER_KO[b]?.title ?? b}`;
    }
    if (m.includes(" pass")) {
      return "라운드 패스";
    }
    if (m.includes(" build ")) {
      const tokens = m.split(/\s+/);
      const idx = tokens.indexOf("build");
      const b = BUILDING_KO[tokens[idx + 1] as Building]?.name ?? tokens[idx + 1];
      const loc = tokens[idx + 2] ?? "";
      return `${loc}에 ${b} 건설`;
    }
    if (m.includes(" up ")) {
      const field = m.split(" up ")[1].split(" ")[0] as ResearchField;
      return `연구 전진: ${RESEARCH_KO[field]?.name ?? field}`;
    }
    if (m.includes(" action ")) {
      const act = m.split(" action ")[1].split(" ")[0] as BoardAction;
      return `보드 액션: ${BOARD_ACTION_KO[act]?.title ?? act}`;
    }
    if (m.includes(" federation ")) {
      return "연방 결성 완료";
    }
  }
  return null;
}

/** 엔진의 건설 경고(BuildWarning) 한국어 문구 */
export const WARNING_KO: Record<string, string> = {
  "range-exceeded-waits-boosters": "사거리 초과 (부스터 필요)",
  "gaia-former-needed": "가이아포머 필요",
  "gaia-former-waiting": "가이아포머 전환 대기 중",
  "expensive-terraforming": "테라포밍 비용이 높습니다",
  "step-action-unused": "테라포밍 액션이 남아 있습니다",
  "federation-with-extra-buildings": "필요 이상의 건물이 포함됩니다",
  "federation-with-extra-satellites": "필요 이상의 위성이 포함됩니다",
  "lantids-parasite-building": "상대 행성에 기생 광산 건설",
  "brainstone-charges-wasted": "브레인스톤 충전이 일부 낭비됩니다",
  "qic-cost": "사거리 확장에 QIC 사용",
  "power-burn": "파워 소각 필요",
  "burn-power": "파워 소각 필요",
  "low-victory-points": "승점 부족 경고",
  "federation-with-charged-tokens": "충전된 파워 토큰을 위성으로 소모",
  "ambas-federation-without-pi": "행성 의회가 포함되지 않은 연방 (위치 교환 주의)",
  "ambas-swap-into-federation": "연방에 속한 광산과 위치 교환",
};

export function formatWarningKo(w: string): string {
  return WARNING_KO[w] ?? w;
}
