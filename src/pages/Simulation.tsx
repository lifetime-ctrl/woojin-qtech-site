import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { SimClock } from "../three/IndexMachine";
import { TACT_OPTIONS, indexSteps, operatorSteps, stepAt } from "../three/IndexMachine";
import { CONVEYOR_OP_STEPS, CONVEYOR_STEPS, CYCLE, conveyorOpStep, conveyorStep, followPart } from "../three/ConveyorMachine";

const SimScene = lazy(() => import("../three/SimScene"));

type MachineKey = "index" | "conveyor";
type ModeKey = "operator" | "machine";

export default function Simulation() {
  const [q, setQ] = useSearchParams();
  const machine: MachineKey = q.get("m") === "conveyor" ? "conveyor" : "index";
  const [mode, setMode] = useState<ModeKey>((q.get("v") as ModeKey) === "machine" ? "machine" : "operator");
  const [playing, setPlaying] = useState(q.get("p") !== "0");
  const [speed, setSpeed] = useState(1);
  const [view, setView] = useState(0);
  const [tact, setTact] = useState(10);
  const clock = useRef<SimClock>({ t: 0, speed: 1, playing: q.get("p") !== "0", tact: 10 });
  const [now, setNow] = useState(0);

  useEffect(() => {
    clock.current.playing = playing;
    clock.current.speed = speed;
  }, [playing, speed]);
  useEffect(() => {
    clock.current.t = Number(q.get("t")) || 0.01;
    clock.current.tact = tact;
    setView((v) => v + 1);
  }, [machine, mode, tact]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const id = window.setInterval(() => setNow(clock.current.t), 150);
    return () => window.clearInterval(id);
  }, []);

  const setMachine = (m: MachineKey) => setQ({ m, v: mode }, { replace: true });
  const changeMode = (m: ModeKey) => {
    setMode(m);
    setQ({ m: machine, v: m }, { replace: true });
  };

  // 현재 단계
  let steps: { t: string; d: string }[];
  let cur = 0;
  let progress = 0;
  let headline = "";
  if (machine === "index") {
    const tau = now % tact;
    progress = tau / tact;
    const list = mode === "operator" ? operatorSteps(tact) : indexSteps(tact);
    steps = list;
    cur = stepAt(list, tau);
    headline = `사이클 ${tau.toFixed(1)}s / 택트 ${tact}s`;
  } else if (mode === "operator") {
    const tau = now % CYCLE;
    progress = tau / CYCLE;
    steps = CONVEYOR_OP_STEPS;
    cur = Math.max(0, conveyorOpStep(tau));
    headline = `투입 간격 ${tau.toFixed(1)}s / ${CYCLE}s`;
  } else {
    const f = followPart(now);
    steps = CONVEYOR_STEPS;
    cur = conveyorStep(f.x);
    progress = Math.min(1, Math.max(0, (f.x + 1.45) / 3.11));
    headline = "파란 링 표시 제품을 따라갑니다";
  }

  return (
    <main className="sim">
      <div className="sim-top">
        <div className="sim-title">
          <p className="kicker">SIMULATION</p>
          <h1>{machine === "index" ? "인덱스 샌드블라스트" : "컨베어 샌드블라스트"}</h1>
        </div>
        <div className="sim-sel">
          <div className="seg">
            <button className={machine === "index" ? "on" : ""} onClick={() => setMachine("index")}>인덱스 타입</button>
            <button className={machine === "conveyor" ? "on" : ""} onClick={() => setMachine("conveyor")}>컨베어 타입</button>
          </div>
          <div className="seg">
            <button className={mode === "operator" ? "on" : ""} onClick={() => changeMode("operator")}>작업자 사용</button>
            <button className={mode === "machine" ? "on" : ""} onClick={() => changeMode("machine")}>기계 작동</button>
          </div>
        </div>
      </div>

      <div className="sim-body">
        <div className="sim-view">
          <Suspense fallback={<div className="hero-loading">시뮬레이션을 준비하는 중…</div>}>
            <SimScene key={`${machine}-${mode}-${view}`} machine={machine} mode={mode} clock={clock} />
          </Suspense>
          <div className="sim-hud">
            <button className="btn ghost sm" onClick={() => setPlaying(!playing)}>{playing ? "일시정지" : "재생"}</button>
            {[0.5, 1, 2].map((s) => (
              <button key={s} className={`btn ghost sm ${speed === s ? "on" : ""}`} onClick={() => setSpeed(s)}>{s}x</button>
            ))}
            <button className="btn ghost sm" onClick={() => setView((v) => v + 1)}>시점 초기화</button>
            {machine === "index" && (
              <span className="sim-tact">
                택트
                {TACT_OPTIONS.map((t) => (
                  <button key={t} className={`btn ghost sm ${tact === t ? "on" : ""}`} onClick={() => setTact(t)}>{t}초</button>
                ))}
              </span>
            )}
          </div>
          <p className="sim-help">드래그: 회전 · 휠/핀치: 확대 · 오른쪽 드래그: 이동</p>
        </div>

        <aside className="sim-side">
          <p className="sim-mode">{mode === "operator" ? "작업자 사용 시뮬레이션" : "기계 작동 시뮬레이션"}</p>
          <p className="sim-desc">
            {mode === "operator"
              ? machine === "index"
                ? "작업자는 한 자리에 서서 몸만 돌려 완성품을 빼고, 원재료를 끼우고, 버튼을 누릅니다. 버튼을 눌러야 다음 인덱스로 넘어갑니다."
                : "가상 작업자가 원재료 박스에서 제품을 집어 메쉬벨트에 일정한 간격으로 올립니다."
              : "앞 · 윗면 패널을 걷어내고 내부 동작을 보여줍니다. 노란 점은 연마재 회수, 회색 점은 분진 흐름입니다."}
          </p>
          <div className="sim-prog">
            <span style={{ width: `${progress * 100}%` }} />
          </div>
          <p className="sim-clock">{headline}</p>
          <ol className="sim-steps">
            {steps.map((s, i) => (
              <li key={s.t} className={i === cur ? "on" : i < cur ? "past" : ""}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <b>{s.t}</b>
                  {i === cur && <p>{s.d}</p>}
                </div>
              </li>
            ))}
          </ol>
          <p className="sim-note">웹에서 보기 위한 시각화입니다. 실제 장비는 고객 제품에 맞춰 제작되며 형상 · 사양이 다를 수 있습니다.</p>
        </aside>
      </div>
    </main>
  );
}
