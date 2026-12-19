import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";

const SEGMENTS = [
  { label: "৳ 8", value: 8 },
  { label: "৳ 5", value: 5 },
  { label: "৳ 3", value: 3 },
  { label: "৳ 7", value: 7 },
  { label: "৳ 500", value: 500 },
  { label: "৳ 200", value: 200 },
  { label: "৳ 100", value: 100 },
  { label: "৳ 25", value: 25 },
];

function generateSpinPlan() {
  const tier = Math.floor(Math.random() * 3);

  let plan;
  if (tier === 0) {
    // ~৫০০-৬০০ টাকা
    plan = [500, 25, 8, 7, 5, 5, 3, 3, 8, 25];
  } else if (tier === 1) {
    // ~৮০০ টাকা
    plan = [500, 200, 100, 8, 8, 7, 5, 5, 3, 3];
  } else {
    // ~১০০০+ টাকা
    plan = [500, 200, 200, 100, 25, 8, 8, 7, 5, 3];
  }

  // সাফল শাফল
  for (let i = plan.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [plan[i], plan[j]] = [plan[j], plan[i]];
  }
  return plan;
}

function SpinWheel({ user, onClose, onUserUpdated }) {
  const [spinsLeft, setSpinsLeft] = useState(user?.spins ?? 10);
  const [balance, setBalance] = useState(Number(user?.balance ?? 0));
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [resultPopup, setResultPopup] = useState(null);
  const [spinPlan] = useState(() => generateSpinPlan());
  const [spinIndex, setSpinIndex] = useState(0);

  const progressPercent = ((10 - spinsLeft) / 10) * 100;

  const handleSpin = async () => {
    if (isSpinning || spinsLeft <= 0) return;

    setIsSpinning(true);

    const wonValue = spinPlan[spinIndex] || 3;
    const segmentIndex = SEGMENTS.findIndex((s) => s.value === wonValue);
    const safeIndex = segmentIndex === -1 ? 0 : segmentIndex;

    // পয়েন্টার উপরে (12 টা) ধরে হিসাব
    const segmentAngle = 45;
    const targetAngle = 360 - safeIndex * segmentAngle;
    const extraTurns = 360 * (6 + Math.floor(Math.random() * 3));
    const currentMod = rotation % 360;
    const delta = targetAngle - currentMod;
    const finalRotation = rotation + extraTurns + (delta < 0 ? delta + 360 : delta);

    setRotation(finalRotation);

    setTimeout(async () => {
      const newBalance = balance + wonValue;
      const newSpins = spinsLeft - 1;

      setBalance(newBalance);
      setSpinsLeft(newSpins);
      setSpinIndex((prev) => prev + 1);
      setIsSpinning(false);
      setResultPopup(wonValue);

      try {
        await supabase
          .from("users")
          .update({
            balance: newBalance,
            spins: newSpins,
          })
          .eq("username", user.username);
      } catch (err) {
        console.error("Save error:", err);
      }

      if (onUserUpdated) {
        onUserUpdated({
          ...user,
          balance: newBalance,
          spins: newSpins,
        });
      }
    }, 4200);
  };

  return (
    <div className="wheel-overlay">
      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        .wheel-overlay {
          position: fixed;
          inset: 0;
          background: radial-gradient(circle at 50% 35%, #1a1206 0%, #050505 75%);
          z-index: 20000;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 14px 12px 24px;
          overflow-y: auto;
          color: #fff;
          font-family: "Segoe UI", Roboto, sans-serif;
        }

        .close-wheel-btn {
          position: absolute;
          top: 16px;
          right: 16px;
          width: 38px;
          height: 38px;
          border-radius: 50%;
          border: 2px solid #fff;
          background: rgba(0,0,0,0.45);
          color: #fff;
          font-size: 20px;
          font-weight: 700;
          cursor: pointer;
          z-index: 10;
        }

        /* Crown + Ribbon */
        .prize-crown-wrap {
          margin-top: 6px;
          display: flex;
          flex-direction: column;
          align-items: center;
          position: relative;
        }
        .crown-icon {
          font-size: 46px;
          line-height: 1;
          margin-bottom: -14px;
          filter: drop-shadow(0 0 10px rgba(255, 180, 0, 0.8));
          z-index: 2;
        }
        .prize-ribbon {
          background: linear-gradient(180deg, #ff3b30, #b30000);
          padding: 6px 46px;
          font-size: 17px;
          font-weight: 800;
          border-radius: 6px;
          border: 1px solid #ffd166;
          box-shadow: 0 4px 16px rgba(255, 0, 0, 0.5);
        }

        /* Ticket Box */
        .ticket-box {
          margin-top: 14px;
          width: 96px;
          height: 64px;
          border-radius: 10px;
          background: linear-gradient(135deg, #1e1b4b, #4c1d95);
          border: 1px solid #a855f7;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          font-size: 9px;
          font-weight: 700;
          color: #facc15;
          padding: 4px;
          box-shadow: 0 0 18px rgba(168, 85, 247, 0.45);
        }
        .ticket-title {
          margin-top: 10px;
          font-size: 16px;
          font-weight: 800;
          color: #ffe8a3;
          text-align: center;
        }

        /* Timer */
        .timer-row {
          margin-top: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        .timer-label {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 13px;
          color: #facc15;
          font-weight: 700;
        }
        .time-box {
          min-width: 36px;
          height: 36px;
          background: #1f2937;
          border: 1px solid #6b7280;
          border-radius: 7px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          font-weight: 800;
          color: #fff;
        }
        .time-unit {
          font-size: 11px;
          color: #d1d5db;
          text-align: center;
          margin-top: 3px;
        }
        .time-col {
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        /* Wheel Area */
        .wheel-stage {
          position: relative;
          margin-top: 18px;
          width: 310px;
          height: 310px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .wheel-glow {
          position: absolute;
          inset: -16px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(255,190,0,0.35) 0%, rgba(255,120,0,0.08) 55%, transparent 72%);
          animation: glowPulse 2s infinite ease-in-out;
        }
        .wheel-outer-ring {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          background: conic-gradient(#ffb703, #fb8500, #ffd166, #f77f00, #ffb703);
          padding: 12px;
          box-shadow: 0 0 28px rgba(255, 183, 3, 0.75);
          animation: ringSpinLight 6s linear infinite;
        }
        .wheel-inner-ring {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background: #fff3d1;
          padding: 6px;
          box-shadow: inset 0 0 12px rgba(180, 83, 9, 0.4);
        }

        .wheel-disc {
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          overflow: hidden;
          background: conic-gradient(
            from -22.5deg,
            #fde8b8 0deg 45deg,
            #fff7e0 45deg 90deg,
            #fde8b8 90deg 135deg,
            #fff7e0 135deg 180deg,
            #fde8b8 180deg 225deg,
            #fff7e0 225deg 270deg,
            #fde8b8 270deg 315deg,
            #fff7e0 315deg 360deg
          );
          transition: transform 4.2s cubic-bezier(0.17, 0.67, 0.12, 0.99);
          transform: rotate(${rotation}deg);
        }

        .segment-label {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 70px;
          margin-left: -35px;
          margin-top: -14px;
          text-align: center;
          font-size: 13px;
          font-weight: 800;
          color: #9a3412;
          pointer-events: none;
        }

        /* Center Pointer + GO */
        .wheel-center {
          position: absolute;
          width: 68px;
          height: 68px;
          border-radius: 50%;
          background: radial-gradient(circle, #fff3b0, #f59e0b 65%, #dc2626 100%);
          border: 3px solid #fef08a;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 0 18px rgba(239, 68, 68, 0.8);
          z-index: 5;
          cursor: pointer;
        }
        .wheel-center-text {
          font-size: 17px;
          font-weight: 900;
          color: #dc2626;
          letter-spacing: 1px;
        }
        .center-pointer {
          position: absolute;
          top: -18px;
          width: 0;
          height: 0;
          border-left: 9px solid transparent;
          border-right: 9px solid transparent;
          border-bottom: 20px solid #ef4444;
          filter: drop-shadow(0 0 4px rgba(0,0,0,0.5));
        }

        /* Spin Button */
        .claim-btn {
          margin-top: 18px;
          width: 230px;
          padding: 12px 18px;
          border-radius: 28px;
          border: 2px solid #fff3b0;
          background: linear-gradient(180deg, #fde68a, #f59e0b);
          color: #7c2d12;
          font-size: 17px;
          font-weight: 900;
          cursor: pointer;
          box-shadow: 0 4px 20px rgba(245, 158, 11, 0.55);
        }
        .claim-btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        /* Progress Bar */
        .progress-wrap {
          margin-top: 14px;
          width: 92%;
          max-width: 340px;
          height: 16px;
          background: #1f2937;
          border: 1px solid #6b7280;
          border-radius: 12px;
          position: relative;
          overflow: hidden;
        }
        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #f59e0b, #facc15);
          transition: width 0.4s ease;
        }
        .progress-text {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 800;
          color: #fff;
          text-shadow: 0 1px 2px #000;
        }

        /* Leaderboard */
        .leaderboard {
          margin-top: 14px;
          width: 92%;
          max-width: 340px;
          background: linear-gradient(180deg, #1c1917, #0c0a09);
          border: 2px solid #b45309;
          border-radius: 14px;
          padding: 14px 16px;
          box-shadow: 0 0 20px rgba(180, 83, 9, 0.35);
        }
        .leader-row {
          display: flex;
          justify-content: space-between;
          padding: 7px 0;
          font-size: 14px;
          font-weight: 700;
          color: #fde68a;
          border-bottom: 1px solid rgba(180, 83, 9, 0.35);
        }
        .leader-row:last-child { border-bottom: none; }

        /* Result Popup */
        .win-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.82);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 25000;
          padding: 20px;
        }
        .win-box {
          width: 100%;
          max-width: 310px;
          background: linear-gradient(145deg, #2e1c05, #120a02);
          border: 2px solid #facc15;
          border-radius: 20px;
          padding: 24px 18px;
          text-align: center;
          box-shadow: 0 0 30px rgba(250, 204, 21, 0.45);
        }
        .win-title {
          color: #fde68a;
          font-size: 18px;
          font-weight: 800;
          margin: 10px 0 18px;
          line-height: 1.5;
        }
        .win-btn {
          width: 100%;
          padding: 12px;
          border-radius: 12px;
          border: none;
          background: linear-gradient(135deg, #f59e0b, #d97706);
          color: #000;
          font-weight: 900;
          font-size: 15px;
          cursor: pointer;
        }

        @keyframes glowPulse {
          0%, 100% { transform: scale(1); opacity: 0.85; }
          50% { transform: scale(1.06); opacity: 1; }
        }
        @keyframes ringSpinLight {
          from { filter: hue-rotate(0deg); }
          to { filter: hue-rotate(25deg); }
        }
      `}</style>

      <button className="close-wheel-btn" onClick={onClose}>✕</button>

      <div className="prize-crown-wrap">
        <div className="crown-icon">👑</div>
        <div className="prize-ribbon">পুরস্কার</div>
      </div>

      <div className="ticket-box">MEMBERS DAY TICKET</div>
      <div className="ticket-title">C - মেম্বারশিপ ডে মিশন টিকেট</div>

      <div className="timer-row">
        <div className="timer-label">⏱ অবশিষ্ট সময়</div>
        <div className="time-col">
          <div className="time-box">00</div>
          <div className="time-unit">ঘণ্টা</div>
        </div>
        <span>:</span>
        <div className="time-col">
          <div className="time-box">00</div>
          <div className="time-unit">মিনিট</div>
        </div>
        <span>:</span>
        <div className="time-col">
          <div className="time-box">00</div>
          <div className="time-unit">সেকেন্ড</div>
        </div>
      </div>

      <div className="wheel-stage">
        <div className="wheel-glow"></div>
        <div className="wheel-outer-ring">
          <div className="wheel-inner-ring">
            <div className="wheel-disc">
              {SEGMENTS.map((seg, idx) => {
                const angle = idx * 45;
                return (
                  <div
                    key={idx}
                    className="segment-label"
                    style={{
                      transform: `rotate(${angle}deg) translateY(-108px) rotate(${-angle}deg)`,
                    }}
                  >
                    {seg.label}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="wheel-center" onClick={handleSpin}>
          <div className="center-pointer"></div>
          <span className="wheel-center-text">GO</span>
        </div>
      </div>

      <button
        className="claim-btn"
        onClick={handleSpin}
        disabled={isSpinning || spinsLeft <= 0}
      >
        {isSpinning
          ? "ঘুরছে..."
          : spinsLeft > 0
          ? `স্পিন করুন ${spinsLeft}`
          : "স্পিন সম্পন্ন"}
      </button>

      <div className="progress-wrap">
        <div
          className="progress-fill"
          style={{ width: `${progressPercent}%` }}
        ></div>
        <div className="progress-text">{progressPercent.toFixed(2)}%</div>
      </div>

      <div className="leaderboard">
        <div className="leader-row">
          <span>16*******0</span>
          <span>৳ 8.00</span>
        </div>
        <div className="leader-row">
          <span>19*******4</span>
          <span>৳ 3.00</span>
        </div>
        <div className="leader-row">
          <span>17*******4</span>
          <span>৳ 3.00</span>
        </div>
      </div>

      {resultPopup !== null && (
        <div className="win-overlay">
          <div className="win-box">
            <div style={{ fontSize: 44 }}>🎉</div>
            <div className="win-title">
              অভিনন্দন! আপনি জিতেছেন ৳ {resultPopup}
            </div>
            <button className="win-btn" onClick={() => setResultPopup(null)}>
              ঠিক আছে
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default SpinWheel;
