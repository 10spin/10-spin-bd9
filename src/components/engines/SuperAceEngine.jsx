import { useState, useEffect, useRef } from "react";
import { supabase } from "../../supabaseClient";

const SYMBOLS = [
  { id: "A", label: "ACE", emoji: "🂡", value: 2, color: "#1c1917", border: "#facc15" },
  { id: "K", label: "KING", emoji: "🂮", value: 3, color: "#7c2d12", border: "#fbbf24" },
  { id: "Q", label: "QUEEN", emoji: "🂭", value: 5, color: "#991b1b", border: "#fca5a5" },
  { id: "J", label: "JACK", emoji: "🂫", value: 8, color: "#1e3a8a", border: "#93c5fd" },
  { id: "SPADE", label: "♠", emoji: "♠️", value: 12, color: "#0f172a", border: "#64748b" },
];

const WILD = { id: "WILD", label: "WILD", emoji: "👑", value: 0 };

const COLS = 5;
const ROWS = 4;

function randomCard() {
  return SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
}

function createGrid() {
  return Array(COLS * ROWS).fill(null).map(() => randomCard());
}

// পে-লাইন চেক (৩+ একই সিম্বল একই রো/কলাম/ডায়াগোনালে)
function checkWins(grid, bet, multiplier) {
  const wins = [];
  const lines = [];

  // অনুভূমিক (rows)
  for (let r = 0; r < ROWS; r++) {
    lines.push([0, 1, 2, 3, 4].map((c) => r * COLS + c));
  }
  // উল্লম্ব (cols)
  for (let c = 0; c < COLS; c++) {
    lines.push([0, 1, 2, 3].map((r) => r * COLS + c));
  }

  lines.forEach((line) => {
    const symbols = line.map((idx) => grid[idx]);
    // WILD বাদ দিয়ে ৩+ একই সিম্বল খোঁজা
    const counts = {};
    let wildCount = 0;

    symbols.forEach((s) => {
      if (s.id === "WILD") wildCount++;
      else counts[s.id] = (counts[s.id] || 0) + 1;
    });

    let bestSym = null;
    let bestCount = 0;
    Object.entries(counts).forEach(([symId, count]) => {
      const total = count + wildCount;
      if (total >= 3 && total > bestCount) {
        bestCount = total;
        bestSym = SYMBOLS.find((s) => s.id === symId);
      }
    });

    if (bestSym && bestCount >= 3) {
      const baseWin = bet * (bestSym.value / 10) * bestCount;
      const finalWin = Math.round(baseWin * multiplier * 100) / 100;
      wins.push({
        line,
        symbol: bestSym,
        count: bestCount,
        win: finalWin,
      });
    }
  });

  return wins;
}

function playSound(type) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === "spin") {
      osc.frequency.value = 500;
      osc.type = "square";
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } else if (type === "win") {
      osc.frequency.value = 880;
      osc.type = "triangle";
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
      osc.start();
      osc.stop(ctx.currentTime + 0.6);
    } else if (type === "lose") {
      osc.frequency.value = 180;
      osc.type = "sawtooth";
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } else if (type === "click") {
      osc.frequency.value = 750;
      osc.type = "sine";
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
      osc.start();
      osc.stop(ctx.currentTime + 0.06);
    }
  } catch (e) {}
}

function SuperAceEngine({ game, user, onClose, onBalanceUpdate }) {
  const [phase, setPhase] = useState("loading"); // loading | intro | play
  const [loadProgress, setLoadProgress] = useState(0);
  const [grid, setGrid] = useState(createGrid());
  const [balance, setBalance] = useState(Number(user?.balance ?? 0));
  const [bet, setBet] = useState(10);
  const [spinning, setSpinning] = useState(false);
  const [winAmount, setWinAmount] = useState(0);
  const [multiplier, setMultiplier] = useState(1);
  const [error, setError] = useState("");
  const [winLines, setWinLines] = useState([]);
  const [coinRain, setCoinRain] = useState(false);
  const [history, setHistory] = useState([]);
  const [autoPlay, setAutoPlay] = useState(false);
  const autoRef = useRef(false);

  const username = user?.username || "user";

  // লোডিং অ্যানিমেশন (৩ সেকেন্ড)
  useEffect(() => {
    if (phase !== "loading") return;
    let p = 0;
    const interval = setInterval(() => {
      p += Math.floor(Math.random() * 8) + 3;
      if (p >= 100) {
        p = 100;
        clearInterval(interval);
        setTimeout(() => setPhase("intro"), 500);
      }
      setLoadProgress(p);
    }, 200);
    return () => clearInterval(interval);
  }, [phase]);

  useEffect(() => {
    autoRef.current = autoPlay;
  }, [autoPlay]);

  // ====== স্পিন ======
  const handleSpin = async () => {
    setError("");
    setWinLines([]);
    setWinAmount(0);

    if (bet > balance) {
      setError("পর্যাপ্ত ব্যালেন্স নেই");
      return;
    }

    setSpinning(true);
    playSound("spin");

    const balanceAfterBet = balance - bet;
    setBalance(balanceAfterBet);

    // রিল ঘোরানোর অ্যানিমেশন (প্রতি কলাম আলাদা সময়ে থামবে)
    setTimeout(async () => {
      const finalGrid = createGrid();
      setGrid(finalGrid);

      const wins = checkWins(finalGrid, bet, multiplier);
      let totalWin = 0;
      if (wins.length > 0) {
        totalWin = wins.reduce((sum, w) => sum + w.win, 0);
        totalWin = Math.round(totalWin * 100) / 100;
        setWinLines(wins);
        setCoinRain(true);
        playSound("win");
        setTimeout(() => setCoinRain(false), 2500);
      } else {
        playSound("lose");
      }

      setWinAmount(totalWin);
      const finalBalance = balanceAfterBet + totalWin;
      setBalance(finalBalance);
      setSpinning(false);

      setHistory((prev) => [
        { bet, win: totalWin, time: new Date().toLocaleTimeString("bn-BD") },
        ...prev.slice(0, 8),
      ]);

      // ডাটাবেজ আপডেট
      try {
        const { data: currentUser } = await supabase
          .from("users")
          .select("total_bet, turnover_required")
          .eq("username", username)
          .maybeSingle();

        const newTotalBet = Number(currentUser?.total_bet ?? 0) + bet;
        const newTurnoverRequired = Math.max(
          0,
          Number(currentUser?.turnover_required ?? 0) - bet
        );

        await supabase
          .from("users")
          .update({
            balance: finalBalance,
            total_bet: newTotalBet,
            turnover_required: newTurnoverRequired,
          })
          .eq("username", username);

        if (onBalanceUpdate) onBalanceUpdate(finalBalance);
      } catch (err) {
        console.error("Save error:", err);
      }

      // অটো প্লে
      if (autoRef.current && finalBalance >= bet) {
        setTimeout(() => {
          const btn = document.querySelector(".sa-spin-btn");
          if (btn) btn.click();
        }, 600);
      } else if (autoRef.current && finalBalance < bet) {
        setAutoPlay(false);
      }
    }, 2200);
  };

  // ================= LOADING PHASE =================
  if (phase === "loading") {
    return (
      <div className="sa-loading-root">
        <style>{`
          * { margin: 0; padding: 0; box-sizing: border-box; }
          .sa-loading-root {
            position: fixed; inset: 0;
            background: #000;
            z-index: 50000;
            display: flex; flex-direction: column;
            align-items: center; justify-content: center;
            color: #fff; font-family: "Segoe UI", Roboto, sans-serif;
          }
          .sa-jili-logo {
            font-size: 72px; font-weight: 900;
            background: linear-gradient(180deg, #fde68a 0%, #f59e0b 45%, #b45309 100%);
            -webkit-background-clip: text;
            background-clip: text;
            color: transparent;
            letter-spacing: 6px;
            text-shadow: 0 4px 20px rgba(245, 158, 11, 0.5);
            font-family: Georgia, serif;
            margin-bottom: 8px;
          }
          .sa-jili-line {
            width: 140px; height: 3px;
            background: linear-gradient(90deg, transparent, #facc15, transparent);
            margin-bottom: 30px;
          }
          .sa-load-bar {
            width: 60%; max-width: 260px; height: 8px;
            background: #1c1917; border-radius: 10px;
            overflow: hidden; margin-top: 18px;
          }
          .sa-load-fill {
            height: 100%;
            background: linear-gradient(90deg, #f59e0b, #facc15);
            transition: width 0.2s ease;
          }
          .sa-load-text {
            margin-top: 10px; font-size: 13px; color: #94a3b8;
            font-weight: 700;
          }
        `}</style>

        <div className="sa-jili-logo">JILI</div>
        <div className="sa-jili-line"></div>

        <div className="sa-load-bar">
          <div className="sa-load-fill" style={{ width: `${loadProgress}%` }}></div>
        </div>
        <div className="sa-load-text">{loadProgress}%</div>
      </div>
    );
  }

  // ================= INTRO PHASE =================
  if (phase === "intro") {
    return (
      <div className="sa-intro-root">
        <style>{`
          * { margin: 0; padding: 0; box-sizing: border-box; }
          .sa-intro-root {
            position: fixed; inset: 0;
            background: radial-gradient(circle at 50% 40%, #166534 0%, #052e16 65%, #000 100%);
            z-index: 50000;
            display: flex; flex-direction: column;
            align-items: center; justify-content: center;
            padding: 20px; overflow-y: auto;
            color: #fff; font-family: "Segoe UI", Roboto, sans-serif;
            position: relative;
          }
          .sa-intro-coin {
            position: absolute;
            font-size: 40px;
            animation: coinFloat 4s ease-in-out infinite;
            opacity: 0.75;
          }
          @keyframes coinFloat {
            0%, 100% { transform: translateY(0) rotate(0deg); }
            50% { transform: translateY(-18px) rotate(20deg); }
          }
          .sa-intro-title {
            font-size: 38px; font-weight: 900;
            background: linear-gradient(180deg, #fef3c7, #f59e0b, #b45309);
            -webkit-background-clip: text;
            background-clip: text;
            color: transparent;
            text-shadow: 0 4px 16px rgba(0,0,0,0.5);
            letter-spacing: 1px;
            margin-bottom: 10px;
            z-index: 2;
          }
          .sa-volatility {
            font-size: 14px; font-weight: 700; color: #d1fae5;
            margin-bottom: 22px; z-index: 2;
          }
          .sa-intro-cards {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 6px;
            width: 100%; max-width: 360px;
            margin-bottom: 22px;
            z-index: 2;
          }
          .sa-intro-card {
            aspect-ratio: 3/4;
            border-radius: 8px;
            background: #f8fafc;
            border: 2px solid #facc15;
            display: flex; flex-direction: column;
            align-items: center; justify-content: center;
            font-size: 28px;
            box-shadow: 0 4px 14px rgba(0,0,0,0.5);
            position: relative;
          }
          .sa-intro-card.wild {
            background: linear-gradient(145deg, #fde68a, #f59e0b);
            border: 3px solid #b45309;
            font-size: 16px;
            color: #7c2d12;
            font-weight: 900;
            flex-direction: column;
          }
          .sa-intro-card.wild::after {
            content: "👑";
            font-size: 40px;
            position: absolute; top: 40%;
          }
          .sa-intro-card.wild span {
            position: relative; z-index: 2;
            font-size: 20px;
            text-shadow: 0 1px 0 #fff;
            margin-top: 40px;
          }
          .sa-intro-desc {
            color: #fef3c7; font-size: 13px; font-weight: 700;
            text-align: center; max-width: 320px; line-height: 1.6;
            margin-bottom: 20px; z-index: 2;
          }
          .sa-continue-btn {
            padding: 12px 46px;
            border: 2px solid #a7f3d0;
            border-radius: 10px;
            background: linear-gradient(135deg, #059669, #047857);
            color: #fff; font-size: 16px; font-weight: 900;
            cursor: pointer;
            box-shadow: 0 4px 20px rgba(16, 185, 129, 0.6);
            z-index: 2;
          }
          .sa-continue-btn:active { transform: scale(0.97); }
          .sa-intro-note {
            margin-top: 14px; font-size: 12px; color: #94a3b8;
            z-index: 2;
          }
          .sa-intro-close {
            position: absolute; top: 16px; right: 16px;
            width: 36px; height: 36px; border-radius: 50%;
            background: rgba(0,0,0,0.6); border: 2px solid #fff;
            color: #fff; font-size: 18px; cursor: pointer; z-index: 5;
          }
          .sa-intro-footer {
            margin-top: 22px; font-size: 10px; color: #64748b;
            z-index: 2; text-align: center;
          }
        `}</style>

        <button className="sa-intro-close" onClick={onClose}>✕</button>

        <div className="sa-intro-coin" style={{ top: "12%", left: "8%" }}>🪙</div>
        <div className="sa-intro-coin" style={{ top: "18%", right: "10%", animationDelay: "1s" }}>💰</div>
        <div className="sa-intro-coin" style={{ bottom: "18%", left: "12%", animationDelay: "2s" }}>🪙</div>
        <div className="sa-intro-coin" style={{ bottom: "24%", right: "8%", animationDelay: "0.5s" }}>💰</div>

        <div className="sa-intro-title">SuperAce</div>
        <div className="sa-volatility">Volatility: 🌶️🌶️</div>

        <div className="sa-intro-cards">
          <div className="sa-intro-card">🂡</div>
          <div className="sa-intro-card">🂮</div>
          <div className="sa-intro-card">🂭</div>
          <div className="sa-intro-card">🂫</div>
          <div className="sa-intro-card">🂡</div>
          <div className="sa-intro-card">🂮</div>
          <div className="sa-intro-card wild"><span>WILD</span></div>
          <div className="sa-intro-card">🂭</div>
          <div className="sa-intro-card">🂫</div>
          <div className="sa-intro-card">🂡</div>
          <div className="sa-intro-card wild"><span>WILD</span></div>
          <div className="sa-intro-card">🂮</div>
        </div>

        <div className="sa-intro-desc">
          After the Golden poker wins, it will turn into wild in the same place.
        </div>

        <button
          className="sa-continue-btn"
          onClick={() => { playSound("click"); setPhase("play"); }}
        >
          Continue
        </button>

        <div className="sa-intro-note">☐ Don't show next time</div>

        <div className="sa-intro-footer">
          JILI.COM 2026 © JILI® ALL RIGHTS RESERVED
        </div>
      </div>
    );
  }

  // ================= PLAY PHASE =================
  return (
    <div className="sa-root">
      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: #0b0e14; color: #fff; font-family: "Segoe UI", Roboto, sans-serif; }
        .sa-root {
          position: fixed; inset: 0;
          background:
            radial-gradient(circle at 50% 0%, #7c2d12 0%, transparent 40%),
            radial-gradient(circle at 50% 100%, #1e3a5f 0%, transparent 50%),
            #1c1917;
          z-index: 50000;
          display: flex; flex-direction: column;
          align-items: center;
          padding: 8px;
          overflow-y: auto;
        }

        /* টপ বার */
        .sa-topbar {
          width: 100%;
          display: flex; align-items: center; justify-content: space-between;
          padding: 6px 10px;
          margin-bottom: 6px;
        }
        .sa-close {
          width: 34px; height: 34px; border-radius: 50%;
          background: rgba(0,0,0,0.6); border: 2px solid #facc15;
          color: #facc15; font-size: 18px; cursor: pointer;
        }
        .sa-buy-bonus {
          background: linear-gradient(135deg, #dc2626, #7f1d1d);
          border: 2px solid #facc15;
          color: #fff; font-weight: 900; font-size: 12px;
          padding: 6px 12px; border-radius: 16px;
          cursor: pointer;
          box-shadow: 0 0 16px rgba(220, 38, 38, 0.6);
        }

        /* গেমের নাম + মাল্টিপ্লায়ার বার */
        .sa-header {
          width: 100%; max-width: 400px;
          text-align: center;
          margin-bottom: 6px;
        }
        .sa-title {
          font-size: 26px; font-weight: 900;
          background: linear-gradient(180deg, #fef3c7, #f59e0b, #b45309);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          text-shadow: 0 3px 10px rgba(0,0,0,0.6);
          letter-spacing: 1px;
        }
        .sa-mult-bar {
          display: flex; justify-content: center; gap: 10px;
          background: linear-gradient(180deg, #f59e0b, #b45309);
          border: 2px solid #fde68a;
          border-radius: 20px;
          padding: 6px 16px;
          margin: 6px auto 0;
          box-shadow: 0 4px 14px rgba(0,0,0,0.5);
        }
        .sa-mult-item {
          font-size: 17px; font-weight: 900;
          color: #fff; text-shadow: 0 1px 2px #000;
        }
        .sa-mult-item.active {
          color: #fef3c7;
          text-shadow: 0 0 10px #fff;
        }

        /* ===== ৫×৪ গ্রিড ===== */
        .sa-grid-wrap {
          width: 100%; max-width: 400px;
          background: linear-gradient(180deg, #1e40af, #0f172a);
          border: 3px solid #facc15;
          border-radius: 14px;
          padding: 8px;
          box-shadow: 0 0 30px rgba(250, 204, 21, 0.3), inset 0 0 40px rgba(0,0,0,0.5);
          margin-bottom: 8px;
        }

        .sa-grid {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 4px;
        }

        .sa-card {
          aspect-ratio: 3/4;
          border-radius: 6px;
          background: linear-gradient(145deg, #ffffff, #e2e8f0);
          border: 2px solid #94a3b8;
          display: flex; flex-direction: column;
          align-items: center; justify-content: center;
          font-size: 22px;
          font-weight: 900;
          position: relative;
          overflow: hidden;
          box-shadow: 0 2px 6px rgba(0,0,0,0.4);
          transition: transform 0.15s ease;
        }
        .sa-card.spinning {
          animation: cardBlur 0.1s linear infinite;
        }
        .sa-card.win {
          border-color: #10b981;
          box-shadow: 0 0 14px #10b981, inset 0 0 8px rgba(16,185,129,0.4);
          animation: winPulse 0.7s infinite ease-in-out;
        }
        .sa-card.wild-card {
          background: linear-gradient(145deg, #fde68a, #f59e0b);
          border-color: #b45309;
        }

        .sa-card-suit {
          font-size: 26px;
          line-height: 1;
        }
        .sa-card-label {
          font-size: 8px;
          font-weight: 900;
          color: #1c1917;
          margin-top: 2px;
          letter-spacing: 0.5px;
        }
        .sa-card-corner {
          position: absolute;
          top: 2px; left: 3px;
          font-size: 10px; font-weight: 900; color: #1c1917;
        }
        .sa-card-corner-b {
          position: absolute;
          bottom: 2px; right: 3px;
          font-size: 10px; font-weight: 900; color: #1c1917;
        }

        /* WIN লেবেল */
        .sa-win-row {
          display: flex; align-items: center; justify-content: center;
          gap: 12px;
          margin-bottom: 8px;
        }
        .sa-win-label {
          font-size: 14px; font-weight: 900;
          color: #facc15; letter-spacing: 1px;
        }
        .sa-win-value {
          font-size: 20px; font-weight: 900;
          color: #fff;
          text-shadow: 0 0 10px rgba(250, 204, 21, 0.8);
        }

        /* কন্ট্রোল বার */
        .sa-controls {
          width: 100%; max-width: 400px;
          display: flex; align-items: center; justify-content: space-between;
          padding: 8px 12px;
          background: rgba(0,0,0,0.5);
          border-radius: 16px;
          margin-bottom: 8px;
        }
        .sa-ctrl-btn {
          width: 46px; height: 46px; border-radius: 50%;
          border: 2px solid #facc15;
          background: linear-gradient(145deg, #451a03, #1c1917);
          color: #facc15; font-size: 20px;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center;
        }
        .sa-ctrl-btn:active { transform: scale(0.95); }

        .sa-spin-btn {
          width: 74px; height: 74px; border-radius: 50%;
          background: radial-gradient(circle, #fef3c7, #f59e0b 45%, #b45309 100%);
          border: 4px solid #fff;
          color: #7c2d12; font-size: 20px; font-weight: 900;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 0 30px rgba(245, 158, 11, 0.85), inset 0 -4px 10px rgba(0,0,0,0.3);
          letter-spacing: 1px;
        }
        .sa-spin-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .sa-spin-btn:active:not(:disabled) { transform: scale(0.95); }

        .sa-bet-label {
          font-size: 12px; color: #fde68a; font-weight: 800;
          text-align: center;
        }

        .sa-balance-row {
          width: 100%; max-width: 400px;
          display: flex; justify-content: space-between;
          font-size: 12px; font-weight: 800;
          color: #fde68a;
          padding: 0 12px;
          margin-bottom: 8px;
        }
        .sa-balance-val { color: #facc15; font-size: 14px; }

        .sa-error {
          color: #f87171; font-size: 12px; font-weight: 800;
          text-align: center; margin-bottom: 6px;
        }

        /* Coin Rain */
        .sa-coin-rain {
          position: fixed; inset: 0;
          pointer-events: none; overflow: hidden; z-index: 52000;
        }
        .sa-coin {
          position: absolute; top: -60px; font-size: 28px;
          animation: coinFall 2.5s linear infinite;
        }

        /* History */
        .sa-history {
          width: 100%; max-width: 400px;
          background: rgba(0,0,0,0.5);
          border-radius: 12px;
          padding: 8px 12px;
          margin-bottom: 8px;
        }
        .sa-history-title { font-size: 11px; color: #94a3b8; font-weight: 800; margin-bottom: 4px; }
        .sa-history-row { display: flex; justify-content: space-between; font-size: 11px; padding: 2px 0; font-weight: 700; }
        .sa-history-win { color: #10b981; }
        .sa-history-lose { color: #f87171; }

        @keyframes cardBlur {
          0% { transform: translateY(0) scaleY(1); opacity: 1; }
          50% { transform: translateY(-3px) scaleY(1.03); opacity: 0.7; }
          100% { transform: translateY(0) scaleY(1); opacity: 1; }
        }
        @keyframes winPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.08); }
        }
        @keyframes coinFall {
          0% { transform: translateY(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(360deg); opacity: 0; }
        }
      `}</style>

      {coinRain && (
        <div className="sa-coin-rain">
          {[...Array(25)].map((_, i) => (
            <div
              key={i}
              className="sa-coin"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                fontSize: `${22 + Math.random() * 18}px`,
              }}
            >
              🪙
            </div>
          ))}
        </div>
      )}

      <div className="sa-topbar">
        <button className="sa-close" onClick={onClose}>✕</button>
        <button
          className="sa-buy-bonus"
          onClick={() => alert("বোনাস ফিচার শীঘ্রই আসছে!")}
        >
          BUY BONUS
        </button>
      </div>

      <div className="sa-header">
        <div className="sa-title">SuperAce</div>
        <div className="sa-mult-bar">
          {[1, 2, 3, 5].map((m) => (
            <div
              key={m}
              className={`sa-mult-item ${multiplier === m ? "active" : ""}`}
            >
              ×{m}
            </div>
          ))}
        </div>
      </div>

      <div className="sa-grid-wrap">
        <div className="sa-grid">
          {grid.map((card, idx) => {
            const isWild = card.id === "WILD";
            const isWin = winLines.some((w) => w.line.includes(idx));
            const isSpinning = spinning;
            return (
              <div
                key={idx}
                className={`sa-card ${isSpinning ? "spinning" : ""} ${
                  isWin ? "win" : ""
                } ${isWild ? "wild-card" : ""}`}
              >
                {isWild ? (
                  <>
                    <div style={{ fontSize: 24 }}>👑</div>
                    <div className="sa-card-label">WILD</div>
                  </>
                ) : (
                  <>
                    <div className="sa-card-corner">{card.id}</div>
                    <div className="sa-card-suit">{card.emoji}</div>
                    <div className="sa-card-label">{card.label}</div>
                    <div className="sa-card-corner-b">{card.id}</div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="sa-win-row">
        <span className="sa-win-label">WIN</span>
        <span className="sa-win-value">৳ {winAmount.toFixed(2)}</span>
      </div>

      <div className="sa-controls">
        <button
          className="sa-ctrl-btn"
          onClick={() => {
            playSound("click");
            if (bet > 10) setBet(bet - 10);
          }}
        >
          −
        </button>

        <div>
          <button
            className="sa-spin-btn"
            onClick={handleSpin}
            disabled={spinning}
          >
            {spinning ? "..." : "JILI"}
          </button>
          <div className="sa-bet-label">Bet: ৳ {bet}</div>
        </div>

        <button
          className="sa-ctrl-btn"
          onClick={() => {
            playSound("click");
            setBet(bet + 10);
          }}
        >
          +
        </button>
      </div>

      <div className="sa-balance-row">
        <span>Balance</span>
        <span className="sa-balance-val">৳ {balance.toFixed(2)}</span>
      </div>

      {error && <div className="sa-error">{error}</div>}

      <div className="sa-history">
        <div className="sa-history-title">📜 সর্বশেষ ফলাফল</div>
        {history.length === 0 ? (
          <div style={{ fontSize: 11, color: "#64748b" }}>এখনো কোনো স্পিন হয়নি</div>
        ) : (
          history.map((h, i) => (
            <div key={i} className="sa-history-row">
              <span>{h.time}</span>
              <span className={h.win > 0 ? "sa-history-win" : "sa-history-lose"}>
                {h.win > 0 ? `+৳ ${h.win.toFixed(2)}` : `-৳ ${h.bet}`}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default SuperAceEngine;
