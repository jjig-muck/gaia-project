import { Award, CheckCircle2, Compass, FlaskConical, Flag, RotateCcw, Sparkles, User } from "lucide-react";
import Engine, { Command } from "../gp-engine";
import { canEndTurn, ensureAvailableCommands, findCommand } from "../engine/gpSession";
import { formatEventKo } from "../data/gpKoDict";
import { sfxTap } from "../utils/soundFx";

export type DockTab = "map" | "research" | "faction" | "scoring";

interface ActionDockProps {
  engine: Engine;
  activeTab: DockTab;
  canCancelTurn: boolean;
  onCancelTurn: () => void;
  onSelectTab: (tab: DockTab) => void;
  onTriggerPass: () => void;
  onTriggerFederation: () => void;
  onTriggerSpecial: (spec: string) => void;
  onEndTurn: () => void;
}

export function ActionDock({
  engine,
  activeTab,
  canCancelTurn,
  onCancelTurn,
  onSelectTab,
  onTriggerPass,
  onTriggerFederation,
  onTriggerSpecial,
  onEndTurn,
}: ActionDockProps) {
  const cmds = ensureAvailableCommands(engine);
  const canPass = !!findCommand(engine, Command.Pass);
  const fedCmd = findCommand(engine, Command.FormFederation);
  const specialCmd = findCommand(engine, Command.Special);
  const showEndTurn = canEndTurn(engine);

  const hasResearchMove = cmds.some(
    (c) => c.name === Command.UpgradeResearch || c.name === Command.Action
  );

  return (
    <footer
      style={{
        flexShrink: 0,
        background: "linear-gradient(180deg, rgba(10, 16, 36, 0.94) 0%, rgba(5, 8, 20, 0.98) 100%)",
        borderTop: "1px solid rgba(56, 189, 248, 0.25)",
        padding: "6px 8px calc(8px + env(safe-area-inset-bottom))",
        display: "flex",
        flexDirection: "column",
        gap: 6,
        zIndex: 25,
      }}
    >
      {/* 원탭 퀵 액션 바 */}
      {(canCancelTurn || showEndTurn || canPass || fedCmd || (specialCmd && specialCmd.data.specialacts.length > 0)) && (
        <div
          className="gp-scroll"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            overflowX: "auto",
            paddingBottom: 2,
          }}
        >
          {canCancelTurn && (
            <button
              className="gp-pill-btn"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                padding: "7px 11px",
                fontSize: 11,
                borderColor: "rgba(148, 163, 184, 0.45)",
                color: "#e2e8f0",
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
              onClick={() => {
                sfxTap();
                onCancelTurn();
              }}
            >
              <RotateCcw size={12} /> 턴 취소
            </button>
          )}

          {showEndTurn && (
            <button
              className="gp-emerald-btn"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                padding: "7px 14px",
                fontSize: 12,
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
              onClick={() => {
                sfxTap();
                onEndTurn();
              }}
            >
              <CheckCircle2 size={14} /> 턴 종료
            </button>
          )}

          {fedCmd && engine.newTurn && (
            <button
              className="gp-gold-btn"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                padding: "7px 11px",
                fontSize: 11,
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
              onClick={() => {
                sfxTap();
                onTriggerFederation();
              }}
            >
              <Award size={13} /> 연방 결성 ({fedCmd.data.federations.length})
            </button>
          )}

          {specialCmd &&
            specialCmd.data.specialacts.map((sa, idx) => (
              <button
                key={`${sa.income}-${idx}`}
                className="gp-pill-btn"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                  padding: "7px 10px",
                  fontSize: 11,
                  borderColor: "rgba(167, 139, 250, 0.55)",
                  color: "#ddd6fe",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
                onClick={() => {
                  sfxTap();
                  onTriggerSpecial(sa.income);
                }}
              >
                <Sparkles size={12} /> 특수: {formatEventKo(sa.income)}
              </button>
            ))}

          {canPass && (
            <button
              className="gp-pill-btn"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                padding: "7px 11px",
                fontSize: 11,
                borderColor: "rgba(251, 113, 133, 0.5)",
                color: "#fecdd3",
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
              onClick={() => {
                sfxTap();
                onTriggerPass();
              }}
            >
              <Flag size={12} /> 라운드 패스
            </button>
          )}
        </div>
      )}

      {/* 4탭 네비게이션 */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 5 }}>
        <TabButton
          active={activeTab === "map"}
          label="은하 지도"
          icon={<Compass size={16} />}
          onClick={() => {
            sfxTap();
            onSelectTab("map");
          }}
        />
        <TabButton
          active={activeTab === "research"}
          label="연구·액션"
          badge={hasResearchMove ? "!" : undefined}
          icon={<FlaskConical size={16} />}
          onClick={() => {
            sfxTap();
            onSelectTab("research");
          }}
        />
        <TabButton
          active={activeTab === "faction"}
          label="내 종족"
          icon={<User size={16} />}
          onClick={() => {
            sfxTap();
            onSelectTab("faction");
          }}
        />
        <TabButton
          active={activeTab === "scoring"}
          label="점수·오토마"
          icon={<Award size={16} />}
          onClick={() => {
            sfxTap();
            onSelectTab("scoring");
          }}
        />
      </div>
    </footer>
  );
}

function TabButton({
  active,
  label,
  icon,
  badge,
  onClick,
}: {
  active: boolean;
  label: string;
  icon: React.ReactNode;
  badge?: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 3,
        padding: "7px 4px",
        borderRadius: 12,
        border: active ? "1px solid rgba(56, 189, 248, 0.65)" : "1px solid rgba(148, 163, 184, 0.14)",
        background: active ? "rgba(56, 189, 248, 0.18)" : "rgba(15, 23, 42, 0.65)",
        color: active ? "#7dd3fc" : "#94a3b8",
        fontSize: 10,
        fontWeight: active ? 800 : 600,
      }}
    >
      {icon}
      <span>{label}</span>
      {badge && (
        <span
          style={{
            position: "absolute",
            top: 4,
            right: 10,
            width: 14,
            height: 14,
            borderRadius: "50%",
            background: "#f59e0b",
            color: "#0b1120",
            fontSize: 9,
            fontWeight: 900,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {badge}
        </span>
      )}
    </button>
  );
}
