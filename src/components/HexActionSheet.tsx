import { AlertTriangle, Sparkles, X } from "lucide-react";
import Engine, { AvailableBuilding, AvailableHex, Building, GaiaHex, Planet } from "../gp-engine";
import {
  BUILDING_KO,
  FACTION_KO,
  PLANET_KO,
  formatRewardStringKo,
  formatWarningKo,
} from "../data/gpKoDict";
import { BUILDING_BEGINNER_TIP } from "../data/gpBeginnerGuide";
import { getPieceImageUrl } from "../data/gpRealAssets";
import { getCurrentPlayer } from "../engine/gpSession";
import { PLANET_VISUALS, factionColor } from "../utils/hexGeometry";

interface HexActionSheetProps {
  engine: Engine;
  hex: GaiaHex;
  beginnerMode: boolean;
  buildOptions: AvailableBuilding[];
  piSwapCoords?: Set<string>;
  gaiaformOption?: AvailableHex;
  lostPlanetOption?: AvailableHex;
  onClose: () => void;
  onBuild: (option: AvailableBuilding) => void;
  onGaiaForm: (coord: string) => void;
  onPlaceLostPlanet: (coord: string) => void;
}

export function HexActionSheet({
  engine,
  hex,
  beginnerMode,
  buildOptions,
  piSwapCoords,
  gaiaformOption,
  lostPlanetOption,
  onClose,
  onBuild,
  onGaiaForm,
  onPlaceLostPlanet,
}: HexActionSheetProps) {
  const planet = hex.data.planet;
  const visual = planet !== Planet.Empty ? PLANET_VISUALS[planet] : undefined;
  const owner = hex.data.player !== undefined ? engine.players[hex.data.player] : undefined;
  const currentPlayer = getCurrentPlayer(engine);
  const myFaction = currentPlayer && !currentPlayer.isAutoma ? currentPlayer.faction : engine.players[0]?.faction;
  const building = hex.data.building;

  return (
    <div className="gp-sheet-backdrop" onClick={onClose}>
      <div className="gp-sheet" onClick={(e) => e.stopPropagation()}>
        {/* 헤더 */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: "50%",
                background: visual
                  ? `radial-gradient(circle at 32% 28%, ${visual.light}, ${visual.color} 50%, ${visual.dark})`
                  : "rgba(30,41,74,0.8)",
                border: `2px solid ${visual?.borderColor ?? "rgba(148,163,184,0.35)"}`,
                flexShrink: 0,
              }}
            />
            <div>
              <div style={{ fontSize: 15, fontWeight: 800 }}>
                {PLANET_KO[planet]}{" "}
                <span style={{ fontSize: 12, color: "#7dd3fc", fontWeight: 700 }}>
                  ({hex.toString()})
                </span>
              </div>
              <div style={{ fontSize: 11, color: "#94a3b8" }}>
                섹터 {hex.data.sector}
                {owner && building
                  ? ` · ${owner.faction ? FACTION_KO[owner.faction].name : owner.name}의 ${BUILDING_KO[building].name}`
                  : " · 미점유 구역"}
              </div>
            </div>
          </div>

          <button
            className="gp-pill-btn"
            style={{ width: 32, height: 32, padding: 0, display: "flex", alignItems: "center", justifyContent: "center" }}
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>

        {/* 현재 소유 정보 요약 */}
        {owner && building && (
          <div
            className="gp-card"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              borderColor: `${factionColor(owner.faction)}66`,
            }}
          >
            <img
              src={getPieceImageUrl(owner.faction, building)}
              alt={BUILDING_KO[building].name}
              style={{ width: 34, height: 34, objectFit: "contain", filter: "brightness(1.25)" }}
            />
            <div style={{ fontSize: 12 }}>
              <div style={{ fontWeight: 700, color: factionColor(owner.faction) }}>
                {owner.faction ? FACTION_KO[owner.faction].name : owner.name} — {BUILDING_KO[building].name}
              </div>
              <div style={{ fontSize: 11, color: "#cbd5e1" }}>
                기본 파워 가치: {BUILDING_KO[building].power}
                {hex.federations && hex.federations.length > 0 ? " · 연방 소속" : ""}
              </div>
            </div>
          </div>
        )}

        {/* 가능한 건설 / 업그레이드 옵션 */}
        <div className="gp-scroll" style={{ overflowY: "auto", display: "flex", flexDirection: "column", gap: 8 }}>
          {buildOptions.map((opt, idx) => {
            const isPiSwap = !!piSwapCoords?.has(opt.coordinates);
            const bInfo = BUILDING_KO[opt.building] ?? BUILDING_KO[Building.Mine];
            const costText = isPiSwap ? "무료" : formatRewardStringKo(opt.cost);
            const actionLabel = isPiSwap
              ? "행성 의회 ↔ 이 광산 위치 교환"
              : opt.downgrade
                ? `${bInfo.name}(으)로 강등`
                : opt.upgrade
                  ? `${bInfo.name}(으)로 업그레이드`
                  : `${bInfo.name} 건설`;

            return (
              <button
                key={`${opt.building}-${opt.coordinates}-${idx}`}
                className="gp-card"
                style={{
                  textAlign: "left",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  borderColor: "rgba(52, 211, 153, 0.48)",
                  background: "rgba(16, 185, 129, 0.12)",
                }}
                onClick={() => onBuild(opt)}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 11,
                    background: "rgba(255, 255, 255, 0.12)",
                    border: "1px solid rgba(255, 255, 255, 0.25)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <img
                    src={getPieceImageUrl(myFaction, opt.building)}
                    alt={bInfo.name}
                    style={{ width: 34, height: 34, display: "block", objectFit: "contain", filter: "brightness(1.28)" }}
                  />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#f8fafc" }}>{actionLabel}</div>
                  <div style={{ fontSize: 11, color: "#6ee7b7", marginTop: 2 }}>
                    비용: {costText}
                    {opt.steps ? ` · 테라포밍 ${opt.steps}삽 포함` : ""}
                  </div>
                  {beginnerMode && BUILDING_BEGINNER_TIP[opt.building] && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 4,
                        fontSize: 10,
                        color: "#bae6fd",
                        marginTop: 3,
                        lineHeight: 1.35,
                      }}
                    >
                      <Sparkles size={11} style={{ flexShrink: 0, marginTop: 1 }} />
                      <span>{BUILDING_BEGINNER_TIP[opt.building]}</span>
                    </div>
                  )}
                  {opt.warnings && opt.warnings.length > 0 && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                        fontSize: 10,
                        color: "#fcd34d",
                        marginTop: 4,
                      }}
                    >
                      <AlertTriangle size={11} />
                      {opt.warnings.map((w) => formatWarningKo(String(w))).join(" / ")}
                    </div>
                  )}
                </div>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    color: "#0b1120",
                    background: "#34d399",
                    padding: "5px 10px",
                    borderRadius: 9,
                  }}
                >
                  실행
                </span>
              </button>
            );
          })}

          {gaiaformOption && (
            <button
              className="gp-card"
              style={{
                textAlign: "left",
                display: "flex",
                alignItems: "center",
                gap: 12,
                borderColor: "rgba(192, 132, 252, 0.55)",
                background: "rgba(168, 85, 247, 0.16)",
              }}
              onClick={() => onGaiaForm(gaiaformOption.coordinates)}
            >
              <img
                src={getPieceImageUrl(myFaction, Building.GaiaFormer)}
                alt="가이아포머"
                style={{ width: 38, height: 38, objectFit: "contain", filter: "brightness(1.25)", flexShrink: 0 }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 800, color: "#f3e8ff" }}>
                  가이아 프로젝트 시작
                </div>
                <div style={{ fontSize: 11, color: "#d8b4fe", marginTop: 2 }}>
                  비용: {formatRewardStringKo(gaiaformOption.cost)}
                </div>
                {beginnerMode && (
                  <div style={{ fontSize: 10, color: "#e9d5ff", marginTop: 3 }}>
                    {BUILDING_BEGINNER_TIP[Building.GaiaFormer]}
                  </div>
                )}
              </div>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 800,
                  color: "#0b1120",
                  background: "#c084fc",
                  padding: "5px 10px",
                  borderRadius: 9,
                }}
              >
                실행
              </span>
            </button>
          )}

          {lostPlanetOption && (
            <button
              className="gp-card"
              style={{
                textAlign: "left",
                display: "flex",
                alignItems: "center",
                gap: 12,
                borderColor: "rgba(56, 189, 248, 0.55)",
                background: "rgba(56, 189, 248, 0.16)",
              }}
              onClick={() => onPlaceLostPlanet(lostPlanetOption.coordinates)}
            >
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 800, color: "#e0f2fe" }}>
                  잃어버린 행성 배치
                </div>
                <div style={{ fontSize: 11, color: "#7dd3fc", marginTop: 2 }}>
                  항해 5단계 보너스: 이 구역에 잃어버린 행성을 생성하고 광산을 배치합니다.
                </div>
              </div>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 800,
                  color: "#0b1120",
                  background: "#38bdf8",
                  padding: "5px 10px",
                  borderRadius: 9,
                }}
              >
                배치
              </span>
            </button>
          )}

          {buildOptions.length === 0 && !gaiaformOption && !lostPlanetOption && (
            <div
              style={{
                textAlign: "center",
                padding: "16px 8px",
                fontSize: 12,
                color: "#94a3b8",
              }}
            >
              현재 이 구역에서 실행 가능한 건설 행동이 없습니다.
              {beginnerMode && (
                <div style={{ fontSize: 11, color: "#7dd3fc", marginTop: 6 }}>
                  💡 팁: 은하 지도에서 <strong>노란 테두리로 반짝이는 행성</strong>을 누르면 바로 지을 수 있어요!
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
