import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";

const REFERRAL_BASE_URL = "https://10-spin-bd9.vercel.app";

function ReferralPage({ user, onBack }) {
  const [activeTab, setActiveTab] = useState("summary");
  const [referrals, setReferrals] = useState([]);
  const [copySuccess, setCopySuccess] = useState(false);
  const [loading, setLoading] = useState(true);

  const username = user?.username || "user";
  const referralLink = `${REFERRAL_BASE_URL}/?ref=${username}`;

  useEffect(() => {
    const loadReferrals = async () => {
      setLoading(true);
      const { data } = await supabase
        .from("referrals")
        .select("*")
        .eq("referrer_username", username)
        .order("created_at", { ascending: false });
      if (data) setReferrals(data);
      setLoading(false);
    };
    loadReferrals();
  }, [username]);

  const handleCopy = () => {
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
      handleCopy();
    }
  };

  const shareTo = (platform) => {
    const url = encodeURIComponent(referralLink);
    const text = encodeURIComponent("10 Spin এ যোগ দিন! ফ্রি স্পিন ও বোনাস জিতুন!");
    if (platform === "facebook") {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, "_blank");
    } else if (platform === "x") {
      window.open(`https://twitter.com/intent/tweet?url=${url}&text=${text}`, "_blank");
    } else if (platform === "telegram") {
      window.open(`https://t.me/share/url?url=${url}&text=${text}`, "_blank");
    } else if (platform === "whatsapp") {
      window.open(`https://wa.me/?text=${text}%20${url}`, "_blank");
    } else if (platform === "line") {
      window.open(`https://social-plugins.line.me/lineit/share?url=${url}`, "_blank");
    } else if (platform === "threads") {
      window.open(`https://www.threads.net/intent/post?text=${text}%20${url}`, "_blank");
    }
  };

  // স্ট্যাট হিসাব
  const totalReferrals = referrals.length;
  const successfulReferrals = referrals.filter((r) => r.bonus_given).length;
  const totalBonus = successfulReferrals * 500;

  return (
    <div className="rf-root">
      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: #f1f5f9; color: #0f172a; font-family: "Segoe UI", Roboto, sans-serif; }
        .rf-root { min-height: 100vh; background: #f1f5f9; padding-bottom: 30px; }

        .rf-topbar { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; background: #111827; color: #fff; position: sticky; top: 0; z-index: 50; }
        .rf-back { font-size: 24px; cursor: pointer; color: #fff; background: none; border: none; }
        .rf-title { font-size: 16px; font-weight: 800; }
        .rf-spacer { width: 24px; }

        /* Tabs */
        .rf-tab-row { display: flex; background: #fff; border-bottom: 1px solid #e2e8f0; overflow-x: auto; scrollbar-width: none; }
        .rf-tab-row::-webkit-scrollbar { display: none; }
        .rf-tab-btn { padding: 14px 16px; background: none; border: none; font-size: 14px; font-weight: 700; color: #64748b; cursor: pointer; white-space: nowrap; position: relative; }
        .rf-tab-btn.active { color: #2563eb; }
        .rf-tab-btn.active::after { content: ""; position: absolute; bottom: 0; left: 12px; right: 12px; height: 3px; background: #2563eb; border-radius: 2px; }

        /* Stat Cards */
        .rf-stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding: 14px; }
        .rf-stat-card { border-radius: 14px; padding: 16px 10px; text-align: center; color: #fff; }
        .rf-stat-card.blue { background: linear-gradient(135deg, #38bdf8, #2563eb); }
        .rf-stat-card.purple { background: linear-gradient(135deg, #a78bfa, #7c3aed); }
        .rf-stat-card.violet { background: linear-gradient(135deg, #c084fc, #9333ea); }
        .rf-stat-card.cyan { background: linear-gradient(135deg, #22d3ee, #0891b2); }
        .rf-stat-label { font-size: 12px; font-weight: 700; opacity: 0.95; }
        .rf-stat-value { font-size: 24px; font-weight: 900; margin-top: 4px; }

        /* Share Section */
        .rf-share-section { margin: 0 14px; background: #fff; border-radius: 14px; padding: 14px; box-shadow: 0 4px 14px rgba(0,0,0,0.06); }
        .rf-share-title { font-size: 13px; font-weight: 800; color: #334155; margin-bottom: 10px; }
        .rf-qr-row { display: flex; gap: 10px; align-items: center; margin-bottom: 12px; }
        .rf-qr-box { width: 80px; height: 80px; border-radius: 8px; background: #f8fafc; border: 1px solid #e2e8f0; display: flex; align-items: center; justify-content: center; font-size: 38px; flex-shrink: 0; }
        .rf-link-wrap { flex: 1; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; display: flex; align-items: center; gap: 6px; }
        .rf-link-text { flex: 1; font-size: 11px; font-weight: 700; color: #334155; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .rf-copy-mini { width: 28px; height: 28px; border-radius: 50%; background: #4c1d95; color: #fff; border: none; font-size: 13px; cursor: pointer; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }

        .rf-social-row { display: flex; justify-content: space-between; gap: 6px; }
        .rf-social-btn { flex: 1; height: 38px; border-radius: 8px; border: none; color: #fff; font-size: 16px; font-weight: 900; cursor: pointer; display: flex; align-items: center; justify-content: center; }
        .rf-s-fb { background: #1877f2; }
        .rf-s-x { background: #000000; }
        .rf-s-tg { background: #229ed9; }
        .rf-s-wa { background: #25d366; }
        .rf-s-line { background: #06c755; }
        .rf-s-th { background: #000000; }

        /* Rewards */
        .rf-rewards-title { text-align: center; font-size: 19px; font-weight: 900; color: #1e1b4b; margin: 20px 14px 12px; }
        .rf-reward-card { margin: 0 14px 10px; background: #fff; border-radius: 14px; padding: 14px; display: flex; align-items: center; gap: 14px; box-shadow: 0 4px 14px rgba(0,0,0,0.06); }
        .rf-reward-icon { width: 64px; height: 64px; border-radius: 14px; background: linear-gradient(135deg, #fef3c7, #fde68a); display: flex; align-items: center; justify-content: center; font-size: 32px; flex-shrink: 0; }
        .rf-reward-info { flex: 1; }
        .rf-reward-name { font-size: 15px; font-weight: 900; color: #1e1b4b; }
        .rf-reward-amount { font-size: 20px; font-weight: 900; color: #3730a3; margin-top: 2px; }
        .rf-reward-claims { font-size: 11px; font-weight: 700; color: #64748b; margin-top: 2px; }

        /* Records */
        .rf-record-card { margin: 0 14px 10px; background: #fff; border-radius: 14px; padding: 12px 14px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); display: flex; justify-content: space-between; align-items: center; }
        .rf-record-left { display: flex; flex-direction: column; }
        .rf-record-name { font-size: 14px; font-weight: 800; color: #1e293b; }
        .rf-record-date { font-size: 11px; color: #64748b; margin-top: 2px; }
        .rf-record-status { font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 10px; }
        .rf-status-done { background: #064e3b; color: #a7f3d0; }
        .rf-status-pending { background: #78350f; color: #fde68a; }

        .rf-empty { text-align: center; padding: 40px 20px; color: #64748b; font-size: 14px; font-weight: 700; }

        .rf-cta-btn { display: block; margin: 20px 14px 0; width: calc(100% - 28px); padding: 15px; border-radius: 14px; border: none; background: linear-gradient(135deg, #7c3aed, #4c1d95); color: #fff; font-size: 16px; font-weight: 900; cursor: pointer; box-shadow: 0 6px 20px rgba(124, 58, 237, 0.4); }

        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
      `}</style>

      <div className="rf-topbar">
        <button className="rf-back" onClick={onBack}>‹</button>
        <div className="rf-title">বন্ধুদের আমন্ত্রণ জানান</div>
        <div className="rf-spacer"></div>
      </div>

      <div className="rf-tab-row">
        <button className={`rf-tab-btn ${activeTab === "summary" ? "active" : ""}`} onClick={() => setActiveTab("summary")}>সংক্ষিপ্ত বর্ণনা</button>
        <button className={`rf-tab-btn ${activeTab === "rewards" ? "active" : ""}`} onClick={() => setActiveTab("rewards")}>পুরস্কার</button>
        <button className={`rf-tab-btn ${activeTab === "income" ? "active" : ""}`} onClick={() => setActiveTab("income")}>আয়</button>
        <button className={`rf-tab-btn ${activeTab === "records" ? "active" : ""}`} onClick={() => setActiveTab("records")}>রেকর্ডস</button>
        <button className={`rf-tab-btn ${activeTab === "team" ? "active" : ""}`} onClick={() => setActiveTab("team")}>আমার দল</button>
      </div>

      {/* ===== SUMMARY TAB ===== */}
      {activeTab === "summary" && (
        <>
          <div className="rf-stats-grid">
            <div className="rf-stat-card blue">
              <div className="rf-stat-label">আজকের আয়</div>
              <div className="rf-stat-value">৳ 0.00</div>
            </div>
            <div className="rf-stat-card purple">
              <div className="rf-stat-label">গতকালের আয়</div>
              <div className="rf-stat-value">৳ 0.00</div>
            </div>
            <div className="rf-stat-card violet">
              <div className="rf-stat-label">সুচিপত্রধারী</div>
              <div className="rf-stat-value">{totalReferrals}</div>
            </div>
            <div className="rf-stat-card cyan">
              <div className="rf-stat-label">যোগ্য পরিচায়করা</div>
              <div className="rf-stat-value">{successfulReferrals}</div>
            </div>
          </div>

          <div className="rf-share-section">
            <div className="rf-share-title">আপনার বন্ধুদের সাথে ভাগ করুন</div>

            <div className="rf-qr-row">
              <div className="rf-qr-box">📱</div>
              <div className="rf-link-wrap">
                <span className="rf-link-text">{referralLink}</span>
                <button className="rf-copy-mini" onClick={handleCopy}>
                  {copySuccess ? "✓" : "📋"}
                </button>
              </div>
            </div>

            <div className="rf-social-row">
              <button className="rf-social-btn rf-s-fb" onClick={() => shareTo("facebook")}>f</button>
              <button className="rf-social-btn rf-s-x" onClick={() => shareTo("x")}>𝕏</button>
              <button className="rf-social-btn rf-s-tg" onClick={() => shareTo("telegram")}>✈</button>
              <button className="rf-social-btn rf-s-wa" onClick={() => shareTo("whatsapp")}>✆</button>
              <button className="rf-social-btn rf-s-line" onClick={() => shareTo("line")}>L</button>
              <button className="rf-social-btn rf-s-th" onClick={() => shareTo("threads")}>@</button>
            </div>
          </div>

          <div className="rf-rewards-title">প্রাপ্ত পুরস্কার</div>

          <div className="rf-reward-card">
            <div className="rf-reward-icon">⭐</div>
            <div className="rf-reward-info">
              <div className="rf-reward-name">আমন্ত্রণ পুরস্কার</div>
              <div className="rf-reward-amount">৳ {totalBonus.toFixed(2)}</div>
              <div className="rf-reward-claims">{successfulReferrals} দাবিত</div>
            </div>
          </div>

          <div className="rf-reward-card">
            <div className="rf-reward-icon">🏅</div>
            <div className="rf-reward-info">
              <div className="rf-reward-name">সাফল্য পুরস্কার</div>
              <div className="rf-reward-amount">৳ 0.00</div>
              <div className="rf-reward-claims">0 দাবিত</div>
            </div>
          </div>

          <div className="rf-reward-card">
            <div className="rf-reward-icon">💰</div>
            <div className="rf-reward-info">
              <div className="rf-reward-name">জমা ছাড়া</div>
              <div className="rf-reward-amount">৳ 0.00</div>
              <div className="rf-reward-claims">0 দাবিত</div>
            </div>
          </div>

          <div className="rf-reward-card">
            <div className="rf-reward-icon">⚽</div>
            <div className="rf-reward-info">
              <div className="rf-reward-name">বেটিং রিবেট</div>
              <div className="rf-reward-amount">৳ 0.00</div>
              <div className="rf-reward-claims">0 দাবিত</div>
            </div>
          </div>

          <button className="rf-cta-btn" onClick={handleShare}>
            🔗 এখনই শেয়ার করুন
          </button>
        </>
      )}

      {/* ===== REWARDS TAB ===== */}
      {activeTab === "rewards" && (
        <>
          <div className="rf-rewards-title">আপনার পুরস্কার</div>
          <div className="rf-reward-card">
            <div className="rf-reward-icon">🎁</div>
            <div className="rf-reward-info">
              <div className="rf-reward-name">প্রতি বন্ধু আমন্ত্রণে</div>
              <div className="rf-reward-amount">৳ 500.00</div>
              <div className="rf-reward-claims">বন্ধু ডিপোজিট করলে</div>
            </div>
          </div>
          <div className="rf-reward-card">
            <div className="rf-reward-icon">👥</div>
            <div className="rf-reward-info">
              <div className="rf-reward-name">আপনার মোট রেফারেল</div>
              <div className="rf-reward-amount">{totalReferrals} জন</div>
              <div className="rf-reward-claims">সফল: {successfulReferrals} জন</div>
            </div>
          </div>
        </>
      )}

      {/* ===== INCOME TAB ===== */}
      {activeTab === "income" && (
        <>
          <div className="rf-stats-grid">
            <div className="rf-stat-card blue">
              <div className="rf-stat-label">মোট আয়</div>
              <div className="rf-stat-value">৳ {totalBonus.toFixed(2)}</div>
            </div>
            <div className="rf-stat-card purple">
              <div className="rf-stat-label">আজকের আয়</div>
              <div className="rf-stat-value">৳ 0.00</div>
            </div>
          </div>
          <div className="rf-empty">আয়ের বিস্তারিত রেকর্ড শীঘ্রই আসছে...</div>
        </>
      )}

      {/* ===== RECORDS TAB ===== */}
      {activeTab === "records" && (
        <>
          {loading ? (
            <div className="rf-empty">লোড হচ্ছে...</div>
          ) : referrals.length === 0 ? (
            <div className="rf-empty">এখনো কোনো রেফারেল রেকর্ড নেই।</div>
          ) : (
            referrals.map((r, idx) => (
              <div key={r.id || idx} className="rf-record-card">
                <div className="rf-record-left">
                  <div className="rf-record-name">{r.referred_username}</div>
                  <div className="rf-record-date">
                    {r.created_at
                      ? new Date(r.created_at).toLocaleDateString("bn-BD")
                      : ""}
                  </div>
                </div>
                <span
                  className={`rf-record-status ${
                    r.bonus_given ? "rf-status-done" : "rf-status-pending"
                  }`}
                >
                  {r.bonus_given ? "৳ ৫০০ বোনাস" : "পেন্ডিং"}
                </span>
              </div>
            ))
          )}
        </>
      )}

      {/* ===== TEAM TAB ===== */}
      {activeTab === "team" && (
        <>
          {loading ? (
            <div className="rf-empty">লোড হচ্ছে...</div>
          ) : referrals.length === 0 ? (
            <div className="rf-empty">
              আপনার দলে এখনো কেউ নেই। রেফারেল লিংক শেয়ার করে বন্ধুদের যোগ করুন।
            </div>
          ) : (
            referrals.map((r, idx) => (
              <div key={r.id || idx} className="rf-record-card">
                <div className="rf-record-left">
                  <div className="rf-record-name">{r.referred_username}</div>
                  <div className="rf-record-date">
                    যোগদান:{" "}
                    {r.created_at
                      ? new Date(r.created_at).toLocaleDateString("bn-BD")
                      : ""}
                  </div>
                </div>
                <span
                  className={`rf-record-status ${
                    r.bonus_given ? "rf-status-done" : "rf-status-pending"
                  }`}
                >
                  {r.bonus_given ? "সক্রিয়" : "অপেক্ষমাণ"}
                </span>
              </div>
            ))
          )}
        </>
      )}
    </div>
  );
}

export default ReferralPage;
