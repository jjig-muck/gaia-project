import { HelpCircle, Home, RotateCcw, Sparkles, Volume2, VolumeX } from "lucide-react";
import Engine from "../gp-engine";
import { FACTION_KO, PHASE_KO, SCORING_TILE_KO } from "../data/gpKoDict";
import { getBeginnerCoachTip } from "../data/gpBeginnerGuide";
import { factionColor } from "../utils/hexGeometry";
import { TurnStage, getCurrentPlayer, getTurnStage } from "../engine/gpSession";

const STAGE_GUIDE_KO: Partial<Record<TurnStage, string>> = {
  ended: "게임이 종료되었습니다! 최종 점수를 확인하세요.",
  faction: "플레이할 종족을 선택하세요.",
  setupBuild: "강조된 고향 행성을 탭하여 초기 건물을 배치하세요.",
  setupBooster: "1라운드에 사용할 부스터 타일을 고르세요.",
  before: "주요 행동 1회를 실행하거나 패스하세요.",
  after: "자유 변환 후 [턴 종료] 버튼을 누르세요.",
  research: "전진시킬 연구 트랙을 선택하세요.",
  techTile: "획득할 기술 타일을 선택하세요.",
  coverTech: "고급 기술로 덮을 기존 기본 기술을 선택하세요.",
  fedTile: "연방 토큰을 선택하세요.",
  buildMine: "광산을 지을 행성을 선택하세요.",
  gaia: "가이아 단계 — 가이아 영역 토큰을 사용하거나 거절하세요.",
  income: "수입 순서를 선택하세요.",
  leech: "파워 충전 여부를 결정하세요.",
  brainstone: "브레인스톤을 이동시킬 구역을 선택하세요.",
  deadEnd: "이어서 진행할 선택지가 없습니다. 턴을 되돌리세요.",
};

interface MobileHudProps {
  engine: Engine;
  soundOn: boolean;
  beginnerMode: boolean;
  canUndo: boolean;
  onToggleSound: () => void;
  onOpenGuide: () => void;
  onUndo: () => void;
  onOpenMenu: () => void;
  onOpenScoring: () => void;
}

export function MobileHud({
  engine,
  soundOn,
  beginnerMode,
  canUndo,
  onToggleSound,
  onOpenGuide,
  onUndo,
  onOpenMenu,
  onOpenScoring,
}: MobileHudProps) {
  const current = getCurrentPlayer(engine);
  const p0 = engine.players[0];
  const p1 = engine.players[1];

  const roundScoringTile =
    engine.round > 0 ? engine.tiles.scorings.round[engine.round - 1] : engine.tiles.scorings.round[0];
  const roundGoal = roundScoringTile ? SCORING_TILE_KO[roundScoringTile]?.short : "준비";

  const coachTip = beginnerMode ? getBeginnerCoachTip(engine) : null;

  const stage = getTurnStage(engine);
  const guideText = STAGE_GUIDE_KO[stage] ?? PHASE_KO[engine.phase];

  const viewerPlayer = current && !current.isAutoma ? current : p0;
  const pdata = viewerPlayer?.data;

  return (
    <header
      style={{
        flexShrink: 0,
        background: "linear-gradient(180deg, rgba(8, 13, 30, 0.96) 0%, rgba(11, 18, 38, 0.92) 100%)",
        borderBottom: "1px solid rgba(56, 189, 248, 0.22)",
        padding: "7px 10px 7px",
        display: "flex",
        flexDirection: "column",
        gap: 5,
        zIndex: 20,
      }}
    >
      {/* 1행: 라운드 + 점수 비교 + 유틸 아이콘 */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 5, minWidth: 0 }}>
          <button
            onClick={onOpenScoring}
            style={{
              background: "rgba(56, 189, 248, 0.16)",
              border: "1px solid rgba(56, 189, 248, 0.4)",
              borderRadius: 9,
              padding: "4px 7px",
              fontSize: 11,
              fontWeight: 800,
              color: "#7dd3fc",
              whiteSpace: "nowrap",
            }}
          >
            {engine.round > 0 ? `R${engine.round}/6` : "셋업"}
          </button>

          <button
            onClick={onOpenScoring}
            style={{
              background: "rgba(15, 23, 42, 0.8)",
              border: "1px solid rgba(148, 163, 184, 0.24)",
              borderRadius: 9,
              padding: "4px 7px",
              display: "flex",
              alignItems: "center",
              gap: 5,
              fontSize: 11,
              fontWeight: 700,
              whiteSpace: "nowrap",
            }}
          >
            <span style={{ color: factionColor(p0?.faction) }}>
              {p0?.faction ? FACTION_KO[p0.faction].name : "P1"} {p0?.data.victoryPoints ?? 0}
            </span>
            <span style={{ color: "#64748b", fontSize: 10 }}>vs</span>
            <span style={{ color: p1?.isAutoma ? "#c4b5fd" : factionColor(p1?.faction) }}>
              {p1?.isAutoma ? "오토마" : p1?.faction ? FACTION_KO[p1.faction].name : "P2"}{" "}
              {p1?.data.victoryPoints ?? 0}
            </span>
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 3, flexShrink: 0 }}>
          <button
            onClick={onOpenGuide}
            className="gp-pill-btn"
            style={{
              padding: "5px 7px",
              borderRadius: 8,
              borderColor: beginnerMode ? "rgba(52,211,153,0.65)" : undefined,
              color: beginnerMode ? "#6ee7b7" : undefined,
            }}
            aria-label="완전초보 도움말"
            title="완전초보 5분 규칙서"
          >
            <HelpCircle size={13} />
          </button>
          <button
            onClick={onUndo}
            disabled={!canUndo}
            className="gp-pill-btn"
            style={{ padding: "5px 7px", borderRadius: 8 }}
            aria-label="실행 취소"
            title="실행 취소"
          >
            <RotateCcw size={13} />
          </button>
          <button
            onClick={onToggleSound}
            className="gp-pill-btn"
            style={{ padding: "5px 7px", borderRadius: 8 }}
            aria-label="사운드 전환"
            title="사운드 전환"
          >
            {soundOn ? <Volume2 size={13} /> : <VolumeX size={13} />}
          </button>
          <button
            onClick={onOpenMenu}
            className="gp-pill-btn"
            style={{ padding: "5px 7px", borderRadius: 8 }}
            aria-label="로비 메뉴"
            title="로비 메뉴"
          >
            <Home size={13} />
          </button>
        </div>
      </div>

      {/* 2행: 자원 5종 + 파워 그릇 + 라운드 목표 */}
      {pdata && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 4,
            fontSize: 11,
            fontWeight: 700,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "nowrap", overflow: "hidden" }}>
            <ResourceChip label="C" value={pdata.credits} color="#fde047" title="크레딧(돈)" />
            <ResourceChip label="O" value={pdata.ores} color="#d6d3d1" title="광석" />
            <ResourceChip label="K" value={pdata.knowledge} color="#60a5fa" title="지식" />
            <ResourceChip label="Q" value={pdata.qics} color="#4ade80" title="QIC" />
            <span
              title="파워 그릇 (I / II / III / G)"
              style={{
                background: "rgba(168, 85, 247, 0.16)",
                border: "1px solid rgba(192, 132, 252, 0.35)",
                borderRadius: 7,
                padding: "2px 5px",
                color: "#e9d5ff",
                fontSize: 10,
                whiteSpace: "nowrap",
              }}
            >
              P {pdata.power.area1}/{pdata.power.area2}/{pdata.power.area3}
              {pdata.power.gaia > 0 ? `·G${pdata.power.gaia}` : ""}
              {pdata.brainstone ? `·B` : ""}
            </span>
          </div>

          <button
            onClick={onOpenScoring}
            style={{
              background: "rgba(251, 191, 36, 0.14)",
              border: "1px solid rgba(251, 191, 36, 0.4)",
              borderRadius: 7,
              padding: "2px 6px",
              color: "#fcd34d",
              fontSize: 10,
              fontWeight: 700,
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            목표: {roundGoal}
          </button>
        </div>
      )}

      {/* 3행: 초보 코치 배너(ON) 또는 간결 단계 배너(OFF) */}
      {beginnerMode && coachTip ? (
        <button
          onClick={onOpenGuide}
          style={{
            textAlign: "left",
            background: "linear-gradient(135deg, rgba(16,185,129,0.2), rgba(30,41,74,0.8))",
            border: "1px solid rgba(52,211,153,0.48)",
            borderRadius: 9,
            padding: "5px 8px",
            display: "flex",
            flexDirection: "column",
            gap: 1,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
            <span style={{ fontSize: 10.5, fontWeight: 800, color: "#6ee7b7", display: "inline-flex", alignItems: "center", gap: 4 }}>
              <Sparkles size={11} /> [{coachTip.badge}] {coachTip.title}
            </span>
            <span style={{ fontSize: 9, color: "#94a3b8", flexShrink: 0 }}>규칙서 ›</span>
          </div>
          <div style={{ fontSize: 10, color: "#e2e8f0", lineHeight: 1.3 }}>
            {coachTip.detail}
          </div>
        </button>
      ) : (
        <div
          style={{
            fontSize: 11,
            color: "#cbd5e1",
            background: "rgba(30, 41, 74, 0.55)",
            border: "1px solid rgba(148, 163, 184, 0.14)",
            borderRadius: 8,
            padding: "4px 8px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 6,
            overflow: "hidden",
          }}
        >
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            <strong style={{ color: "#38bdf8", marginRight: 5 }}>
              {PHASE_KO[engine.phase]}
            </strong>
            {guideText}
          </span>
          {viewerPlayer?.faction && (
            <span
              style={{
                fontSize: 10,
                fontWeight: 700,
                color: factionColor(viewerPlayer.faction),
                flexShrink: 0,
              }}
            >
              {FACTION_KO[viewerPlayer.faction].name}
            </span>
          )}
        </div>
      )}
    </header>
  );
}

function ResourceChip({
  label,
  value,
  color,
  title,
}: {
  label: string;
  value: number;
  color: string;
  title: string;
}) {
  return (
    <span
      title={title}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 3,
        color: "#f8fafc",
        fontSize: 11,
        whiteSpace: "nowrap",
      }}
    >
      <span
        style={{
          width: 14,
          height: 14,
          borderRadius: 4,
          background: `${color}28`,
          border: `1px solid ${color}aa`,
          color,
          fontSize: 9,
          fontWeight: 900,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {label}
      </span>
      {value}
    </span>
  );
}
