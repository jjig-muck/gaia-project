import Engine, {
  Booster,
  Building,
  Command,
  Phase,
  SubPhase,
} from "../gp-engine";
import { findCommand, getCurrentPlayer } from "../engine/gpSession";
import { SCORING_TILE_KO } from "./gpKoDict";

export interface BeginnerCoachTip {
  badge: string;
  title: string;
  detail: string;
  actionHint?: string;
}

/** 현재 게임 상태를 분석해 완전초보 눈높이의 실시간 코치 가이드를 생성 */
export function getBeginnerCoachTip(engine: Engine): BeginnerCoachTip {
  if (engine.ended) {
    return {
      badge: "게임 종료",
      title: "6라운드 우주 개척이 끝났습니다!",
      detail: "최종 점수는 [현재 점수 + 최종 점수 타일 2종 + 남은 자원(3개당 1점)]의 합입니다.",
    };
  }

  if (engine.phase === Phase.SetupFaction) {
    return {
      badge: "셋업 1/3",
      title: "종족을 선택할 차례입니다",
      detail: "처음이라면 자원이 넉넉한 [테란]이나 [하드쉬 할라스], [지오덴]을 추천합니다.",
    };
  }

  if (engine.phase === Phase.SetupBuilding) {
    return {
      badge: "셋업 2/3",
      title: "노란 테두리 고향 행성에 광산을 지으세요!",
      detail: "같은 색깔의 고향 행성 2곳을 누르면 무료로 초기 광산이 건설됩니다. 서로 다른 종족이나 행성이 가까운 중앙 쪽이 연방 만들기 유리합니다.",
      actionHint: "반짝이는 행성 탭 → [실행]",
    };
  }

  if (engine.phase === Phase.SetupBooster) {
    return {
      badge: "셋업 3/3",
      title: "1라운드용 부스터 타일 1개를 고르세요",
      detail: "초반에는 광석·지식·크레딧 수입이 늘어나는 부스터가 가장 쓰기 쉽습니다. (예: 광석·토큰, 지식·광석, QIC·크레딧)",
    };
  }

  if (engine.phase === Phase.RoundLeech || findCommand(engine, Command.ChargePower)) {
    return {
      badge: "파워 충전",
      title: "상대 건물 덕분에 공짜로 파워를 얻을 수 있어요!",
      detail: "파워 1은 승점을 안 깎고 공짜로 충전됩니다! 2 이상은 1점당 1파워(예: 파워 2 → -1점)를 내고 충전할지 결정합니다. 초반에는 보통 수락하는 게 이득입니다.",
    };
  }

  if (engine.subPhase === SubPhase.UpgradeResearch) {
    return {
      badge: "연구 상승",
      title: "올릴 연구 트랙을 선택하세요!",
      detail: "사거리가 답답하면 [항해], 삽 비용이 비싸면 [테라포밍], 돈·광석이 부족하면 [경제], 지식이 필요하면 [과학]을 올리세요.",
    };
  }

  if (engine.subPhase === SubPhase.ChooseTechTile) {
    return {
      badge: "기술 획득",
      title: "기술 타일 1장을 가져갈 차례입니다",
      detail: "초보자에게는 매 라운드 자원을 주는 수입 타일(광석·파워, 지식·크레딧, 크레딧+4)이 가장 안정적입니다!",
    };
  }

  if (engine.subPhase === SubPhase.ChooseFederationTile || engine.subPhase === SubPhase.RescoreFederationTile) {
    return {
      badge: "연방 결성",
      title: "파워 합계 7 이상 건물을 묶어 연방을 만드세요!",
      detail: "연방 토큰은 큰 점수 + 자원을 한 번에 줍니다. QIC나 지식이 달린 초록 연방 토큰은 나중에 다시 점수화할 수도 있어 매우 강력합니다.",
    };
  }

  if (engine.subPhase === SubPhase.AfterMove) {
    return {
      badge: "턴 마무리",
      title: "주요 행동 완료! 자유 변환 후 [턴 종료]를 누르세요",
      detail: "지금은 3구역 파워를 자원(돈·광석·지식·QIC)으로 바꾸거나, 급하지 않으면 하단의 초록색 [턴 종료] 버튼을 눌러 다음 턴으로 넘기면 됩니다.",
      actionHint: "하단 [턴 종료] 탭",
    };
  }

  // RoundMove BeforeMove 상황별 추천
  const player = getCurrentPlayer(engine);
  const pdata = player?.data;
  const fedCmd = findCommand(engine, Command.FormFederation);
  const researchCmd = findCommand(engine, Command.UpgradeResearch);
  const buildCmd = findCommand(engine, Command.Build);
  const roundGoalTile =
    engine.round > 0 ? engine.tiles.scorings.round[engine.round - 1] : undefined;
  const roundGoalKo = roundGoalTile ? SCORING_TILE_KO[roundGoalTile]?.title : "";

  if (fedCmd && fedCmd.data.federations.length > 0) {
    return {
      badge: "찬스! 연방",
      title: "지금 바로 연방을 결성할 수 있어요!",
      detail: `하단 금색 [연방 결성] 버튼을 눌러 ${fedCmd.data.federations.length}개 후보 중 하나를 묶으면 큰 점수와 보상을 얻습니다.`,
      actionHint: "하단 [연방 결성] 탭",
    };
  }

  if (pdata && pdata.knowledge >= 4 && researchCmd) {
    return {
      badge: `R${engine.round} 코치`,
      title: "지식이 4 이상! 연구 트랙을 올리기 좋은 타이밍입니다",
      detail: `이번 라운드 목표: [${roundGoalKo || "자유"}]. 하단 [연구·액션] 탭에서 실버·골드 연구 보드를 눌러 한 칸 전진해 보세요!`,
      actionHint: "하단 [연구·액션] 탭",
    };
  }

  if (pdata && pdata.ores >= 2 && pdata.credits >= 3 && buildCmd && buildCmd.data.buildings.length > 0) {
    const hasUpgrade = buildCmd.data.buildings.some((b) => b.upgrade);
    return {
      badge: `R${engine.round} 코치`,
      title: hasUpgrade
        ? "건물을 업그레이드하거나 새 행성을 개척해 보세요!"
        : "새 행성에 광산을 지어 수입을 늘려 보세요!",
      detail: `이번 라운드 목표: [${roundGoalKo || "자유"}]. 노란 테두리로 반짝이는 행성을 누르면 정확한 비용을 바로 확인할 수 있습니다.`,
      actionHint: "노란 반짝이 행성 탭",
    };
  }

  if (pdata && pdata.power.area3 >= 3) {
    return {
      badge: `R${engine.round} 코치`,
      title: "3구역 파워가 충분합니다! 보드 액션이나 변환에 쓰세요",
      detail: "[연구·액션] 하단의 보라색 파워 액션(광석2/크레딧7/지식2/테라포밍 등)을 쓰거나 [내 종족]에서 자원으로 바꿀 수 있습니다.",
      actionHint: "[연구·액션] 탭 확인",
    };
  }

  return {
    badge: `R${engine.round} 코치`,
    title: "더 할 행동이 없다면 [라운드 패스]로 다음 라운드를 준비하세요",
    detail: `이번 라운드 목표: [${roundGoalKo || "자유"}]. 패스하면 다음 라운드용 새 부스터 타일을 먼저 챙길 수 있습니다.`,
    actionHint: "하단 [라운드 패스] 탭",
  };
}

/** 건물별 초보자 쉬운 설명 */
export const BUILDING_BEGINNER_TIP: Record<Building, string> = {
  [Building.Mine]: "매 라운드 광석(O) 수입이 늘어납니다! 가장 먼저 지어 땅을 넓히세요.",
  [Building.TradingStation]: "돈(C) 수입이 늘어나고, 행성 의회·연구소로 가는 중간 다리 역할을 합니다.",
  [Building.ResearchLab]: "지식(K) 수입이 늘어나며, 지을 때마다 공짜로 기술 타일 1개를 얻습니다!",
  [Building.PlanetaryInstitute]: "종족 고유의 강력한 특수 능력(PI)을 해제하고 파워 토큰을 크게 늘려줍니다.",
  [Building.Academy1]: "매 라운드 지식 +2 수입을 주며, 지을 때 기술 타일 1개를 얻습니다.",
  [Building.Academy2]: "특수 액션(QIC +1)을 열어주며, 지을 때 기술 타일 1개를 얻습니다.",
  [Building.GaiaFormer]: "보라색(초차원) 행성을 다음 라운드에 초록색 가이아 행성으로 바꿉니다.",
  [Building.SpaceStation]: "이빗 전용: 빈 우주에 지어 연방과 사거리를 이어줍니다.",
};

/** 부스터별 초보자 추천 코멘트 */
export const BOOSTER_BEGINNER_TIP: Partial<Record<Booster, string>> = {
  [Booster.Booster1]: "초보 강력 추천! 지식+1과 광석+1은 언제나 꿀자원입니다.",
  [Booster.Booster2]: "초보 추천! 광석+1과 파워 토큰 2개로 순환이 빨라집니다.",
  [Booster.Booster3]: "초보 추천! QIC(초록 큐브)로 멀리 있는 행성에 쉽게 닿을 수 있어요.",
  [Booster.Booster4]: "비싼 색깔 행성을 개척할 때 1삽(테라포밍) 무료 액션이 엄청 유용해요.",
  [Booster.Booster5]: "멀리 떨어진 좋은 행성에 광산을 지을 때 사거리+3이 빛납니다.",
  [Booster.Booster6]: "광산을 많이 지은 라운드에 패스하면 짭짤한 점수를 줍니다.",
  [Booster.Booster7]: "교역소가 많다면 패스할 때 큰 점수를 챙길 수 있어요.",
  [Booster.Booster8]: "연구소가 있다면 지식도 받고 패스 점수(+3점씩)도 받습니다.",
  [Booster.Booster9]: "행성 의회나 아카데미를 지었다면 강력 추천!",
  [Booster.Booster10]: "가이아(초록) 행성이 많을 때 쓰면 좋은 부스터입니다.",
};

/** 5분 핵심 규칙서 4개 탭 데이터 */
export const BEGINNER_GUIDE_TABS = [
  { id: "flow", label: "1분 흐름" },
  { id: "resource", label: "자원·파워" },
  { id: "building", label: "건물 트리" },
  { id: "expand", label: "개척·연방" },
] as const;

export type BeginnerGuideTabId = (typeof BEGINNER_GUIDE_TABS)[number]["id"];
