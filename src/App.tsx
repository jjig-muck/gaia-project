import { useCallback, useEffect, useMemo, useState } from "react";
import Engine, {
  AvailableBuilding,
  AvailableCommand,
  AvailableHex,
  BoardAction,
  Command,
  Faction,
  GaiaHex,
  ResearchField,
  SubPhase,
} from "./gp-engine";
import { AutomaDifficulty } from "./gp-engine/src/automa";
import {
  applyPlayerMove,
  buildMoveString,
  createNewGpGame,
  deserializeGame,
  ensureAvailableCommands,
  findCommand,
  getActiveDecisionCommand,
  makeRandomSeed,
  serializeGame,
} from "./engine/gpSession";
import {
  GameMode,
  SavedGamePayload,
  clearGameState,
  loadGameState,
  saveGameState,
} from "./utils/storage";
import {
  isSoundEnabled,
  setSoundEnabled,
  sfxAutoma,
  sfxBuild,
  sfxError,
  sfxFederation,
  sfxResearch,
  sfxTap,
} from "./utils/soundFx";
import { ToastMessage, createToast } from "./utils/gpFx";
import { LobbyScreen } from "./components/LobbyScreen";
import { MobileHud } from "./components/MobileHud";
import { GalaxyMapStage } from "./components/GalaxyMapStage";
import { ActionDock, DockTab } from "./components/ActionDock";
import { HexActionSheet } from "./components/HexActionSheet";
import { ResearchBoardSheet } from "./components/ResearchBoardSheet";
import { FactionBoardSheet } from "./components/FactionBoardSheet";
import { DecisionModal } from "./components/DecisionModal";
import { ScoringAutomaSheet } from "./components/ScoringAutomaSheet";
import { FinalScoreModal } from "./components/FinalScoreModal";
import { BeginnerGuideModal } from "./components/BeginnerGuideModal";

const BEGINNER_MODE_KEY = "gp_beginner_mode_v1";

function loadBeginnerMode(): boolean {
  try {
    const raw = localStorage.getItem(BEGINNER_MODE_KEY);
    if (raw === null) return true;
    return raw === "1";
  } catch {
    return true;
  }
}

export default function App() {
  const [savedGame, setSavedGame] = useState<SavedGamePayload | null>(() => loadGameState());
  const [engine, setEngine] = useState<Engine | null>(null);
  const [gameMeta, setGameMeta] = useState<{
    mode: GameMode;
    seed: string;
    automaSeed?: string;
    automaDifficulty?: string;
    automaFaction?: string;
  } | null>(null);
  const [undoStack, setUndoStack] = useState<string[]>([]);
  const [koLogs, setKoLogs] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<DockTab>("map");
  const [selectedHex, setSelectedHex] = useState<GaiaHex | null>(null);
  const [manualModal, setManualModal] = useState<AvailableCommand | null>(null);
  const [soundOn, setSoundOn] = useState<boolean>(() => isSoundEnabled());
  const [beginnerMode, setBeginnerMode] = useState<boolean>(() => loadBeginnerMode());
  const [guideOpen, setGuideOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const toggleBeginnerMode = useCallback(() => {
    setBeginnerMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(BEGINNER_MODE_KEY, next ? "1" : "0");
      } catch {
        // 무시
      }
      return next;
    });
  }, []);

  const showToast = useCallback((text: string, tone: ToastMessage["tone"] = "info") => {
    const t = createToast(text, tone);
    setToast(t);
    window.setTimeout(() => {
      setToast((curr) => (curr?.id === t.id ? null : curr));
    }, 2600);
  }, []);

  // 자동 저장
  useEffect(() => {
    if (!engine || !gameMeta) return;
    const payload: SavedGamePayload = {
      version: 1,
      savedAt: Date.now(),
      mode: gameMeta.mode,
      seed: gameMeta.seed,
      automaSeed: gameMeta.automaSeed,
      automaDifficulty: gameMeta.automaDifficulty,
      automaFaction: gameMeta.automaFaction,
      engineJson: serializeGame(engine),
      undoStack: undoStack.slice(-15),
      koLogs: koLogs.slice(-80),
    };
    saveGameState(payload);
    setSavedGame(payload);
  }, [engine, gameMeta, undoStack, koLogs]);

  // 새 게임 시작
  const handleStartNewGame = useCallback(
    (opts: {
      mode: GameMode;
      humanFaction?: Faction;
      automaFaction?: Faction;
      automaDifficulty: AutomaDifficulty;
    }) => {
      const seed = makeRandomSeed("gp");
      const res = createNewGpGame({
        mode: opts.mode,
        seed,
        humanFaction: opts.humanFaction,
        automaFaction: opts.automaFaction,
        automaDifficulty: opts.automaDifficulty,
      });
      setEngine(res.engine);
      setGameMeta({
        mode: opts.mode,
        seed,
        automaSeed: res.engine.options.automaSeed,
        automaDifficulty: res.engine.options.automaDifficulty,
        automaFaction: res.engine.options.automaFaction,
      });
      setUndoStack([]);
      setKoLogs(res.logs);
      setActiveTab("map");
      setSelectedHex(null);
      setManualModal(null);
      showToast(opts.mode === "solo" ? "솔로 게임을 시작했습니다!" : "2인 핫시트를 시작했습니다!", "success");
    },
    [showToast]
  );

  // 저장된 게임 이어하기
  const handleResumeGame = useCallback(() => {
    if (!savedGame) return;
    try {
      const restored = deserializeGame(savedGame.engineJson);
      setEngine(restored);
      setGameMeta({
        mode: savedGame.mode,
        seed: savedGame.seed,
        automaSeed: savedGame.automaSeed,
        automaDifficulty: savedGame.automaDifficulty,
        automaFaction: savedGame.automaFaction,
      });
      setUndoStack(savedGame.undoStack ?? []);
      setKoLogs(savedGame.koLogs ?? []);
      setActiveTab("map");
      setSelectedHex(null);
      setManualModal(null);
      showToast("저장된 게임을 불러왔습니다.", "info");
    } catch {
      clearGameState();
      setSavedGame(null);
      showToast("저장 데이터가 손상되어 초기화했습니다.", "error");
    }
  }, [savedGame, showToast]);

  const handleDiscardSave = useCallback(() => {
    clearGameState();
    setSavedGame(null);
    showToast("저장된 게임을 삭제했습니다.", "info");
  }, [showToast]);

  // 플레이어 커맨드 실행 공통 핸들러
  const executeMove = useCallback(
    (body: string, kind: "build" | "research" | "fed" | "tap" = "tap") => {
      if (!engine) return;
      const beforeJson = serializeGame(engine);
      const fullMove = buildMoveString(engine, body);
      const res = applyPlayerMove(engine, fullMove);
      if (res.error) {
        sfxError();
        showToast(`실행 불가: ${res.error}`, "error");
        return;
      }

      if (kind === "build") sfxBuild();
      else if (kind === "research") sfxResearch();
      else if (kind === "fed") sfxFederation();
      else sfxTap();

      setUndoStack((prev) => [...prev.slice(-14), beforeJson]);
      setEngine(res.engine);
      setKoLogs((prev) => [...prev, ...res.logs].slice(-80));
      setSelectedHex(null);
      setManualModal(null);

      if (res.automaActions.length > 0) {
        sfxAutoma();
        showToast(res.automaActions[res.automaActions.length - 1], "automa");
      }
    },
    [engine, showToast]
  );

  // Undo 실행
  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;
    const prevJson = undoStack[undoStack.length - 1];
    try {
      const restored = deserializeGame(prevJson);
      setEngine(restored);
      setUndoStack((prev) => prev.slice(0, -1));
      setSelectedHex(null);
      setManualModal(null);
      sfxTap();
      showToast("이전 상태로 되돌렸습니다.", "info");
    } catch {
      sfxError();
      showToast("되돌리기에 실패했습니다.", "error");
    }
  }, [undoStack, showToast]);

  // 사운드 토글
  const handleToggleSound = useCallback(() => {
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
    if (next) sfxTap();
  }, [soundOn]);

  // 현재 선택 가능한 헥스 집합
  const { selectableHexCoords, buildByCoord, gaiaByCoord, lostByCoord } = useMemo(() => {
    const coords = new Set<string>();
    const bMap = new Map<string, AvailableBuilding[]>();
    const gMap = new Map<string, AvailableHex>();
    const lMap = new Map<string, AvailableHex>();
    if (!engine) {
      return { selectableHexCoords: coords, buildByCoord: bMap, gaiaByCoord: gMap, lostByCoord: lMap };
    }

    ensureAvailableCommands(engine);
    const buildCmd = findCommand(engine, Command.Build);
    if (buildCmd) {
      for (const b of buildCmd.data.buildings) {
        coords.add(b.coordinates);
        const list = bMap.get(b.coordinates) ?? [];
        list.push(b);
        bMap.set(b.coordinates, list);
      }
    }
    const gaiaCmd = findCommand(engine, Command.GaiaFormTransdim);
    if (gaiaCmd) {
      for (const g of gaiaCmd.data.spaces) {
        coords.add(g.coordinates);
        gMap.set(g.coordinates, g);
      }
    }
    const lostCmd = findCommand(engine, Command.PlaceLostPlanet);
    if (lostCmd) {
      for (const l of lostCmd.data.spaces) {
        coords.add(l.coordinates);
        lMap.set(l.coordinates, l);
      }
    }
    const piSwap = findCommand(engine, Command.PISwap);
    if (piSwap) {
      for (const b of piSwap.data.buildings) {
        coords.add(b.coordinates);
        const list = bMap.get(b.coordinates) ?? [];
        list.push(b);
        bMap.set(b.coordinates, list);
      }
    }
    return { selectableHexCoords: coords, buildByCoord: bMap, gaiaByCoord: gMap, lostByCoord: lMap };
  }, [engine]);

  // 자동 팝업 결정 모달 (수동 모달 우선)
  const autoDecision = useMemo(() => (engine ? getActiveDecisionCommand(engine) : undefined), [engine]);
  const activeDecision = manualModal ?? autoDecision;
  const forceResearchSheet =
    !!engine && !engine.ended && engine.subPhase === SubPhase.UpgradeResearch && !activeDecision;

  // 로비 화면
  if (!engine) {
    return (
      <div className="gp-app-shell">
        {toast && (
          <div
            className="gp-toast"
            style={{
              background:
                toast.tone === "error"
                  ? "rgba(190, 18, 60, 0.92)"
                  : toast.tone === "automa"
                    ? "rgba(88, 28, 135, 0.92)"
                    : "rgba(15, 23, 42, 0.92)",
            }}
          >
            {toast.text}
          </div>
        )}
        <LobbyScreen
          savedGame={savedGame}
          beginnerMode={beginnerMode}
          onToggleBeginnerMode={toggleBeginnerMode}
          onOpenGuide={() => setGuideOpen(true)}
          onStartNewGame={handleStartNewGame}
          onResumeGame={handleResumeGame}
          onDiscardSave={handleDiscardSave}
        />
        {guideOpen && (
          <BeginnerGuideModal
            beginnerMode={beginnerMode}
            onToggleBeginnerMode={toggleBeginnerMode}
            onClose={() => setGuideOpen(false)}
          />
        )}
      </div>
    );
  }

  return (
    <div className="gp-app-shell">
      {/* 토스트 알림 */}
      {toast && (
        <div
          className="gp-toast"
          style={{
            background:
              toast.tone === "error"
                ? "rgba(190, 18, 60, 0.92)"
                : toast.tone === "automa"
                  ? "rgba(88, 28, 135, 0.94)"
                  : toast.tone === "success"
                    ? "rgba(5, 150, 105, 0.94)"
                    : "rgba(15, 23, 42, 0.92)",
          }}
        >
          {toast.text}
        </div>
      )}

      {/* 상단 HUD */}
      <MobileHud
        engine={engine}
        soundOn={soundOn}
        beginnerMode={beginnerMode}
        canUndo={undoStack.length > 0}
        onToggleSound={handleToggleSound}
        onOpenGuide={() => {
          sfxTap();
          setGuideOpen(true);
        }}
        onUndo={handleUndo}
        onOpenMenu={() => {
          sfxTap();
          setEngine(null);
        }}
        onOpenScoring={() => {
          sfxTap();
          setActiveTab("scoring");
        }}
      />

      {/* 중앙 시네마틱 은하 맵 */}
      <GalaxyMapStage
        engine={engine}
        selectableHexCoords={selectableHexCoords}
        selectedCoord={selectedHex?.toString() ?? null}
        onHexTap={(hex) => {
          sfxTap();
          setSelectedHex(hex);
        }}
      />

      {/* 하단 지휘 독 */}
      <ActionDock
        engine={engine}
        activeTab={activeTab}
        onSelectTab={(tab) => setActiveTab(tab)}
        onTriggerPass={() => {
          const passCmd = findCommand(engine, Command.Pass);
          if (passCmd) setManualModal(passCmd);
        }}
        onTriggerFederation={() => {
          const fedCmd = findCommand(engine, Command.FormFederation);
          if (fedCmd) setManualModal(fedCmd);
        }}
        onTriggerSpecial={(income) => executeMove(`special ${income}`, "tap")}
        onEndTurn={() => executeMove("endturn", "tap")}
      />

      {/* 행성 탭 액션 시트 */}
      {selectedHex && activeTab === "map" && !activeDecision && (
        <HexActionSheet
          engine={engine}
          hex={selectedHex}
          beginnerMode={beginnerMode}
          buildOptions={buildByCoord.get(selectedHex.toString()) ?? []}
          gaiaformOption={gaiaByCoord.get(selectedHex.toString())}
          lostPlanetOption={lostByCoord.get(selectedHex.toString())}
          onClose={() => setSelectedHex(null)}
          onBuild={(opt) => {
            const cmdName = findCommand(engine, Command.PISwap)?.data.buildings.some(
              (b) => b.coordinates === opt.coordinates
            )
              ? "swap-PI"
              : "build";
            if (cmdName === "swap-PI") {
              executeMove(`swap-PI ${opt.coordinates}`, "build");
            } else {
              executeMove(`build ${opt.building} ${opt.coordinates}`, "build");
            }
          }}
          onGaiaForm={(coord) => executeMove(`gaiaFormTransdim ${coord}`, "build")}
          onPlaceLostPlanet={(coord) => executeMove(`lostPlanet ${coord}`, "build")}
        />
      )}

      {/* 연구 보드 시트 */}
      {(activeTab === "research" || forceResearchSheet) && (
        <ResearchBoardSheet
          engine={engine}
          onClose={() => {
            if (!forceResearchSheet) setActiveTab("map");
          }}
          onUpgradeResearch={(field: ResearchField) => {
            executeMove(`up ${field}`, "research");
            setActiveTab("map");
          }}
          onBoardAction={(act: BoardAction) => {
            executeMove(`action ${act}`, "research");
            setActiveTab("map");
          }}
        />
      )}

      {/* 내 종족 보드 시트 */}
      {activeTab === "faction" && (
        <FactionBoardSheet
          engine={engine}
          beginnerMode={beginnerMode}
          onClose={() => setActiveTab("map")}
          onBurnPower={(amount) => executeMove(`burn ${amount}`, "tap")}
          onFreeAction={(cost, income) => executeMove(`spend ${cost} for ${income}`, "tap")}
        />
      )}

      {/* 점수 & 오토마 시트 */}
      {activeTab === "scoring" && (
        <ScoringAutomaSheet
          engine={engine}
          logs={koLogs}
          onClose={() => setActiveTab("map")}
        />
      )}

      {/* 강제 / 수동 결정 모달 */}
      {activeDecision && !engine.ended && (
        <DecisionModal
          engine={engine}
          beginnerMode={beginnerMode}
          command={activeDecision}
          onMove={(body) => {
            const kind = body.startsWith("federation") || body.startsWith("fedtile")
              ? "fed"
              : body.startsWith("tech")
                ? "research"
                : "tap";
            executeMove(body, kind);
          }}
          onDismiss={() => setManualModal(null)}
        />
      )}

      {/* 완전초보 5분 핵심 규칙서 모달 */}
      {guideOpen && (
        <BeginnerGuideModal
          beginnerMode={beginnerMode}
          onToggleBeginnerMode={toggleBeginnerMode}
          onClose={() => setGuideOpen(false)}
        />
      )}

      {/* 게임 종료 정산 모달 */}
      {engine.ended && (
        <FinalScoreModal
          engine={engine}
          onNewGame={() => {
            sfxTap();
            setEngine(null);
          }}
        />
      )}
    </div>
  );
}
