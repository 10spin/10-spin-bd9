import { useState, useEffect, useRef } from "react";
import { supabase } from "../supabaseClient";

const SYMBOLS = [
  { emoji: "🍒", value: 2 },
  { emoji: "🍋", value: 3 },
  { emoji: "🔔", value: 5 },
  { emoji: "💎", value: 10 },
  { emoji: "⭐", value: 15 },
  { emoji: "👑", value: 25 },
  { emoji: "💰", value: 50 },
];

const PAYLINES = [
  [0, 1, 2], // উপরের সারি
  [3, 4, 5], // মাঝের সারি
  [6, 7, 8], // নিচের সারি
  [0, 4, 8], // ডায়াগোনাল ১
  [2, 4, 6], // ডায়াগোনাল ২
];

function randomSymbol() {
  return SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
}

function createEmptyGrid() {
  return Array(9).fill(null).map(() => randomSymbol());
}

function checkWins(grid) {
  const wins = [];
  PAYLINES.forEach((line, lineIdx) => {
    const [a, b, c] = line;
    if (grid[a] && grid[b] && grid[c]) {
      if (
        grid[a].emoji === grid[b].emoji &&
        grid[b].emoji === grid[c].emoji
      ) {
        const baseValue = grid[a].value;
        const multiplier = baseValue >= 25 ? 5 : baseValue >= 10 ? 3 : 2;
        wins.push({
          line: lineIdx,
          positions: line,
          emoji: grid[a].emoji,
          baseValue,
          multiplier,
        });
      }
    }
  });
  return wins;
}

// সাউন্ড জেনারেটর (Web Audio API)
function playSound(type) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === "spin") {
      osc.frequency.value = 600;
      osc.type = "square";
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } else if (type === "win") {
      osc.frequency.value = 880;
      osc.type = "triangle";
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);

      // দ্বিতীয় টোন
      setTimeout(() => {
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.frequency.value = 1320;
        osc2.type = "triangle";
        gain2.gain.setValueAtTime(0.1, ctx.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
        osc2.start();
        osc2.stop(ctx.currentTime + 0.6);
      }, 150);
    } else if (type === "lose") {
      osc.frequency.value = 200;
      osc.type = "sawtooth";
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } else if (type === "click") {
      osc.frequency.value = 800;
      osc.type = "sine";
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    }
  } catch (err) {
    // সাউন্ড সাপোর্ট না থাকলে কিছুই হবে না
  }
}

function GamePlay({ game, user, onClose, onBalanceUpdate }) {
  const [grid, setGrid] = useState(createEmptyGrid());
  const [balance, setBalance] = useState(Number(user?.balance ?? 0));
  const [betAmount, setBetAmount] = useState("10");
  const [spinning, setSpinning] = useState(false);
  const [spinningCols, setSpinningCols] = useState([false, false, false]);
  const [winResult, setWinResult] = useState(null);
  const [displayWin, setDisplayWin] = useState(0);
  const [error, setError] = useState("");
  const [coinRain, setCoinRain] = useState(false);
  const [winLineIdx, setWinLineIdx] = useState(-1);
  const [history, setHistory] = useState([]);
  const [autoPlay, setAutoPlay] = useState(false);
  const autoPlayRef = useRef(false);

  useEffect(() => {
    if (autoPlay) {
      autoPlayRef.current = true;
    } else {
      autoPlayRef.current = false;
    }
  }, [autoPlay]);

  const animateCount = (toVal) => {
    const duration = 1200;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayWin(toVal * eased);
      if (progress < 1) requestAnimationFrame(step);
      else setDisplayWin(toVal);
    };
    requestAnimationFrame(step);
  };

  const handleSpin = async () => {
    setError("");
    setWinResult(null);
    setWinLineIdx(-1);
    setDisplayWin(0);

    const bet = Number(betAmount);

    if (!bet || bet < 10) {
      setError("সর্বনিম্ন ১০ টাকা বাজি ধরুন।");
      return;
    }
    if (bet > balance) {
      setError("আপনার পর্যাপ্ত ব্যালেন্স নেই।");
      return;
    }

    setSpinning(true);
    playSound("spin");

    // ব্যালেন্স থেকে বাজি কাটা
    const balanceAfterBet = balance - bet;
    setBalance(balanceAfterBet);

    // রিল ঘোরানোর অ্যানিমেশন
    setSpinningCols([true, true, true]);

    // স্লট অ্যানিমেশন (প্রতি কলাম আলাদা সময়ে থামবে)
    const intervals = [];
    [0, 1, 2].forEach((colIdx) => {
      let ticks = 0;
      const interval = setInterval(() => {
        ticks++;
        setGrid((prev) => {
          const newGrid = [...prev];
          for (let row = 0; row < 3; row++) {
            newGrid[row * 3 + colIdx] = randomSymbol();
          }
          return newGrid;
        });
        if (ticks > 12 + colIdx * 4) {
          clearInterval(interval);
          setSpinningCols((prev) => {
            const newCols = [...prev];
            newCols[colIdx] = false;
            return newCols;
          });
        }
      }, 80);
      intervals.push(interval);
    });

    setTimeout(async () => {
      // ফাইনাল রেজাল্ট
      const finalGrid = Array(9).fill(null).map(() => randomSymbol());
      setGrid(finalGrid);

      const wins = checkWins(finalGrid);

      let totalWin = 0;
      if (wins.length > 0) {
        // সবচেয়ে বড় উইন লাইন নেওয়া
        const bestWin = wins.reduce((max, w) =>
          w.baseValue * w.multiplier > max.baseValue * max.multiplier ? w : max
        );
        totalWin = bet * (bestWin.baseValue / 10) * bestWin.multiplier;
        totalWin = Math.round(totalWin * 100) / 100;

        setWinLineIdx(bestWin.line);
      }

      const finalBalance = balanceAfterBet + totalWin;
      setBalance(finalBalance);

      if (totalWin > 0) {
        setWinResult({ win: totalWin, wins });
        setCoinRain(true);
        playSound("win");
        animateCount(totalWin);
        setTimeout(() => setCoinRain(false), 3000);
      } else {
        setWinResult({ win: 0, wins: [] });
        playSound("lose");
      }

      setHistory((prev) => [
        {
          bet,
          win: totalWin,
          time: new Date().toLocaleTimeString("bn-BD"),
        },
        ...prev.slice(0, 9),
      ]);

      setSpinning(false);

      // ডাটাবেজ আপডেট
      try {
        const { data: currentUser } = await supabase
          .from("users")
          .select("total_bet, turnover_required")
          .eq("username", user.username)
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
          .eq("username", user.username);

        if (onBalanceUpdate) onBalanceUpdate(finalBalance);
      } catch (err) {
        console.error("Save error:", err);
      }

      // অটো প্লে
      if (autoPlayRef.current) {
        setTimeout(() => {
          if (balanceAfterBet + totalWin >= bet) {
            // নিজে থেকে পরের স্পিন
            setSpinning(false);
            setTimeout(() => {
              // পুনরায় স্পিন
              const btn = document.querySelector(".gp-spin-btn");
              if (btn) btn.click();
            }, 500);
          } else {
            setAutoPlay(false);
            autoPlayRef.current = false;
          }
        }, 800);
      }
    }, 2600);
  };

  const getCellHighlight = (cellIdx) => {
    if (winLineIdx === -1) return false;
    return PAYLINES[winLineIdx].includes(cellIdx);
  };

  return (
    <div className="gp-overlay">
      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        .gp-overlay {
          position: fixed; inset: 0;
          background: radial-gradient(circle at 50% 20%, #2a1206 0%, #050308 75%);
          z-index: 25000; display: flex; flex-direction: column; align-items: center;
          padding: 14px 12px 30px; overflow-y: auto; color: #fff;
          font-family: "Segoe UI", Roboto, sans-serif;
        }

        .gp-topbar { width: 100%; display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
        .gp-close { width: 40px; height: 40px; border-radius: 50%; background: rgba(255,255,255,0.1); border: 2px solid #facc15; color: #facc15; font-size: 20px; cursor: pointer; }
        .gp-title { font-size: 17px; font-weight: 900; color: #facc15; text-align: center; flex: 1; }

        .gp-balance-card {
          width: 100%; max-width: 380px;
          background: linear-gradient(145deg, #1e1b4b, #0f0a2e);
          border: 2px solid #a855f7; border-radius: 14px;
          padding: 10px 16px; text-align: center; margin-bottom: 14px;
          box-shadow: 0 0 25px rgba(168, 85, 247, 0.3);
        }
        .gp-balance-label { font-size: 11px; color: #c4b5fd; font-weight: 700; }
        .gp-balance-value { font-size: 24px; font-weight: 900; color: #facc15; margin-top: 2px; }

        /* ===== SLOT MACHINE FRAME ===== */
        .gp-slot-frame {
          width: 100%; max-width: 380px;
          background: linear-gradient(145deg, #7c2d12, #431407 40%, #7c2d12);
          border-radius: 22px; padding: 16px;
          border: 3px solid #facc15;
          box-shadow: 0 0 40px rgba(250, 204, 21, 0.4), inset 0 0 30px rgba(0,0,0,0.6);
          position: relative;
          margin-bottom: 14px;
        }

        .gp-machine-header {
          display: flex; align-items: center; justify-content: center;
          gap: 8px; margin-bottom: 12px;
        }
        .gp-machine-title {
          font-size: 18px; font-weight: 900; color: #facc15;
          letter-spacing: 1px; text-shadow: 0 0 10px rgba(250, 204, 21, 0.7);
        }

        .gp-reels-wrapper {
          display: grid; grid-template-columns: repeat(3, 1fr);
          gap: 6px; background: #1c1917;
          padding: 8px; border-radius: 14px;
          border: 2px solid #b45309;
          position: relative;
          box-shadow: inset 0 0 20px rgba(0,0,0,0.8);
        }

        .gp-reel-col {
          display: flex; flex-direction: column; gap: 4px;
        }

        .gp-cell {
          height: 74px; border-radius: 8px;
          background: linear-gradient(145deg, #fef3c7, #fde68a);
          display: flex; align-items: center; justify-content: center;
          font-size: 40px;
          border: 2px solid #b45309;
          box-shadow: inset 0 2px 8px rgba(0,0,0,0.15);
          position: relative;
          transition: all 0.2s ease;
        }
        .gp-cell.spinning {
          animation: cellBlur 0.08s linear infinite;
        }
        .gp-cell.win-cell {
          border-color: #10b981;
          background: linear-gradient(145deg, #a7f3d0, #34d399);
          animation: winPulse 0.8s infinite ease-in-out;
          box-shadow: 0 0 20px rgba(16, 185, 129, 0.9);
        }

        .gp-multiplier-badge {
          position: absolute; top: -8px; right: -8px;
          background: linear-gradient(135deg, #ef4444, #b91c1c);
          color: #fff; font-size: 12px; font-weight: 900;
          padding: 3px 8px; border-radius: 10px;
          border: 1.5px solid #fff;
          box-shadow: 0 2px 8px rgba(220, 38, 38, 0.6);
          z-index: 5;
        }

        /* Coin Rain */
        .gp-coin-rain {
          position: fixed; inset: 0;
          pointer-events: none; overflow: hidden;
          z-index: 26000;
        }
        .gp-coin {
          position: absolute; top: -60px;
          font-size: 28px;
          animation: coinFall 2.5s linear infinite;
        }

        /* Result banner */
        .gp-win-banner {
          width: 100%; max-width: 380px;
          padding: 14px; border-radius: 16px;
          text-align: center; margin-bottom: 14px;
          animation: bannerPop 0.4s ease-out;
        }
        .gp-win-banner.win {
          background: linear-gradient(135deg, #064e3b, #059669);
          border: 2px solid #10b981;
          box-shadow: 0 0 30px rgba(16, 185, 129, 0.7);
        }
        .gp-win-banner.lose {
          background: linear-gradient(135deg, #1c1917, #0c0a09);
          border: 2px solid #57534e;
        }
        .gp-win-banner-title {
          font-size: 16px; font-weight: 800; color: #fff;
          margin-bottom: 4px;
        }
        .gp-win-banner-amount {
          font-size: 26px; font-weight: 900; color: #facc15;
          text-shadow: 0 0 15px rgba(250, 204, 21, 0.8);
        }

        /* Bet section */
        .gp-bet-section {
          width: 100%; max-width: 380px;
          background: #111827; border: 1px solid #334155;
          border-radius: 16px; padding: 14px;
        }
        .gp-bet-label { font-size: 12px; font-weight: 800; color: #cbd5e1; margin-bottom: 6px; display: block; }
        .gp-bet-row { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
        .gp-bet-input-wrap { flex: 1; display: flex; align-items: center; gap: 6px; background: #0b1220; border: 1.5px solid #334155; border-radius: 10px; padding: 10px; }
        .gp-bet-currency { font-size: 16px; font-weight: 900; color: #facc15; }
        .gp-bet-input { flex: 1; background: transparent; border: none; outline: none; color: #fff; font-size: 16px; font-weight: 900; }
        .gp-bet-input::placeholder { color: #64748b; }

        .gp-quick-btns { display: flex; gap: 6px; margin-bottom: 10px; }
        .gp-quick-btn {
          flex: 1; padding: 8px; border-radius: 8px;
          border: 1px solid #475569; background: #1e293b;
          color: #facc15; font-size: 12px; font-weight: 800; cursor: pointer;
        }
        .gp-quick-btn:active { background: #334155; }

        .gp-error { color: #f87171; font-size: 12px; font-weight: 700; text-align: center; margin-bottom: 8px; }

        .gp-spin-btn {
          width: 100%; padding: 15px; border: none; border-radius: 12px;
          background: linear-gradient(135deg, #f59e0b, #dc2626);
          color: #fff; font-size: 18px; font-weight: 900;
          cursor: pointer; box-shadow: 0 6px 22px rgba(245, 158, 11, 0.55);
          letter-spacing: 2px;
        }
        .gp-spin-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .gp-spin-btn:active:not(:disabled) { transform: scale(0.98); }

        .gp-autoplay-row { display: flex; align-items: center; justify-content: center; gap: 8px; margin-top: 10px; }
        .gp-autoplay-btn {
          background: ${"transparent"};
          border: 1px solid #475569; color: #cbd5e1;
          padding: 6px 14px; border-radius: 8px; font-size: 12px; font-weight: 700;
          cursor: pointer;
        }
        .gp-autoplay-btn.active { background: #10b981; color: #fff; border-color: #10b981; }

        .gp-history {
          width: 100%; max-width: 380px; margin-top: 12px;
          background: #111827; border: 1px solid #334155;
          border-radius: 14px; padding: 10px 12px;
        }
        .gp-history-title { font-size: 12px; font-weight: 800; color: #94a3b8; margin-bottom: 6px; }
        .gp-history-row { display: flex; justify-content: space-between; font-size: 12px; font-weight: 700; padding: 3px 0; border-bottom: 1px solid #1e293b; }
        .gp-history-row:last-child { border-bottom: none; }
        .gp-history-win { color: #10b981; }
        .gp-history-lose { color: #f87171; }

        @keyframes cellBlur {
          0% { transform: translateY(0); opacity: 1; }
          50% { transform: translateY(-4px); opacity: 0.7; }
          100% { transform: translateY(0); opacity: 1; }
        }
        @keyframes winPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.08); }
        }
        @keyframes coinFall {
          0% { transform: translateY(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(360deg); opacity: 0; }
        }
        @keyframes bannerPop {
          0% { transform: scale(0.7); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>

      {/* Coin Rain */}
      {coinRain && (
        <div className="gp-coin-rain">
          {[...Array(30)].map((_, i) => (
            <div
              key={i}
              className="gp-coin"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                fontSize: `${20 + Math.random() * 20}px`,
              }}
            >
              🪙
            </div>
          ))}
        </div>
      )}

      <div className="gp-topbar">
        <button className="gp-close" onClick={onClose}>✕</button>
        <div className="gp-title">{game?.name || "স্লট গেম"}</div>
        <div style={{ width: 40 }}></div>
      </div>

      <div className="gp-balance-card">
        <div className="gp-balance-label">আপনার ব্যালেন্স</div>
        <div className="gp-balance-value">৳ {balance.toFixed(2)}</div>
      </div>

      <div className="gp-slot-frame">
        <div className="gp-machine-header">
          <span style={{ fontSize: 24 }}>{game?.icon || "🎰"}</span>
          <span className="gp-machine-title">{game?.name?.toUpperCase() || "SLOT"}</span>
          <span style={{ fontSize: 24 }}>{game?.icon || "🎰"}</span>
        </div>

        <div className="gp-reels-wrapper">
          {[0, 1, 2].map((colIdx) => (
            <div key={colIdx} className="gp-reel-col">
              {[0, 1, 2].map((rowIdx) => {
                const cellIdx = rowIdx * 3 + colIdx;
                const isWin = getCellHighlight(cellIdx);
                const isSpinning = spinningCols[colIdx];
                return (
                  <div
                    key={rowIdx}
                    className={`gp-cell ${isSpinning ? "spinning" : ""} ${isWin ? "win-cell" : ""}`}
                  >
                    {grid[cellIdx]?.emoji || "🍒"}
                    {isWin && (
                      <span className="gp-multiplier-badge">
                        ×{grid[cellIdx]?.value >= 25 ? 5 : grid[cellIdx]?.value >= 10 ? 3 : 2}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {winResult && (
        <div className={`gp-win-banner ${winResult.win > 0 ? "win" : "lose"}`}>
          {winResult.win > 0 ? (
            <>
              <div style={{ fontSize: 32 }}>🎉</div>
              <div className="gp-win-banner-title">অভিনন্দন! আপনি জিতেছেন</div>
              <div className="gp-win-banner-amount">৳ {displayWin.toFixed(2)}</div>
            </>
          ) : (
            <>
              <div style={{ fontSize: 32 }}>😢</div>
              <div className="gp-win-banner-title">আবার চেষ্টা করুন!</div>
            </>
          )}
        </div>
      )}

      <div className="gp-bet-section">
        <label className="gp-bet-label">বাজির পরিমাণ (সর্বনিম্ন ১০৳)</label>
        <div className="gp-bet-row">
          <div className="gp-bet-input-wrap">
            <span className="gp-bet-currency">৳</span>
            <input
              className="gp-bet-input"
              type="number"
              placeholder="বাজি ধরুন"
              value={betAmount}
              onChange={(e) => setBetAmount(e.target.value)}
              disabled={spinning}
            />
          </div>
        </div>

        <div className="gp-quick-btns">
          {[10, 50, 100, 500].map((v) => (
            <button
              key={v}
              className="gp-quick-btn"
              onClick={() => { playSound("click"); setBetAmount(String(v)); }}
              disabled={spinning}
            >
              {v}
            </button>
          ))}
        </div>

        {error && <div className="gp-error">{error}</div>}

        <button
          className="gp-spin-btn"
          onClick={handleSpin}
          disabled={spinning}
        >
          {spinning ? "ঘুরছে..." : "🎰 স্পিন করুন"}
        </button>

        <div className="gp-autoplay-row">
          <button
            className={`gp-autoplay-btn ${autoPlay ? "active" : ""}`}
            onClick={() => { playSound("click"); setAutoPlay(!autoPlay); }}
            disabled={spinning && !autoPlay}
          >
            {autoPlay ? "⏸ অটো স্পিন বন্ধ" : "▶ অটো স্পিন"}
          </button>
        </div>
      </div>

      {history.length > 0 && (
        <div className="gp-history">
          <div className="gp-history-title">📜 সর্বশেষ ফলাফল</div>
          {history.map((h, idx) => (
            <div key={idx} className="gp-history-row">
              <span>{h.time}</span>
              <span className={h.win > 0 ? "gp-history-win" : "gp-history-lose"}>
                {h.win > 0 ? `+৳ ${h.win.toFixed(2)}` : `-৳ ${h.bet.toFixed(2)}`}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default GamePlay;
