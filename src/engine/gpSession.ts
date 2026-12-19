import Engine, {
  AvailableCommand,
  Command,
  Faction,
  Phase,
  Player,
  SubPhase,
  factionPlanet,
} from "../gp-engine";
import { AutomaDifficulty, automaFactions, nextAutomaMove } from "../gp-engine/src/automa";
import { formatAutomaActionKo, formatLogEntryKo } from "../data/gpKoDict";
import { GameMode } from "../utils/storage";

export interface CreateGameConfig {
  mode: GameMode;
  seed: string;
  humanFaction?: Faction;
  automaFaction?: Faction;
  automaDifficulty?: AutomaDifficulty;
  automaSeed?: string;
  layout?: "standard" | "balanced" | "xshape";
}

export interface MoveResult {
  engine: Engine;
  logs: string[];
  automaActions: string[];
  error?: string;
}

/** 랜덤 시드 문자열 생성 */
export function makeRandomSeed(prefix = "gp"): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

/** 플레이어 종족과 색상이 겹치지 않는 기본 오토마 종족 선택 */
export function pickCompatibleAutomaFaction(humanFaction: Faction | undefined, preferred?: Faction): Faction {
  const humanPlanet = humanFaction ? factionPlanet(humanFaction) : undefined;
  if (preferred && automaFactions.includes(preferred) && factionPlanet(preferred) !== humanPlanet) {
    return preferred;
  }
  const compat = automaFactions.filter((f) => factionPlanet(f) !== humanPlanet);
  return compat[0] ?? Faction.Taklons;
}

/** 엔진의 현재 이동 대상 플레이어 슬러그 반환 (p1, p2 등) */
export function getActorPrefix(engine: Engine): string {
  const idx = engine.playerToMove;
  if (idx === undefined || idx === null) return "p1";
  return `p${idx + 1}`;
}

/** 현재 사용 가능한 커맨드 목록을 안전하게 생성/반환 */
export function ensureAvailableCommands(engine: Engine): AvailableCommand[] {
  if (engine.ended) return [];
  try {
    if (!engine.availableCommands || engine.availableCommands.length === 0) {
      engine.generateAvailableCommands();
    }
  } catch {
    // 일부 전환 상태에서는 빈 배열 반환
    return [];
  }
  return engine.availableCommands ?? [];
}

/** 특정 이름의 커맨드 추출 */
export function findCommand<C extends Command>(
  engine: Engine,
  name: C
): AvailableCommand<C> | undefined {
  return ensureAvailableCommands(engine).find((c) => c.name === name) as
    | AvailableCommand<C>
    | undefined;
}

/** 현재 플레이어 객체 안전 조회 */
export function getCurrentPlayer(engine: Engine): Player | undefined {
  const idx = engine.playerToMove;
  if (idx === undefined || idx === null) return undefined;
  return engine.player(idx);
}

/** 새 게임 생성 */
export function createNewGpGame(config: CreateGameConfig): MoveResult {
  const logs: string[] = [];
  const automaActions: string[] = [];

  if (config.mode === "solo") {
    const automaFaction = pickCompatibleAutomaFaction(config.humanFaction, config.automaFaction);
    const difficulty: AutomaDifficulty = config.automaDifficulty ?? "automa";
    const automaSeed = config.automaSeed ?? `${config.seed}-automa`;

    const engine = new Engine([`init 1 ${config.seed}`], {
      automaFaction,
      automaDifficulty: difficulty,
      automaSeed,
      layout: "standard",
      factionVariant: "standard",
    });

    // 인간 플레이어가 초기 수입을 직접 선택할 수 있도록 기본값은 수동, 단 설정이 편하게 유지
    engine.players[0].name = "플레이어";
    engine.players[0].settings.autoIncome = true;
    engine.players[1].name = "오토마";

    logs.push("=== 가이아 프로젝트 솔로 게임 시작 ===");

    // 로비에서 종족을 미리 고른 경우 즉시 종족 선택까지 진행
    if (config.humanFaction) {
      const prefix = getActorPrefix(engine);
      engine.move(`${prefix} faction ${config.humanFaction}`);
      const autoRes = runAutoTurns(engine);
      logs.push(...autoRes.logs);
      automaActions.push(...autoRes.automaActions);
    }

    ensureAvailableCommands(engine);
    return { engine, logs, automaActions };
  }

  // 2인 핫시트 모드
  const engine = new Engine([`init 2 ${config.seed}`], {
    layout: config.layout ?? "standard",
    factionVariant: "standard",
  });
  engine.players[0].name = "플레이어 1";
  engine.players[1].name = "플레이어 2";
  engine.players[0].settings.autoIncome = true;
  engine.players[1].settings.autoIncome = true;
  logs.push("=== 가이아 프로젝트 2인 핫시트 시작 ===");
  ensureAvailableCommands(engine);
  return { engine, logs, automaActions };
}

/**
 * 오토마 턴 및 자동 진행 가능한 중간 단계를 안전하게 실행
 * 최대 100회로 제한하여 교착/무한 루프를 방지한다.
 */
export function runAutoTurns(engine: Engine): { logs: string[]; automaActions: string[] } {
  const logs: string[] = [];
  const automaActions: string[] = [];

  for (let step = 0; step < 100; step++) {
    if (engine.ended) break;

    const currentPlayer = getCurrentPlayer(engine);

    // 1) 오토마 턴인 경우
    if (currentPlayer?.isAutoma) {
      // 라운드 시작이나 가이아 단계에서 오토마가 선택해야 하는 경우가 아니면 nextAutomaMove 사용
      const automaMove = nextAutomaMove(engine);
      if (automaMove) {
        const beforeRound = engine.round;
        const prevActionsLen = engine.automa?.lastActions?.length ?? 0;
        engine.move(automaMove);

        if (engine.round !== beforeRound && engine.round > 0) {
          logs.push(`=== ${engine.round}라운드 시작 ===`);
        }

        // 새로 추가된 오토마 행동 로그 추출
        const currentActions = engine.automa?.lastActions ?? [];
        if (currentActions.length > 0 && currentActions !== undefined) {
          // playAutomaTurn은 매 턴 lastActions를 초기화하고 채운다.
          // Setup 단계에서는 lastActions가 갱신되지 않을 수 있음.
          if (engine.phase === Phase.RoundMove || engine.phase === Phase.RoundLeech || currentActions.length !== prevActionsLen) {
            for (const act of currentActions) {
              const ko = formatAutomaActionKo(act);
              automaActions.push(ko);
              logs.push(ko);
            }
          }
        }
        continue;
      }

      // 혹시 오토마에게 ChargePower / Decline 커맨드가 떠 있으면 자동 수락/거절 대신 거절 처리
      ensureAvailableCommands(engine);
      const decline = engine.availableCommands.find((c) => c.name === Command.Decline);
      if (decline && decline.data?.offers?.[0]) {
        engine.move(`${getActorPrefix(engine)} decline ${decline.data.offers[0].offer}`);
        continue;
      }
      break;
    }

    // 2) 인간 플레이어 턴이지만 자동 처리해야 하는 특수 상황 확인
    ensureAvailableCommands(engine);

    // AfterMove 단계에서 더 이상 가능한 자유 변환/특수 액션이 없으면 자동 턴 종료는 하지 않는다.
    // (사용자가 명시적으로 [턴 종료] 버튼을 눌러 실수/확인을 제어할 수 있게 함)
    // 단, 오토마 직전 라운드 수입 등이 자동으로 끝난 상태라면 그냥 대기.
    if (engine.phase === Phase.RoundIncome && engine.availableCommands.length === 1) {
      const only = engine.availableCommands[0];
      if (only.name === Command.ChooseIncome && only.data?.length === 1) {
        engine.move(`${getActorPrefix(engine)} income ${only.data[0]}`);
        continue;
      }
    }

    break;
  }

  ensureAvailableCommands(engine);
  return { logs, automaActions };
}

/** 플레이어의 수동 커맨드를 실행하고 오토마 턴까지 이어서 진행 */
export function applyPlayerMove(engine: Engine, moveStr: string): MoveResult {
  const logs: string[] = [];
  const automaActions: string[] = [];
  const prevLogLen = engine.advancedLog?.length ?? 0;
  const prevRound = engine.round;

  // 상태 훼손 방지를 위해 JSON 복제본 위에서 실행
  const cloned = deserializeGame(serializeGame(engine));
  try {
    cloned.move(moveStr);
    // 방금 추가된 엔진 로그 요약
    const advLogs = cloned.advancedLog ?? [];
    for (let i = prevLogLen; i < advLogs.length; i++) {
      const entry = advLogs[i];
      const mStr = entry.move !== undefined ? cloned.moveHistory[entry.move] : undefined;
      const ko = formatLogEntryKo(entry, mStr);
      if (ko) logs.push(ko);
    }
    if (cloned.round !== prevRound && cloned.round > 0) {
      const roundMsg = `=== ${cloned.round}라운드 시작 ===`;
      if (!logs.includes(roundMsg)) logs.push(roundMsg);
    }

    const autoRes = runAutoTurns(cloned);
    logs.push(...autoRes.logs);
    automaActions.push(...autoRes.automaActions);
    ensureAvailableCommands(cloned);

    return {
      engine: cloned,
      logs,
      automaActions,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      engine,
      logs: [],
      automaActions: [],
      error: msg,
    };
  }
}

/** 커맨드 문자열을 생성하는 헬퍼 (현재 플레이어 접두어 자동 부여) */
export function buildMoveString(engine: Engine, body: string): string {
  return `${getActorPrefix(engine)} ${body.trim()}`;
}

/** 엔진 상태를 JSON 문자열로 직렬화 */
export function serializeGame(engine: Engine): string {
  return JSON.stringify(engine.toJSON());
}

/** JSON 문자열에서 엔진 인스턴스 복원 */
export function deserializeGame(json: string): Engine {
  const data = JSON.parse(json);
  const engine = Engine.fromData(data);
  ensureAvailableCommands(engine);
  return engine;
}

/** 현재가 플레이어가 자유 변환 후 턴 종료를 누를 수 있는 상태인지 확인 */
export function canEndTurn(engine: Engine): boolean {
  if (engine.ended) return false;
  if (engine.subPhase !== SubPhase.AfterMove) return false;
  return ensureAvailableCommands(engine).some((c) => c.name === Command.EndTurn);
}

/** 현재 턴이 반드시 선택을 요구하는 서브 모달 상태인지 판별 */
export function getActiveDecisionCommand(engine: Engine): AvailableCommand | undefined {
  if (engine.ended) return undefined;
  const cmds = ensureAvailableCommands(engine);
  if (cmds.length === 0) return undefined;

  const modalPriority: Command[] = [
    Command.ChooseFaction,
    Command.ChargePower,
    Command.BrainStone,
    Command.ChooseCoverTechTile,
    Command.ChooseTechTile,
    Command.ChooseFederationTile,
    Command.ChooseIncome,
    Command.ChooseRoundBooster,
    Command.FormFederation,
  ];

  for (const name of modalPriority) {
    const found = cmds.find((c) => c.name === name);
    if (found) {
      // 라운드 행동 단계(BeforeMove)에서 FormFederation은 선택 사항이므로 모달 강제 팝업 제외
      if (name === Command.FormFederation && engine.phase === Phase.RoundMove && engine.subPhase === SubPhase.BeforeMove) {
        continue;
      }
      // BeforeMove에서는 Tech/Booster 등이 없으므로 안전
      return found;
    }
  }

  return undefined;
}
