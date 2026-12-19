import { useState, useEffect, useRef } from "react";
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
    plan = [500, 25, 8, 7, 5, 5, 3, 3, 8, 25];
  } else if (tier === 1) {
    plan = [500, 200, 100, 8, 8, 7, 5, 5, 3, 3];
  } else {
    plan = [500, 200, 200, 100, 25, 8, 8, 7, 5, 3];
  }
  for (let i = plan.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [plan[i], plan[j]] = [plan[j], plan[i]];
  }
  return plan;
}

function SpinWheel({ user, onClose, onLoginSuccess }) {
  const [spinsLeft, setSpinsLeft] = useState(user?.spins ?? 10);
  const [balance, setBalance] = useState(Number(user?.balance ?? 0));
  const [displayBalance, setDisplayBalance] = useState(Number(user?.balance ?? 0));
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [resultPopup, setResultPopup] = useState(null);
  const [spinPlan] = useState(() => generateSpinPlan());
  const [spinIndex, setSpinIndex] = useState(0);

  // Login form state
  const [showLoginForm, setShowLoginForm] = useState(false);
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const progressPercent = ((10 - spinsLeft) / 10) * 100;

  // Number count animation for balance
  const animateBalance = (fromVal, toVal) => {
    const duration = 900;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = fromVal + (toVal - fromVal) * eased;
      setDisplayBalance(current);
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        setDisplayBalance(toVal);
      }
    };
    requestAnimationFrame(step);
  };

  const handleSpin = async () => {
    if (isSpinning || spinsLeft <= 0) return;

    setIsSpinning(true);

    const wonValue = spinPlan[spinIndex] || 3;
    const segmentIndex = SEGMENTS.findIndex((s) => s.value === wonValue);
    const safeIndex = segmentIndex === -1 ? 0 : segmentIndex;

    const segmentAngle = 45;
    const targetAngle = 360 - safeIndex * segmentAngle;
    const extraTurns = 360 * (6 + Math.floor(Math.random() * 3));
    const currentMod = rotation % 360;
    const delta = targetAngle - currentMod;
    const finalRotation =
      rotation + extraTurns + (delta < 0 ? delta + 360 : delta);

    setRotation(finalRotation);

    setTimeout(async () => {
      const prevBalance = balance;
      const newBalance = balance + wonValue;
      const newSpins = spinsLeft - 1;

      setBalance(newBalance);
      animateBalance(prevBalance, newBalance);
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
    }, 4200);
  };

  const handleLoginSubmit = async () => {
    setLoginError("");
    if (!loginUsername || !loginPassword) {
      setLoginError("দয়া করে ইউজারনেম ও পাসওয়ার্ড দিন।");
      return;
    }

    setLoginLoading(true);

    try {
      const { data, error } = await supabase
        .from("users")
        .select("*")
        .eq("username", loginUsername.trim())
        .eq("password", loginPassword)
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        setLoginError("ইউজারনেম বা পাসওয়ার্ড সঠিক নয়।");
        setLoginLoading(false);
        return;
      }

      setLoginLoading(false);
      if (onLoginSuccess) onLoginSuccess(data);
    } catch (err) {
      setLoginError("লগইন করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
      setLoginLoading(false);
    }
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
          padding: 14px 12px 30px;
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
          filter: drop-shadow(0 0 12px rgba(255, 180, 0, 0.9));
          z-index: 2;
        }
        .prize-ribbon {
          background: linear-gradient(180deg, #ff3b30, #b30000);
          padding: 6px 46px;
          font-size: 17px;
          font-weight: 800;
          border-radius: 6px;
          border: 1px solid #ffd166;
          box-shadow: 0 4px 18px rgba(255, 60, 0, 0.6);
        }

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
          box-shadow: 0 0 20px rgba(168, 85, 247, 0.55);
        }
        .ticket-title {
          margin-top: 10px;
          font-size: 16px;
          font-weight: 800;
          color: #ffe8a3;
          text-align: center;
        }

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

        /* Wheel */
        .wheel-stage {
          position: relative;
          margin-top: 22px;
          width: 330px;
          height: 330px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .fire-glow-outer {
          position: absolute;
          inset: -30px;
          border-radius: 50%;
          background: radial-gradient(circle,
            rgba(255, 200, 40, 0.55) 0%,
            rgba(255, 120, 0, 0.45) 35%,
            rgba(255, 40, 0, 0.25) 55%,
            transparent 72%
          );
          filter: blur(6px);
          animation: firePulse 1.6s infinite ease-in-out;
          z-index: 0;
        }
        .fire-glow-inner {
          position: absolute;
          inset: -12px;
          border-radius: 50%;
          background: radial-gradient(circle,
            rgba(255, 240, 150, 0.75) 0%,
            rgba(255, 170, 0, 0.5) 45%,
            transparent 70%
          );
          filter: blur(3px);
          animation: firePulse 1.1s infinite alternate;
          z-index: 1;
        }
        .light-ring {
          position: absolute;
          inset: -6px;
          border-radius: 50%;
          z-index: 2;
          background: conic-gradient(
            from 0deg,
            #ffd700, #ff8c00, #ffea00, #ff4500,
            #ffd700, #ff8c00, #ffea00, #ff4500, #ffd700
          );
          animation: ringRotate 4s linear infinite;
          box-shadow:
            0 0 20px rgba(255, 215, 0, 0.9),
            0 0 45px rgba(255, 120, 0, 0.75),
            0 0 75px rgba(255, 60, 0, 0.55);
          filter: blur(0.6px);
        }

        .wheel-outer-ring {
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          padding: 14px;
          background: linear-gradient(145deg, #fff3b0, #d97706 45%, #92400e 75%, #fbbf24 100%);
          box-shadow:
            inset 0 0 18px rgba(0,0,0,0.5),
            0 0 22px rgba(255, 200, 0, 0.8);
          z-index: 3;
        }

        .bulb {
          position: absolute;
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: radial-gradient(circle, #fffbe0, #ffd700 50%, #ff7b00 100%);
          box-shadow: 0 0 10px #ffd700, 0 0 18px #ff7b00;
          top: 50%;
          left: 50%;
          animation: bulbBlink 1s infinite alternate;
          z-index: 4;
        }

        .wheel-inner-ring {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background: #fff3d1;
          padding: 6px;
          box-shadow: inset 0 0 20px rgba(180, 83, 9, 0.55);
          position: relative;
          z-index: 3;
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
          box-shadow: inset 0 0 25px rgba(255, 140, 0, 0.35);
        }

        .segment-label {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 76px;
          margin-left: -38px;
          margin-top: -15px;
          text-align: center;
          font-size: 14px;
          font-weight: 900;
          color: #9a3412;
          text-shadow: 0 1px 0 rgba(255,255,255,0.8);
          pointer-events: none;
        }

        .wheel-center {
          position: absolute;
          width: 72px;
          height: 72px;
          border-radius: 50%;
          background: radial-gradient(circle, #fffbe0, #fbbf24 55%, #dc2626 100%);
          border: 3px solid #fef08a;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow:
            0 0 22px rgba(255, 100, 0, 0.95),
            0 0 45px rgba(255, 215, 0, 0.65),
            inset 0 0 10px rgba(255,255,255,0.6);
          z-index: 6;
          cursor: pointer;
          animation: centerPulse 1.4s infinite ease-in-out;
        }
        .wheel-center-text {
          font-size: 18px;
          font-weight: 900;
          color: #dc2626;
          letter-spacing: 1px;
        }
        .center-pointer {
          position: absolute;
          top: -20px;
          width: 0;
          height: 0;
          border-left: 10px solid transparent;
          border-right: 10px solid transparent;
          border-bottom: 22px solid #ef4444;
          filter: drop-shadow(0 0 6px rgba(255,0,0,0.8));
        }

        /* Total balance box */
        .total-balance-box {
          margin-top: 18px;
          width: 250px;
          padding: 12px 18px;
          border-radius: 14px;
          background: linear-gradient(145deg, #2a1c04, #120a02);
          border: 2px solid #facc15;
          display: flex;
          align-items: center;
          justify-content: space-between;
          box-shadow: 0 0 22px rgba(250, 204, 21, 0.35);
        }
        .total-balance-box.bump {
          animation: balanceBump 0.6s ease;
        }
        .total-balance-label {
          font-size: 13px;
          color: #fde68a;
          font-weight: 700;
        }
        .total-balance-value {
          font-size: 20px;
          font-weight: 900;
          color: #facc15;
          text-shadow: 0 0 10px rgba(250, 204, 21, 0.6);
        }

        .claim-btn {
          margin-top: 16px;
          width: 230px;
          padding: 13px 18px;
          border-radius: 28px;
          border: 2px solid #fff3b0;
          background: linear-gradient(180deg, #fde68a, #f59e0b);
          color: #7c2d12;
          font-size: 17px;
          font-weight: 900;
          cursor: pointer;
          box-shadow: 0 4px 24px rgba(245, 158, 11, 0.65);
        }
        .claim-btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }
        .claim-btn.login-btn {
          background: linear-gradient(180deg, #34d399, #059669);
          color: #ffffff;
          border-color: #a7f3d0;
          box-shadow: 0 4px 24px rgba(16, 185, 129, 0.65);
        }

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

        .leaderboard {
          margin-top: 14px;
          width: 92%;
          max-width: 340px;
          background: linear-gradient(180deg, #1c1917, #0c0a09);
          border: 2px solid #b45309;
          border-radius: 14px;
          padding: 14px 16px;
          box-shadow: 0 0 22px rgba(180, 83, 9, 0.4);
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

        /* Login Form inside Wheel */
        .login-form-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.88);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 26000;
          padding: 16px;
        }
        .login-form-box {
          width: 100%;
          max-width: 350px;
          background: #0f1722;
          border: 1px solid #334155;
          border-radius: 16px;
          padding: 24px 18px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.8);
        }
        .login-form-title {
          color: #facc15;
          font-size: 20px;
          font-weight: 800;
          text-align: center;
          margin-bottom: 18px;
        }
        .login-group { margin-bottom: 12px; }
        .login-label {
          display: block;
          color: #cbd5e1;
          font-size: 13px;
          margin-bottom: 5px;
          font-weight: 600;
        }
        .login-input {
          width: 100%;
          padding: 11px 12px;
          background: #1e293b;
          border: 1px solid #475569;
          border-radius: 8px;
          color: #fff;
          font-size: 14px;
          outline: none;
        }
        .login-input:focus { border-color: #eab308; }
        .login-error {
          color: #ef4444;
          font-size: 13px;
          text-align: center;
          margin: 8px 0;
          font-weight: 600;
        }
        .login-btn-row {
          display: flex;
          gap: 10px;
          margin-top: 16px;
        }
        .login-btn-submit {
          flex: 1;
          background: linear-gradient(135deg, #10b981, #059669);
          color: #fff;
          border: none;
          padding: 12px;
          border-radius: 10px;
          font-size: 15px;
          font-weight: 800;
          cursor: pointer;
        }
        .login-btn-submit:disabled { opacity: 0.7; }
        .login-btn-cancel {
          flex: 1;
          background: #475569;
          color: #fff;
          border: none;
          padding: 12px;
          border-radius: 10px;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
        }

        @keyframes firePulse {
          0%, 100% { transform: scale(1); opacity: 0.85; }
          50% { transform: scale(1.08); opacity: 1; }
        }
        @keyframes ringRotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes bulbBlink {
          0% { opacity: 0.5; box-shadow: 0 0 6px #ffd700; }
          100% { opacity: 1; box-shadow: 0 0 14px #ffd700, 0 0 24px #ff7b00; }
        }
        @keyframes centerPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.06); }
        }
        @keyframes balanceBump {
          0% { transform: scale(1); }
          40% { transform: scale(1.1); box-shadow: 0 0 32px rgba(250, 204, 21, 0.85); }
          100% { transform: scale(1); }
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
        <div className="fire-glow-outer"></div>
        <div className="fire-glow-inner"></div>
        <div className="light-ring"></div>

        <div className="wheel-outer-ring">
          {[...Array(12)].map((_, i) => {
            const angle = (i * 360) / 12;
            const rad = (angle * Math.PI) / 180;
            const r = 152;
            const x = Math.cos(rad) * r + 165;
            const y = Math.sin(rad) * r + 165;
            return (
              <span
                key={i}
                className="bulb"
                style={{
                  left: `${x}px`,
                  top: `${y}px`,
                  animationDelay: `${(i % 3) * 0.3}s`,
                }}
              ></span>
            );
          })}

          <div className="wheel-inner-ring">
            <div className="wheel-disc">
              {SEGMENTS.map((seg, idx) => {
                const angle = idx * 45;
                return (
                  <div
                    key={idx}
                    className="segment-label"
                    style={{
                      transform: `rotate(${angle}deg) translateY(-112px) rotate(${-angle}deg)`,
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

      {/* Total Balance Box */}
      <div className={`total-balance-box ${resultPopup !== null ? "bump" : ""}`}>
        <span className="total-balance-label">মোট জেতা টাকা</span>
        <span className="total-balance-value">৳ {displayBalance.toFixed(2)}</span>
      </div>

      {/* Spin or Login Button */}
      {spinsLeft > 0 ? (
        <button
          className="claim-btn"
          onClick={handleSpin}
          disabled={isSpinning}
        >
          {isSpinning ? "ঘুরছে..." : `স্পিন করুন ${spinsLeft}`}
        </button>
      ) : (
        <button
          className="claim-btn login-btn"
          onClick={() => setShowLoginForm(true)}
        >
          লগইন করুন
        </button>
      )}

      <div className="progress-wrap">
        <div className="progress-fill" style={{ width: `${progressPercent}%` }}></div>
        <div className="progress-text">{progressPercent.toFixed(2)}%</div>
      </div>

      <div className="leaderboard">
        <div className="leader-row"><span>16*******0</span><span>৳ 8.00</span></div>
        <div className="leader-row"><span>19*******4</span><span>৳ 3.00</span></div>
        <div className="leader-row"><span>17*******4</span><span>৳ 3.00</span></div>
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

      {/* Login Form */}
      {showLoginForm && (
        <div className="login-form-overlay">
          <div className="login-form-box">
            <div className="login-form-title">লগইন করুন</div>

            <div className="login-group">
              <label className="login-label">ইউজারনেম</label>
              <input
                className="login-input"
                type="text"
                placeholder="ইউজারনেম লিখুন"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
              />
            </div>

            <div className="login-group">
              <label className="login-label">পাসওয়ার্ড</label>
              <input
                className="login-input"
                type="password"
                placeholder="পাসওয়ার্ড লিখুন"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />
            </div>

            {loginError && <div className="login-error">{loginError}</div>}

            <div className="login-btn-row">
              <button
                className="login-btn-submit"
                onClick={handleLoginSubmit}
                disabled={loginLoading}
              >
                {loginLoading ? "অপেক্ষা..." : "লগইন"}
              </button>
              <button
                className="login-btn-cancel"
                onClick={() => {
                  setShowLoginForm(false);
                  setLoginError("");
                }}
              >
                বাতিল
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SpinWheel;
