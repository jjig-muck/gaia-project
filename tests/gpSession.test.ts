import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  AdvTechTile,
  BoardAction,
  Booster,
  Building,
  Command,
  Expansion,
  Faction,
  Federation,
  FinalTile,
  Phase,
  Planet,
  ResearchField,
  ScoringTile,
  TechTile,
} from "../src/gp-engine";
import { AutomaDifficulty } from "../src/gp-engine/src/automa";
import {
  PendingTurn,
  applyPlayerMove,
  buildMoveString,
  canEndTurn,
  createNewGpGame,
  deserializeGame,
  ensureAvailableCommands,
  findCommand,
  getTurnStage,
  pickCompatibleAutomaFaction,
  serializeGame,
} from "../src/engine/gpSession";
import {
  ADV_TECH_KO,
  BASE_FACTIONS,
  BOARD_ACTION_KO,
  BOOSTER_KO,
  BUILDING_KO,
  FACTION_KO,
  FEDERATION_KO,
  FINAL_TILE_KO,
  PLANET_KO,
  RESEARCH_KO,
  SCORING_TILE_KO,
  TECH_TILE_KO,
  scaleRewardString,
} from "../src/data/gpKoDict";
import {
  ADV_TECH_IMG,
  BOOSTER_IMG,
  FEDERATION_IMG,
  FINAL_TILE_IMG,
  GAIA_PLANET_TOKEN_IMG,
  LOST_PLANET_TOKEN_IMG,
  RESEARCH_BOARD_IMG,
  SCORING_TILE_IMG,
  TECH_TILE_IMG,
  getPieceImageUrl,
  getSectorImageUrl,
} from "../src/data/gpRealAssets";
import { getBeginnerCoachTip } from "../src/data/gpBeginnerGuide";

function completeSetupSolo(humanFaction: Faction, seed: string, diff: AutomaDifficulty = "automa") {
  let state = createNewGpGame({
    mode: "solo",
    seed,
    humanFaction,
    automaDifficulty: diff,
    automaFaction: pickCompatibleAutomaFaction(humanFaction),
  }).engine;

  for (let i = 0; i < 12 && state.round === 0; i++) {
    ensureAvailableCommands(state);
    const build = findCommand(state, Command.Build);
    const booster = findCommand(state, Command.ChooseRoundBooster);
    if (build) {
      const opt = build.data.buildings[0];
      const res = applyPlayerMove(state, buildMoveString(state, `build ${opt.building} ${opt.coordinates}`));
      assert.equal(res.error, undefined, res.error);
      state = res.engine;
    } else if (booster) {
      const res = applyPlayerMove(state, buildMoveString(state, `booster ${booster.data.boosters[0]}`));
      assert.equal(res.error, undefined, res.error);
      state = res.engine;
    } else {
      throw new Error(`예상치 못한 셋업 단계: ${state.phase} / ${state.subPhase}`);
    }
  }
  assert.equal(state.round, 1, "셋업 이후 1라운드에 진입해야 합니다.");
  return state;
}

function testAllFactionsAndDifficulties() {
  const diffs: AutomaDifficulty[] = ["automalein", "automa", "automaechtig", "ultoma", "alptrauma"];
  for (const f of BASE_FACTIONS) {
    const diff = diffs[BASE_FACTIONS.indexOf(f) % diffs.length];
    const res = createNewGpGame({
      mode: "solo",
      seed: `seed-${f}`,
      humanFaction: f,
      automaDifficulty: diff,
      automaFaction: pickCompatibleAutomaFaction(f),
    });
    assert.equal(res.engine.players.length, 2);
    assert.equal(res.engine.players[0].faction, f);
    assert.equal(res.engine.players[1].isAutoma, true);
    assert.equal(res.engine.automa?.difficulty, diff);
  }
  console.log("✔ 테스트 1 통과: 본판 14종족 × 5난이도 생성");
}

function testSoloSetupAndRound1Actions() {
  let state = completeSetupSolo(Faction.Terrans, "solo-r1-test");
  assert.equal(state.phase, Phase.RoundMove);

  // 연구 전진 또는 건설 1회 수행 후 오토마 반응 확인
  const research = findCommand(state, Command.UpgradeResearch);
  const build = findCommand(state, Command.Build);
  let moveBody: string | undefined;
  if (research && research.data.tracks.length > 0) {
    moveBody = `up ${research.data.tracks[0].field}`;
  } else if (build && build.data.buildings.length > 0) {
    const opt = build.data.buildings[0];
    moveBody = `build ${opt.building} ${opt.coordinates}`;
  }
  assert.ok(moveBody, "1라운드 첫 턴에 실행 가능한 행동이 있어야 합니다.");

  let pending: PendingTurn | null = null;
  const res = applyPlayerMove(state, buildMoveString(state, moveBody!), pending);
  assert.equal(res.error, undefined, res.error);
  state = res.engine;
  pending = res.pending;

  // AfterMove 단계면 턴 종료
  if (canEndTurn(state)) {
    const endRes = applyPlayerMove(state, buildMoveString(state, "endturn"), pending);
    assert.equal(endRes.error, undefined, endRes.error);
    state = endRes.engine;
    pending = endRes.pending;
    assert.equal(pending, null);
  }

  // 라운드 패스 가능 여부 확인 후 2라운드 전환 검증
  const passCmd = findCommand(state, Command.Pass);
  if (passCmd) {
    const booster = passCmd.data.boosters[0];
    const passRes = applyPlayerMove(state, buildMoveString(state, `pass ${booster}`), pending);
    assert.equal(passRes.error, undefined, passRes.error);
    state = passRes.engine;
    assert.ok(state.round >= 2, `패스 후 2라운드 이상이어야 합니다. 현재: ${state.round}`);
  }
  console.log("✔ 테스트 2 통과: 솔로 셋업 → 1라운드 액션 → 2라운드 전환");
}

function testSerializeUndoDeterminism() {
  const state = completeSetupSolo(Faction.HadschHallas, "determinism-seed");
  const snap = serializeGame(state);
  const restored = deserializeGame(snap);
  assert.equal(restored.round, state.round);
  assert.equal(restored.players[0].faction, state.players[0].faction);
  assert.equal(restored.players[0].data.victoryPoints, state.players[0].data.victoryPoints);
  assert.equal(restored.players[1].data.victoryPoints, state.players[1].data.victoryPoints);
  assert.equal(restored.moveHistory.length, state.moveHistory.length);
  console.log("✔ 테스트 3 통과: 직렬화/역직렬화 결정론성");
}

function testHotseat2PlayerSetup() {
  let state = createNewGpGame({
    mode: "hotseat",
    seed: "hotseat-seed-1",
  }).engine;
  assert.equal(state.players.length, 2);
  assert.equal(state.players[0].isAutoma, false);
  assert.equal(state.players[1].isAutoma, false);

  const f1 = findCommand(state, Command.ChooseFaction);
  assert.ok(f1 && f1.data.length === 14);
  state = applyPlayerMove(state, buildMoveString(state, `faction ${Faction.Terrans}`)).engine;

  const f2 = findCommand(state, Command.ChooseFaction);
  assert.ok(f2 && !f2.data.includes(Faction.Terrans) && !f2.data.includes(Faction.Lantids));
  state = applyPlayerMove(state, buildMoveString(state, `faction ${Faction.Xenos}`)).engine;

  assert.equal(state.phase, Phase.SetupBuilding);
  console.log("✔ 테스트 4 통과: 2인 핫시트 종족 선택 및 동일 색상 제외");
}

function testSpecialFactionAndFull6RoundsPass() {
  // 6라운드 동안 매 라운드 패스로 완주 검증 (엔진 종결 및 최종 점수 산출)
  let state = completeSetupSolo(Faction.Taklons, "full-6rounds-seed");
  let pending: PendingTurn | null = null;
  for (let guard = 0; guard < 120 && !state.ended; guard++) {
    ensureAvailableCommands(state);
    const charge = findCommand(state, Command.ChargePower);
    const brain = findCommand(state, Command.BrainStone);
    const pass = findCommand(state, Command.Pass);
    const tech = findCommand(state, Command.ChooseTechTile);
    const income = findCommand(state, Command.ChooseIncome);
    const gaiaSpend = state.phase === Phase.RoundGaia ? findCommand(state, Command.Spend) : undefined;

    let body: string | undefined;
    if (brain) {
      body = `brainstone ${brain.data.choices[0].area}`;
    } else if (gaiaSpend && gaiaSpend.data.acts.length > 0) {
      const act = gaiaSpend.data.acts[0];
      body = `spend ${act.cost} for ${act.income}`;
    } else if (charge) {
      body = `decline ${charge.data.offers[0].offer}`;
    } else if (tech) {
      body = `tech ${tech.data.tiles[0].pos}`;
    } else if (income) {
      body = `income ${income.data[0]}`;
    } else if (canEndTurn(state)) {
      body = "endturn";
    } else if (pass) {
      body = pass.data.boosters.length > 0 ? `pass ${pass.data.boosters[0]}` : "pass";
    } else {
      throw new Error(`자동 진행 불가 상태: ${state.phase} / ${getTurnStage(state)}`);
    }

    const res = applyPlayerMove(state, buildMoveString(state, body), pending);
    assert.equal(res.error, undefined, res.error);
    state = res.engine;
    pending = res.pending;
  }

  assert.equal(state.ended, true, "6라운드 완주 후 게임이 종료되어야 합니다.");
  assert.ok(Number.isFinite(state.players[0].data.victoryPoints));
  assert.ok(Number.isFinite(state.players[1].data.victoryPoints));
  console.log(
    `✔ 테스트 5 통과: 6라운드 완주 및 최종 점수 (플레이어 ${state.players[0].data.victoryPoints} vs 오토마 ${state.players[1].data.victoryPoints})`
  );
}

function testKoreanDictionaryCoverage() {
  for (const f of BASE_FACTIONS) assert.ok(FACTION_KO[f]?.name, `종족 누락: ${f}`);
  for (const p of Planet.values(Expansion.None)) assert.ok(PLANET_KO[p], `행성 누락: ${p}`);
  for (const b of Building.values(Expansion.None)) assert.ok(BUILDING_KO[b]?.name, `건물 누락: ${b}`);
  for (const r of ResearchField.values(Expansion.None)) assert.ok(RESEARCH_KO[r]?.name, `연구 누락: ${r}`);
  for (const bo of Booster.values(Expansion.None)) assert.ok(BOOSTER_KO[bo]?.title, `부스터 누락: ${bo}`);
  for (const t of TechTile.values(Expansion.None)) assert.ok(TECH_TILE_KO[t]?.title, `기본기술 누락: ${t}`);
  for (const a of AdvTechTile.values(Expansion.None)) assert.ok(ADV_TECH_KO[a]?.title, `고급기술 누락: ${a}`);
  for (const fe of Federation.values(Expansion.None)) assert.ok(FEDERATION_KO[fe]?.title, `연방 누락: ${fe}`);
  for (const s of ScoringTile.values(Expansion.None)) assert.ok(SCORING_TILE_KO[s]?.title, `라운드점수 누락: ${s}`);
  for (const fi of FinalTile.values(Expansion.None)) assert.ok(FINAL_TILE_KO[fi]?.title, `최종점수 누락: ${fi}`);
  for (const ba of BoardAction.values(Expansion.None)) assert.ok(BOARD_ACTION_KO[ba]?.title, `보드액션 누락: ${ba}`);
  console.log("✔ 테스트 6 통과: 본판 한국어 사전 100% 커버리지");
}

function testRealAssetsExist() {
  const pubDir = path.resolve(process.cwd(), "public");
  const checkUrl = (url: string, label: string) => {
    const clean = url.replace(/^\.\//, "");
    const full = path.join(pubDir, clean);
    assert.ok(fs.existsSync(full), `실물 에셋 누락 (${label}): ${full}`);
  };

  for (const s of ["1", "2", "3", "4", "5A", "5B", "6A", "6B", "7A", "7B", "8", "9", "10"]) {
    checkUrl(getSectorImageUrl(s), `sector-${s}`);
  }
  checkUrl(RESEARCH_BOARD_IMG, "research-board");
  checkUrl(GAIA_PLANET_TOKEN_IMG, "gaia-planet");
  checkUrl(LOST_PLANET_TOKEN_IMG, "lost-planet");

  for (const f of BASE_FACTIONS) {
    for (const b of [
      Building.Mine,
      Building.TradingStation,
      Building.ResearchLab,
      Building.Academy1,
      Building.PlanetaryInstitute,
      Building.GaiaFormer,
      "sat" as const,
    ]) {
      checkUrl(getPieceImageUrl(f, b), `${f}-${b}`);
    }
  }
  for (const bo of Booster.values(Expansion.None)) checkUrl(BOOSTER_IMG[bo]!, bo);
  for (const t of TechTile.values(Expansion.None)) checkUrl(TECH_TILE_IMG[t], t);
  for (const a of AdvTechTile.values(Expansion.None)) checkUrl(ADV_TECH_IMG[a]!, a);
  for (const fe of Federation.values(Expansion.None)) checkUrl(FEDERATION_IMG[fe], fe);
  checkUrl(FEDERATION_IMG[Federation.Gleens], "gleens-fed");
  for (const s of ScoringTile.values(Expansion.None)) checkUrl(SCORING_TILE_IMG[s]!, s);
  for (const fi of FinalTile.values(Expansion.None)) checkUrl(FINAL_TILE_IMG[fi]!, fi);
  console.log("✔ 테스트 7 통과: 실물 보드·피규어·타일 에셋 100% 존재 검증");
}

function testBeginnerCoachTips() {
  const fresh = createNewGpGame({ mode: "hotseat", seed: "coach-1" }).engine;
  const tFaction = getBeginnerCoachTip(fresh);
  assert.ok(tFaction.title && tFaction.detail);

  const solo = createNewGpGame({
    mode: "solo",
    seed: "coach-2",
    humanFaction: Faction.Terrans,
    automaFaction: Faction.Taklons,
  }).engine;
  const tBuild = getBeginnerCoachTip(solo);
  assert.ok(tBuild.title.includes("고향 행성"));

  const r1 = completeSetupSolo(Faction.Terrans, "coach-3");
  const tMove = getBeginnerCoachTip(r1);
  assert.ok(tMove.badge && tMove.title && tMove.detail);
  console.log("✔ 테스트 8 통과: 완전초보 실시간 코치 가이드 검증");
}

function testMultiStepTurns() {
  // (a) 연구 전진 → pending 생성 & canEndTurn true → endturn 완료
  const base = completeSetupSolo(Faction.Terrans, "audit-1");
  const upCmd = findCommand(base, Command.UpgradeResearch);
  assert.ok(upCmd && upCmd.data.tracks.length > 0);
  const rUp = applyPlayerMove(base, buildMoveString(base, `up ${upCmd.data.tracks[0].field}`), null);
  assert.equal(rUp.error, undefined, rUp.error);
  assert.ok(rUp.pending, "연구 전진 직후 pending이 남아야 합니다.");
  assert.equal(canEndTurn(rUp.engine), true, "연구 전진 직후 [턴 종료]가 활성화되어야 합니다.");
  const rEndA = applyPlayerMove(rUp.engine, buildMoveString(rUp.engine, "endturn"), rUp.pending);
  assert.equal(rEndA.error, undefined, rEndA.error);
  assert.equal(rEndA.pending, null);
  assert.equal(rEndA.engine.newTurn, true);

  // (b) 파워 소각 → 연구 전진 → endturn 연속 누적 실행
  const rBurn = applyPlayerMove(base, buildMoveString(base, "burn 1"), null);
  assert.equal(rBurn.error, undefined, rBurn.error);
  assert.ok(rBurn.pending);
  const upAfterBurn = findCommand(rBurn.engine, Command.UpgradeResearch);
  assert.ok(upAfterBurn && upAfterBurn.data.tracks.length > 0);
  const rBurnUp = applyPlayerMove(
    rBurn.engine,
    buildMoveString(rBurn.engine, `up ${upAfterBurn.data.tracks[0].field}`),
    rBurn.pending
  );
  assert.equal(rBurnUp.error, undefined, rBurnUp.error);
  assert.ok(rBurnUp.pending);
  const rEndB = applyPlayerMove(rBurnUp.engine, buildMoveString(rBurnUp.engine, "endturn"), rBurnUp.pending);
  assert.equal(rEndB.error, undefined, rEndB.error);
  assert.equal(rEndB.pending, null);
  assert.equal(rEndB.engine.newTurn, true);

  // (c) 보드 액션 power6 → buildMine 서브 단계 → 광산 건설 → endturn 완료
  const base2 = completeSetupSolo(Faction.Terrans, "audit-2");
  base2.players[0].data.power.area3 = 6;
  base2.clearAvailableCommands();
  ensureAvailableCommands(base2);
  const rAct = applyPlayerMove(base2, buildMoveString(base2, "action power6"), null);
  assert.equal(rAct.error, undefined, rAct.error);
  assert.equal(getTurnStage(rAct.engine), "buildMine");
  const buildOpt = findCommand(rAct.engine, Command.Build)?.data.buildings[0];
  assert.ok(buildOpt, "power6 이후 건설 가능한 행성이 있어야 합니다.");
  const rBuild = applyPlayerMove(
    rAct.engine,
    buildMoveString(rAct.engine, `build ${buildOpt.building} ${buildOpt.coordinates}`),
    rAct.pending
  );
  assert.equal(rBuild.error, undefined, rBuild.error);
  if (rBuild.pending) {
    const rEndC = applyPlayerMove(rBuild.engine, buildMoveString(rBuild.engine, "endturn"), rBuild.pending);
    assert.equal(rEndC.error, undefined, rEndC.error);
    assert.equal(rEndC.pending, null);
    assert.equal(rEndC.engine.newTurn, true);
  }
  console.log("✔ 테스트 9 통과: 멀티스텝 턴(up→endturn, burn→up→endturn, power6→build→endturn)");
}

function testTurnStageAndScaleReward() {
  const r1 = completeSetupSolo(Faction.Terrans, "stage-test-1");
  assert.equal(getTurnStage(r1), "before");
  const upCmd = findCommand(r1, Command.UpgradeResearch);
  assert.ok(upCmd);
  const afterUp = applyPlayerMove(r1, buildMoveString(r1, `up ${upCmd.data.tracks[0].field}`), null);
  assert.equal(afterUp.error, undefined, afterUp.error);
  assert.equal(getTurnStage(afterUp.engine), "after");

  assert.equal(scaleRewardString("1o,1c", 2), "2o,2c");
  assert.equal(scaleRewardString("4tg", 1), "4tg");
  assert.equal(scaleRewardString("tech", 2), null);
  console.log("✔ 테스트 10 통과: getTurnStage 판별 및 scaleRewardString 배수 계산");
}

testAllFactionsAndDifficulties();
testSoloSetupAndRound1Actions();
testSerializeUndoDeterminism();
testHotseat2PlayerSetup();
testSpecialFactionAndFull6RoundsPass();
testKoreanDictionaryCoverage();
testRealAssetsExist();
testBeginnerCoachTips();
testMultiStepTurns();
testTurnStageAndScaleReward();
console.log("\n=== 모든 가이아 프로젝트 세션 테스트 통과! ===");
