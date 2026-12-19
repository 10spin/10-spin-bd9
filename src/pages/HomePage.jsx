import { useState } from "react";

function HomePage({ user, onLogout }) {
  const [showWelcomePopup, setShowWelcomePopup] = useState(true);

  const balance = Number(user?.balance ?? 0);

  return (
    <div className="hp-root">
      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background-color: #0b0e14; color: #fff; font-family: "Segoe UI", Roboto, sans-serif; }
        .hp-root { min-height: 100vh; background-color: #0b0e14; padding-bottom: 70px; }

        /* Top Header */
        .hp-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 12px;
          background: linear-gradient(90deg, #0f1722, #111827);
          border-bottom: 1px solid #1e293b;
        }
        .hp-logo {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 20px;
          font-weight: 900;
          color: #facc15;
          text-shadow: 0 0 10px rgba(250, 204, 21, 0.6);
        }
        .hp-menu { font-size: 22px; color: #cbd5e1; }
        .hp-right { display: flex; align-items: center; gap: 8px; }
        .hp-wallet {
          display: flex;
          align-items: center;
          gap: 6px;
          background: #111827;
          border: 1px solid #334155;
          border-radius: 20px;
          padding: 5px 10px;
          font-size: 13px;
          font-weight: 800;
          color: #facc15;
        }
        .hp-wallet-dot {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: radial-gradient(circle, #ef4444, #7f1d1d);
          display: inline-block;
        }
        .hp-login-pill {
          background: transparent;
          color: #facc15;
          border: 1px solid #eab308;
          padding: 6px 14px;
          border-radius: 20px;
          font-size: 13px;
          font-weight: 700;
        }

        /* Main Banner */
        .hp-banner {
          margin: 10px 12px;
          border-radius: 14px;
          overflow: hidden;
          position: relative;
          height: 150px;
          background: linear-gradient(135deg, #4c1d95, #1e1b4b 55%, #7c2d12);
          display: flex;
          align-items: center;
          justify-content: flex-end;
          padding: 14px;
          border: 1px solid #6d28d9;
        }
        .hp-banner-text {
          text-align: right;
          z-index: 2;
        }
        .hp-banner-title {
          font-size: 28px;
          font-weight: 900;
          color: #facc15;
          line-height: 1.1;
          text-shadow: 0 2px 10px rgba(0,0,0,0.7);
        }
        .hp-banner-sub {
          margin-top: 6px;
          font-size: 15px;
          font-weight: 800;
          color: #fde68a;
        }

        /* Notice */
        .hp-notice {
          margin: 10px 12px;
          padding: 9px 12px;
          background: #111827;
          border-radius: 10px;
          display: flex;
          align-items: center;
          gap: 8px;
          border-left: 3px solid #eab308;
        }
        .hp-notice-text {
          font-size: 12px;
          color: #fde68a;
          font-weight: 600;
        }

        /* Category Tabs */
        .hp-tabs {
          display: flex;
          gap: 8px;
          padding: 12px;
          overflow-x: auto;
          scrollbar-width: none;
        }
        .hp-tabs::-webkit-scrollbar { display: none; }
        .hp-tab {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          min-width: 62px;
          background: #111827;
          border: 1px solid #1e293b;
          border-radius: 12px;
          padding: 8px 6px;
          color: #94a3b8;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }
        .hp-tab.active {
          color: #facc15;
          border-color: #eab308;
          background: #1a1406;
        }
        .hp-tab-icon { font-size: 20px; }

        /* Games */
        .hp-section-title {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 14px 10px;
          font-size: 16px;
          font-weight: 800;
          color: #fde68a;
        }
        .hp-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
          padding: 0 12px;
        }
        .hp-game {
          border-radius: 12px;
          overflow: hidden;
          position: relative;
          border: 1px solid #334155;
          background: #111827;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(0,0,0,0.5);
        }
        .hp-game-img {
          height: 92px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 30px;
        }
        .hp-game-info {
          padding: 6px 4px 8px;
          text-align: center;
          background: linear-gradient(180deg, #b91c1c, #7f1d1d);
        }
        .hp-game-name {
          font-size: 11px;
          font-weight: 800;
          color: #fff;
        }
        .hp-game-spin {
          font-size: 10px;
          color: #fde68a;
          font-weight: 700;
          margin-top: 2px;
        }
        .hp-tag {
          position: absolute;
          top: 4px;
          left: 4px;
          font-size: 9px;
          font-weight: 800;
          padding: 2px 6px;
          border-radius: 6px;
          color: #fff;
        }
        .hp-tag-hot { background: #dc2626; }
        .hp-tag-new { background: #2563eb; }
        .hp-star {
          position: absolute;
          top: 5px;
          right: 5px;
          background: rgba(0,0,0,0.55);
          border-radius: 50%;
          width: 20px;
          height: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 10px;
          color: #fde68a;
        }

        /* Bottom Nav */
        .hp-bottom-nav {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          height: 62px;
          background: #0f1722;
          border-top: 1px solid #1e293b;
          display: flex;
          justify-content: space-around;
          align-items: center;
          z-index: 100;
        }
        .hp-nav-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2px;
          color: #94a3b8;
          font-size: 10px;
          font-weight: 700;
          cursor: pointer;
          flex: 1;
        }
        .hp-nav-item.active { color: #facc15; }
        .hp-nav-icon { font-size: 19px; }
        .hp-nav-center {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          background: radial-gradient(circle, #10b981, #047857);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-top: -24px;
          border: 4px solid #0b0e14;
          color: #fff;
          font-weight: 900;
          font-size: 19px;
          box-shadow: 0 0 16px rgba(16,185,129,0.6);
        }

        /* Welcome Popup */
        .hp-popup-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.85);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 30000;
          padding: 20px;
        }
        .hp-popup-box {
          width: 100%;
          max-width: 340px;
          background: linear-gradient(145deg, #1a1206, #0a0702);
          border: 2px solid #facc15;
          border-radius: 20px;
          padding: 26px 20px;
          text-align: center;
          box-shadow: 0 0 35px rgba(250, 204, 21, 0.5);
          animation: hpPopUp 0.35s ease-out;
        }
        .hp-popup-title {
          color: #fde68a;
          font-size: 16px;
          font-weight: 800;
          line-height: 1.7;
          margin: 12px 0 20px;
        }
        .hp-popup-btn-row {
          display: flex;
          gap: 10px;
        }
        .hp-popup-btn-deposit {
          flex: 1;
          background: linear-gradient(135deg, #10b981, #059669);
          color: #fff;
          border: none;
          padding: 13px 8px;
          border-radius: 12px;
          font-size: 15px;
          font-weight: 800;
          cursor: pointer;
        }
        .hp-popup-btn-cancel {
          flex: 1;
          background: #475569;
          color: #fff;
          border: none;
          padding: 13px 8px;
          border-radius: 12px;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
        }

        @keyframes hpPopUp {
          0% { transform: scale(0.7); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>

      {/* TOP HEADER */}
      <div className="hp-topbar">
        <div className="hp-logo">
          <span className="hp-menu">☰</span>
          10 Spin
        </div>
        <div className="hp-right">
          <div className="hp-wallet">
            <span className="hp-wallet-dot"></span>
            ৳ {balance.toFixed(2)}
          </div>
          <button className="hp-login-pill" onClick={onLogout}>
            লগআউট
          </button>
        </div>
      </div>

      {/* BANNER */}
      <div className="hp-banner">
        <div className="hp-banner-text">
          <div className="hp-banner-title">10 Spin</div>
          <div className="hp-banner-sub">এখন মোবাইলেই</div>
        </div>
      </div>

      {/* NOTICE */}
      <div className="hp-notice">
        <span>🔔</span>
        <span className="hp-notice-text">
          টপ আপ করুন সাথে এক্সক্লুসিভ বোনাস পান 🎁
        </span>
      </div>

      {/* TABS */}
      <div className="hp-tabs">
        <div className="hp-tab active"><span className="hp-tab-icon">🏠</span>গেমস</div>
        <div className="hp-tab"><span className="hp-tab-icon">🎰</span>স্লট</div>
        <div className="hp-tab"><span className="hp-tab-icon">🏃</span>ক্র্যাশ</div>
        <div className="hp-tab"><span className="hp-tab-icon">🎲</span>লাইভ</div>
        <div className="hp-tab"><span className="hp-tab-icon">⚽</span>স্পোর্টস</div>
        <div className="hp-tab"><span className="hp-tab-icon">🎧</span>সাপোর্ট</div>
      </div>

      <div className="hp-section-title">
        <span>🔥</span> 10 Spin গেমস
      </div>

      {/* GAMES */}
      <div className="hp-grid">
        <div className="hp-game">
          <span className="hp-star">★</span>
          <div className="hp-game-img" style={{ background: "linear-gradient(135deg,#16a34a,#facc15)" }}>👑</div>
          <div className="hp-game-info">
            <div className="hp-game-name">সুপার এইস</div>
            <div className="hp-game-spin">10 Spin</div>
          </div>
        </div>

        <div className="hp-game">
          <span className="hp-star">★</span>
          <div className="hp-game-img" style={{ background: "linear-gradient(135deg,#111827,#ef4444)" }}>✈️</div>
          <div className="hp-game-info" style={{ background: "linear-gradient(180deg,#16a34a,#14532d)" }}>
            <div className="hp-game-name">এভিয়েটর</div>
            <div className="hp-game-spin">10 Spin</div>
          </div>
        </div>

        <div className="hp-game">
          <div className="hp-game-img" style={{ background: "linear-gradient(135deg,#f59e0b,#b45309)" }}>🦁</div>
          <div className="hp-game-info" style={{ background: "linear-gradient(180deg,#f97316,#9a3412)" }}>
            <div className="hp-game-name">ফরচুন জেমস</div>
            <div className="hp-game-spin">10 Spin</div>
          </div>
        </div>

        <div className="hp-game">
          <div className="hp-game-img" style={{ background: "linear-gradient(135deg,#1d4ed8,#dc2626)" }}>🥊</div>
          <div className="hp-game-info">
            <div className="hp-game-name">বক্সিং কিং</div>
            <div className="hp-game-spin">10 Spin</div>
          </div>
        </div>

        <div className="hp-game">
          <div className="hp-game-img" style={{ background: "linear-gradient(135deg,#16a34a,#065f46)" }}>💵</div>
          <div className="hp-game-info" style={{ background: "linear-gradient(180deg,#16a34a,#14532d)" }}>
            <div className="hp-game-name">মানি কামিং</div>
            <div className="hp-game-spin">10 Spin</div>
          </div>
        </div>

        <div className="hp-game">
          <div className="hp-game-img" style={{ background: "linear-gradient(135deg,#f59e0b,#78350f)" }}>🤠</div>
          <div className="hp-game-info" style={{ background: "linear-gradient(180deg,#2563eb,#1e3a8a)" }}>
            <div className="hp-game-name">কাউবয় উইন</div>
            <div className="hp-game-spin">10 Spin</div>
          </div>
        </div>

        <div className="hp-game">
          <span className="hp-tag hp-tag-hot">HOT</span>
          <div className="hp-game-img" style={{ background: "linear-gradient(135deg,#7c3aed,#f59e0b)" }}>🐯</div>
          <div className="hp-game-info" style={{ background: "linear-gradient(180deg,#7c3aed,#4c1d95)" }}>
            <div className="hp-game-name">টাইগার ফরচুন</div>
            <div className="hp-game-spin">10 Spin</div>
          </div>
        </div>

        <div className="hp-game">
          <div className="hp-game-img" style={{ background: "linear-gradient(135deg,#15803d,#b91c1c)" }}>🎡</div>
          <div className="hp-game-info" style={{ background: "linear-gradient(180deg,#16a34a,#14532d)" }}>
            <div className="hp-game-name">Crazy Time A</div>
            <div className="hp-game-spin">10 Spin</div>
          </div>
        </div>

        <div className="hp-game">
          <span className="hp-tag hp-tag-new">NEW</span>
          <div className="hp-game-img" style={{ background: "linear-gradient(135deg,#16a34a,#facc15)" }}>👑</div>
          <div className="hp-game-info" style={{ background: "linear-gradient(180deg,#a855f7,#581c87)" }}>
            <div className="hp-game-name">Super Ace</div>
            <div className="hp-game-spin">10 Spin</div>
          </div>
        </div>
      </div>

      {/* BOTTOM NAV */}
      <div className="hp-bottom-nav">
        <div className="hp-nav-item active"><span className="hp-nav-icon">🏠</span>হোম</div>
        <div className="hp-nav-item"><span className="hp-nav-icon">🎁</span>প্রমোশন</div>
        <div className="hp-nav-center">৳</div>
        <div className="hp-nav-item"><span className="hp-nav-icon">🏆</span>পুরস্কার</div>
        <div className="hp-nav-item"><span className="hp-nav-icon">👤</span>সাপোর্ট</div>
      </div>

      {/* WELCOME POPUP */}
      {showWelcomePopup && (
        <div className="hp-popup-overlay">
          <div className="hp-popup-box">
            <div style={{ fontSize: 44 }}>🎉</div>
            <div className="hp-popup-title">
              প্রিয় গ্রাহক আপনি মোট ৳ {balance.toFixed(2)} টাকা জিতেছেন। পুরস্কারের টাকা দিয়ে বেটিং করতে আপনাকে সর্বনিম্ন ৩০০ টাকা ডিপোজিট করতে হবে।
            </div>
            <div className="hp-popup-btn-row">
              <button className="hp-popup-btn-deposit">ডিপোজিট</button>
              <button
                className="hp-popup-btn-cancel"
                onClick={() => setShowWelcomePopup(false)}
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

export default HomePage;
