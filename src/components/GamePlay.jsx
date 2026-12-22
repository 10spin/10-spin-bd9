import { useState } from "react";
import { supabase } from "../supabaseClient";

function GamePlay({ game, user, onClose, onBalanceUpdate }) {
  const [betAmount, setBetAmount] = useState("");
  const [playing, setPlaying] = useState(false);
  const [result, setResult] = useState(null); // "win" | "lose"
  const [winAmount, setWinAmount] = useState(0);
  const [balance, setBalance] = useState(Number(user?.balance ?? 0));
  const [error, setError] = useState("");
  const [spinning, setSpinning] = useState(false);
  const [slotIcons, setSlotIcons] = useState(["🎰", "🎰", "🎰"]);

  const handlePlay = async () => {
    setError("");
    setResult(null);
    setWinAmount(0);

    const bet = Number(betAmount);

    if (!bet || bet < 10) {
      setError("সর্বনিম্ন ১০ টাকা বাজি ধরুন।");
      return;
    }

    if (bet > balance) {
      setError("আপনার পর্যাপ্ত ব্যালেন্স নেই।");
      return;
    }

    setPlaying(true);
    setSpinning(true);

    // স্লট অ্যানিমেশন
    const icons = ["🍒", "💎", "🔔", "⭐", "🍋", "🎰", "👑", "💰"];
    let counter = 0;
    const animInterval = setInterval(() => {
      setSlotIcons([
        icons[Math.floor(Math.random() * icons.length)],
        icons[Math.floor(Math.random() * icons.length)],
        icons[Math.floor(Math.random() * icons.length)],
      ]);
      counter++;
      if (counter > 12) {
        clearInterval(animInterval);
        finishGame(bet);
      }
    }, 100);
  };

  const finishGame = async (bet) => {
    // ৫০% জেতার সম্ভাবনা
    const isWin = Math.random() < 0.5;
    let win = 0;

    if (isWin) {
      // জিতলে: বাজির ১.৫ - ২.৫ গুণ (র‍্যান্ডম)
      const multiplier = 1.5 + Math.random();
      win = Math.round(bet * multiplier * 100) / 100;
    }

    // স্লট রেজাল্ট দেখানো
    const icons = ["🍒", "💎", "🔔", "⭐", "🍋", "🎰", "👑", "💰"];
    if (isWin) {
      const winIcon = icons[Math.floor(Math.random() * icons.length)];
      setSlotIcons([winIcon, winIcon, winIcon]);
    } else {
      setSlotIcons([
        icons[Math.floor(Math.random() * icons.length)],
        icons[Math.floor(Math.random() * icons.length)],
        icons[Math.floor(Math.random() * icons.length)],
      ]);
    }

    const newBalance = isWin ? balance - bet + win : balance - bet;

    setBalance(newBalance);
    setWinAmount(win);
    setResult(isWin ? "win" : "lose");
    setPlaying(false);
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
          balance: newBalance,
          total_bet: newTotalBet,
          turnover_required: newTurnoverRequired,
        })
        .eq("username", user.username);

      if (onBalanceUpdate) onBalanceUpdate(newBalance);
    } catch (err) {
      console.error("Game save error:", err);
    }
  };

  return (
    <div className="gp-overlay">
      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        .gp-overlay {
          position: fixed; inset: 0;
          background: radial-gradient(circle at 50% 30%, #1a0f2e 0%, #050308 80%);
          z-index: 25000;
          display: flex; flex-direction: column; align-items: center;
          padding: 16px 14px 30px; overflow-y: auto;
          color: #fff; font-family: "Segoe UI", Roboto, sans-serif;
        }

        .gp-topbar {
          width: 100%; display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 18px;
        }
        .gp-close {
          width: 40px; height: 40px; border-radius: 50%;
          background: rgba(255,255,255,0.1); border: 2px solid #fff;
          color: #fff; font-size: 20px; cursor: pointer;
        }
        .gp-title { font-size: 18px; font-weight: 900; color: #facc15; text-align: center; flex: 1; }

        .gp-balance-card {
          width: 100%; max-width: 360px;
          background: linear-gradient(145deg, #1e1b4b, #0f0a2e);
          border: 2px solid #a855f7; border-radius: 16px;
          padding: 12px 16px; text-align: center; margin-bottom: 16px;
          box-shadow: 0 0 30px rgba(168, 85, 247, 0.35);
        }
        .gp-balance-label { font-size: 12px; color: #c4b5fd; font-weight: 700; }
        .gp-balance-value { font-size: 26px; font-weight: 900; color: #facc15; margin-top: 4px; }

        .gp-game-box {
          width: 100%; max-width: 360px;
          background: linear-gradient(145deg, ${game?.color || "linear-gradient(135deg,#7c3aed,#ec4899)"});
          border-radius: 22px; padding: 30px 20px;
          margin-bottom: 16px; text-align: center;
          box-shadow: 0 10px 40px rgba(0,0,0,0.7);
          border: 3px solid rgba(255,255,255,0.3);
          position: relative; overflow: hidden;
        }
        .gp-game-icon {
          font-size: 70px; margin-bottom: 8px;
          filter: drop-shadow(0 4px 12px rgba(0,0,0,0.5));
        }
        .gp-game-name {
          font-size: 20px; font-weight: 900; color: #fff;
          text-shadow: 0 2px 8px rgba(0,0,0,0.5);
        }
        .gp-game-provider {
          font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.8);
          margin-top: 4px;
        }

        .gp-slot-row {
          display: flex; justify-content: center; gap: 8px;
          margin: 16px 0;
        }
        .gp-slot-box {
          width: 66px; height: 66px;
          background: #fff; border-radius: 12px;
          display: flex; align-items: center; justify-content: center;
          font-size: 36px; border: 3px solid #facc15;
          box-shadow: 0 4px 12px rgba(0,0,0,0.4);
        }
        .gp-slot-box.spinning {
          animation: slotSpin 0.1s linear infinite;
        }

        .gp-result-box {
          width: 100%; max-width: 360px;
          padding: 16px; border-radius: 16px;
          text-align: center; margin-bottom: 16px;
        }
        .gp-result-box.win {
          background: linear-gradient(135deg, #064e3b, #059669);
          border: 2px solid #10b981;
          box-shadow: 0 0 30px rgba(16, 185, 129, 0.6);
          animation: resultPop 0.4s ease-out;
        }
        .gp-result-box.lose {
          background: linear-gradient(135deg, #450a0a, #7f1d1d);
          border: 2px solid #dc2626;
          box-shadow: 0 0 30px rgba(220, 38, 38, 0.5);
          animation: resultPop 0.4s ease-out;
        }
        .gp-result-icon { font-size: 40px; margin-bottom: 6px; }
        .gp-result-title {
          font-size: 20px; font-weight: 900;
        }
        .gp-result-box.win .gp-result-title { color: #a7f3d0; }
        .gp-result-box.lose .gp-result-title { color: #fca5a5; }
        .gp-result-amount {
          font-size: 24px; font-weight: 900; color: #facc15;
          margin-top: 4px;
        }

        .gp-bet-section {
          width: 100%; max-width: 360px;
          background: #111827; border: 1px solid #334155;
          border-radius: 16px; padding: 16px;
        }
        .gp-bet-label {
          font-size: 13px; font-weight: 800; color: #cbd5e1;
          margin-bottom: 8px; display: block;
        }
        .gp-bet-input-wrap {
          display: flex; align-items: center; gap: 10px;
          background: #0b1220; border: 1.5px solid #334155;
          border-radius: 10px; padding: 12px; margin-bottom: 12px;
        }
        .gp-bet-currency {
          font-size: 18px; font-weight: 900; color: #facc15;
        }
        .gp-bet-input {
          flex: 1; background: transparent; border: none; outline: none;
          color: #fff; font-size: 18px; font-weight: 900;
        }
        .gp-bet-input::placeholder { color: #64748b; }

        .gp-quick-btns {
          display: flex; gap: 8px; margin-bottom: 12px;
        }
        .gp-quick-btn {
          flex: 1; padding: 9px; border-radius: 9px;
          border: 1px solid #475569; background: #1e293b;
          color: #facc15; font-size: 13px; font-weight: 800; cursor: pointer;
        }
        .gp-quick-btn:active { background: #334155; }

        .gp-error {
          color: #f87171; font-size: 13px; font-weight: 700;
          text-align: center; margin-bottom: 10px;
        }

        .gp-play-btn {
          width: 100%; padding: 15px; border: none; border-radius: 12px;
          background: linear-gradient(135deg, #f59e0b, #dc2626);
          color: #fff; font-size: 18px; font-weight: 900;
          cursor: pointer; box-shadow: 0 6px 22px rgba(245, 158, 11, 0.5);
        }
        .gp-play-btn:disabled {
          opacity: 0.6; cursor: not-allowed;
        }

        @keyframes slotSpin {
          0% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
          100% { transform: translateY(0); }
        }
        @keyframes resultPop {
          0% { transform: scale(0.7); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>

      <div className="gp-topbar">
        <button className="gp-close" onClick={onClose}>✕</button>
        <div className="gp-title">{game?.name || "গেম"}</div>
        <div style={{ width: 40 }}></div>
      </div>

      <div className="gp-balance-card">
        <div className="gp-balance-label">আপনার ব্যালেন্স</div>
        <div className="gp-balance-value">৳ {balance.toFixed(2)}</div>
      </div>

      <div
        className="gp-game-box"
        style={{ background: game?.color || "linear-gradient(135deg,#7c3aed,#ec4899)" }}
      >
        <div className="gp-game-icon">{game?.icon || "🎮"}</div>
        <div className="gp-game-name">{game?.name || "গেম"}</div>
        <div className="gp-game-provider">{game?.provider || ""}</div>

        <div className="gp-slot-row">
          {slotIcons.map((icon, idx) => (
            <div
              key={idx}
              className={`gp-slot-box ${spinning ? "spinning" : ""}`}
            >
              {icon}
            </div>
          ))}
        </div>
      </div>

      {result === "win" && (
        <div className="gp-result-box win">
          <div className="gp-result-icon">🎉</div>
          <div className="gp-result-title">অভিনন্দন! আপনি জিতেছেন</div>
          <div className="gp-result-amount">৳ {winAmount.toFixed(2)}</div>
        </div>
      )}

      {result === "lose" && (
        <div className="gp-result-box lose">
          <div className="gp-result-icon">😢</div>
          <div className="gp-result-title">আবার চেষ্টা করুন!</div>
        </div>
      )}

      <div className="gp-bet-section">
        <label className="gp-bet-label">বাজির পরিমাণ (সর্বনিম্ন ১০৳)</label>
        <div className="gp-bet-input-wrap">
          <span className="gp-bet-currency">৳</span>
          <input
            className="gp-bet-input"
            type="number"
            placeholder="বাজি ধরুন"
            value={betAmount}
            onChange={(e) => setBetAmount(e.target.value)}
            disabled={playing}
          />
        </div>

        <div className="gp-quick-btns">
          {[10, 50, 100, 500].map((v) => (
            <button
              key={v}
              className="gp-quick-btn"
              onClick={() => setBetAmount(String(v))}
              disabled={playing}
            >
              {v}
            </button>
          ))}
        </div>

        {error && <div className="gp-error">{error}</div>}

        <button
          className="gp-play-btn"
          onClick={handlePlay}
          disabled={playing}
        >
          {playing ? "খেলা চলছে..." : "খেলুন"}
        </button>
      </div>
    </div>
  );
}

export default GamePlay;
