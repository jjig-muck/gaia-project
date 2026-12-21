/** 브라우저 로컬스토리지 저장 키 */
const SAVE_KEY = "gp_mobile_save_v1";

export type GameMode = "solo" | "hotseat";

export interface SavedPendingTurn {
  baseJson: string;
  move: string;
}

export interface UndoEntry {
  json: string;
  pending: SavedPendingTurn | null;
}

export interface SavedGamePayload {
  version: 1;
  savedAt: number;
  mode: GameMode;
  seed: string;
  automaSeed?: string;
  automaDifficulty?: string;
  automaFaction?: string;
  /** 엔진 직렬화 상태(JSON 문자열) */
  engineJson: string;
  /** 미완료 멀티스텝 턴 누적 정보 */
  pendingTurn?: SavedPendingTurn | null;
  /** 플레이어 수동 행동 이전 Undo 스냅샷 스택 (구버전 문자열 호환) */
  undoStack: Array<string | UndoEntry>;
  /** 한국어 게임 로그 (최근 80개) */
  koLogs: string[];
}

export function saveGameState(payload: SavedGamePayload): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
  } catch {
    // 저장 용량 부족 등 브라우저 환경 예외는 조용히 무시한다.
  }
}

export function loadGameState(): SavedGamePayload | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedGamePayload;
    if (!parsed || parsed.version !== 1 || !parsed.engineJson) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearGameState(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // 무시
  }
}
