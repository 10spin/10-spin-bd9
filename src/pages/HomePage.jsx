import { useState, useEffect } from "react";
import DepositPage from "./DepositPage";
import ReferralPage from "./ReferralPage";
import WithdrawPage from "./WithdrawPage";
import GamePlay from "../components/GamePlay";
import { supabase } from "../supabaseClient";

const GAMES_DATA = [
  {
    id: "hot",
    title: "🔥 গরম",
    games: [
      { name: "ম্যাজিক এস ওয়াইল্ড লক", provider: "JDB", color: "linear-gradient(135deg,#16a34a,#facc15)", icon: "🎩", tag: "2600X" },
      { name: "মেগা হুইল", provider: "PP", color: "linear-gradient(135deg,#7c3aed,#ec4899)", icon: "🎡" },
      { name: "সুপার এইস II", provider: "Jili", color: "linear-gradient(135deg,#ef4444,#f97316)", icon: "👑" },
      { name: "ক্লোভার কয়েন 3x3", provider: "Jili", color: "linear-gradient(135deg,#16a34a,#f59e0b)", icon: "🪙" },
      { name: "ফরচুন জেমস ২", provider: "Jili", color: "linear-gradient(135deg,#8b5cf6,#f59e0b)", icon: "🦁" },
      { name: "আজটেক ধন", provider: "Pocket Games", color: "linear-gradient(135deg,#06b6d4,#3b82f6)", icon: "🏹" },
      { name: "মাইনস", provider: "Jili", color: "linear-gradient(135deg,#2563eb,#16a34a)", icon: "💣" },
      { name: "পিনাটা জয়", provider: "Pocket Games", color: "linear-gradient(135deg,#ec4899,#f59e0b)", icon: "🪅" },
      { name: "সুগার ব্যাং ব্যাং", provider: "FA CHAI", color: "linear-gradient(135deg,#f59e0b,#a855f7)", icon: "🐷" },
      { name: "মাস্টার টাইগার", provider: "Jili", color: "linear-gradient(135deg,#f97316,#16a34a)", icon: "🐯" },
      { name: "পোকার কিং", provider: "Jili", color: "linear-gradient(135deg,#db2777,#7c3aed)", icon: "🃏" },
      { name: "গেম লবি", provider: "9wickets", color: "linear-gradient(135deg,#f59e0b,#ec4899)", icon: "🏏" },
    ],
  },
  {
    id: "slot",
    title: "🎰 স্লট",
    games: [
      { name: "গোল্ডেন গডেস", provider: "JILI", color: "linear-gradient(135deg,#b45309,#facc15)", icon: "👸" },
      { name: "গ্রীন হিরো", provider: "SPRIBE", color: "linear-gradient(135deg,#15803d,#84cc16)", icon: "🦸" },
      { name: "ফ্রুটParty", provider: "PG SOFT", color: "linear-gradient(135deg,#be185d,#f472b6)", icon: "🍹" },
      { name: "জিন", provider: "FA CHAI", color: "linear-gradient(135deg,#1d4ed8,#60a5fa)", icon: "🧞" },
      { name: "ম্যাজিক হ্যাট", provider: "SMARTSOFT", color: "linear-gradient(135deg,#0e7490,#22d3ee)", icon: "🎩" },
      { name: "বাবল গার্ল", provider: "YES BINGO", color: "linear-gradient(135deg,#9333ea,#f472b6)", icon: "🫧" },
      { name: "বক্সিং কিং", provider: "JDB", color: "linear-gradient(135deg,#991b1b,#f97316)", icon: "🥊" },
      { name: "শার্লক", provider: "BIG TIME", color: "linear-gradient(135deg,#7c2d12,#d97706)", icon: "🔍" },
      { name: "নিনজা", provider: "NAGA", color: "linear-gradient(135deg,#b45309,#dc2626)", icon: "🥷" },
    ],
  },
  {
    id: "fishing",
    title: "🐟 ফিশিং",
    games: [
      { name: "ড্রাগন ফিশ", provider: "JILI", color: "linear-gradient(135deg,#0284c7,#38bdf8)", icon: "🐲" },
      { name: "বিগ মাউথ", provider: "JDB", color: "linear-gradient(135deg,#0e7490,#ec4899)", icon: "🐠" },
      { name: "লাকি ফিশারম্যান", provider: "Microgaming", color: "linear-gradient(135deg,#15803d,#facc15)", icon: "🎣" },
      { name: "গোল্ডেন ফিশ", provider: "FA CHAI", color: "linear-gradient(135deg,#b45309,#facc15)", icon: "🐡" },
      { name: "ড্রাগন বোট", provider: "Spadegaming", color: "linear-gradient(135deg,#1d4ed8,#06b6d4)", icon: "⛵" },
      { name: "অক্টোপাস", provider: "BT GAMING", color: "linear-gradient(135deg,#dc2626,#f59e0b)", icon: "🐙" },
      { name: "সি কিং", provider: "KA Gaming", color: "linear-gradient(135deg,#1e40af,#38bdf8)", icon: "🔱" },
      { name: "গোল্ডেন কার্প", provider: "FunTa Gaming", color: "linear-gradient(135deg,#ca8a04,#fde047)", icon: "🐟" },
      { name: "শার্ক", provider: "ASKME", color: "linear-gradient(135deg,#0f766e,#ef4444)", icon: "🦈" },
    ],
  },
  {
    id: "live",
    title: "🎥 লাইভ",
    games: [
      { name: "Evolution লাইভ", provider: "Evolution", color: "linear-gradient(135deg,#4c1d95,#a855f7)", icon: "👩" },
      { name: "Pragmatic লাইভ", provider: "Pragmatic", color: "linear-gradient(135deg,#1e3a8a,#3b82f6)", icon: "💃" },
      { name: "Playtech লাইভ", provider: "Playtech", color: "linear-gradient(135deg,#475569,#94a3b8)", icon: "👱‍♀️" },
      { name: "AE Sexy", provider: "AE", color: "linear-gradient(135deg,#7f1d1d,#f97316)", icon: "💋" },
      { name: "Ezugi", provider: "Ezugi", color: "linear-gradient(135deg,#581c87,#c084fc)", icon: "🎥" },
      { name: "SA Gaming", provider: "SA", color: "linear-gradient(135deg,#312e81,#818cf8)", icon: "🎙️" },
      { name: "Microgaming লাইভ", provider: "Microgaming", color: "linear-gradient(135deg,#0c4a6e,#38bdf8)", icon: "🃏" },
      { name: "Gameplay", provider: "Gameplay", color: "linear-gradient(135deg,#14532d,#22c55e)", icon: "🎲" },
      { name: "SA Live", provider: "SA Gaming", color: "linear-gradient(135deg,#831843,#f472b6)", icon: "👑" },
    ],
  },
  {
    id: "sports",
    title: "⚽ স্পোর্টস",
    games: [
      { name: "9Wickets", provider: "9Wickets", color: "linear-gradient(135deg,#1d4ed8,#38bdf8)", icon: "🏏" },
      { name: "Lucky Sports", provider: "Lucky", color: "linear-gradient(135deg,#ea580c,#1d4ed8)", icon: "🏏" },
      { name: "BTi Sports", provider: "BTi", color: "linear-gradient(135deg,#0369a1,#60a5fa)", icon: "⚽" },
      { name: "Poly Sports", provider: "Poly", color: "linear-gradient(135deg,#dc2626,#3b82f6)", icon: "🏈" },
      { name: "হর্স রেসিং", provider: "Racing", color: "linear-gradient(135deg,#78350f,#d97706)", icon: "🐎" },
      { name: "FB Sports", provider: "FB", color: "linear-gradient(135deg,#111827,#374151)", icon: "⚽" },
      { name: "SABA Sports", provider: "SABA", color: "linear-gradient(135deg,#0284c7,#7dd3fc)", icon: "⚽" },
    ],
  },
  {
    id: "esports",
    title: "⚔️ ই-স্পোর্টস",
    games: [
      { name: "IA E-SPORTS", provider: "IA", color: "linear-gradient(135deg,#1e293b,#94a3b8)", icon: "👑" },
      { name: "TFGAMING", provider: "TF", color: "linear-gradient(135deg,#7f1d1d,#dc2626)", icon: "🥷" },
    ],
  },
  {
    id: "cockfight",
    title: "🐓 ককফাইট",
    games: [
      { name: "SV388 Cockfight", provider: "SV388", color: "linear-gradient(135deg,#7c2d12,#f59e0b)", icon: "🐓" },
    ],
  },
  {
    id: "poker",
    title: "🃏 পোকার",
    games: [
      { name: "পোকার গেম", provider: "Poker", color: "linear-gradient(135deg,#ec4899,#f59e0b)", icon: "🃏" },
    ],
  },
];

const CATEGORIES = [
  { id: "hot", label: "গরম", icon: "🔥" },
  { id: "slot", label: "স্লট", icon: "🎰" },
  { id: "fishing", label: "ফিশিং", icon: "🐟" },
  { id: "live", label: "লাইভ", icon: "🎥" },
  { id: "sports", label: "স্পোর্টস", icon: "⚽" },
  { id: "esports", label: "ই-স্পোর্টস", icon: "⚔️" },
  { id: "cockfight", label: "ককফাইট", icon: "🐓" },
  { id: "poker", label: "পোকার", icon: "🃏" },
];

const ACCOUNT_MENU = [
  { icon: "🏆", label: "আমার পুরস্কার", badge: "3" },
  { icon: "✳️", label: "বাজির ইতিহাস" },
  { icon: "📄", label: "লাভ এবং লস" },
  { icon: "📋", label: "জমা রেকর্ড" },
  { icon: "📥", label: "উত্তোলন রেকর্ড" },
  { icon: "🕒", label: "লেনদেনের ইতিহাস" },
  { icon: "👤", label: "আমার অ্যাকাউন্ট" },
  { icon: "🛡️", label: "সুরক্ষা কেন্দ্র" },
  { icon: "👥", label: "বন্ধুদের আমন্ত্রণ জানান" },
  { icon: "🎁", label: "মিশন", badge: "1" },
  { icon: "✉️", label: "মেইল", badge: "9" },
  { icon: "💬", label: "পরামর্শ" },
  { icon: "🎧", label: "কাস্টমার সার্ভিস" },
  { icon: "➡️", label: "লগআউট" },
];

const REFERRAL_BASE_URL = "https://10-spin-bd9.vercel.app";

function HomePage({ user, onLogout, showWelcomeOnLoad }) {
  const [activeTab, setActiveTab] = useState("hot");
  const [showWelcomePopup, setShowWelcomePopup] = useState(false);
  const [gamePopup, setGamePopup] = useState(null);
  const [referralLockPopup, setReferralLockPopup] = useState(false);
  const [showAccountPage, setShowAccountPage] = useState(false);
  const [showDepositPage, setShowDepositPage] = useState(false);
  const [showReferralPage, setShowReferralPage] = useState(false);
  const [showWithdrawPage, setShowWithdrawPage] = useState(false);
  const [activeGame, setActiveGame] = useState(null);

  const [notifications, setNotifications] = useState([]);
  const [activeNotif, setActiveNotif] = useState(null);
  const [balance, setBalance] = useState(Number(user?.balance ?? 0));
  const [hasDeposited, setHasDeposited] = useState(!!user?.has_deposited);
  const [referralUnlocked, setReferralUnlocked] = useState(
    !!user?.referral_unlocked
  );
  const [copySuccess, setCopySuccess] = useState(false);

  const username = user?.username || "user";
  const referralLink = `${REFERRAL_BASE_URL}/?ref=${username}`;

  useEffect(() => {
    if (showWelcomeOnLoad && !user?.has_deposited) {
      setShowWelcomePopup(true);
    }
  }, [showWelcomeOnLoad, user?.has_deposited]);

  // ====== REAL-TIME USER DATA & NOTIFICATIONS ======
  useEffect(() => {
    if (!username || username === "user") return;

    const checkData = async () => {
      const { data: userData } = await supabase
        .from("users")
        .select("balance, has_deposited, referral_unlocked")
        .eq("username", username)
        .maybeSingle();

      if (userData) {
        setBalance(Number(userData.balance ?? 0));
        setHasDeposited(!!userData.has_deposited);
        setReferralUnlocked(!!userData.referral_unlocked);
      }

      const { data: notifs } = await supabase
        .from("notifications")
        .select("*")
        .eq("username", username)
        .eq("is_read", false)
        .order("created_at", { ascending: false });

      if (notifs && notifs.length > 0) {
        setNotifications(notifs);
        setActiveNotif(notifs[0]);
        await supabase
          .from("notifications")
          .update({ is_read: true })
          .eq("username", username)
          .eq("is_read", false);
      }
    };

    checkData();
    const interval = setInterval(checkData, 4000);
    return () => clearInterval(interval);
  }, [username]);

  const scrollToCategory = (catId) => {
    setActiveTab(catId);
    const el = document.getElementById(`section-${catId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // ====== গেমে ক্লিক (দুই স্তরের লক + গেম ওপেন) ======
  const handleGameClick = (game) => {
    if (!hasDeposited) {
      setGamePopup(game.name);
      return;
    }
    if (!referralUnlocked) {
      setReferralLockPopup(true);
      return;
    }
    setActiveGame(game);
  };

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(referralLink);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    }
  };

  const handleShare = async () => {
    const shareText = `🎰 10 Spin এ যোগ দিন! ফ্রি স্পিন ও বোনাস জিতুন!\nআমার রেফারেল লিংক: ${referralLink}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: "10 Spin",
          text: shareText,
          url: referralLink,
        });
      } catch (err) {}
    } else {
      handleCopyLink();
    }
  };

  const handleMenuClick = (label) => {
    if (label === "লগআউট") {
      onLogout();
    } else if (label === "জমা রেকর্ড") {
      setShowDepositPage(true);
    } else if (label === "বন্ধুদের আমন্ত্রণ জানান") {
      setShowReferralPage(true);
    } else if (label === "উত্তোলন রেকর্ড") {
      setShowWithdrawPage(true);
    }
  };

  // ============ GAMEPLAY ============
  if (activeGame) {
    return (
      <GamePlay
        game={activeGame}
        user={{ ...user, balance }}
        onClose={() => setActiveGame(null)}
        onBalanceUpdate={(newBalance) => setBalance(newBalance)}
      />
    );
  }

  // ============ WITHDRAW PAGE ============
  if (showWithdrawPage) {
    return (
      <WithdrawPage
        user={{ ...user, balance, referral_unlocked: referralUnlocked }}
        onBack={() => setShowWithdrawPage(false)}
      />
    );
  }

  // ============ REFERRAL PAGE ============
  if (showReferralPage) {
    return (
      <ReferralPage
        user={{ ...user, balance }}
        onBack={() => setShowReferralPage(false)}
      />
    );
  }

  // ============ DEPOSIT PAGE ============
  if (showDepositPage) {
    return (
      <DepositPage
        user={{ ...user, balance, has_deposited: hasDeposited }}
        onBack={() => setShowDepositPage(false)}
      />
    );
  }

  // ============ ACCOUNT PAGE ============
  if (showAccountPage) {
    return (
      <div className="acc-root">
        <style>{`
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { background-color: #f1f5f9; color: #0f172a; font-family: "Segoe UI", Roboto, sans-serif; }
          .acc-root { min-height: 100vh; background: #f1f5f9; padding-bottom: 30px; }

          .acc-topbar { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; background: linear-gradient(135deg, #292524, #0c0a09); color: #fff; }
          .acc-back { font-size: 24px; cursor: pointer; color: #fff; background: none; border: none; }
          .acc-title { font-size: 17px; font-weight: 800; }
          .acc-topbar-spacer { width: 24px; }

          .acc-gold-card { margin: -10px 14px 0; border-radius: 20px; background: linear-gradient(135deg, #fde68a 0%, #f5d06f 45%, #d4a017 100%); padding: 18px 16px 16px; position: relative; overflow: hidden; box-shadow: 0 8px 22px rgba(212, 160, 23, 0.45); color: #3b2f0b; }
          .acc-gold-card::after { content: "⭐"; position: absolute; right: -6px; top: 36px; font-size: 110px; opacity: 0.35; color: #facc15; }
          .acc-signin-tag { position: absolute; top: 0; right: 0; background: linear-gradient(135deg, #dc2626, #991b1b); color: #fff; font-size: 12px; font-weight: 800; padding: 5px 12px; border-bottom-left-radius: 12px; display: flex; align-items: center; gap: 4px; }
          .acc-profile-row { display: flex; align-items: center; gap: 14px; position: relative; z-index: 2; }
          .acc-avatar { width: 78px; height: 78px; border-radius: 50%; border: 3px solid #fff; background: linear-gradient(135deg, #fbcfe8, #e9d5ff); display: flex; align-items: center; justify-content: center; font-size: 36px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); }
          .acc-info-col { flex: 1; }
          .acc-vip-badge { display: inline-flex; align-items: center; gap: 4px; background: linear-gradient(135deg, #475569, #1e293b); color: #fde68a; font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 14px; margin-bottom: 6px; }
          .acc-username-row { display: flex; align-items: center; gap: 6px; font-size: 19px; font-weight: 900; color: #1c1917; }
          .acc-copy-icon { font-size: 14px; opacity: 0.7; }
          .acc-join-date { font-size: 11px; font-weight: 700; color: #57534e; margin-top: 4px; }
          .acc-balance-row { margin-top: 14px; display: flex; align-items: center; justify-content: space-between; position: relative; z-index: 2; }
          .acc-balance { font-size: 26px; font-weight: 900; color: #1c1917; }
          .acc-refresh { font-size: 18px; color: #78716c; }
          .acc-btn-row { display: flex; gap: 8px; margin-top: 14px; position: relative; z-index: 2; }
          .acc-gold-btn { flex: 1; background: linear-gradient(180deg, #fff7e0, #fde68a); border: 1px solid #d4a017; color: #422006; font-size: 12px; font-weight: 800; padding: 9px 4px; border-radius: 18px; cursor: pointer; }
          .acc-center-label { display: inline-block; margin: 18px 14px 10px; padding: 4px 14px; background: linear-gradient(135deg, #e5e7eb, #cbd5e1); border-radius: 14px; font-size: 12px; font-weight: 800; color: #334155; }
          .acc-menu-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px 6px; padding: 6px 10px 20px; background: #fff; margin: 0 10px; border-radius: 16px; box-shadow: 0 4px 14px rgba(0,0,0,0.05); }
          .acc-menu-item { display: flex; flex-direction: column; align-items: center; gap: 6px; position: relative; cursor: pointer; padding: 4px 2px; }
          .acc-menu-icon-wrap { width: 52px; height: 52px; border-radius: 50%; background: linear-gradient(145deg, #fef3c7, #fde68a); display: flex; align-items: center; justify-content: center; font-size: 24px; box-shadow: 0 2px 8px rgba(212, 160, 23, 0.25); border: 1px solid #fcd34d; }
          .acc-menu-label { font-size: 11px; font-weight: 700; color: #334155; text-align: center; line-height: 1.3; }
          .acc-badge { position: absolute; top: -2px; right: 8px; min-width: 18px; height: 18px; border-radius: 50%; background: #ef4444; color: #fff; font-size: 10px; font-weight: 800; display: flex; align-items: center; justify-content: center; padding: 0 4px; }
        `}</style>

        <div className="acc-topbar">
          <button className="acc-back" onClick={() => setShowAccountPage(false)}>‹</button>
          <div className="acc-title">আমার অ্যাকাউন্ট</div>
          <div className="acc-topbar-spacer"></div>
        </div>

        <div className="acc-gold-card">
          <div className="acc-signin-tag">☑ সাইন ইন ›</div>

          <div className="acc-profile-row">
            <div className="acc-avatar">👩</div>
            <div className="acc-info-col">
              <div className="acc-vip-badge">🏅 VIP5</div>
              <div className="acc-username-row">
                {username}
                <span className="acc-copy-icon">📋</span>
              </div>
              <div className="acc-join-date">যোগদান করেছেন: 2026-04-05</div>
            </div>
          </div>

          <div className="acc-balance-row">
            <div className="acc-balance">৳ {balance.toFixed(2)}</div>
            <div className="acc-refresh">↻</div>
          </div>

          <div className="acc-btn-row">
            <button
              className="acc-gold-btn"
              onClick={() => {
                setShowAccountPage(false);
                setShowDepositPage(true);
              }}
            >
              জমা দিন
            </button>
            <button
              className="acc-gold-btn"
              onClick={() => {
                setShowAccountPage(false);
                setShowWithdrawPage(true);
              }}
            >
              উত্তোলন
            </button>
            <button className="acc-gold-btn">আমার কার্ড</button>
          </div>
        </div>

        <div className="acc-center-label">সদস্য সেন্টার</div>

        <div className="acc-menu-grid">
          {ACCOUNT_MENU.map((item, idx) => (
            <div
              key={idx}
              className="acc-menu-item"
              onClick={() => handleMenuClick(item.label)}
            >
              {item.badge && <span className="acc-badge">{item.badge}</span>}
              <div className="acc-menu-icon-wrap">{item.icon}</div>
              <div className="acc-menu-label">{item.label}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ============ HOME PAGE ============
  return (
    <div className="hp-root">
      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background-color: #0b0e14; color: #fff; font-family: "Segoe UI", Roboto, sans-serif; }
        .hp-root { min-height: 100vh; background-color: #0b0e14; padding-bottom: 75px; }

        .hp-topbar { display: flex; align-items: center; justify-content: space-between; padding: 10px 12px; background: linear-gradient(90deg, #0f1722, #111827); border-bottom: 1px solid #1e293b; position: sticky; top: 0; z-index: 50; }
        .hp-logo { display: flex; align-items: center; gap: 6px; font-size: 20px; font-weight: 900; color: #facc15; text-shadow: 0 0 10px rgba(250, 204, 21, 0.6); }
        .hp-menu { font-size: 22px; color: #cbd5e1; }
        .hp-right { display: flex; align-items: center; gap: 8px; }
        .hp-wallet { display: flex; align-items: center; gap: 5px; background: #111827; border: 1px solid #334155; border-radius: 20px; padding: 5px 10px; font-size: 13px; font-weight: 800; color: #facc15; }
        .hp-wallet-dot { width: 10px; height: 10px; border-radius: 50%; background: #22c55e; display: inline-block; }
        .hp-deposit-pill { background: transparent; color: #facc15; border: 1px solid #eab308; padding: 6px 12px; border-radius: 8px; font-size: 13px; font-weight: 700; cursor: pointer; }

        .hp-tabs { display: flex; gap: 8px; padding: 10px 10px; overflow-x: auto; scrollbar-width: none; background: #0f1722; border-bottom: 1px solid #1e293b; }
        .hp-tabs::-webkit-scrollbar { display: none; }
        .hp-tab { display: flex; flex-direction: column; align-items: center; gap: 3px; min-width: 58px; background: transparent; border: none; padding: 4px 6px; color: #94a3b8; font-size: 11px; font-weight: 700; cursor: pointer; position: relative; }
        .hp-tab.active { color: #facc15; }
        .hp-tab.active::after { content: ""; position: absolute; bottom: -4px; width: 36px; height: 3px; background: #facc15; border-radius: 2px; }
        .hp-tab-icon { font-size: 20px; }

        .hp-section { padding: 14px 10px 4px; }
        .hp-section-title { display: flex; align-items: center; gap: 6px; font-size: 17px; font-weight: 800; color: #ffffff; margin-bottom: 10px; }
        .hp-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }

        .hp-game { border-radius: 12px; overflow: hidden; position: relative; cursor: pointer; box-shadow: 0 4px 12px rgba(0,0,0,0.5); border: 1px solid #1e293b; transition: transform 0.15s ease; }
        .hp-game:active { transform: scale(0.97); }

        .hp-game-img { height: 105px; display: flex; align-items: center; justify-content: center; font-size: 38px; position: relative; }
        .hp-game-info { padding: 6px 4px; text-align: center; background: #111827; }
        .hp-game-name { font-size: 11px; font-weight: 800; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .hp-game-provider { font-size: 9px; color: #94a3b8; margin-top: 2px; }
        .hp-tag { position: absolute; top: 5px; right: 5px; font-size: 9px; font-weight: 900; padding: 2px 6px; border-radius: 6px; background: rgba(0,0,0,0.65); color: #facc15; border: 1px solid #facc15; }
        .hp-star { position: absolute; top: 5px; left: 5px; width: 20px; height: 20px; border-radius: 50%; background: rgba(0,0,0,0.55); display: flex; align-items: center; justify-content: center; font-size: 10px; color: #cbd5e1; }

        .hp-bottom-nav { position: fixed; bottom: 0; left: 0; right: 0; height: 64px; background: #0f1722; border-top: 1px solid #1e293b; display: flex; justify-content: space-around; align-items: center; z-index: 100; }
        .hp-nav-item { display: flex; flex-direction: column; align-items: center; gap: 2px; color: #94a3b8; font-size: 10px; font-weight: 700; cursor: pointer; flex: 1; }
        .hp-nav-item.active { color: #facc15; }
        .hp-nav-icon { font-size: 19px; }
        .hp-nav-center { width: 52px; height: 52px; border-radius: 50%; background: radial-gradient(circle, #10b981, #047857); display: flex; align-items: center; justify-content: center; margin-top: -24px; border: 4px solid #0b0e14; color: #fff; font-weight: 900; font-size: 20px; box-shadow: 0 0 16px rgba(16,185,129,0.6); }

        .hp-popup-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.85); display: flex; align-items: center; justify-content: center; z-index: 30000; padding: 20px; }
        .hp-popup-box { width: 100%; max-width: 340px; background: linear-gradient(145deg, #1a1206, #0a0702); border: 2px solid #facc15; border-radius: 20px; padding: 26px 20px; text-align: center; box-shadow: 0 0 35px rgba(250, 204, 21, 0.5); animation: hpPopUp 0.35s ease-out; }
        .hp-popup-title { color: #fde68a; font-size: 16px; font-weight: 800; line-height: 1.7; margin: 12px 0 20px; }
        .hp-popup-btn-row { display: flex; gap: 10px; }
        .hp-popup-btn-deposit { flex: 1; background: linear-gradient(135deg, #10b981, #059669); color: #fff; border: none; padding: 13px 8px; border-radius: 12px; font-size: 15px; font-weight: 800; cursor: pointer; }
        .hp-popup-btn-cancel { flex: 1; background: #475569; color: #fff; border: none; padding: 13px 8px; border-radius: 12px; font-size: 15px; font-weight: 700; cursor: pointer; }

        .game-popup-box { width: 100%; max-width: 350px; background: linear-gradient(145deg, #1e1b4b, #0f0a2e); border: 2px solid #a855f7; border-radius: 22px; padding: 28px 22px; text-align: center; box-shadow: 0 0 40px rgba(168, 85, 247, 0.55); animation: hpPopUp 0.35s ease-out; }
        .game-popup-game-name { color: #c4b5fd; font-size: 14px; font-weight: 700; margin-bottom: 10px; }
        .game-popup-big-text { color: #facc15; font-size: 19px; font-weight: 900; line-height: 1.6; margin-bottom: 20px; text-shadow: 0 0 14px rgba(250, 204, 21, 0.5); }

        .ref-box { width: 100%; max-width: 370px; background: linear-gradient(145deg, #1e1b4b, #0f0a2e); border: 2px solid #facc15; border-radius: 22px; padding: 24px 18px 20px; text-align: center; box-shadow: 0 0 45px rgba(250, 204, 21, 0.45); animation: hpPopUp 0.35s ease-out; }
        .ref-top-icon { font-size: 46px; margin-bottom: 8px; }
        .ref-headline { color: #facc15; font-size: 20px; font-weight: 900; line-height: 1.4; margin-bottom: 8px; text-shadow: 0 0 12px rgba(250, 204, 21, 0.6); }
        .ref-bonus-badge { display: inline-block; background: linear-gradient(135deg, #f59e0b, #dc2626); color: #fff; font-size: 18px; font-weight: 900; padding: 6px 18px; border-radius: 20px; margin-bottom: 12px; box-shadow: 0 4px 16px rgba(220, 38, 38, 0.5); }
        .ref-desc { color: #e2e8f0; font-size: 13px; font-weight: 700; line-height: 1.7; margin-bottom: 16px; }

        .ref-link-box { display: flex; align-items: center; gap: 6px; background: #0b1220; border: 1.5px solid #facc15; border-radius: 10px; padding: 10px 10px; margin-bottom: 12px; }
        .ref-link-input { flex: 1; background: transparent; border: none; color: #fde68a; font-size: 12px; font-weight: 700; outline: none; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .ref-copy-btn { background: linear-gradient(135deg, #10b981, #059669); color: #fff; border: none; padding: 7px 12px; border-radius: 8px; font-size: 12px; font-weight: 800; cursor: pointer; flex-shrink: 0; }

        .ref-share-row { display: flex; justify-content: center; gap: 10px; margin-bottom: 16px; }
        .ref-share-btn { width: 42px; height: 42px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 18px; color: #fff; border: none; cursor: pointer; text-decoration: none; box-shadow: 0 4px 12px rgba(0,0,0,0.45); }
        .ref-sh-fb { background: #1877f2; }
        .ref-sh-msg { background: linear-gradient(135deg, #0084ff, #a334fa); }
        .ref-sh-wa { background: #25d366; }
        .ref-sh-tg { background: #229ed9; }
        .ref-sh-imo { background: #1e88e5; }

        .ref-close-btn { width: 100%; background: #475569; color: #fff; border: none; padding: 12px; border-radius: 12px; font-size: 14px; font-weight: 800; cursor: pointer; }

        .notif-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.88); display: flex; align-items: center; justify-content: center; z-index: 40000; padding: 20px; }
        .notif-box { width: 100%; max-width: 350px; border-radius: 20px; padding: 26px 20px; text-align: center; animation: hpPopUp 0.35s ease-out; background: linear-gradient(145deg, #0f2e1e, #062116); border: 2px solid #10b981; box-shadow: 0 0 35px rgba(16, 185, 129, 0.5); }
        .notif-box.error { background: linear-gradient(145deg, #2e0f0f, #160606); border-color: #ef4444; box-shadow: 0 0 35px rgba(239, 68, 68, 0.5); }
        .notif-icon { font-size: 46px; margin-bottom: 10px; }
        .notif-title { font-size: 18px; font-weight: 900; margin-bottom: 10px; color: #10b981; }
        .notif-box.error .notif-title { color: #f87171; }
        .notif-msg { font-size: 14px; font-weight: 700; line-height: 1.7; color: #f1f5f9; margin-bottom: 20px; }
        .notif-btn { width: 100%; border: none; padding: 13px; border-radius: 12px; font-size: 15px; font-weight: 900; cursor: pointer; background: linear-gradient(135deg, #10b981, #059669); color: #fff; }
        .notif-box.error .notif-btn { background: linear-gradient(135deg, #ef4444, #b91c1c); }

        @keyframes hpPopUp { 0% { transform: scale(0.7); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
      `}</style>

      <div className="hp-topbar">
        <div className="hp-logo">
          <span className="hp-menu">☰</span>
          10 Spin
        </div>
        <div className="hp-right">
          <div className="hp-wallet">
            <span className="hp-wallet-dot"></span>
            {balance.toFixed(2)}
          </div>
          <button className="hp-deposit-pill" onClick={() => setShowDepositPage(true)}>
            ডিপোজিট
          </button>
        </div>
      </div>

      <div className="hp-tabs">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            className={`hp-tab ${activeTab === cat.id ? "active" : ""}`}
            onClick={() => scrollToCategory(cat.id)}
          >
            <span className="hp-tab-icon">{cat.icon}</span>
            {cat.label}
          </button>
        ))}
      </div>

      {GAMES_DATA.map((section) => (
        <div key={section.id} id={`section-${section.id}`} className="hp-section">
          <div className="hp-section-title">{section.title}</div>
          <div className="hp-grid">
            {section.games.map((game, idx) => (
              <div key={idx} className="hp-game" onClick={() => handleGameClick(game)}>
                <span className="hp-star">★</span>
                {game.tag && <span className="hp-tag">{game.tag}</span>}
                <div className="hp-game-img" style={{ background: game.color }}>
                  {game.icon}
                </div>
                <div className="hp-game-info">
                  <div className="hp-game-name">{game.name}</div>
                  <div className="hp-game-provider">{game.provider}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      <div className="hp-bottom-nav">
        <div className="hp-nav-item active"><span className="hp-nav-icon">🏠</span>হোম</div>
        <div className="hp-nav-item"><span className="hp-nav-icon">🎁</span>প্রমোশন</div>
        <div className="hp-nav-center" onClick={() => setShowDepositPage(true)}>৳</div>
        <div className="hp-nav-item"><span className="hp-nav-icon">🏆</span>পুরস্কার</div>
        <div className="hp-nav-item" onClick={() => setShowAccountPage(true)}>
          <span className="hp-nav-icon">👤</span>সদস্য
        </div>
      </div>

      {showWelcomePopup && (
        <div className="hp-popup-overlay">
          <div className="hp-popup-box">
            <div style={{ fontSize: 44 }}>🎉</div>
            <div className="hp-popup-title">
              প্রিয় গ্রাহক আপনি মোট ৳ {balance.toFixed(2)} টাকা জিতেছেন। পুরস্কারের টাকা দিয়ে বেটিং করতে আপনাকে সর্বনিম্ন ৩০০ টাকা ডিপোজিট করতে হবে।
            </div>
            <div className="hp-popup-btn-row">
              <button
                className="hp-popup-btn-deposit"
                onClick={() => {
                  setShowWelcomePopup(false);
                  setShowDepositPage(true);
                }}
              >
                ডিপোজিট
              </button>
              <button className="hp-popup-btn-cancel" onClick={() => setShowWelcomePopup(false)}>
                বাতিল
              </button>
            </div>
          </div>
        </div>
      )}

      {gamePopup && (
        <div className="hp-popup-overlay">
          <div className="game-popup-box">
            <div style={{ fontSize: 44 }}>🔒</div>
            <div className="game-popup-game-name">{gamePopup}</div>
            <div className="game-popup-big-text">
              পুরস্কারের টাকা দিয়ে গেম খেলতে আপনাকে সর্বনিম্ন ৩০০ টাকা ডিপোজিট করে গেম আনলক করতে হবে
            </div>
            <div className="hp-popup-btn-row">
              <button
                className="hp-popup-btn-deposit"
                onClick={() => {
                  setGamePopup(null);
                  setShowDepositPage(true);
                }}
              >
                ডিপোজিট
              </button>
              <button className="hp-popup-btn-cancel" onClick={() => setGamePopup(null)}>
                বাতিল
              </button>
            </div>
          </div>
        </div>
      )}

      {referralLockPopup && (
        <div className="hp-popup-overlay">
          <div className="ref-box">
            <div className="ref-top-icon">🎁</div>
            <div className="ref-headline">গেমে নয়, রেফারেন্সে জিতুন!</div>
            <div className="ref-bonus-badge">৳ ৫০০ পুরস্কার</div>
            <div className="ref-desc">
              ১ জন বন্ধুকে আমন্ত্রণ করুন আর জিতুন ৫০০ টাকা পুরস্কার! এবং সঙ্গে সঙ্গে উত্তোলন আনলক করুন। গেম প্রচার এবং আপনার লস রিকভারি করার জন্য আমরা দিচ্ছি এই স্পেশাল সুযোগ।
            </div>

            <div className="ref-link-box">
              <input
                className="ref-link-input"
                type="text"
                value={referralLink}
                readOnly
              />
              <button className="ref-copy-btn" onClick={handleCopyLink}>
                {copySuccess ? "✓ কপি হয়েছে" : "কপি করুন"}
              </button>
            </div>

            <div className="ref-share-row">
              <button
                className="ref-share-btn ref-sh-fb"
                onClick={() =>
                  window.open(
                    `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(referralLink)}`,
                    "_blank"
                  )
                }
              >
                f
              </button>
              <button
                className="ref-share-btn ref-sh-wa"
                onClick={() =>
                  window.open(
                    `https://wa.me/?text=${encodeURIComponent(
                      "10 Spin এ যোগ দিন! " + referralLink
                    )}`,
                    "_blank"
                  )
                }
              >
                ✆
              </button>
              <button
                className="ref-share-btn ref-sh-tg"
                onClick={() =>
                  window.open(
                    `https://t.me/share/url?url=${encodeURIComponent(referralLink)}`,
                    "_blank"
                  )
                }
              >
                ✈
              </button>
              <button
                className="ref-share-btn ref-sh-msg"
                onClick={handleShare}
              >
                💬
              </button>
            </div>

            <button
              className="ref-close-btn"
              onClick={() => setReferralLockPopup(false)}
            >
              বন্ধ করুন
            </button>
          </div>
        </div>
      )}

      {activeNotif && (
        <div className="notif-overlay">
          <div className={`notif-box ${activeNotif.type === "error" ? "error" : ""}`}>
            <div className="notif-icon">
              {activeNotif.type === "error" ? "⛔" : "🎉"}
            </div>
            <div className="notif-title">{activeNotif.title}</div>
            <div className="notif-msg">{activeNotif.message}</div>
            <button
              className="notif-btn"
              onClick={() => {
                const rest = notifications.filter((n) => n.id !== activeNotif.id);
                setNotifications(rest);
                setActiveNotif(rest.length > 0 ? rest[0] : null);
              }}
            >
              ঠিক আছে
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default HomePage;
