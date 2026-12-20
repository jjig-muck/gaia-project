import { ArrowUpCircle, FlaskConical, X, Zap } from "lucide-react";
import Engine, {
  AdvTechTile,
  AdvTechTilePos,
  BoardAction,
  Command,
  Expansion,
  ResearchField,
  TechTile,
  TechTilePos,
} from "../gp-engine";
import {
  ADV_TECH_KO,
  BOARD_ACTION_KO,
  FACTION_KO,
  RESEARCH_KO,
  TECH_TILE_KO,
  formatRewardStringKo,
} from "../data/gpKoDict";
import { RESEARCH_BOARD_IMG, getAnyTechImgUrl } from "../data/gpRealAssets";
import { findCommand, getCurrentPlayer } from "../engine/gpSession";
import { factionColor } from "../utils/hexGeometry";

interface ResearchBoardSheetProps {
  engine: Engine;
  onClose: () => void;
  onUpgradeResearch: (field: ResearchField) => void;
  onBoardAction: (action: BoardAction) => void;
}

const FIELDS: ResearchField[] = [
  ResearchField.Terraforming,
  ResearchField.Navigation,
  ResearchField.Intelligence,
  ResearchField.GaiaProject,
  ResearchField.Economy,
  ResearchField.Science,
];

const TECH_POS_BY_FIELD: Record<ResearchField, { std: TechTilePos; adv: AdvTechTilePos }> = {
  [ResearchField.Terraforming]: { std: TechTilePos.Terraforming, adv: AdvTechTilePos.Terraforming },
  [ResearchField.Navigation]: { std: TechTilePos.Navigation, adv: AdvTechTilePos.Navigation },
  [ResearchField.Intelligence]: { std: TechTilePos.Intelligence, adv: AdvTechTilePos.Intelligence },
  [ResearchField.GaiaProject]: { std: TechTilePos.GaiaProject, adv: AdvTechTilePos.GaiaProject },
  [ResearchField.Economy]: { std: TechTilePos.Economy, adv: AdvTechTilePos.Economy },
  [ResearchField.Science]: { std: TechTilePos.Science, adv: AdvTechTilePos.Science },
};

const FREE_TECH_POS: TechTilePos[] = [TechTilePos.Free1, TechTilePos.Free2, TechTilePos.Free3];

/** 실물 연구 보드판 위 각 트랙 레벨(0..5) 세로 중심 비율 */
const LEVEL_Y_PCT = [51.5, 42.6, 35.0, 25.0, 17.5, 8.2];

/** 실물 연구 보드판 위 하단 보드 액션 10종 가로 위치(X%) */
const BOARD_ACTION_X_PCT: Record<BoardAction, number> = {
  [BoardAction.Power1]: 5.2,
  [BoardAction.Power2]: 15.1,
  [BoardAction.Power3]: 25.0,
  [BoardAction.Power4]: 34.8,
  [BoardAction.Power5]: 44.6,
  [BoardAction.Power6]: 54.4,
  [BoardAction.Power7]: 64.2,
  [BoardAction.Qic1]: 74.5,
  [BoardAction.Qic2]: 84.5,
  [BoardAction.Qic3]: 94.3,
};

export function ResearchBoardSheet({
  engine,
  onClose,
  onUpgradeResearch,
  onBoardAction,
}: ResearchBoardSheetProps) {
  const researchCmd = findCommand(engine, Command.UpgradeResearch);
  const actionCmd = findCommand(engine, Command.Action);
  const availableTracks = new Map(
    (researchCmd?.data.tracks ?? []).map((t) => [t.field, t])
  );
  const availableActions = new Set((actionCmd?.data.poweracts ?? []).map((a) => a.name));
  const current = getCurrentPlayer(engine);

  return (
    <div className="gp-sheet-backdrop" onClick={onClose}>
      <div className="gp-sheet" style={{ maxHeight: "90%" }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 15, fontWeight: 800 }}>
            <FlaskConical size={17} color="#38bdf8" /> 실물 연구 보드 & 보드 액션
          </div>
          <button
            className="gp-pill-btn"
            style={{ width: 32, height: 32, padding: 0, display: "flex", alignItems: "center", justifyContent: "center" }}
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>

        <div className="gp-scroll" style={{ overflowY: "auto", display: "flex", flexDirection: "column", gap: 12 }}>
          {/* 1) 실물 연구 보드판 인터랙티브 캔버스 */}
          <div
            style={{
              position: "relative",
              width: "100%",
              borderRadius: 12,
              overflow: "hidden",
              border: "1px solid rgba(56, 189, 248, 0.35)",
              boxShadow: "0 8px 24px rgba(0,0,0,0.55)",
              flexShrink: 0,
            }}
          >
            <img
              src={RESEARCH_BOARD_IMG}
              alt="실물 연구 보드"
              style={{ width: "100%", display: "block" }}
            />

            {/* 6개 트랙 위 마커 · 고급/기본 기술 타일 · 클릭 전진 영역 */}
            {FIELDS.map((field, fIdx) => {
              const colX = 8.4 + fIdx * 16.65;
              const pos = TECH_POS_BY_FIELD[field];
              const advEntry = engine.tiles.techs[pos.adv];
              const stdEntry = engine.tiles.techs[pos.std];
              const advImg = advEntry ? getAnyTechImgUrl(advEntry.tile) : undefined;
              const stdImg = stdEntry ? getAnyTechImgUrl(stdEntry.tile) : undefined;
              const canUp = availableTracks.has(field);

              return (
                <div key={`ov-${field}`}>
                  {/* 전진 가능 트랙 컬럼 하이라이트 버튼 */}
                  {canUp && (
                    <button
                      onClick={() => onUpgradeResearch(field)}
                      title={`${RESEARCH_KO[field].name} 1칸 전진`}
                      style={{
                        position: "absolute",
                        left: `${colX - 7.8}%`,
                        top: "2%",
                        width: "15.6%",
                        height: "52%",
                        background: "rgba(251, 191, 36, 0.14)",
                        border: "2px solid rgba(251, 191, 36, 0.85)",
                        borderRadius: 6,
                        padding: 0,
                        zIndex: 4,
                      }}
                    />
                  )}

                  {/* 플레이어 / 오토마 3D 원형 마커 */}
                  {engine.players.map((pl) => {
                    const lv = Math.max(0, Math.min(5, pl.data.research[field] ?? 0));
                    const topY = LEVEL_Y_PCT[lv];
                    const offsetX = pl.player === 0 ? -2.4 : 2.4;
                    return (
                      <div
                        key={`mk-${field}-${pl.player}`}
                        title={`${pl.isAutoma ? "오토마" : FACTION_KO[pl.faction!].name} (${lv}단계)`}
                        style={{
                          position: "absolute",
                          left: `${colX + offsetX}%`,
                          top: `${topY}%`,
                          transform: "translate(-50%, -50%)",
                          width: 15,
                          height: 15,
                          borderRadius: "50%",
                          background: pl.isAutoma ? "#c4b5fd" : factionColor(pl.faction),
                          border: "2px solid #050814",
                          boxShadow: "0 2px 5px rgba(0,0,0,0.85)",
                          zIndex: 6,
                          pointerEvents: "none",
                        }}
                      />
                    );
                  })}

                  {/* 고급 기술 타일 실물 PNG */}
                  {advEntry && advImg && advEntry.count > 0 && (
                    <img
                      src={advImg}
                      alt={advEntry.tile}
                      style={{
                        position: "absolute",
                        left: `${colX}%`,
                        top: "12.6%",
                        transform: "translate(-50%, -50%)",
                        width: "13.5%",
                        borderRadius: 3,
                        boxShadow: "0 2px 6px rgba(0,0,0,0.8)",
                        zIndex: 5,
                        pointerEvents: "none",
                      }}
                    />
                  )}

                  {/* 트랙 기본 기술 타일 실물 PNG */}
                  {stdEntry && stdImg && stdEntry.count > 0 && (
                    <img
                      src={stdImg}
                      alt={stdEntry.tile}
                      style={{
                        position: "absolute",
                        left: `${colX}%`,
                        top: "61.5%",
                        transform: "translate(-50%, -50%)",
                        width: "14.5%",
                        borderRadius: 3,
                        boxShadow: "0 2px 6px rgba(0,0,0,0.8)",
                        zIndex: 5,
                        pointerEvents: "none",
                      }}
                    />
                  )}
                </div>
              );
            })}

            {/* 자유 기본 기술 타일 3칸 실물 PNG */}
            {FREE_TECH_POS.map((pos, idx) => {
              const entry = engine.tiles.techs[pos];
              const img = entry ? getAnyTechImgUrl(entry.tile) : undefined;
              if (!entry || !img || entry.count <= 0) return null;
              const fx = 16.5 + idx * 31.2;
              return (
                <img
                  key={pos}
                  src={img}
                  alt={entry.tile}
                  style={{
                    position: "absolute",
                    left: `${fx}%`,
                    top: "76.5%",
                    transform: "translate(-50%, -50%)",
                    width: "16%",
                    borderRadius: 3,
                    boxShadow: "0 2px 6px rgba(0,0,0,0.85)",
                    pointerEvents: "none",
                  }}
                />
              );
            })}

            {/* 하단 파워 7종 & QIC 3종 보드 액션 오버레이 */}
            {BoardAction.values(Expansion.None).map((act) => {
              const xPct = BOARD_ACTION_X_PCT[act];
              const ownerIdx = engine.boardActions[act];
              const used = ownerIdx !== null && ownerIdx !== undefined;
              const canUse = availableActions.has(act);
              const owner = used ? engine.players[ownerIdx] : undefined;
              return (
                <button
                  key={`ba-ov-${act}`}
                  disabled={!canUse}
                  onClick={() => onBoardAction(act)}
                  title={`${BOARD_ACTION_KO[act].cost} → ${BOARD_ACTION_KO[act].title}`}
                  style={{
                    position: "absolute",
                    left: `${xPct}%`,
                    top: "92.2%",
                    transform: "translate(-50%, -50%)",
                    width: "9.2%",
                    height: "12.5%",
                    borderRadius: 6,
                    padding: 0,
                    background: used
                      ? "rgba(15, 23, 42, 0.72)"
                      : canUse
                        ? "rgba(52, 211, 153, 0.22)"
                        : "transparent",
                    border: canUse
                      ? "2px solid #34d399"
                      : used
                        ? `2px solid ${owner?.isAutoma ? "#c4b5fd" : factionColor(owner?.faction)}`
                        : "none",
                    zIndex: 6,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#f8fafc",
                    fontSize: 9,
                    fontWeight: 900,
                  }}
                >
                  {used ? "X" : ""}
                </button>
              );
            })}
          </div>

          {/* 2) 트랙별 한국어 상세 & 원탭 전진 버튼 */}
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: "#7dd3fc" }}>
              한국어 상세 & 원탭 연구 전진
            </div>
            {FIELDS.map((field) => {
              const info = RESEARCH_KO[field];
              const trackOption = availableTracks.get(field);
              const pos = TECH_POS_BY_FIELD[field];
              const stdEntry = engine.tiles.techs[pos.std];
              const advEntry = engine.tiles.techs[pos.adv];
              const stdInfo = stdEntry ? TECH_TILE_KO[stdEntry.tile as TechTile] : undefined;
              const advInfo = advEntry ? ADV_TECH_KO[advEntry.tile as AdvTechTile] : undefined;
              const myLevel = current?.data.research[field] ?? engine.players[0].data.research[field];

              return (
                <div
                  key={field}
                  className="gp-card"
                  style={{
                    borderColor: trackOption ? `${info.color}aa` : "rgba(148,163,184,0.18)",
                    display: "flex",
                    flexDirection: "column",
                    gap: 5,
                    padding: "8px 10px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span
                        style={{
                          width: 9,
                          height: 9,
                          borderRadius: "50%",
                          background: info.color,
                        }}
                      />
                      <span style={{ fontSize: 12, fontWeight: 800 }}>{info.name}</span>
                      <span style={{ fontSize: 10, color: "#94a3b8" }}>{myLevel}/5단계</span>
                    </div>
                    {trackOption && (
                      <button
                        className="gp-emerald-btn"
                        style={{
                          padding: "4px 9px",
                          fontSize: 10,
                          borderRadius: 8,
                          display: "flex",
                          alignItems: "center",
                          gap: 3,
                        }}
                        onClick={() => onUpgradeResearch(field)}
                      >
                        <ArrowUpCircle size={12} /> 전진 ({formatRewardStringKo(trackOption.cost)})
                      </button>
                    )}
                  </div>
                  <div style={{ fontSize: 10, color: "#cbd5e1" }}>
                    다음 보상: <strong style={{ color: info.color }}>{info.steps[Math.min(5, myLevel + 1)]}</strong>
                  </div>
                  <div style={{ display: "flex", gap: 5, flexWrap: "wrap", fontSize: 9 }}>
                    {stdInfo && (
                      <span className="gp-badge" style={{ background: "rgba(56,189,248,0.14)", color: "#bae6fd" }}>
                        기본({stdEntry.count}): {stdInfo.title} · {stdInfo.effect}
                      </span>
                    )}
                    {advInfo && (
                      <span
                        className="gp-badge"
                        style={{
                          background: advEntry.count > 0 ? "rgba(251,191,36,0.18)" : "rgba(100,116,139,0.2)",
                          color: advEntry.count > 0 ? "#fde68a" : "#94a3b8",
                          textDecoration: advEntry.count > 0 ? "none" : "line-through",
                        }}
                      >
                        고급: {advInfo.title} ({advInfo.effect})
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* 3) 파워 / QIC 보드 액션 요약 */}
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 800, color: "#e9d5ff" }}>
              <Zap size={13} /> 파워 & QIC 보드 액션
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
              {BoardAction.values(Expansion.None).map((act) => {
                const info = BOARD_ACTION_KO[act];
                const ownerIdx = engine.boardActions[act];
                const used = ownerIdx !== null && ownerIdx !== undefined;
                const canUse = availableActions.has(act);
                const owner = used ? engine.players[ownerIdx] : undefined;
                const isPower = info.kind === "power";

                return (
                  <button
                    key={act}
                    disabled={!canUse}
                    onClick={() => onBoardAction(act)}
                    className="gp-card"
                    style={{
                      textAlign: "left",
                      padding: "7px 9px",
                      opacity: used ? 0.52 : 1,
                      borderColor: canUse
                        ? isPower
                          ? "rgba(192,132,252,0.75)"
                          : "rgba(52,211,153,0.75)"
                        : "rgba(148,163,184,0.16)",
                      background: canUse
                        ? isPower
                          ? "rgba(168,85,247,0.18)"
                          : "rgba(16,185,129,0.16)"
                        : "rgba(15,23,42,0.65)",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 10, fontWeight: 800, color: isPower ? "#d8b4fe" : "#6ee7b7" }}>
                        {info.cost}
                      </span>
                      {used && (
                        <span style={{ fontSize: 9, color: "#fda4af", fontWeight: 700 }}>
                          {owner?.isAutoma ? "오토마" : owner?.faction ? FACTION_KO[owner.faction].name : "사용됨"}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 800, marginTop: 2 }}>{info.title}</div>
                    <div style={{ fontSize: 10, color: "#cbd5e1", marginTop: 1 }}>{info.reward}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
