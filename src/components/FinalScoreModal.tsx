import { RotateCcw, Trophy } from "lucide-react";
import Engine from "../gp-engine";
import { FACTION_KO } from "../data/gpKoDict";
import { factionColor } from "../utils/hexGeometry";

interface FinalScoreModalProps {
  engine: Engine;
  onNewGame: () => void;
}

export function FinalScoreModal({ engine, onNewGame }: FinalScoreModalProps) {
  const sorted = [...engine.players].sort((a, b) => b.data.victoryPoints - a.data.victoryPoints);
  const winner = sorted[0];

  return (
    <div className="gp-sheet-backdrop">
      <div className="gp-sheet" style={{ maxHeight: "82%" }}>
        <div style={{ textAlign: "center", paddingTop: 4 }}>
          <Trophy size={34} color="#fbbf24" style={{ marginBottom: 6 }} />
          <div style={{ fontSize: 20, fontWeight: 900, color: "#fef3c7" }}>은하 개척 종료!</div>
          <div style={{ fontSize: 13, color: "#7dd3fc", marginTop: 4 }}>
            우승:{" "}
            <strong>
              {winner?.isAutoma
                ? "오토마"
                : winner?.faction
                  ? FACTION_KO[winner.faction].name
                  : winner?.name}
            </strong>{" "}
            ({winner?.data.victoryPoints}점)
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 6 }}>
          {sorted.map((pl, rank) => {
            const label = pl.isAutoma
              ? `오토마 (${pl.faction ? FACTION_KO[pl.faction].name : ""})`
              : pl.faction
                ? FACTION_KO[pl.faction].name
                : pl.name;
            const col = pl.isAutoma ? "#c4b5fd" : factionColor(pl.faction);
            return (
              <div
                key={pl.player}
                className="gp-card"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderColor: rank === 0 ? "rgba(251,191,36,0.75)" : `${col}55`,
                  background: rank === 0 ? "rgba(251,191,36,0.14)" : undefined,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 16, fontWeight: 900, color: rank === 0 ? "#fbbf24" : "#94a3b8" }}>
                    #{rank + 1}
                  </span>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: col }}>{label}</div>
                    <div style={{ fontSize: 10, color: "#94a3b8" }}>
                      건물 {pl.ownedPlanets.length} · 연방 {pl.data.tiles.federations.length}
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: 22, fontWeight: 900, color: "#f8fafc" }}>
                  {pl.data.victoryPoints}점
                </div>
              </div>
            );
          })}
        </div>

        <button
          className="gp-primary-btn"
          style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 7, marginTop: 6 }}
          onClick={onNewGame}
        >
          <RotateCcw size={16} /> 새 게임 시작하기
        </button>
      </div>
    </div>
  );
}
