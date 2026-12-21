import { useMemo, useState } from "react";
import { BookOpen, Bot, Play, RotateCcw, Sparkles, Users } from "lucide-react";
import { Faction, factionPlanet } from "../gp-engine";
import { AutomaDifficulty } from "../gp-engine/src/automa";
import {
  AUTOMA_DIFFICULTY_KO,
  AUTOMA_FACTIONS,
  BASE_FACTIONS,
  FACTION_KO,
  PLANET_SHORT_KO,
} from "../data/gpKoDict";
import { factionColor } from "../utils/hexGeometry";
import { GameMode, SavedGamePayload } from "../utils/storage";
import { sfxTap } from "../utils/soundFx";

interface LobbyScreenProps {
  savedGame: SavedGamePayload | null;
  beginnerMode: boolean;
  onToggleBeginnerMode: () => void;
  manualIncome: boolean;
  onToggleManualIncome: () => void;
  onOpenGuide: () => void;
  onStartNewGame: (opts: {
    mode: GameMode;
    humanFaction?: Faction;
    automaFaction?: Faction;
    automaDifficulty: AutomaDifficulty;
  }) => void;
  onResumeGame: () => void;
  onDiscardSave: () => void;
}

const DIFFICULTIES: AutomaDifficulty[] = [
  "automalein",
  "automa",
  "automaechtig",
  "ultoma",
  "alptrauma",
];

export function LobbyScreen({
  savedGame,
  beginnerMode,
  onToggleBeginnerMode,
  manualIncome,
  onToggleManualIncome,
  onOpenGuide,
  onStartNewGame,
  onResumeGame,
  onDiscardSave,
}: LobbyScreenProps) {
  const [mode, setMode] = useState<GameMode>("solo");
  const [humanFaction, setHumanFaction] = useState<Faction>(Faction.Terrans);
  const [automaDifficulty, setAutomaDifficulty] = useState<AutomaDifficulty>("automa");
  const [preferredAutoma, setPreferredAutoma] = useState<Faction>(Faction.Taklons);

  // 플레이어 종족과 같은 행성 색상의 오토마는 자동 제외
  const compatibleAutomaFactions = useMemo(() => {
    const hp = factionPlanet(humanFaction);
    return AUTOMA_FACTIONS.filter((f) => factionPlanet(f) !== hp);
  }, [humanFaction]);

  const effectiveAutoma = compatibleAutomaFactions.includes(preferredAutoma)
    ? preferredAutoma
    : compatibleAutomaFactions[0];

  const selectedInfo = FACTION_KO[humanFaction];

  return (
    <div
      className="gp-scroll"
      style={{
        flex: 1,
        overflowY: "auto",
        padding: "18px 16px calc(24px + env(safe-area-inset-bottom))",
        display: "flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      {/* 타이틀 헤더 */}
      <div style={{ textAlign: "center", paddingTop: 6, paddingBottom: 4 }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "4px 12px",
            borderRadius: 999,
            background: "rgba(56, 189, 248, 0.14)",
            border: "1px solid rgba(56, 189, 248, 0.35)",
            fontSize: 11,
            fontWeight: 700,
            color: "#7dd3fc",
            marginBottom: 8,
          }}
        >
          <Sparkles size={12} /> 본판 14종족 · 공식 오토마 내장
        </div>
        <h1
          style={{
            margin: 0,
            fontSize: 28,
            fontWeight: 900,
            letterSpacing: "-0.03em",
            background: "linear-gradient(135deg, #f8fafc 0%, #7dd3fc 52%, #6ee7b7 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          가이아 프로젝트
        </h1>
        <p style={{ margin: "4px 0 0", fontSize: 12, color: "#94a3b8" }}>
          우주 개척 전략 보드게임 · 모바일 에디션
        </p>
      </div>

      {/* 이어하기 배너 */}
      {savedGame && (
        <div
          className="gp-card"
          style={{
            borderColor: "rgba(52, 211, 153, 0.45)",
            background: "linear-gradient(135deg, rgba(16, 185, 129, 0.18), rgba(15, 23, 42, 0.9))",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: "#6ee7b7" }}>
              진행 중인 게임이 있습니다
            </div>
            <div style={{ fontSize: 11, color: "#cbd5e1", marginTop: 2 }}>
              {savedGame.mode === "solo" ? "솔로 오토마" : "2인 핫시트"} ·{" "}
              {new Date(savedGame.savedAt).toLocaleString("ko-KR", {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
          </div>
          <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
            <button
              className="gp-pill-btn"
              style={{ padding: "7px 10px", fontSize: 11 }}
              onClick={() => {
                sfxTap();
                onDiscardSave();
              }}
              aria-label="저장 삭제"
            >
              <RotateCcw size={13} />
            </button>
            <button
              className="gp-emerald-btn"
              style={{ padding: "7px 12px", fontSize: 12 }}
              onClick={() => {
                sfxTap();
                onResumeGame();
              }}
            >
              이어하기
            </button>
          </div>
        </div>
      )}

      {/* 완전초보 가이드 모드 토글 + 5분 규칙서 */}
      <div
        className="gp-card"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          borderColor: beginnerMode ? "rgba(52,211,153,0.5)" : "rgba(148,163,184,0.22)",
          background: beginnerMode ? "rgba(16,185,129,0.14)" : undefined,
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: beginnerMode ? "#6ee7b7" : "#e2e8f0" }}>
            🎓 완전초보 가이드 모드
          </div>
          <div style={{ fontSize: 10, color: "#cbd5e1", marginTop: 1 }}>
            실시간 추천 행동 배너 · 쉬운 팁 표시
          </div>
        </div>
        <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
          <button
            className="gp-pill-btn"
            style={{ padding: "6px 9px", fontSize: 11, display: "flex", alignItems: "center", gap: 4 }}
            onClick={() => {
              sfxTap();
              onOpenGuide();
            }}
          >
            <BookOpen size={13} /> 규칙서
          </button>
          <button
            className={beginnerMode ? "gp-emerald-btn" : "gp-pill-btn"}
            style={{ padding: "6px 11px", fontSize: 11, borderRadius: 999 }}
            onClick={() => {
              sfxTap();
              onToggleBeginnerMode();
            }}
          >
            {beginnerMode ? "ON" : "OFF"}
          </button>
        </div>
      </div>

      {/* 수입 순서 직접 선택 토글 (고급) */}
      <div
        className="gp-card"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          borderColor: manualIncome ? "rgba(192,132,252,0.5)" : "rgba(148,163,184,0.2)",
          background: manualIncome ? "rgba(168,85,247,0.12)" : undefined,
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: manualIncome ? "#e9d5ff" : "#e2e8f0" }}>
            ⚙ 수입 순서 직접 선택 (고급)
          </div>
          <div style={{ fontSize: 10, color: "#cbd5e1", marginTop: 1 }}>
            파워 토큰 추가와 파워 충전 순서를 매 라운드 직접 결정
          </div>
        </div>
        <button
          className={manualIncome ? "gp-primary-btn" : "gp-pill-btn"}
          style={{ padding: "6px 11px", fontSize: 11, borderRadius: 999, flexShrink: 0 }}
          onClick={() => {
            sfxTap();
            onToggleManualIncome();
          }}
        >
          {manualIncome ? "ON" : "OFF"}
        </button>
      </div>

      {/* 모드 선택 */}
      <div className="gp-card" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: "#cbd5e1" }}>게임 모드</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <button
            className={`gp-pill-btn ${mode === "solo" ? "active" : ""}`}
            style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: 10 }}
            onClick={() => {
              sfxTap();
              setMode("solo");
            }}
          >
            <Bot size={15} /> 솔로 (오토마)
          </button>
          <button
            className={`gp-pill-btn ${mode === "hotseat" ? "active" : ""}`}
            style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: 10 }}
            onClick={() => {
              sfxTap();
              setMode("hotseat");
            }}
          >
            <Users size={15} /> 2인 핫시트
          </button>
        </div>
      </div>

      {/* 솔로 모드: 종족 + 난이도 + 오토마 */}
      {mode === "solo" ? (
        <>
          <div className="gp-card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: "#cbd5e1" }}>내 종족 선택 (14종)</span>
              <span className="gp-badge" style={{ background: factionColor(humanFaction), color: "#0b1120" }}>
                {PLANET_SHORT_KO[selectedInfo.planet]}
              </span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 7 }}>
              {BASE_FACTIONS.map((f) => {
                const info = FACTION_KO[f];
                const active = f === humanFaction;
                const col = factionColor(f);
                return (
                  <button
                    key={f}
                    onClick={() => {
                      sfxTap();
                      setHumanFaction(f);
                    }}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 4,
                      padding: 6,
                      borderRadius: 12,
                      background: active ? "rgba(56, 189, 248, 0.2)" : "rgba(15, 23, 42, 0.7)",
                      border: active ? `2px solid ${col}` : "1px solid rgba(148,163,184,0.2)",
                      boxShadow: active ? `0 0 12px ${col}66` : "none",
                    }}
                  >
                    <img
                      src={`./assets/factions/${info.asset}`}
                      alt={info.name}
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 9,
                        objectFit: "cover",
                      }}
                    />
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: active ? 800 : 600,
                        color: active ? "#ffffff" : "#cbd5e1",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        maxWidth: "100%",
                      }}
                    >
                      {info.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 선택한 종족 요약 */}
            <div
              style={{
                background: "rgba(5, 8, 20, 0.65)",
                border: "1px solid rgba(148, 163, 184, 0.2)",
                borderRadius: 10,
                padding: "9px 11px",
                display: "flex",
                gap: 10,
                alignItems: "center",
              }}
            >
              <img
                src={`./assets/factions/${selectedInfo.asset}`}
                alt={selectedInfo.name}
                style={{ width: 52, height: 52, borderRadius: 10, objectFit: "cover", flexShrink: 0 }}
              />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: "#f8fafc" }}>
                  {selectedInfo.name}{" "}
                  <span style={{ fontSize: 11, fontWeight: 600, color: "#7dd3fc" }}>
                    · {selectedInfo.summary}
                  </span>
                </div>
                <div style={{ fontSize: 11, color: "#cbd5e1", lineHeight: 1.4, marginTop: 3 }}>
                  {selectedInfo.passive}
                </div>
              </div>
            </div>
          </div>

          {/* 오토마 난이도 & 종족 */}
          <div className="gp-card" style={{ display: "flex", flexDirection: "column", gap: 9 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#cbd5e1" }}>오토마 난이도</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {DIFFICULTIES.map((d) => (
                <button
                  key={d}
                  className={`gp-pill-btn ${automaDifficulty === d ? "active" : ""}`}
                  style={{ padding: "6px 10px", fontSize: 11 }}
                  onClick={() => {
                    sfxTap();
                    setAutomaDifficulty(d);
                  }}
                >
                  {AUTOMA_DIFFICULTY_KO[d].name.split(" (")[0]}
                </button>
              ))}
            </div>
            <div style={{ fontSize: 11, color: "#94a3b8" }}>
              {AUTOMA_DIFFICULTY_KO[automaDifficulty].name}: {AUTOMA_DIFFICULTY_KO[automaDifficulty].desc}
            </div>

            <div style={{ fontSize: 12, fontWeight: 700, color: "#cbd5e1", marginTop: 4 }}>
              오토마 종족 (중복 색상 제외)
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {compatibleAutomaFactions.map((f) => {
                const info = FACTION_KO[f];
                const active = f === effectiveAutoma;
                return (
                  <button
                    key={f}
                    className={`gp-pill-btn ${active ? "active" : ""}`}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 5,
                      padding: "5px 8px",
                      flexShrink: 0,
                      fontSize: 11,
                    }}
                    onClick={() => {
                      sfxTap();
                      setPreferredAutoma(f);
                    }}
                  >
                    <img
                      src={`./assets/factions/${info.asset}`}
                      alt={info.name}
                      style={{ width: 20, height: 20, borderRadius: 5, objectFit: "cover" }}
                    />
                    {info.name}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      ) : (
        <div className="gp-card" style={{ fontSize: 12, color: "#cbd5e1", lineHeight: 1.55 }}>
          <strong style={{ color: "#7dd3fc" }}>2인 핫시트 안내</strong>
          <div style={{ marginTop: 4 }}>
            한 기기에서 플레이어 1과 플레이어 2가 번갈아 진행합니다. 게임이 시작되면 각 플레이어가
            순서대로 종족을 선택하고 초기 광산과 부스터를 배치합니다.
          </div>
        </div>
      )}

      {/* 시작 버튼 */}
      <button
        className="gp-primary-btn"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          padding: "14px 16px",
          fontSize: 15,
          marginTop: 2,
        }}
        onClick={() => {
          sfxTap();
          onStartNewGame({
            mode,
            humanFaction: mode === "solo" ? humanFaction : undefined,
            automaFaction: mode === "solo" ? effectiveAutoma : undefined,
            automaDifficulty,
          });
        }}
      >
        <Play size={16} fill="currentColor" /> 은하 개척 시작하기
      </button>
    </div>
  );
}
