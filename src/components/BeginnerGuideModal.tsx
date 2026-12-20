import { useState } from "react";
import { BookOpen, Sparkles, X } from "lucide-react";
import { Building, Faction } from "../gp-engine";
import { BEGINNER_GUIDE_TABS, BeginnerGuideTabId } from "../data/gpBeginnerGuide";
import { getPieceImageUrl } from "../data/gpRealAssets";
import { sfxTap } from "../utils/soundFx";

interface BeginnerGuideModalProps {
  beginnerMode: boolean;
  onToggleBeginnerMode: () => void;
  onClose: () => void;
}

export function BeginnerGuideModal({
  beginnerMode,
  onToggleBeginnerMode,
  onClose,
}: BeginnerGuideModalProps) {
  const [tab, setTab] = useState<BeginnerGuideTabId>("flow");

  return (
    <div className="gp-sheet-backdrop" onClick={onClose}>
      <div className="gp-sheet" style={{ maxHeight: "88%" }} onClick={(e) => e.stopPropagation()}>
        {/* 헤더 */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 15, fontWeight: 800 }}>
            <BookOpen size={17} color="#34d399" /> 완전초보 5분 핵심 규칙서
          </div>
          <button
            className="gp-pill-btn"
            style={{ width: 32, height: 32, padding: 0, display: "flex", alignItems: "center", justifyContent: "center" }}
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>

        {/* 실시간 코치 배너 ON/OFF 토글 */}
        <button
          onClick={() => {
            sfxTap();
            onToggleBeginnerMode();
          }}
          className="gp-card"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "8px 12px",
            borderColor: beginnerMode ? "rgba(52,211,153,0.65)" : "rgba(148,163,184,0.28)",
            background: beginnerMode ? "rgba(16,185,129,0.16)" : "rgba(15,23,42,0.7)",
          }}
        >
          <div style={{ textAlign: "left" }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: beginnerMode ? "#6ee7b7" : "#cbd5e1", display: "flex", alignItems: "center", gap: 5 }}>
              <Sparkles size={13} /> 실시간 초보 코치 배너 & 팁
            </div>
            <div style={{ fontSize: 10, color: "#94a3b8", marginTop: 1 }}>
              {beginnerMode
                ? "ON — 매 턴 추천 행동, 건물·부스터 쉬운 설명이 표시됩니다."
                : "OFF — 깔끔한 숙련자 모드로 전환되었습니다."}
            </div>
          </div>
          <span
            style={{
              fontSize: 11,
              fontWeight: 900,
              padding: "4px 10px",
              borderRadius: 999,
              background: beginnerMode ? "#10b981" : "#475569",
              color: "#ffffff",
              flexShrink: 0,
            }}
          >
            {beginnerMode ? "ON" : "OFF"}
          </span>
        </button>

        {/* 4탭 네비 */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 5 }}>
          {BEGINNER_GUIDE_TABS.map((t) => (
            <button
              key={t.id}
              className={`gp-pill-btn ${tab === t.id ? "active" : ""}`}
              style={{ padding: "6px 4px", fontSize: 11 }}
              onClick={() => {
                sfxTap();
                setTab(t.id);
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* 탭 본문 */}
        <div className="gp-scroll" style={{ overflowY: "auto", display: "flex", flexDirection: "column", gap: 8, fontSize: 12, lineHeight: 1.55, color: "#e2e8f0" }}>
          {tab === "flow" && (
            <>
              <div className="gp-card">
                <strong style={{ color: "#fde047" }}>게임 목표</strong>
                <p style={{ margin: "4px 0 0", fontSize: 11, color: "#cbd5e1" }}>
                  총 <strong>6라운드</strong> 동안 우주 행성을 개척하고, 건물을 업그레이드하고, 연구와 연방을 완성해 <strong>가장 높은 승점</strong>을 얻으면 승리합니다!
                </p>
              </div>
              <div className="gp-card">
                <strong style={{ color: "#7dd3fc" }}>한 라운드 진행 순서</strong>
                <ol style={{ margin: "5px 0 0", paddingLeft: 18, fontSize: 11, color: "#cbd5e1" }}>
                  <li><strong>수입 단계 (자동)</strong>: 보유한 건물·부스터·연구만큼 자원을 받습니다.</li>
                  <li><strong>가이아 단계 (자동)</strong>: 보라색 행성에 둔 가이아포머가 초록 가이아 행성으로 변합니다.</li>
                  <li><strong>행동 단계</strong>: 나 ↔ 상대가 번갈아 <strong>주요 행동 1회</strong>씩 실행합니다. 더 할 게 없으면 <strong>[라운드 패스]</strong>하고 다음 라운드용 부스터를 고릅니다!</li>
                </ol>
              </div>
              <div className="gp-card">
                <strong style={{ color: "#6ee7b7" }}>초보자 첫 3턴 공식</strong>
                <p style={{ margin: "4px 0 0", fontSize: 11, color: "#cbd5e1" }}>
                  ① 내 고향 색 행성 근처에 <strong>광산</strong>을 늘려 광석을 확보하세요.<br />
                  ② 지식이 4 이상 모이면 <strong>연구 트랙(항해/경제/테라포밍)</strong>을 올리세요.<br />
                  ③ 근처 건물 파워 합이 7 이상 되면 <strong>연방 결성</strong>으로 큰 점수를 챙기세요!
                </p>
              </div>
            </>
          )}

          {tab === "resource" && (
            <>
              <div className="gp-card" style={{ display: "flex", flexDirection: "column", gap: 5, fontSize: 11 }}>
                <div><strong style={{ color: "#fde047" }}>C (크레딧)</strong>: 돈입니다. 거의 모든 건물 건설·업그레이드에 쓰입니다.</div>
                <div><strong style={{ color: "#d6d3d1" }}>O (광석)</strong>: 건물과 테라포밍(행성 색 바꾸기)의 핵심 재료입니다.</div>
                <div><strong style={{ color: "#60a5fa" }}>K (지식)</strong>: 4개를 모아 실물 연구 보드에서 트랙을 1칸 올립니다.</div>
                <div><strong style={{ color: "#4ade80" }}>Q (QIC)</strong>: 1개 = 이번 턴 사거리 +2! 또는 하단 QIC 액션에 씁니다.</div>
              </div>
              <div className="gp-card">
                <strong style={{ color: "#e9d5ff" }}>파워 그릇 (1 → 2 → 3 순환 원리)</strong>
                <p style={{ margin: "4px 0 0", fontSize: 11, color: "#cbd5e1" }}>
                  • 파워를 충전하면 <strong>1구역 → 2구역 → 3구역</strong>으로 한 칸씩 넘어갑니다.<br />
                  • <strong>3구역</strong>에 있는 파워만 실제 보드 액션이나 자원 변환에 쓸 수 있어요!<br />
                  • <strong>파워 소각</strong>: 2구역 토큰 2개 중 1개를 버리고 1개를 3구역으로 급하게 당겨옵니다. (토큰 1개 영구 감소지만 찬스 때 아주 유용!)
                </p>
              </div>
            </>
          )}

          {tab === "building" && (
            <>
              <div className="gp-card" style={{ fontSize: 11, color: "#cbd5e1" }}>
                모든 행성은 <strong>광산</strong>에서 시작해 아래 순서로 업그레이드합니다. (건물은 매 라운드 더 좋은 수입을 줍니다!)
              </div>
              {[
                { b: Building.Mine, title: "1단계: 광산 (파워 1)", desc: "빈 행성에 새로 짓습니다. 광석(O) 수입 증가!" },
                { b: Building.TradingStation, title: "2단계: 교역소 (파워 2)", desc: "광산을 올립니다. 돈(C) 수입 증가! 상대 옆이면 비용이 6→3으로 반값!" },
                { b: Building.ResearchLab, title: "3단계-A: 연구소 (파워 2)", desc: "교역소를 올립니다. 지식(K) 수입 + 즉시 기술 타일 1장 획득!" },
                { b: Building.PlanetaryInstitute, title: "3단계-B: 행성 의회 (파워 3)", desc: "교역소를 올립니다. 종족만의 강력한 고유 특수 능력 해제!" },
                { b: Building.Academy1, title: "4단계: 아카데미 (파워 3)", desc: "연구소를 올립니다. 지식+2 또는 QIC 액션 해제 + 기술 타일 1장!" },
              ].map((item) => (
                <div key={item.b} className="gp-card" style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px" }}>
                  <img
                    src={getPieceImageUrl(Faction.Terrans, item.b)}
                    alt={item.title}
                    style={{ width: 34, height: 34, objectFit: "contain", filter: "brightness(1.3)", flexShrink: 0 }}
                  />
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 800, color: "#f8fafc" }}>{item.title}</div>
                    <div style={{ fontSize: 10, color: "#cbd5e1", marginTop: 1 }}>{item.desc}</div>
                  </div>
                </div>
              ))}
            </>
          )}

          {tab === "expand" && (
            <>
              <div className="gp-card">
                <strong style={{ color: "#fbbf24" }}>1) 테라포밍 (행성 색깔 바꾸기)</strong>
                <p style={{ margin: "4px 0 0", fontSize: 11, color: "#cbd5e1" }}>
                  내 고향 색깔과 다른 행성에 광산을 지으려면 <strong>삽(광석)</strong>이 필요합니다. 색이 가까울수록 1삽, 멀수록 2~3삽! (<strong>테라포밍 연구</strong>를 올리면 삽이 확 싸집니다.)
                </p>
              </div>
              <div className="gp-card">
                <strong style={{ color: "#38bdf8" }}>2) 사거리 & QIC</strong>
                <p style={{ margin: "4px 0 0", fontSize: 11, color: "#cbd5e1" }}>
                  기본 사거리는 내 건물에서 <strong>1칸</strong>입니다. <strong>항해 연구</strong>를 올리면 영구 사거리가 늘어나고, 급할 때는 초록 큐브 <strong>QIC 1개</strong>로 이번 턴만 +2칸 점프합니다!
                </p>
              </div>
              <div className="gp-card">
                <strong style={{ color: "#34d399" }}>3) 연방 결성</strong>
                <p style={{ margin: "4px 0 0", fontSize: 11, color: "#cbd5e1" }}>
                  내 건물들의 <strong>파워 합계가 7 이상</strong>이 되도록 붙어 있으면(멀면 빈 우주에 위성으로 연결!) <strong>연방 결성</strong> 버튼이 켜집니다. 큰 점수(6~12점) + 보너스를 주는 최고의 득점 수단입니다!
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
