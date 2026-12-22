import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";

function WithdrawPage({ user, onBack }) {
  const [view, setView] = useState("list"); // list | add | request
  const [wallets, setWallets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [balance, setBalance] = useState(Number(user?.balance ?? 0));
  const [referralUnlocked, setReferralUnlocked] = useState(
    !!user?.referral_unlocked
  );
  const [lockPopup, setLockPopup] = useState(false);

  // Add wallet form
  const [walletType, setWalletType] = useState("Rocket");
  const [accountNumber, setAccountNumber] = useState("");
  const [txPassword, setTxPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  // Withdraw request form
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [selectedWallet, setSelectedWallet] = useState(null);
  const [withdrawPassword, setWithdrawPassword] = useState("");
  const [withdrawError, setWithdrawError] = useState("");
  const [submittingWithdraw, setSubmittingWithdraw] = useState(false);

  const username = user?.username || "user";

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);

      const { data: walletData } = await supabase
        .from("wallets")
        .select("*")
        .eq("username", username)
        .order("created_at", { ascending: false });

      if (walletData) setWallets(walletData);

      const { data: userData } = await supabase
        .from("users")
        .select("balance, referral_unlocked")
        .eq("username", username)
        .maybeSingle();

      if (userData) {
        setBalance(Number(userData.balance ?? 0));
        setReferralUnlocked(!!userData.referral_unlocked);
      }

      setLoading(false);
    };
    loadData();
  }, [username]);

  const refreshBalance = async () => {
    const { data } = await supabase
      .from("users")
      .select("balance, referral_unlocked")
      .eq("username", username)
      .maybeSingle();

    if (data) {
      setBalance(Number(data.balance ?? 0));
      setReferralUnlocked(!!data.referral_unlocked);
    }
    alert("ব্যালেন্স রিফ্রেশ করা হয়েছে");
  };

  const maskNumber = (num) => {
    if (!num || num.length < 4) return num;
    return "*".repeat(num.length - 4) + num.slice(-4);
  };

  const formatDate = (iso) => {
    if (!iso) return "";
    const d = new Date(iso);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    const ss = String(d.getSeconds()).padStart(2, "0");
    return `${y}-${m}-${day} ${hh}:${mm}:${ss}`;
  };

  // ওয়ালেট সেভ
  const handleSaveWallet = async () => {
    setFormError("");

    if (!accountNumber.trim()) {
      setFormError("দয়া করে অ্যাকাউন্ট নম্বর পূরণ করুন।");
      return;
    }
    if (!txPassword || !confirmPassword) {
      setFormError("দয়া করে লেনদেন পাসওয়ার্ড সেট করুন।");
      return;
    }
    if (txPassword !== confirmPassword) {
      setFormError("পাসওয়ার্ড এবং নিশ্চিত পাসওয়ার্ড মিলছে না।");
      return;
    }
    if (wallets.length >= 5) {
      setFormError("সর্বোচ্চ ৫টি ওয়ালেট যোগ করা যাবে।");
      return;
    }

    setSaving(true);

    try {
      const { error } = await supabase.from("wallets").insert({
        username,
        wallet_type: walletType,
        account_number: accountNumber.trim(),
        tx_password: txPassword,
      });

      if (error) throw error;

      setAccountNumber("");
      setTxPassword("");
      setConfirmPassword("");
      setWalletType("Rocket");
      setView("list");

      const { data } = await supabase
        .from("wallets")
        .select("*")
        .eq("username", username)
        .order("created_at", { ascending: false });
      if (data) setWallets(data);
    } catch (err) {
      setFormError("সংরক্ষণ ব্যর্থ: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  // ====== উইথড্র রিকোয়েস্ট সাবমিট ======
  const handleWithdrawSubmit = async () => {
    setWithdrawError("");

    if (!withdrawAmount || Number(withdrawAmount) <= 0) {
      setWithdrawError("দয়া করে সঠিক পরিমাণ লিখুন।");
      return;
    }

    if (Number(withdrawAmount) < 500) {
      setWithdrawError("সর্বনিম্ন ৫০০ টাকা উত্তোলন করা যাবে।");
      return;
    }

    if (Number(withdrawAmount) > balance) {
      setWithdrawError("আপনার পর্যাপ্ত ব্যালেন্স নেই।");
      return;
    }

    if (!selectedWallet) {
      setWithdrawError("দয়া করে একটি ওয়ালেট নির্বাচন করুন।");
      return;
    }

    if (!withdrawPassword) {
      setWithdrawError("দয়া করে লেনদেন পাসওয়ার্ড দিন।");
      return;
    }

    if (withdrawPassword !== selectedWallet.tx_password) {
      setWithdrawError("লেনদেন পাসওয়ার্ড সঠিক নয়।");
      return;
    }

    if (!referralUnlocked) {
      setLockPopup(true);
      return;
    }

    setSubmittingWithdraw(true);

    try {
      const { error } = await supabase.from("withdrawals").insert({
        username,
        amount: Number(withdrawAmount),
        wallet_type: selectedWallet.wallet_type,
        account_number: selectedWallet.account_number,
        status: "pending",
      });

      if (error) throw error;

      await supabase.from("notifications").insert({
        username,
        title: "উত্তোলনের অনুরোধ গৃহীত",
        message: `আপনার ৳ ${Number(withdrawAmount).toFixed(2)} উত্তোলনের অনুরোধ গ্রহণ করা হয়েছে। যাচাইয়ের পর টাকা পাঠানো হবে।`,
        type: "success",
      });

      setSubmittingWithdraw(false);
      setWithdrawAmount("");
      setWithdrawPassword("");
      setSelectedWallet(null);
      setView("list");
      alert("আপনার উত্তোলনের অনুরোধ গ্রহণ করা হয়েছে।");
      onBack();
    } catch (err) {
      setWithdrawError("অনুরোধ ব্যর্থ: " + err.message);
      setSubmittingWithdraw(false);
    }
  };

  // ====== ADD WALLET PAGE (2nd Image) ======
  if (view === "add") {
    return (
      <div className="wd-root">
        <style>{`
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { background: #f1f5f9; color: #0f172a; font-family: "Segoe UI", Roboto, sans-serif; }
          .wd-root { min-height: 100vh; background: #f1f5f9; padding-bottom: 30px; }

          .wd-topbar { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; background: #111827; color: #fff; position: sticky; top: 0; z-index: 50; }
          .wd-back { font-size: 24px; cursor: pointer; color: #fff; background: none; border: none; }
          .wd-title { font-size: 16px; font-weight: 800; }
          .wd-spacer { width: 24px; }

          .wd-content { padding: 16px 14px; }
          .wd-label-group { font-size: 14px; font-weight: 800; color: #334155; margin-bottom: 10px; }

          .wd-group-icon { width: 76px; height: 52px; border-radius: 10px; border: 2px solid #e11d48; background: #fff5f7; display: flex; align-items: center; justify-content: center; margin-bottom: 14px; }
          .wd-group-icon-inner { width: 38px; height: 38px; border-radius: 50%; background: linear-gradient(135deg, #ec4899, #be185d); display: flex; align-items: center; justify-content: center; color: #fff; font-size: 16px; font-weight: 900; }

          .wd-card { background: #fff; border-radius: 14px; padding: 14px; box-shadow: 0 4px 14px rgba(0,0,0,0.06); border: 1px solid #e2e8f0; margin-bottom: 14px; }
          .wd-card-label { font-size: 13px; font-weight: 700; color: #475569; margin-bottom: 10px; }

          .wd-type-row { display: flex; gap: 8px; margin-bottom: 12px; }
          .wd-type-btn { flex: 1; padding: 12px 4px; border-radius: 10px; border: 1.5px solid #e2e8f0; background: #f8fafc; font-size: 14px; font-weight: 800; color: #0f172a; cursor: pointer; }
          .wd-type-btn.active { border-color: #e11d48; background: #fff5f7; color: #be123c; }

          .wd-input-wrap { display: flex; align-items: center; gap: 10px; background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px; margin-bottom: 10px; }
          .wd-input-icon { font-size: 16px; color: #64748b; }
          .wd-input { flex: 1; background: transparent; border: none; outline: none; font-size: 14px; font-weight: 700; color: #0f172a; min-width: 0; }
          .wd-input::placeholder { color: #94a3b8; font-weight: 500; }

          .wd-hint-box { background: #f1f5f9; border-radius: 10px; padding: 12px; font-size: 13px; font-weight: 700; color: #475569; text-align: center; margin-bottom: 14px; }

          .wd-red-warn { color: #dc2626; font-size: 14px; font-weight: 800; margin-bottom: 10px; }

          .wd-eye-btn { background: transparent; border: none; color: #64748b; font-size: 17px; cursor: pointer; }

          .wd-error { color: #dc2626; font-size: 13px; font-weight: 800; text-align: center; margin-bottom: 10px; }

          .wd-submit-btn { width: 100%; padding: 14px; border: none; border-radius: 12px; background: linear-gradient(135deg, #10b981, #059669); color: #fff; font-size: 16px; font-weight: 900; cursor: pointer; box-shadow: 0 4px 16px rgba(16,185,129,0.4); }
          .wd-submit-btn:disabled { opacity: 0.6; }
        `}</style>

        <div className="wd-topbar">
          <button className="wd-back" onClick={() => setView("list")}>‹</button>
          <div className="wd-title">ই-ওয়ালেট বাঁধুন</div>
          <div className="wd-spacer"></div>
        </div>

        <div className="wd-content">
          <div className="wd-label-group">ই-ওয়ালেট গ্রুপ নির্বাচন করুন</div>
          <div className="wd-group-icon">
            <div className="wd-group-icon-inner">EC</div>
          </div>

          <div className="wd-card">
            <div className="wd-card-label">ই-ওয়ালেট প্রকার</div>

            <div className="wd-type-row">
              {["Rocket", "Nagad", "BKash"].map((t) => (
                <button
                  key={t}
                  className={`wd-type-btn ${walletType === t ? "active" : ""}`}
                  onClick={() => setWalletType(t)}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="wd-input-wrap">
              <span className="wd-input-icon">📝</span>
              <input
                className="wd-input"
                type="text"
                placeholder="M*****"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
              />
            </div>

            <div className="wd-hint-box">
              ✳ অনুগ্রহ করে {walletType} অ্যাকাউন্ট নম্বর পূরণ করুন
            </div>
          </div>

          <div className="wd-red-warn">
            দয়া করে আপনার লেন-দেন পাসওয়ার্ড সেট করুন।
          </div>

          <div className="wd-input-wrap">
            <span className="wd-input-icon">🔒</span>
            <input
              className="wd-input"
              type={showPass ? "text" : "password"}
              placeholder="✳ লেনদেন পাসওয়ার্ড সেট করুন"
              value={txPassword}
              onChange={(e) => setTxPassword(e.target.value)}
            />
            <button className="wd-eye-btn" onClick={() => setShowPass(!showPass)}>
              {showPass ? "🙈" : "👁️"}
            </button>
          </div>

          <div className="wd-input-wrap">
            <span className="wd-input-icon">🔒</span>
            <input
              className="wd-input"
              type={showConfirmPass ? "text" : "password"}
              placeholder="✳ পাসওয়ার্ড নিশ্চিত করুন"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <button className="wd-eye-btn" onClick={() => setShowConfirmPass(!showConfirmPass)}>
              {showConfirmPass ? "🙈" : "👁️"}
            </button>
          </div>

          {formError && <div className="wd-error">{formError}</div>}

          <button
            className="wd-submit-btn"
            onClick={handleSaveWallet}
            disabled={saving}
          >
            {saving ? "সংরক্ষণ হচ্ছে..." : "জমা দিন"}
          </button>
        </div>
      </div>
    );
  }

  // ====== WITHDRAW REQUEST FORM PAGE ======
  if (view === "request") {
    return (
      <div className="wr-root">
        <style>{`
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { background: #f1f5f9; color: #0f172a; font-family: "Segoe UI", Roboto, sans-serif; }
          .wr-root { min-height: 100vh; background: #f1f5f9; padding-bottom: 30px; }

          .wr-topbar { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; background: #111827; color: #fff; position: sticky; top: 0; z-index: 50; }
          .wr-back { font-size: 24px; cursor: pointer; color: #fff; background: none; border: none; }
          .wr-title { font-size: 16px; font-weight: 800; }
          .wr-spacer { width: 24px; }

          .wr-content { padding: 16px 14px; }

          .wr-balance-card {
            background: linear-gradient(135deg, #7c3aed, #4c1d95);
            color: #fff; border-radius: 16px; padding: 16px;
            margin-bottom: 16px; text-align: center;
            box-shadow: 0 6px 20px rgba(124, 58, 237, 0.4);
          }
          .wr-balance-label { font-size: 12px; font-weight: 700; opacity: 0.9; }
          .wr-balance-value { font-size: 26px; font-weight: 900; margin-top: 4px; }

          .wr-group { margin-bottom: 14px; }
          .wr-label { font-size: 13px; font-weight: 800; color: #334155; margin-bottom: 6px; display: block; }

          .wr-input-wrap {
            display: flex; align-items: center; gap: 10px;
            background: #fff; border: 1.5px solid #cbd5e1;
            border-radius: 10px; padding: 12px;
          }
          .wr-input-wrap:focus-within { border-color: #7c3aed; }
          .wr-currency { font-size: 18px; font-weight: 900; color: #7c3aed; }
          .wr-input {
            flex: 1; background: transparent; border: none; outline: none;
            font-size: 16px; font-weight: 800; color: #0f172a;
          }
          .wr-input::placeholder { color: #94a3b8; font-weight: 500; }

          .wr-wallet-select {
            display: flex; flex-direction: column; gap: 8px;
          }
          .wr-wallet-option {
            display: flex; align-items: center; justify-content: space-between;
            background: #fff; border: 1.5px solid #cbd5e1;
            border-radius: 10px; padding: 12px;
            cursor: pointer;
          }
          .wr-wallet-option.active {
            border-color: #7c3aed; background: #f5f3ff;
          }
          .wr-wallet-option-left { display: flex; align-items: center; gap: 10px; }
          .wr-wallet-type { font-size: 14px; font-weight: 900; color: #0f172a; }
          .wr-wallet-num { font-size: 12px; font-weight: 700; color: #64748b; }
          .wr-wallet-check { font-size: 18px; color: #7c3aed; font-weight: 900; }

          .wr-error { color: #dc2626; font-size: 13px; font-weight: 800; text-align: center; margin-bottom: 10px; }

          .wr-submit-btn {
            width: 100%; padding: 14px; border: none; border-radius: 12px;
            background: linear-gradient(135deg, #7c3aed, #4c1d95);
            color: #fff; font-size: 16px; font-weight: 900; cursor: pointer;
            box-shadow: 0 4px 16px rgba(124, 58, 237, 0.4);
          }
          .wr-submit-btn:disabled { opacity: 0.6; }
        `}</style>

        <div className="wr-topbar">
          <button className="wr-back" onClick={() => setView("list")}>‹</button>
          <div className="wr-title">উত্তোলনের অনুরোধ</div>
          <div className="wr-spacer"></div>
        </div>

        <div className="wr-content">
          <div className="wr-balance-card">
            <div className="wr-balance-label">উপলব্ধ ব্যালেন্স</div>
            <div className="wr-balance-value">৳ {balance.toFixed(2)}</div>
          </div>

          <div className="wr-group">
            <label className="wr-label">কত টাকা উত্তোলন করতে চান? (সর্বনিম্ন ৫০০)</label>
            <div className="wr-input-wrap">
              <span className="wr-currency">৳</span>
              <input
                className="wr-input"
                type="number"
                placeholder="টাকার পরিমাণ"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
              />
            </div>
          </div>

          <div className="wr-group">
            <label className="wr-label">ওয়ালেট নির্বাচন করুন</label>
            <div className="wr-wallet-select">
              {wallets.map((w) => (
                <div
                  key={w.id}
                  className={`wr-wallet-option ${selectedWallet?.id === w.id ? "active" : ""}`}
                  onClick={() => setSelectedWallet(w)}
                >
                  <div className="wr-wallet-option-left">
                    <div>
                      <div className="wr-wallet-type">{w.wallet_type}</div>
                      <div className="wr-wallet-num">{maskNumber(w.account_number)}</div>
                    </div>
                  </div>
                  {selectedWallet?.id === w.id && (
                    <span className="wr-wallet-check">✓</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="wr-group">
            <label className="wr-label">লেনদেন পাসওয়ার্ড</label>
            <div className="wr-input-wrap">
              <span style={{ fontSize: 16 }}>🔒</span>
              <input
                className="wr-input"
                type="password"
                placeholder="লেনদেন পাসওয়ার্ড দিন"
                value={withdrawPassword}
                onChange={(e) => setWithdrawPassword(e.target.value)}
              />
            </div>
          </div>

          {withdrawError && <div className="wr-error">{withdrawError}</div>}

          <button
            className="wr-submit-btn"
            onClick={handleWithdrawSubmit}
            disabled={submittingWithdraw}
          >
            {submittingWithdraw ? "পাঠানো হচ্ছে..." : "উত্তোলনের অনুরোধ পাঠান"}
          </button>
        </div>
      </div>
    );
  }

  // ====== WITHDRAW LIST PAGE (1st & 3rd Image) ======
  return (
    <div className="wl-root">
      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: #f1f5f9; color: #0f172a; font-family: "Segoe UI", Roboto, sans-serif; }
        .wl-root { min-height: 100vh; background: #f1f5f9; padding-bottom: 100px; position: relative; }

        .wl-topbar { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; background: #111827; color: #fff; position: sticky; top: 0; z-index: 50; }
        .wl-back { font-size: 24px; cursor: pointer; color: #fff; background: none; border: none; }
        .wl-title { font-size: 17px; font-weight: 800; }
        .wl-history { font-size: 20px; cursor: pointer; }

        .wl-tab-row { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 12px 16px; background: #fff; border-bottom: 2px solid #e11d48; }
        .wl-tab-icon { width: 38px; height: 38px; border-radius: 50%; background: linear-gradient(135deg, #ec4899, #be185d); display: flex; align-items: center; justify-content: center; color: #fff; font-size: 14px; font-weight: 900; }
        .wl-tab-label { font-size: 17px; font-weight: 800; color: #be123c; }

        .wl-count-label { padding: 14px 16px 6px; font-size: 15px; font-weight: 700; color: #475569; }

        .wl-empty-wrap { padding: 30px 20px; text-align: center; }
        .wl-empty-illustration { width: 180px; height: 130px; margin: 0 auto 14px; border-radius: 14px; background: linear-gradient(135deg, #f1f5f9, #e2e8f0); display: flex; align-items: center; justify-content: center; font-size: 56px; color: #cbd5e1; box-shadow: inset 0 0 20px rgba(0,0,0,0.05); }
        .wl-empty-text { font-size: 16px; font-weight: 700; color: #94a3b8; }

        .wl-wallet-card { margin: 10px 16px; border-radius: 14px; background: linear-gradient(135deg, #6366f1, #06b6d4); color: #fff; padding: 16px; box-shadow: 0 8px 22px rgba(99, 102, 241, 0.45); position: relative; overflow: hidden; }
        .wl-wallet-card::after { content: ""; position: absolute; right: -20px; top: -20px; width: 120px; height: 120px; border-radius: 50%; background: rgba(255,255,255,0.12); }
        .wl-wallet-top { display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 900; margin-bottom: 12px; }
        .wl-wallet-top-icon { width: 34px; height: 34px; border-radius: 50%; background: #fff; color: #4338ca; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 900; }
        .wl-wallet-number { font-size: 20px; font-weight: 900; letter-spacing: 2px; margin-bottom: 8px; }
        .wl-wallet-date { font-size: 12px; font-weight: 700; opacity: 0.9; }

        .wl-info-section { padding: 14px 16px; border-top: 1px solid #e2e8f0; background: #fff; }
        .wl-info-line { font-size: 13px; font-weight: 700; color: #64748b; margin-bottom: 6px; line-height: 1.6; }
        .wl-info-line2 { font-size: 13px; font-weight: 700; color: #64748b; margin-top: 10px; }
        .wl-info-value { font-size: 14px; font-weight: 900; color: #0f172a; margin-top: 2px; }

        .wl-refresh-wrap { text-align: center; padding: 12px 0; }
        .wl-refresh-btn { display: inline-flex; align-items: center; gap: 6px; background: linear-gradient(135deg, #dbeafe, #bfdbfe); color: #1d4ed8; border: none; padding: 10px 18px; border-radius: 22px; font-size: 13px; font-weight: 800; cursor: pointer; }

        .wl-turnover-title { text-align: center; font-size: 15px; font-weight: 800; color: #334155; padding: 10px 16px 4px; }
        .wl-turnover-warn { text-align: center; font-size: 14px; font-weight: 800; color: #dc2626; padding: 4px 16px 12px; }

        .wl-turnover-table { margin: 0 16px; background: #fff; border-radius: 10px; overflow: hidden; border: 1px solid #e2e8f0; }
        .wl-turnover-head { display: flex; background: #e2e8f0; font-size: 13px; font-weight: 800; color: #334155; }
        .wl-turnover-head > div { flex: 1; padding: 10px; text-align: center; }
        .wl-turnover-row { display: flex; background: #fff; font-size: 13px; font-weight: 700; color: #475569; }
        .wl-turnover-row > div { flex: 1; padding: 12px 10px; text-align: center; border-top: 1px solid #e2e8f0; }
        .wl-turnover-row .red-val { color: #dc2626; font-weight: 900; }

        .wl-plus-btn { position: fixed; right: 18px; bottom: 170px; width: 56px; height: 56px; border-radius: 50%; background: #dc2626; color: #fff; font-size: 32px; font-weight: 700; border: none; cursor: pointer; box-shadow: 0 6px 18px rgba(220, 38, 38, 0.55); z-index: 90; display: flex; align-items: center; justify-content: center; }

        .wl-bottom-bar { position: fixed; bottom: 0; left: 0; right: 0; background: #f1f5f9; padding: 12px 16px 16px; z-index: 80; }
        .wl-ok-btn { width: 100%; padding: 14px; border-radius: 14px; border: none; background: linear-gradient(135deg, #ef4444, #b91c1c); color: #fff; font-size: 17px; font-weight: 900; cursor: pointer; box-shadow: 0 4px 18px rgba(220, 38, 38, 0.45); }

        .wl-lock-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.85); display: flex; align-items: center; justify-content: center; z-index: 30000; padding: 20px; }
        .wl-lock-box { width: 100%; max-width: 340px; background: linear-gradient(145deg, #1e1b4b, #0f0a2e); border: 2px solid #facc15; border-radius: 20px; padding: 26px 20px; text-align: center; box-shadow: 0 0 40px rgba(250, 204, 21, 0.45); }
        .wl-lock-icon { font-size: 46px; margin-bottom: 10px; }
        .wl-lock-title { color: #facc15; font-size: 18px; font-weight: 900; margin-bottom: 12px; }
        .wl-lock-text { color: #e2e8f0; font-size: 13px; font-weight: 700; line-height: 1.7; margin-bottom: 18px; }
        .wl-lock-btn { width: 100%; padding: 12px; border-radius: 10px; border: none; background: linear-gradient(135deg, #10b981, #059669); color: #fff; font-size: 15px; font-weight: 800; cursor: pointer; }
      `}</style>

      <div className="wl-topbar">
        <button className="wl-back" onClick={onBack}>‹</button>
        <div className="wl-title">উত্তোলন</div>
        <div className="wl-history">📋</div>
      </div>

      <div className="wl-tab-row">
        <div className="wl-tab-icon">EC</div>
        <div className="wl-tab-label">E wallet</div>
      </div>

      <div className="wl-count-label">
        আবদ্ধ E wallet ({wallets.length}/5)
      </div>

      {loading ? (
        <div className="wl-empty-wrap">
          <div className="wl-empty-text">লোড হচ্ছে...</div>
        </div>
      ) : wallets.length === 0 ? (
        <div className="wl-empty-wrap">
          <div className="wl-empty-illustration">💳</div>
          <div className="wl-empty-text">খালি ই-ওয়ালেট</div>
        </div>
      ) : (
        wallets.map((w) => (
          <div key={w.id} className="wl-wallet-card">
            <div className="wl-wallet-top">
              <div className="wl-wallet-top-icon">EC</div>
              {w.wallet_type}
            </div>
            <div className="wl-wallet-number">{maskNumber(w.account_number)}</div>
            <div className="wl-wallet-date">{formatDate(w.created_at)}</div>
          </div>
        ))
      )}

      <div className="wl-info-section">
        <div className="wl-info-line">উত্তোলন সময়: 24 ঘণ্টা</div>
        <div className="wl-info-line">
          অনুগ্রহ করে নম্বরটি যাচাই করুন এবং দ্রুত টাকা উত্তোলনের জন্য KYC/DKYC সম্পন্ন করুন।
        </div>
        <div className="wl-info-line2">
          দৈনিক উত্তোলন 100 (বার), অবশিষ্ট উত্তোলন 100 (বার)
        </div>
        <div className="wl-info-value">প্রধান ওয়ালেট: ৳ {balance.toFixed(2)}</div>
        <div className="wl-info-value">উপলব্ধ পরিমাণ: ৳ {balance.toFixed(2)}</div>

        <div className="wl-refresh-wrap">
          <button className="wl-refresh-btn" onClick={refreshBalance}>
            ↻ আপনার ব্যালেন্স রিফ্রেশ করুন
          </button>
        </div>

        <div className="wl-turnover-title">
          উত্তোলনের টার্নওভারের প্রয়োজনীয়তা
        </div>
        <div className="wl-turnover-warn">
          উত্তোলনের জন্য প্রয়োজনীয় টার্নওভার পূরণ করুন!
        </div>

        <div className="wl-turnover-table">
          <div className="wl-turnover-head">
            <div>খেলার ধরন</div>
            <div>বাকি টার্নওভার</div>
          </div>
          <div className="wl-turnover-row">
            <div>সাধারণ</div>
            <div className="red-val">0.08</div>
          </div>
        </div>
      </div>

      <button className="wl-plus-btn" onClick={() => setView("add")}>+</button>

      <div className="wl-bottom-bar">
        <button
          className="wl-ok-btn"
          onClick={() => {
            if (!referralUnlocked) {
              setLockPopup(true);
            } else if (wallets.length === 0) {
              alert("আগে একটি ওয়ালেট যোগ করুন!");
            } else {
              setView("request");
            }
          }}
        >
          ঠিক আছে
        </button>
      </div>

      {lockPopup && (
        <div className="wl-lock-overlay">
          <div className="wl-lock-box">
            <div className="wl-lock-icon">🔒</div>
            <div className="wl-lock-title">উত্তোলন এখনো আনলক হয়নি!</div>
            <div className="wl-lock-text">
              উত্তোলন আনলক করতে ১ জন বন্ধুকে আমন্ত্রণ জানান এবং তাকে ডিপোজিট করতে বলুন। বন্ধু ডিপোজিট করলেই আপনার উত্তোলন আনলক হবে এবং ৫০০ টাকা বোনাস পাবেন!
            </div>
            <button className="wl-lock-btn" onClick={() => setLockPopup(false)}>
              বুঝেছি
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default WithdrawPage;
