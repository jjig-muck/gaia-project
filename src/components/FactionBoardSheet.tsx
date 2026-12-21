import { Flame, Repeat, X } from "lucide-react";
import Engine, { Building, Command, Federation, TechTile } from "../gp-engine";
import {
  ADV_TECH_KO,
  BOOSTER_KO,
  BUILDING_KO,
  FACTION_KO,
  FEDERATION_KO,
  TECH_TILE_KO,
  formatRewardStringKo,
  scaleRewardString,
} from "../data/gpKoDict";
import {
  BOOSTER_IMG,
  FEDERATION_IMG,
  getAnyTechImgUrl,
  getPieceImageUrl,
} from "../data/gpRealAssets";
import { findCommand, getCurrentPlayer } from "../engine/gpSession";
import { factionColor } from "../utils/hexGeometry";

interface FactionBoardSheetProps {
  engine: Engine;
  beginnerMode: boolean;
  onClose: () => void;
  onBurnPower: (amount: number) => void;
  onFreeAction: (cost: string, income: string) => void;
}

const BUILDING_LIST: Building[] = [
  Building.Mine,
  Building.TradingStation,
  Building.ResearchLab,
  Building.PlanetaryInstitute,
  Building.Academy1,
  Building.Academy2,
];

export function FactionBoardSheet({
  engine,
  beginnerMode,
  onClose,
  onBurnPower,
  onFreeAction,
}: FactionBoardSheetProps) {
  const current = getCurrentPlayer(engine);
  const player = current && !current.isAutoma ? current : engine.players[0];
  if (!player) return null;

  const info = player.faction ? FACTION_KO[player.faction] : undefined;
  const burnCmd = findCommand(engine, Command.BurnPower);
  const spendCmd = findCommand(engine, Command.Spend);
  const pdata = player.data;
  const boosterImg = pdata.tiles.booster ? BOOSTER_IMG[pdata.tiles.booster] : undefined;

  return (
    <div className="gp-sheet-backdrop" onClick={onClose}>
      <div className="gp-sheet" style={{ maxHeight: "88%" }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {info && (
              <img
                src={`./assets/factions/${info.asset}`}
                alt={info.name}
                className="gp-faction-thumb"
              />
            )}
            <div>
              <div style={{ fontSize: 15, fontWeight: 800, color: factionColor(player.faction) }}>
                {info?.name ?? player.name}
              </div>
              <div style={{ fontSize: 11, color: "#94a3b8" }}>{info?.summary}</div>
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

        <div className="gp-scroll" style={{ overflowY: "auto", display: "flex", flexDirection: "column", gap: 10 }}>
          {/* 종족 고유 능력 */}
          {info && (
            <div className="gp-card" style={{ fontSize: 11, lineHeight: 1.5, color: "#cbd5e1" }}>
              <div>
                <strong style={{ color: "#7dd3fc" }}>특성: </strong>
                {info.passive}
              </div>
              <div style={{ marginTop: 4 }}>
                <strong style={{ color: "#fcd34d" }}>{info.piEffect}</strong>
              </div>
            </div>
          )}

          {/* 파워 그릇 시각화 + 원탭 소각 */}
          <div className="gp-card" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: "#e9d5ff" }}>
              파워 그릇 (1 → 2 → 3 순환)
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6 }}>
              <PowerBowl label="1구역" value={pdata.power.area1} color="#64748b" />
              <PowerBowl label="2구역" value={pdata.power.area2} color="#a855f7" />
              <PowerBowl label="3구역" value={pdata.power.area3} color="#38bdf8" />
              <PowerBowl label="가이아" value={pdata.power.gaia} color="#34d399" />
            </div>

            {beginnerMode && (
              <div style={{ fontSize: 10, color: "#d8b4fe", lineHeight: 1.4 }}>
                💡 <strong>3구역</strong> 토큰만 행동·자원 변환에 쓸 수 있어요! 급할 때는 <strong>파워 소각</strong>으로 2구역 2개 → 1개는 버리고 1개를 3구역으로 당겨옵니다.
              </div>
            )}

            {burnCmd && burnCmd.data.length > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                <span style={{ fontSize: 11, color: "#fda4af", display: "inline-flex", alignItems: "center", gap: 3 }}>
                  <Flame size={12} /> 파워 소각:
                </span>
                {burnCmd.data.map((amt) => (
                  <button
                    key={amt}
                    className="gp-pill-btn"
                    style={{ padding: "5px 10px", fontSize: 11, borderColor: "rgba(251,113,133,0.55)", color: "#fecdd3" }}
                    onClick={() => onBurnPower(amt)}
                  >
                    {amt}개 소각 → 3구역 +{amt}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 자유 자원 변환 */}
          {spendCmd && spendCmd.data.acts.length > 0 && (
            <div className="gp-card" style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 800, color: "#7dd3fc" }}>
                <Repeat size={13} /> 원탭 자유 변환 (턴 소모 없음)
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                {spendCmd.data.acts
                  .filter((a) => !a.hide)
                  .map((act, idx) => {
                    const maxN =
                      Array.isArray(act.range) && act.range.length > 0
                        ? Math.max(...act.range)
                        : 1;
                    const maxCost = maxN >= 2 ? scaleRewardString(act.cost, maxN) : null;
                    const maxIncome = maxN >= 2 ? scaleRewardString(act.income, maxN) : null;
                    const showMax = maxN >= 2 && !!maxCost && !!maxIncome;
                    return (
                      <div
                        key={`${act.cost}-${act.income}-${idx}`}
                        style={{ display: "flex", alignItems: "stretch", gap: 4 }}
                      >
                        <button
                          className="gp-pill-btn"
                          style={{ flex: 1, textAlign: "left", padding: "7px 8px", fontSize: 10.5, minWidth: 0 }}
                          onClick={() => onFreeAction(act.cost, act.income)}
                        >
                          <span style={{ color: "#fda4af" }}>{formatRewardStringKo(act.cost)}</span>
                          <span style={{ color: "#94a3b8" }}> → </span>
                          <span style={{ color: "#6ee7b7" }}>{formatRewardStringKo(act.income)}</span>
                        </button>
                        {showMax && (
                          <button
                            className="gp-pill-btn"
                            style={{
                              padding: "0 7px",
                              fontSize: 10,
                              fontWeight: 800,
                              borderColor: "rgba(52, 211, 153, 0.55)",
                              color: "#6ee7b7",
                              whiteSpace: "nowrap",
                              flexShrink: 0,
                            }}
                            title={`최대 ${maxN}회 한 번에 변환`}
                            onClick={() => onFreeAction(maxCost, maxIncome)}
                          >
                            ×{maxN}
                          </button>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* 건물 배치 현황 (실물 3D 피규어) */}
          <div className="gp-card" style={{ display: "flex", flexDirection: "column", gap: 7 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: "#f8fafc" }}>건물 배치 현황</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
              {BUILDING_LIST.map((b) => {
                const count = pdata.buildings[b] ?? 0;
                const max = player.maxBuildings(b);
                return (
                  <div
                    key={b}
                    style={{
                      background: "rgba(5,8,20,0.65)",
                      border: "1px solid rgba(148,163,184,0.16)",
                      borderRadius: 9,
                      padding: "6px 7px",
                      display: "flex",
                      alignItems: "center",
                      gap: 5,
                    }}
                  >
                    <img
                      src={getPieceImageUrl(player.faction, b)}
                      alt={BUILDING_KO[b].short}
                      style={{ width: 24, height: 24, objectFit: "contain", filter: "brightness(1.25)", flexShrink: 0 }}
                    />
                    <div style={{ fontSize: 9.5, minWidth: 0 }}>
                      <div style={{ color: "#cbd5e1", fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {BUILDING_KO[b].short}
                      </div>
                      <div style={{ color: "#7dd3fc", fontWeight: 800 }}>
                        {count} / {max}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 보유 부스터 / 기술 / 연방 토큰 (실물 PNG 포함) */}
          <div className="gp-card" style={{ display: "flex", flexDirection: "column", gap: 7 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: "#fcd34d" }}>보유 타일 & 토큰</div>

            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 11, color: "#cbd5e1" }}>
              {boosterImg && (
                <img
                  src={boosterImg}
                  alt="부스터"
                  style={{ width: 24, height: 60, objectFit: "contain", borderRadius: 4, flexShrink: 0 }}
                />
              )}
              <div>
                <strong>라운드 부스터: </strong>
                {pdata.tiles.booster
                  ? `${BOOSTER_KO[pdata.tiles.booster]?.title} (${BOOSTER_KO[pdata.tiles.booster]?.effect})`
                  : "없음"}
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: "#bae6fd" }}>
                보유 기술 ({pdata.tiles.techs.length})
              </span>
              {pdata.tiles.techs.length === 0 ? (
                <span style={{ fontSize: 10, color: "#94a3b8" }}>아직 획득한 기술 타일이 없습니다.</span>
              ) : (
                pdata.tiles.techs.map((t, i) => {
                  const infoKo =
                    TECH_TILE_KO[t.tile as TechTile] ?? ADV_TECH_KO[t.tile];
                  const tImg = getAnyTechImgUrl(t.tile);
                  return (
                    <span
                      key={`${t.tile}-${i}`}
                      className="gp-badge"
                      style={{ justifyContent: "space-between", padding: "4px 8px", fontSize: 10, gap: 6 }}
                    >
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                        {tImg && <img src={tImg} alt="" style={{ width: 28, height: 22, objectFit: "contain", borderRadius: 2 }} />}
                        {infoKo?.title ?? t.tile}
                      </span>
                      <span style={{ color: "#94a3b8" }}>{infoKo?.effect ?? ""}</span>
                    </span>
                  );
                })
              )}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: "#6ee7b7" }}>
                연방 토큰 ({pdata.tiles.federations.length})
              </span>
              {pdata.tiles.federations.length === 0 ? (
                <span style={{ fontSize: 10, color: "#94a3b8" }}>아직 결성한 연방이 없습니다.</span>
              ) : (
                pdata.tiles.federations.map((f, i) => {
                  const fInfo = FEDERATION_KO[f.tile as Federation];
                  const fImg = FEDERATION_IMG[f.tile as Federation];
                  return (
                    <span
                      key={`${f.tile}-${i}`}
                      className="gp-badge"
                      style={{
                        background: f.green ? "rgba(16,185,129,0.2)" : "rgba(148,163,184,0.2)",
                        color: f.green ? "#6ee7b7" : "#e2e8f0",
                        padding: "4px 8px",
                        fontSize: 10,
                        gap: 6,
                      }}
                    >
                      {fImg && <img src={fImg} alt="" style={{ width: 22, height: 26, objectFit: "contain" }} />}
                      {fInfo?.title ?? f.tile} · {fInfo?.reward ?? ""}
                    </span>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PowerBowl({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div
      style={{
        background: `${color}1f`,
        border: `1px solid ${color}77`,
        borderRadius: 10,
        padding: "7px 4px",
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: 9, color: "#cbd5e1", fontWeight: 700 }}>{label}</div>
      <div style={{ fontSize: 18, fontWeight: 900, color: "#f8fafc", marginTop: 1 }}>{value}</div>
    </div>
  );
}
