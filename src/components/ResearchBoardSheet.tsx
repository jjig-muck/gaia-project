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
      <div className="gp-sheet" style={{ maxHeight: "88%" }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 15, fontWeight: 800 }}>
            <FlaskConical size={17} color="#38bdf8" /> 연구 보드 & 보드 액션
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
          {/* 1) 6개 연구 트랙 */}
          <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: "#7dd3fc" }}>연구 트랙 (6종 · 0~5단계)</div>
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
                    gap: 6,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
                      <span
                        style={{
                          width: 9,
                          height: 9,
                          borderRadius: "50%",
                          background: info.color,
                          flexShrink: 0,
                        }}
                      />
                      <span style={{ fontSize: 13, fontWeight: 800 }}>{info.name}</span>
                      <span style={{ fontSize: 10, color: "#94a3b8" }}>현재 {myLevel}단계</span>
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

                  {/* 0~5단계 게이지 바 + 플레이어 마커 */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 3 }}>
                    {[0, 1, 2, 3, 4, 5].map((lv) => {
                      const herePlayers = engine.players.filter((p) => p.data.research[field] === lv);
                      return (
                        <div
                          key={lv}
                          style={{
                            borderRadius: 6,
                            padding: "4px 2px",
                            background: lv <= myLevel ? `${info.color}2e` : "rgba(5, 8, 20, 0.7)",
                            border: `1px solid ${lv <= myLevel ? `${info.color}88` : "rgba(148,163,184,0.16)"}`,
                            textAlign: "center",
                            minHeight: 28,
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 2,
                          }}
                        >
                          <span style={{ fontSize: 9, fontWeight: 700, color: "#e2e8f0" }}>{lv}</span>
                          {herePlayers.length > 0 && (
                            <div style={{ display: "flex", gap: 2 }}>
                              {herePlayers.map((pl) => (
                                <span
                                  key={pl.player}
                                  title={pl.faction ? FACTION_KO[pl.faction].name : pl.name}
                                  style={{
                                    width: 7,
                                    height: 7,
                                    borderRadius: "50%",
                                    background: pl.isAutoma ? "#c4b5fd" : factionColor(pl.faction),
                                    border: "1px solid #0b1120",
                                  }}
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* 다음 단계 보상 + 트랙 위 기술 타일 요약 */}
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

          {/* 2) 자유 슬롯 기본 기술 3종 */}
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: "#bae6fd" }}>공용 기본 기술 타일</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 5 }}>
              {FREE_TECH_POS.map((pos) => {
                const entry = engine.tiles.techs[pos];
                const info = entry ? TECH_TILE_KO[entry.tile as TechTile] : undefined;
                if (!entry || !info) return null;
                return (
                  <div
                    key={pos}
                    className="gp-card"
                    style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 10px" }}
                  >
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 700 }}>{info.title}</div>
                      <div style={{ fontSize: 10, color: "#cbd5e1" }}>{info.effect}</div>
                    </div>
                    <span className="gp-badge">남은 수량 {entry.count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3) 파워 / QIC 보드 액션 */}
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
                      padding: "8px 10px",
                      opacity: used ? 0.52 : 1,
                      borderColor: canUse
                        ? isPower
                          ? "rgba(192,132,252,0.7)"
                          : "rgba(52,211,153,0.7)"
                        : "rgba(148,163,184,0.16)",
                      background: canUse
                        ? isPower
                          ? "rgba(168,85,247,0.18)"
                          : "rgba(16,185,129,0.16)"
                        : "rgba(15,23,42,0.65)",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 4 }}>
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
