import { useState } from "react";
import { Award, Check, Sparkles, X, Zap } from "lucide-react";
import Engine, {
  AdvTechTile,
  AvailableCommand,
  Booster,
  Command,
  Faction,
  Federation,
  Phase,
  TechTile,
} from "../gp-engine";
import {
  ADV_TECH_KO,
  BOOSTER_KO,
  FACTION_KO,
  FEDERATION_KO,
  TECH_TILE_KO,
  formatRewardStringKo,
  formatWarningKo,
} from "../data/gpKoDict";
import { BOOSTER_BEGINNER_TIP } from "../data/gpBeginnerGuide";
import { BOOSTER_IMG, FEDERATION_IMG, getAnyTechImgUrl } from "../data/gpRealAssets";
import { findCommand } from "../engine/gpSession";
import { factionColor } from "../utils/hexGeometry";

interface DecisionModalProps {
  engine: Engine;
  beginnerMode: boolean;
  command: AvailableCommand;
  onMove: (body: string) => void;
  onDismiss?: () => void;
}

export function DecisionModal({ engine, beginnerMode, command, onMove, onDismiss }: DecisionModalProps) {
  const [selectedFedIdx, setSelectedFedIdx] = useState(0);

  const canDismiss =
    command.name === Command.Pass || command.name === Command.FormFederation;

  return (
    <div className="gp-sheet-backdrop" onClick={canDismiss ? onDismiss : undefined}>
      <div className="gp-sheet" style={{ maxHeight: "84%" }} onClick={(e) => e.stopPropagation()}>
        {/* 헤더 */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 15, fontWeight: 800 }}>
            <Sparkles size={16} color="#fbbf24" />
            {titleForCommand(command, engine)}
          </div>
          {canDismiss && onDismiss && (
            <button
              className="gp-pill-btn"
              style={{ width: 30, height: 30, padding: 0, display: "flex", alignItems: "center", justifyContent: "center" }}
              onClick={onDismiss}
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* 내용 */}
        <div className="gp-scroll" style={{ overflowY: "auto", display: "flex", flexDirection: "column", gap: 8 }}>
          {command.name === Command.ChooseFaction && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 7 }}>
              {command.data.map((f: Faction) => {
                const info = FACTION_KO[f];
                return (
                  <button
                    key={f}
                    className="gp-card"
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 5,
                      padding: 8,
                      borderColor: `${factionColor(f)}88`,
                    }}
                    onClick={() => onMove(`faction ${f}`)}
                  >
                    <img
                      src={`./assets/factions/${info.asset}`}
                      alt={info.name}
                      style={{ width: 48, height: 48, borderRadius: 10, objectFit: "cover" }}
                    />
                    <span style={{ fontSize: 11, fontWeight: 800 }}>{info.name}</span>
                  </button>
                );
              })}
            </div>
          )}

          {(command.name === Command.ChooseRoundBooster || command.name === Command.Pass) && (
            <>
              <div style={{ fontSize: 11, color: "#cbd5e1" }}>
                {command.name === Command.Pass
                  ? "이번 라운드를 패스하고 다음 라운드에 사용할 부스터를 선택하세요."
                  : "1라운드 시작 부스터 타일 1개를 선택하세요."}
              </div>
              {command.data.boosters.length === 0 && command.name === Command.Pass ? (
                <button className="gp-primary-btn" onClick={() => onMove("pass")}>
                  마지막 라운드 패스 확정
                </button>
              ) : (
                command.data.boosters.map((b: Booster) => {
                  const info = BOOSTER_KO[b];
                  const bImg = BOOSTER_IMG[b];
                  const tip = BOOSTER_BEGINNER_TIP[b];
                  return (
                    <button
                      key={b}
                      className="gp-card"
                      style={{
                        textAlign: "left",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 10,
                        borderColor: "rgba(56,189,248,0.45)",
                      }}
                      onClick={() =>
                        onMove(
                          command.name === Command.Pass
                            ? `pass ${b}`
                            : `booster ${b}`
                        )
                      }
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                        {bImg && (
                          <img
                            src={bImg}
                            alt={info?.title ?? b}
                            style={{ width: 28, height: 74, objectFit: "contain", borderRadius: 4, flexShrink: 0 }}
                          />
                        )}
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 13, fontWeight: 800 }}>{info?.title ?? b}</div>
                          <div style={{ fontSize: 11, color: "#7dd3fc", marginTop: 2 }}>
                            {info?.effect ?? ""}
                          </div>
                          {beginnerMode && tip && (
                            <div style={{ fontSize: 10, color: "#fde68a", marginTop: 3, lineHeight: 1.35 }}>
                              💡 {tip}
                            </div>
                          )}
                        </div>
                      </div>
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 800,
                          background: "#38bdf8",
                          color: "#0b1120",
                          padding: "5px 10px",
                          borderRadius: 8,
                          flexShrink: 0,
                        }}
                      >
                        선택
                      </span>
                    </button>
                  );
                })
              )}
            </>
          )}

          {command.name === Command.ChargePower && (
            <>
              <div style={{ fontSize: 12, color: "#cbd5e1" }}>
                인접한 상대의 건물 건설로 인해 파워를 충전할 수 있습니다.
                {beginnerMode && (
                  <div style={{ fontSize: 11, color: "#fde68a", marginTop: 4 }}>
                    💡 파워 1은 승점 소모 없는 공짜입니다! 파워 2 이상은 1점당 1파워(예: -1점으로 파워 2)이며 초반에는 보통 수락이 유리합니다.
                  </div>
                )}
              </div>
              {command.data.offers.map((offer, idx) => (
                <button
                  key={`${offer.offer}-${idx}`}
                  className="gp-emerald-btn"
                  style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
                  onClick={() => onMove(`charge ${offer.offer}`)}
                >
                  <Zap size={14} /> 충전 수락: {formatRewardStringKo(offer.offer)} (비용:{" "}
                  {formatRewardStringKo(offer.cost)})
                </button>
              ))}
              {command.data.offers[0] && (
                <button
                  className="gp-pill-btn"
                  style={{ padding: 10, textAlign: "center" }}
                  onClick={() => onMove(`decline ${command.data.offers[0].offer}`)}
                >
                  파워 충전 거절
                </button>
              )}
            </>
          )}

          {command.name === Command.ChooseTechTile && (
            <>
              <div style={{ fontSize: 11, color: "#cbd5e1" }}>획득할 기술 타일을 선택하세요.</div>
              {command.data.tiles.map((choice, idx) => {
                const ko =
                  TECH_TILE_KO[choice.tile as TechTile] ??
                  ADV_TECH_KO[choice.tile as AdvTechTile];
                const isAdv = String(choice.pos).startsWith("adv");
                const tImg = getAnyTechImgUrl(choice.tile);
                return (
                  <button
                    key={`${choice.pos}-${idx}`}
                    className="gp-card"
                    style={{
                      textAlign: "left",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 10,
                      borderColor: isAdv ? "rgba(251,191,36,0.65)" : "rgba(56,189,248,0.45)",
                      background: isAdv ? "rgba(251,191,36,0.12)" : "rgba(18,28,56,0.85)",
                    }}
                    onClick={() => onMove(`tech ${choice.pos}`)}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                      {tImg && (
                        <img
                          src={tImg}
                          alt={choice.tile}
                          style={{ width: 46, height: 35, objectFit: "contain", borderRadius: 4, flexShrink: 0 }}
                        />
                      )}
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 800 }}>
                          {isAdv ? "[고급] " : "[기본] "}
                          {ko?.title ?? choice.tile}
                        </div>
                        <div style={{ fontSize: 11, color: "#cbd5e1", marginTop: 2 }}>
                          {ko?.effect ?? ""}
                        </div>
                      </div>
                    </div>
                    <Check size={16} color="#34d399" />
                  </button>
                );
              })}
            </>
          )}

          {command.name === Command.ChooseCoverTechTile && (
            <>
              <div style={{ fontSize: 11, color: "#cbd5e1" }}>
                고급 기술 타일로 덮을 기존 기본 기술 타일을 고르세요.
              </div>
              {command.data.tiles.map((choice, idx) => {
                const ko = TECH_TILE_KO[choice.tile as TechTile];
                const tImg = getAnyTechImgUrl(choice.tile);
                return (
                  <button
                    key={`${choice.pos}-${idx}`}
                    className="gp-card"
                    style={{ textAlign: "left", display: "flex", alignItems: "center", gap: 9, borderColor: "rgba(251,191,36,0.5)" }}
                    onClick={() => onMove(`cover ${choice.pos}`)}
                  >
                    {tImg && <img src={tImg} alt="" style={{ width: 42, height: 32, objectFit: "contain" }} />}
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 800 }}>{ko?.title ?? choice.tile}</div>
                      <div style={{ fontSize: 11, color: "#cbd5e1" }}>{ko?.effect ?? ""}</div>
                    </div>
                  </button>
                );
              })}
            </>
          )}

          {command.name === Command.ChooseFederationTile && (
            <>
              <div style={{ fontSize: 11, color: "#cbd5e1" }}>
                {command.data.rescore
                  ? "보상을 다시 받을 초록 연방 토큰을 선택하세요."
                  : "획득할 연방 토큰을 선택하세요."}
              </div>
              {command.data.tiles.map((tile) => {
                const fInfo = FEDERATION_KO[tile as Federation];
                const fImg = FEDERATION_IMG[tile as Federation];
                return (
                  <button
                    key={tile}
                    className="gp-card"
                    style={{
                      textAlign: "left",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      borderColor: fInfo?.green ? "rgba(52,211,153,0.65)" : "rgba(148,163,184,0.4)",
                    }}
                    onClick={() => onMove(`fedtile ${tile}`)}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                      {fImg && <img src={fImg} alt="" style={{ width: 34, height: 42, objectFit: "contain" }} />}
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 800 }}>{fInfo?.title ?? tile}</div>
                        <div style={{ fontSize: 11, color: "#6ee7b7", marginTop: 2 }}>
                          {fInfo?.reward ?? ""}
                        </div>
                      </div>
                    </div>
                    <Award size={16} color="#fbbf24" />
                  </button>
                );
              })}
            </>
          )}

          {command.name === Command.FormFederation && (
            <>
              <div style={{ fontSize: 11, color: "#cbd5e1" }}>
                연방으로 묶을 구역 조합과 받을 연방 토큰을 고르세요.
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#7dd3fc" }}>
                1) 연방 조합 선택 ({command.data.federations.length}개)
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                {command.data.federations.map((fed, idx) => {
                  const newSatellites = (fed as typeof fed & { newSatellites?: number }).newSatellites ?? 0;
                  return (
                    <button
                      key={`${fed.hexes}-${idx}`}
                      className={`gp-pill-btn ${selectedFedIdx === idx ? "active" : ""}`}
                      style={{ textAlign: "left", fontSize: 11, display: "flex", flexDirection: "column", gap: 2 }}
                      onClick={() => setSelectedFedIdx(idx)}
                    >
                      <span>
                        조합 #{idx + 1}: {fed.hexes}
                        {newSatellites > 0 ? ` (위성 ${newSatellites}개 필요)` : ""}
                      </span>
                      {fed.warnings && fed.warnings.length > 0 && (
                        <span style={{ fontSize: 10, color: "#fcd34d" }}>
                          ⚠ {fed.warnings.map((w) => formatWarningKo(String(w))).join(" / ")}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#6ee7b7", marginTop: 4 }}>
                2) 연방 토큰 선택 & 결성 확정
              </div>
              {command.data.tiles.map((tile) => {
                const fInfo = FEDERATION_KO[tile as Federation];
                const fImg = FEDERATION_IMG[tile as Federation];
                const chosenFed = command.data.federations[selectedFedIdx] ?? command.data.federations[0];
                return (
                  <button
                    key={tile}
                    className="gp-emerald-btn"
                    style={{ textAlign: "left", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}
                    onClick={() => onMove(`federation ${chosenFed.hexes} ${tile}`)}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                      {fImg && <img src={fImg} alt="" style={{ width: 32, height: 38, objectFit: "contain" }} />}
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 800 }}>{fInfo?.title ?? tile}</div>
                        <div style={{ fontSize: 11, opacity: 0.9 }}>{fInfo?.reward ?? ""}</div>
                      </div>
                    </div>
                    <Check size={16} />
                  </button>
                );
              })}
            </>
          )}

          {command.name === Command.ChooseIncome && (
            <>
              <div style={{ fontSize: 11, color: "#cbd5e1" }}>받을 수입 항목을 선택하세요.</div>
              {command.data.map((inc) => (
                <button
                  key={inc}
                  className="gp-primary-btn"
                  onClick={() => onMove(`income ${inc}`)}
                >
                  수입 수령: {formatRewardStringKo(inc)}
                </button>
              ))}
            </>
          )}

          {command.name === Command.BrainStone && (
            <>
              <div style={{ fontSize: 11, color: "#cbd5e1" }}>
                타클론 브레인스톤을 이동시킬 파워 구역을 선택하세요.
              </div>
              {command.data.choices.map((ch) => (
                <button
                  key={ch.area}
                  className="gp-primary-btn"
                  onClick={() => onMove(`brainstone ${ch.area}`)}
                >
                  {ch.area === "area1"
                    ? "1구역으로 이동"
                    : ch.area === "area2"
                      ? "2구역으로 이동"
                      : ch.area === "area3"
                        ? "3구역으로 이동"
                        : ch.area === "gaia"
                          ? "가이아 영역으로 이동"
                          : ch.area}
                </button>
              ))}
            </>
          )}

          {engine.phase === Phase.RoundGaia &&
            (command.name === Command.Spend || command.name === Command.Decline) && (() => {
              const spendCmd = findCommand(engine, Command.Spend);
              const declineCmd = findCommand(engine, Command.Decline);
              const isItars = engine.player(command.player)?.faction === Faction.Itars;
              return (
                <>
                  <div style={{ fontSize: 11, color: "#cbd5e1" }}>
                    {isItars
                      ? "토큰 4개로 기술 타일 1개를 얻거나 거절하세요."
                      : "가이아 영역 토큰을 모두 자원으로 바꿔야 다음 단계로 넘어갑니다."}
                  </div>
                  {spendCmd &&
                    spendCmd.data.acts.map((act, idx) => (
                      <button
                        key={`gaia-${act.cost}-${act.income}-${idx}`}
                        className="gp-emerald-btn"
                        style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
                        onClick={() => onMove(`spend ${act.cost} for ${act.income}`)}
                      >
                        {formatRewardStringKo(act.cost)} → {formatRewardStringKo(act.income)}
                      </button>
                    ))}
                  {declineCmd && declineCmd.data.offers[0] && (
                    <button
                      className="gp-pill-btn"
                      style={{ padding: 10, textAlign: "center" }}
                      onClick={() => onMove(`decline ${declineCmd.data.offers[0].offer}`)}
                    >
                      기술 타일 교환 안 함
                    </button>
                  )}
                </>
              );
            })()}

          {engine.players.length > 0 &&
            command.name !== Command.ChooseFaction &&
            command.name !== Command.ChooseRoundBooster &&
            command.name !== Command.Pass &&
            command.name !== Command.ChargePower &&
            command.name !== Command.ChooseTechTile &&
            command.name !== Command.ChooseCoverTechTile &&
            command.name !== Command.ChooseFederationTile &&
            command.name !== Command.FormFederation &&
            command.name !== Command.ChooseIncome &&
            command.name !== Command.BrainStone &&
            !(
              engine.phase === Phase.RoundGaia &&
              (command.name === Command.Spend || command.name === Command.Decline)
            ) && (
              <div style={{ fontSize: 12, color: "#94a3b8" }}>
                처리 대기 중인 명령: {command.name}
              </div>
            )}
        </div>
      </div>
    </div>
  );
}

function titleForCommand(command: AvailableCommand, engine: Engine): string {
  if (
    engine.phase === Phase.RoundGaia &&
    (command.name === Command.Spend || command.name === Command.Decline)
  ) {
    return "가이아 단계 — 가이아 영역 토큰 사용";
  }
  switch (command.name) {
    case Command.ChooseFaction:
      return "종족 선택";
    case Command.ChooseRoundBooster:
      return "초기 부스터 선택";
    case Command.Pass:
      return "라운드 패스";
    case Command.ChargePower:
      return "파워 충전 결정";
    case Command.ChooseTechTile:
      return "기술 타일 획득";
    case Command.ChooseCoverTechTile:
      return "덮을 기본 기술 선택";
    case Command.ChooseFederationTile:
      return "연방 토큰 선택";
    case Command.FormFederation:
      return "연방 결성";
    case Command.ChooseIncome:
      return "수입 선택";
    case Command.BrainStone:
      return "브레인스톤 이동";
    default:
      return "행동 선택";
  }
}
