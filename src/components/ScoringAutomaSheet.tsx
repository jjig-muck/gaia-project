import { Award, Bot, ScrollText, X } from "lucide-react";
import Engine from "../gp-engine";
import {
  AUTOMA_DIFFICULTY_KO,
  FACTION_KO,
  FINAL_TILE_KO,
  SCORING_TILE_KO,
} from "../data/gpKoDict";
import { FINAL_TILE_IMG, SCORING_TILE_IMG } from "../data/gpRealAssets";
import { factionColor } from "../utils/hexGeometry";

interface ScoringAutomaSheetProps {
  engine: Engine;
  logs: string[];
  onClose: () => void;
}

export function ScoringAutomaSheet({ engine, logs, onClose }: ScoringAutomaSheetProps) {
  const automa = engine.automa;

  return (
    <div className="gp-sheet-backdrop" onClick={onClose}>
      <div className="gp-sheet" style={{ maxHeight: "88%" }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 15, fontWeight: 800 }}>
            <Award size={17} color="#fbbf24" /> 점수 목표 & 오토마 · 로그
          </div>
          <button
            className="gp-pill-btn"
            style={{ width: 32, height: 32, padding: 0, display: "flex", alignItems: "center", justifyContent: "center" }}
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>

        <div className="gp-scroll" style={{ overflowY: "auto", display: "flex", flexDirection: "column", gap: 10 }}>
          {/* 현재 승점 비교 */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {engine.players.map((pl) => {
              const name = pl.isAutoma
                ? `오토마 (${pl.faction ? FACTION_KO[pl.faction].name : ""})`
                : pl.faction
                  ? FACTION_KO[pl.faction].name
                  : pl.name;
              const col = pl.isAutoma ? "#c4b5fd" : factionColor(pl.faction);
              return (
                <div
                  key={pl.player}
                  className="gp-card"
                  style={{ borderColor: `${col}66`, textAlign: "center" }}
                >
                  <div style={{ fontSize: 11, fontWeight: 700, color: col }}>{name}</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#f8fafc", marginTop: 2 }}>
                    {pl.data.victoryPoints}
                    <span style={{ fontSize: 11, color: "#94a3b8", marginLeft: 2 }}>점</span>
                  </div>
                  <div style={{ fontSize: 10, color: "#94a3b8", marginTop: 2 }}>
                    건물 {pl.ownedPlanets.length} · 연방 {pl.data.tiles.federations.length}
                  </div>
                </div>
              );
            })}
          </div>

          {/* 6라운드 점수 타일 (실물 PNG 포함) */}
          <div className="gp-card" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: "#fcd34d" }}>라운드별 점수 목표</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
              {engine.tiles.scorings.round.map((tile, idx) => {
                const r = idx + 1;
                const current = r === engine.round;
                const done = engine.round > r;
                const info = SCORING_TILE_KO[tile];
                const img = SCORING_TILE_IMG[tile];
                return (
                  <div
                    key={`${tile}-${r}`}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 7,
                      padding: "6px 7px",
                      borderRadius: 9,
                      border: current
                        ? "1.5px solid rgba(251,191,36,0.85)"
                        : "1px solid rgba(148,163,184,0.16)",
                      background: current
                        ? "rgba(251,191,36,0.16)"
                        : done
                          ? "rgba(15,23,42,0.4)"
                          : "rgba(15,23,42,0.75)",
                      opacity: done ? 0.5 : 1,
                    }}
                  >
                    {img && (
                      <img
                        src={img}
                        alt={info?.title ?? tile}
                        style={{ width: 32, height: 36, objectFit: "contain", borderRadius: 4, flexShrink: 0 }}
                      />
                    )}
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 10, fontWeight: 800, color: current ? "#fde68a" : "#94a3b8" }}>
                        {r}R {current ? "· 진행 중" : done ? "· 종료" : ""}
                      </div>
                      <div style={{ fontSize: 10, fontWeight: 700, color: "#f8fafc", marginTop: 1, lineHeight: 1.25 }}>
                        {info?.title ?? tile}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 최종 점수 타일 2종 (실물 PNG 포함) */}
          <div className="gp-card" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: "#6ee7b7" }}>최종 점수 타일 (2종)</div>
            {engine.tiles.scorings.final.map((ft) => {
              const info = FINAL_TILE_KO[ft];
              const img = FINAL_TILE_IMG[ft];
              return (
                <div
                  key={ft}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    background: "rgba(5,8,20,0.6)",
                    borderRadius: 9,
                    padding: "7px 9px",
                    border: "1px solid rgba(52,211,153,0.28)",
                  }}
                >
                  {img && (
                    <img
                      src={img}
                      alt={info?.title ?? ft}
                      style={{ width: 54, height: 36, objectFit: "contain", borderRadius: 4, flexShrink: 0 }}
                    />
                  )}
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 800, color: "#f8fafc" }}>
                      {info?.title ?? ft}
                    </div>
                    <div style={{ fontSize: 10, color: "#cbd5e1", marginTop: 1 }}>
                      {info?.desc ?? ""}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 오토마 상태 카드 */}
          {automa && (
            <div
              className="gp-card"
              style={{
                borderColor: "rgba(192,132,252,0.45)",
                background: "rgba(88,28,135,0.16)",
                display: "flex",
                flexDirection: "column",
                gap: 5,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 800, color: "#e9d5ff" }}>
                <Bot size={14} /> 오토마 상태
              </div>
              <div style={{ fontSize: 11, color: "#ddd6fe" }}>
                난이도: <strong>{AUTOMA_DIFFICULTY_KO[automa.difficulty]?.name}</strong> · 남은 카드{" "}
                <strong>{automa.remaining}장</strong>
              </div>
              <div style={{ fontSize: 10, color: "#cbd5e1" }}>
                지원 카드: {automa.support ?? "대기"} / 행동 카드: {automa.action ?? "대기"}
              </div>
            </div>
          )}

          {/* 진행 로그 */}
          <div className="gp-card" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 800, color: "#7dd3fc" }}>
              <ScrollText size={13} /> 최근 진행 기록
            </div>
            <div
              className="gp-scroll"
              style={{
                maxHeight: 180,
                overflowY: "auto",
                display: "flex",
                flexDirection: "column",
                gap: 4,
                fontSize: 11,
                color: "#cbd5e1",
              }}
            >
              {logs.length === 0 ? (
                <div style={{ color: "#64748b" }}>아직 기록이 없습니다.</div>
              ) : (
                [...logs].reverse().map((line, i) => (
                  <div
                    key={i}
                    style={{
                      padding: "3px 6px",
                      borderRadius: 6,
                      background: line.startsWith("오토마:")
                        ? "rgba(168,85,247,0.14)"
                        : line.startsWith("===")
                          ? "rgba(56,189,248,0.14)"
                          : "rgba(15,23,42,0.5)",
                      color: line.startsWith("오토마:")
                        ? "#e9d5ff"
                        : line.startsWith("===")
                          ? "#7dd3fc"
                          : "#e2e8f0",
                    }}
                  >
                    {line}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
