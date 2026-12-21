import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import SpinWheel from "../components/SpinWheel";
import HomePage from "./HomePage";

function LoginPage() {
  const [showPopup, setShowPopup] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const [resultPopup, setResultPopup] = useState(false);
  const [resultMessage, setResultMessage] = useState("");
  const [successPopup, setSuccessPopup] = useState(false);
  const [loading, setLoading] = useState(false);

  const [registeredUser, setRegisteredUser] = useState(null);
  const [showWheel, setShowWheel] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [showWelcomeOnLoad, setShowWelcomeOnLoad] = useState(false);
  const [statusPopup, setStatusPopup] = useState(null);

  // ====== রেফারেল ক্যাপচার (URL থেকে) ======
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("ref");
    if (ref && ref.trim()) {
      localStorage.setItem("10spin_referred_by", ref.trim());
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowPopup(true);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  // ====== DEVICE ID ======
  const getDeviceId = () => {
    let id = localStorage.getItem("10spin_device_id");
    if (!id) {
      id =
        "DEV-" +
        Math.random().toString(36).substring(2, 10).toUpperCase() +
        "-" +
        Date.now().toString(36).toUpperCase();
      localStorage.setItem("10spin_device_id", id);
    }
    return id;
  };

  // ====== IP ADDRESS ======
  const fetchIp = async () => {
    try {
      const res = await fetch("https://api.ipify.org?format=json");
      const data = await res.json();
      return data.ip || "";
    } catch (err) {
      return "";
    }
  };

  // ====== REAL-TIME STATUS CHECK ======
  useEffect(() => {
    if (!loggedInUser) return;

    const checkStatus = async () => {
      const { data } = await supabase
        .from("users")
        .select("account_status")
        .eq("username", loggedInUser.username)
        .maybeSingle();

      if (data && data.account_status && data.account_status !== "active") {
        const status = data.account_status;
        setLoggedInUser(null);
        setShowWelcomeOnLoad(false);
        setStatusPopup(status === "locked" ? "locked" : "suspended");
      }
    };

    const interval = setInterval(checkStatus, 5000);
    checkStatus();
    return () => clearInterval(interval);
  }, [loggedInUser]);

  // ================= REGISTER =================
  const handleRegister = async () => {
    if (loading) return;

    setResultPopup(false);
    setSuccessPopup(false);

    const cleanUsername = username.trim();
    const cleanPhone = phone.trim();

    if (!cleanUsername || !cleanPhone || !password || !confirmPassword) {
      setResultMessage("দয়া করে সব ঘর পূরণ করুন।");
      setResultPopup(true);
      return;
    }

    if (!/^01[0-9]{9}$/.test(cleanPhone)) {
      setResultMessage("সঠিক মোবাইল নাম্বার দিন (যেমন: 01XXXXXXXXX)।");
      setResultPopup(true);
      return;
    }

    if (password !== confirmPassword) {
      setResultMessage("পাসওয়ার্ড এবং কনফার্ম পাসওয়ার্ড মিলছে না।");
      setResultPopup(true);
      return;
    }

    if (password.length < 8) {
      setResultMessage("পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।");
      setResultPopup(true);
      return;
    }

    setLoading(true);

    try {
      const { data: existingUser, error: selectError } = await supabase
        .from("users")
        .select("username")
        .eq("username", cleanUsername)
        .maybeSingle();

      if (selectError) throw selectError;

      if (existingUser) {
        setResultMessage(
          "এই ইউজারনেমটি আগে থেকেই ব্যবহার করা হয়েছে। অন্য ইউজারনেম দিন।"
        );
        setResultPopup(true);
        return;
      }

      const { data: existingPhone, error: phoneError } = await supabase
        .from("users")
        .select("phone")
        .eq("phone", cleanPhone)
        .maybeSingle();

      if (phoneError) throw phoneError;

      if (existingPhone) {
        setResultMessage(
          "এই মোবাইল নাম্বার দিয়ে আগে থেকেই একটি অ্যাকাউন্ট খোলা আছে।"
        );
        setResultPopup(true);
        return;
      }

      const deviceId = getDeviceId();
      const ipAddress = await fetchIp();

      // রেফারেল চেক
      const referredBy = localStorage.getItem("10spin_referred_by") || null;
      let isSelfReferral = false;

      if (referredBy) {
        // রেফারকারীর ডিভাইস/আইপি চেক
        const { data: referrerData } = await supabase
          .from("users")
          .select("device_id, ip_address")
          .eq("username", referredBy)
          .maybeSingle();

        if (referrerData) {
          if (
            (deviceId && referrerData.device_id === deviceId) ||
            (ipAddress && referrerData.ip_address === ipAddress)
          ) {
            isSelfReferral = true;
          }
        } else {
          // রেফারকারী নেই → বাতিল
          localStorage.removeItem("10spin_referred_by");
        }
      }

      const { data: insertedData, error: insertError } = await supabase
        .from("users")
        .insert({
          username: cleanUsername,
          password: password,
          spins: 10,
          balance: 0,
          phone: cleanPhone,
          device_id: deviceId,
          ip_address: ipAddress,
          account_status: "active",
          has_deposited: false,
          referred_by: referredBy,
        })
        .select()
        .single();

      if (insertError) throw insertError;

      // রেফারেল টেবিলে এন্ট্রি
      if (referredBy) {
        await supabase.from("referrals").insert({
          referrer_username: referredBy,
          referred_username: cleanUsername,
          bonus_given: false,
          self_referral_flag: isSelfReferral,
        });
        localStorage.removeItem("10spin_referred_by");
      }

      setRegisteredUser(
        insertedData || {
          username: cleanUsername,
          spins: 10,
          balance: 0,
        }
      );

      setSuccessPopup(true);
    } catch (err) {
      console.error("Registration Error:", err);
      setResultMessage(
        "রেজিস্ট্রেশন ব্যর্থ হয়েছে। " + (err.message || "আবার চেষ্টা করুন।")
      );
      setResultPopup(true);
    } finally {
      setLoading(false);
    }
  };

  const handleSpinNow = () => {
    setSuccessPopup(false);
    setShowRegister(false);
    setUsername("");
    setPhone("");
    setPassword("");
    setConfirmPassword("");
    setResultMessage("");
    setResultPopup(false);
    setShowWheel(true);
  };

  const handleCancelForm = () => {
    if (loading) return;
    setShowRegister(false);
    setUsername("");
    setPhone("");
    setPassword("");
    setConfirmPassword("");
    setResultMessage("");
    setResultPopup(false);
  };

  // ================= MANUAL LOGIN =================
  const handleManualLoginSubmit = async () => {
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

      if (data.account_status === "locked") {
        setLoginLoading(false);
        setShowLoginModal(false);
        setStatusPopup("locked");
        return;
      }
      if (data.account_status === "suspended") {
        setLoginLoading(false);
        setShowLoginModal(false);
        setStatusPopup("suspended");
        return;
      }

      setLoginLoading(false);
      setShowLoginModal(false);
      setLoginUsername("");
      setLoginPassword("");
      setShowWelcomeOnLoad(false);
      setLoggedInUser(data);
    } catch (err) {
      setLoginError("লগইন করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
      setLoginLoading(false);
    }
  };

  // ================= WHEEL LOGIN =================
  const handleWheelLoginSuccess = (userData) => {
    setShowWheel(false);

    if (userData.account_status === "locked") {
      setStatusPopup("locked");
      return;
    }
    if (userData.account_status === "suspended") {
      setStatusPopup("suspended");
      return;
    }

    setShowWelcomeOnLoad(true);
    setLoggedInUser(userData);
  };

  return (
    <div className="home-page">
      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background-color: #0b0e14; color: #ffffff; font-family: "Segoe UI", Roboto, sans-serif; }
        .home-page { min-height: 100vh; background-color: #0b0e14; padding-bottom: 70px; }

        .top-bar { display: flex; align-items: center; justify-content: space-between; padding: 12px 14px; background: #0f1722; border-bottom: 1px solid #1e293b; }
        .logo-area { display: flex; align-items: center; gap: 6px; }
        .menu-icon { font-size: 22px; color: #94a3b8; }
        .header-btns { display: flex; gap: 8px; align-items: center; }
        .btn-login-top { background: linear-gradient(135deg, #059669, #10b981); color: #fff; border: none; padding: 8px 18px; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer; }
        .btn-register-top { background: transparent; color: #eab308; border: 1px solid #eab308; padding: 8px 18px; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer; }
        .search-icon { font-size: 18px; color: #94a3b8; margin-left: 4px; }

        .promo-banner { margin: 12px 14px; border-radius: 12px; overflow: hidden; position: relative; background: linear-gradient(90deg, #1e1b4b, #3b0764); padding: 18px 14px; text-align: center; border: 1px solid #4c1d95; }
        .promo-title { color: #facc15; font-size: 17px; font-weight: 700; margin-bottom: 6px; }
        .promo-sub { color: #fbbf24; font-size: 22px; font-weight: 800; }
        .dots { margin-top: 10px; display: flex; justify-content: center; gap: 5px; }
        .dot { width: 6px; height: 6px; border-radius: 50%; background: #64748b; }
        .dot.active { background: #facc15; width: 16px; border-radius: 4px; }

        .notice-bar { margin: 10px 14px; padding: 10px 12px; background: #111827; border-radius: 8px; display: flex; align-items: center; justify-content: space-between; border-left: 3px solid #eab308; }
        .notice-text { font-size: 13px; color: #38bdf8; font-weight: 600; }
        .mail-icon { color: #38bdf8; font-size: 16px; }

        .category-tabs { display: flex; gap: 10px; padding: 12px 14px; overflow-x: auto; scrollbar-width: none; }
        .category-tabs::-webkit-scrollbar { display: none; }
        .tab-item { display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: 64px; cursor: pointer; color: #94a3b8; font-size: 12px; padding-bottom: 6px; position: relative; }
        .tab-item.active { color: #facc15; }
        .tab-item.active::after { content: ""; position: absolute; bottom: 0; width: 34px; height: 3px; background: #facc15; border-radius: 2px; }
        .tab-icon { font-size: 22px; }

        .section-title { display: flex; align-items: center; gap: 6px; padding: 8px 14px; font-size: 17px; font-weight: 700; }
        .game-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; padding: 8px 14px; }
        .game-card { background: linear-gradient(180deg, #1e293b, #0f172a); border-radius: 12px; overflow: hidden; position: relative; border: 1px solid #334155; cursor: pointer; }
        .game-info { padding: 8px 6px; text-align: center; }
        .game-name { font-size: 12px; font-weight: 700; color: #f8fafc; }
        .game-provider { font-size: 10px; color: #94a3b8; margin-top: 2px; }
        .star-badge { position: absolute; top: 6px; right: 6px; background: rgba(0,0,0,0.6); border-radius: 50%; width: 22px; height: 22px; display: flex; align-items: center; justify-content: center; font-size: 11px; color: #cbd5e1; }

        .bottom-nav { position: fixed; bottom: 0; left: 0; right: 0; height: 64px; background: #0f1722; border-top: 1px solid #1e293b; display: flex; justify-content: space-around; align-items: center; z-index: 100; padding: 0 6px; }
        .nav-item { display: flex; flex-direction: column; align-items: center; gap: 3px; color: #94a3b8; font-size: 11px; cursor: pointer; flex: 1; }
        .nav-item.active { color: #10b981; }
        .nav-icon { font-size: 20px; }
        .nav-center-btn { width: 52px; height: 52px; border-radius: 50%; background: radial-gradient(circle, #10b981, #047857); display: flex; align-items: center; justify-content: center; margin-top: -26px; border: 4px solid #0b0e14; color: #fff; font-weight: 800; font-size: 20px; box-shadow: 0 0 16px rgba(16,185,129,0.6); cursor: pointer; }

        .floating-btns { position: fixed; right: 10px; bottom: 90px; display: flex; flex-direction: column; gap: 10px; z-index: 90; }
        .float-btn { width: 46px; height: 46px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 20px; color: #fff; box-shadow: 0 4px 12px rgba(0,0,0,0.5); cursor: pointer; }
        .float-fb { background: #1877f2; }
        .float-tg { background: #229ed9; }
        .float-cs { background: #3b82f6; }

        .popup-overlay { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.75); display: flex; align-items: center; justify-content: center; z-index: 9999; padding: 20px; animation: fadeIn 0.3s ease-out; }
        .popup-box { width: 100%; max-width: 340px; background: linear-gradient(145deg, #0f2e1e, #062116); border: 2px solid #eab308; border-radius: 20px; padding: 26px 20px 22px; text-align: center; box-shadow: 0 0 30px rgba(234, 179, 8, 0.4); animation: popUp 0.35s ease-out; }
        .popup-icon { font-size: 42px; margin-bottom: 10px; }
        .popup-title { color: #facc15; font-size: 18px; font-weight: 800; line-height: 1.5; margin-bottom: 18px; }
        .popup-btn-row { display: flex; gap: 10px; justify-content: center; }
        .popup-btn-reg { flex: 1; background: linear-gradient(135deg, #eab308, #ca8a04); color: #000; border: none; padding: 12px 8px; border-radius: 10px; font-size: 14px; font-weight: 800; cursor: pointer; }
        .popup-btn-login { flex: 1; background: linear-gradient(135deg, #10b981, #059669); color: #fff; border: none; padding: 12px 8px; border-radius: 10px; font-size: 14px; font-weight: 800; cursor: pointer; }

        .form-overlay { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.82); display: flex; align-items: center; justify-content: center; z-index: 10000; padding: 16px; }
        .form-box { width: 100%; max-width: 360px; background: #0f1722; border: 1px solid #334155; border-radius: 16px; padding: 24px 18px; box-shadow: 0 10px 40px rgba(0,0,0,0.7); }
        .form-title { color: #facc15; font-size: 20px; font-weight: 800; text-align: center; margin-bottom: 18px; }
        .form-group { margin-bottom: 12px; }
        .form-label { display: block; color: #cbd5e1; font-size: 13px; margin-bottom: 5px; font-weight: 600; }
        .form-input { width: 100%; padding: 11px 12px; background: #1e293b; border: 1px solid #475569; border-radius: 8px; color: #fff; font-size: 14px; outline: none; }
        .form-input:focus { border-color: #eab308; }
        .form-btn-row { display: flex; gap: 10px; margin-top: 16px; }
        .form-btn-submit { flex: 1; background: linear-gradient(135deg, #10b981, #059669); color: #fff; border: none; padding: 12px; border-radius: 10px; font-size: 15px; font-weight: 800; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; }
        .form-btn-submit:disabled, .form-btn-cancel:disabled { opacity: 0.7; cursor: not-allowed; }
        .form-btn-cancel { flex: 1; background: #475569; color: #fff; border: none; padding: 12px; border-radius: 10px; font-size: 15px; font-weight: 700; cursor: pointer; }

        .btn-spinner { width: 18px; height: 18px; border: 3px solid rgba(255,255,255,0.35); border-top-color: #ffffff; border-radius: 50%; animation: spin 0.7s linear infinite; display: inline-block; }

        .result-overlay { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.85); display: flex; align-items: center; justify-content: center; z-index: 10001; padding: 20px; animation: fadeIn 0.25s ease-out; }
        .result-box { width: 100%; max-width: 330px; border-radius: 20px; padding: 26px 20px; text-align: center; animation: popUp 0.35s ease-out; }
        .result-box.error { background: linear-gradient(145deg, #2e0f0f, #160606); border: 2px solid #ef4444; box-shadow: 0 0 30px rgba(239, 68, 68, 0.4); }
        .result-box.success { background: linear-gradient(145deg, #0f2e1e, #062116); border: 2px solid #10b981; box-shadow: 0 0 30px rgba(16, 185, 129, 0.4); }
        .result-icon { font-size: 42px; margin-bottom: 10px; }
        .result-title { font-size: 17px; font-weight: 800; line-height: 1.6; margin: 12px 0 20px; word-break: break-word; }
        .result-box.error .result-title { color: #fca5a5; }
        .result-box.success .result-title { color: #10b981; }
        .result-btn { width: 100%; border: none; padding: 14px; border-radius: 12px; font-size: 16px; font-weight: 800; cursor: pointer; }
        .result-btn.error { background: linear-gradient(135deg, #ef4444, #b91c1c); color: #fff; }
        .result-btn.success { background: linear-gradient(135deg, #eab308, #ca8a04); color: #000; }

        .pl-overlay { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.78); display: flex; align-items: center; justify-content: center; z-index: 15000; padding: 18px; animation: fadeIn 0.25s ease-out; }
        .pl-box { width: 100%; max-width: 360px; background: #111827; border: 1px solid #334155; border-radius: 20px; padding: 22px 18px 18px; position: relative; box-shadow: 0 12px 45px rgba(0,0,0,0.75); animation: popUp 0.3s ease-out; }
        .pl-title { text-align: center; color: #ffffff; font-size: 20px; font-weight: 800; margin-bottom: 18px; }
        .pl-input-wrap { display: flex; align-items: center; gap: 10px; background: #0b1220; border: 1.5px solid #334155; border-radius: 12px; padding: 10px 12px; margin-bottom: 12px; }
        .pl-input-wrap:focus-within { border-color: #10b981; box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.15); }
        .pl-icon { font-size: 18px; color: #94a3b8; flex-shrink: 0; }
        .pl-input { flex: 1; background: transparent; border: none; outline: none; color: #ffffff; font-size: 15px; font-weight: 600; min-width: 0; }
        .pl-input::placeholder { color: #64748b; font-weight: 500; }
        .pl-clear-btn { background: #1e293b; color: #cbd5e1; border: none; width: 24px; height: 24px; border-radius: 50%; font-size: 13px; cursor: pointer; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .pl-eye-btn { background: transparent; border: none; color: #94a3b8; font-size: 17px; cursor: pointer; flex-shrink: 0; }
        .pl-row-between { display: flex; align-items: center; justify-content: space-between; margin: 6px 2px 16px; }
        .pl-remember { display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; color: #e2e8f0; cursor: pointer; }
        .pl-checkbox { width: 16px; height: 16px; accent-color: #facc15; cursor: pointer; }
        .pl-forgot { font-size: 13px; font-weight: 600; color: #10b981; cursor: pointer; background: none; border: none; }
        .pl-error { color: #f87171; font-size: 13px; font-weight: 700; text-align: center; margin-bottom: 10px; }
        .pl-login-btn { width: 100%; background: linear-gradient(135deg, #059669, #047857); color: #ffffff; border: none; border-radius: 12px; padding: 14px; font-size: 16px; font-weight: 800; cursor: pointer; box-shadow: 0 6px 20px rgba(5, 150, 105, 0.35); display: flex; align-items: center; justify-content: center; gap: 8px; }
        .pl-login-btn:disabled { opacity: 0.7; }
        .pl-create-link { display: block; width: 100%; text-align: center; background: none; border: none; color: #10b981; font-size: 14px; font-weight: 700; margin: 16px 0 12px; cursor: pointer; }
        .pl-divider { display: flex; align-items: center; gap: 10px; color: #cbd5e1; font-size: 13px; font-weight: 700; margin-bottom: 12px; }
        .pl-divider::before, .pl-divider::after { content: ""; flex: 1; height: 1px; background: #334155; }
        .pl-google-btn { width: 48px; height: 48px; border-radius: 50%; background: #ffffff; border: none; margin: 0 auto; display: flex; align-items: center; justify-content: center; font-size: 22px; font-weight: 900; cursor: pointer; box-shadow: 0 4px 12px rgba(0,0,0,0.4); }
        .pl-close-circle { position: absolute; bottom: -48px; left: 50%; transform: translateX(-50%); width: 38px; height: 38px; border-radius: 50%; background: #0f172a; border: 2px solid #e2e8f0; color: #ffffff; font-size: 20px; font-weight: 800; cursor: pointer; display: flex; align-items: center; justify-content: center; }

        .st-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.88); display: flex; align-items: center; justify-content: center; z-index: 30000; padding: 20px; }
        .st-box { width: 100%; max-width: 340px; border-radius: 20px; padding: 28px 22px; text-align: center; animation: popUp 0.35s ease-out; }
        .st-box.locked { background: linear-gradient(145deg, #2e1c05, #120a02); border: 2px solid #f59e0b; box-shadow: 0 0 35px rgba(245, 158, 11, 0.5); }
        .st-box.suspended { background: linear-gradient(145deg, #2e0a0a, #120202); border: 2px solid #dc2626; box-shadow: 0 0 35px rgba(220, 38, 38, 0.5); }
        .st-icon { font-size: 50px; margin-bottom: 12px; }
        .st-title { font-size: 19px; font-weight: 900; margin-bottom: 10px; }
        .st-box.locked .st-title { color: #fbbf24; }
        .st-box.suspended .st-title { color: #f87171; }
        .st-text { font-size: 14px; font-weight: 700; line-height: 1.7; color: #f1f5f9; margin-bottom: 20px; }
        .st-btn { width: 100%; border: none; padding: 13px; border-radius: 12px; font-size: 15px; font-weight: 900; cursor: pointer; color: #fff; }
        .st-box.locked .st-btn { background: linear-gradient(135deg, #f59e0b, #b45309); }
        .st-box.suspended .st-btn { background: linear-gradient(135deg, #ef4444, #991b1b); }

        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes popUp { 0% { transform: scale(0.7); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      {loggedInUser ? (
        <HomePage
          user={loggedInUser}
          showWelcomeOnLoad={showWelcomeOnLoad}
          onLogout={() => {
            setLoggedInUser(null);
            setShowWelcomeOnLoad(false);
          }}
        />
      ) : (
        <>
          <div className="top-bar">
            <div className="logo-area">
              <span className="menu-icon">☰</span>
              <span style={{ fontWeight: 800, color: "#facc15", fontSize: "18px" }}>10 Spin</span>
            </div>
            <div className="header-btns">
              <button
                className="btn-login-top"
                onClick={() => setShowLoginModal(true)}
              >
                লগইন
              </button>
              <button
                className="btn-register-top"
                onClick={() => {
                  setShowPopup(false);
                  setShowRegister(true);
                }}
              >
                নিবন্ধন
              </button>
              <span className="search-icon">🔍</span>
            </div>
          </div>

          <div className="promo-banner">
            <div className="promo-title">সদস্য দিবস পুরস্কার</div>
            <div className="promo-sub">প্রতি মাসে 1 - 11 - 21</div>
            <div className="dots">
              <span className="dot"></span><span className="dot active"></span><span className="dot"></span><span className="dot"></span><span className="dot"></span>
            </div>
          </div>

          <div className="notice-bar">
            <span className="notice-text">🔔 10SPIN সর্বশেষ পুরস্কার 🎉</span>
            <span className="mail-icon">✉️</span>
          </div>

          <div className="category-tabs">
            <div className="tab-item active"><span className="tab-icon">🔥</span><span>গরম</span></div>
            <div className="tab-item"><span className="tab-icon">🎰</span><span>স্লট</span></div>
            <div className="tab-item"><span className="tab-icon">🎣</span><span>ফিশিং</span></div>
            <div className="tab-item"><span className="tab-icon">🎥</span><span>লাইভ</span></div>
            <div className="tab-item"><span className="tab-icon">⚽</span><span>স্পোর্টস</span></div>
            <div className="tab-item"><span className="tab-icon">🎲</span><span>ই-গেম</span></div>
          </div>

          <div className="section-title"><span>🔥</span><span>গরম খেলা</span></div>

          <div className="game-grid">
            <div className="game-card"><span className="star-badge">★</span><div style={{ height: 90, background: "linear-gradient(135deg,#7c3aed,#ec4899)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>👑</div><div className="game-info"><div className="game-name">সুপার এইস</div><div className="game-provider">Jili</div></div></div>
            <div className="game-card"><span className="star-badge">★</span><div style={{ height: 90, background: "linear-gradient(135deg,#991b1b,#dc2626)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>✈️</div><div className="game-info"><div className="game-name">এভিয়েটর</div><div className="game-provider">Scribe</div></div></div>
            <div className="game-card"><span className="star-badge">★</span><div style={{ height: 90, background: "linear-gradient(135deg,#0e7490,#06b6d4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>👸</div><div className="game-info"><div className="game-name">ইনকা রাণী ২</div><div className="game-provider">FA CHAI</div></div></div>
            <div className="game-card"><span className="star-badge">★</span><div style={{ height: 90, background: "linear-gradient(135deg,#15803d,#84cc16)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>💎</div><div className="game-info"><div className="game-name">ফরচুন জেমস</div><div className="game-provider">Jili</div></div></div>
            <div className="game-card"><span className="star-badge">★</span><div style={{ height: 90, background: "linear-gradient(135deg,#b91c1c,#f97316)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>🥊</div><div className="game-info"><div className="game-name">বক্সিং কিং</div><div className="game-provider">Jili</div></div></div>
            <div className="game-card"><span className="star-badge">★</span><div style={{ height: 90, background: "linear-gradient(135deg,#0d9488,#22c55e)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>💵</div><div className="game-info"><div className="game-name">মানি কামিং</div><div className="game-provider">Jili</div></div></div>
          </div>

          <div className="floating-btns">
            <div className="float-btn float-fb">f</div>
            <div className="float-btn float-tg">✈</div>
            <div className="float-btn float-cs">🎧</div>
          </div>

          <div className="bottom-nav">
            <div className="nav-item active"><span className="nav-icon">🏠</span><span>হোম</span></div>
            <div className="nav-item"><span className="nav-icon">🎁</span><span>প্রমোশন</span></div>
            <div className="nav-center-btn">৳</div>
            <div className="nav-item"><span className="nav-icon">🏆</span><span>পুরস্কার</span></div>
            <div
              className="nav-item"
              onClick={() => setShowLoginModal(true)}
            >
              <span className="nav-icon">👤</span>
              <span>সদস্যরা</span>
            </div>
          </div>

          {showPopup && (
            <div className="popup-overlay">
              <div className="popup-box">
                <div className="popup-icon">🎁</div>
                <div className="popup-title">প্রিয় গ্রাহক, একদম ফ্রিতে ১০ টি স্পিন পেতে এখনি রেজিস্ট্রেশন করুন!</div>
                <div className="popup-btn-row">
                  <button
                    className="popup-btn-reg"
                    onClick={() => {
                      setShowPopup(false);
                      setShowRegister(true);
                    }}
                  >
                    রেজিস্টার
                  </button>
                  <button
                    className="popup-btn-login"
                    onClick={() => {
                      setShowPopup(false);
                      setShowLoginModal(true);
                    }}
                  >
                    লগইন
                  </button>
                </div>
              </div>
            </div>
          )}

          {showRegister && (
            <div className="form-overlay">
              <div className="form-box">
                <div className="form-title">রেজিস্ট্রেশন ফর্ম</div>

                <div className="form-group">
                  <label className="form-label">ব্যবহারকারীর নাম</label>
                  <input
                    className="form-input"
                    type="text"
                    placeholder="ইউজারনেম লিখুন"
                    value={username}
                    disabled={loading}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">মোবাইল নাম্বার</label>
                  <input
                    className="form-input"
                    type="tel"
                    placeholder="01XXXXXXXXX"
                    value={phone}
                    disabled={loading}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">পাসওয়ার্ড</label>
                  <input
                    className="form-input"
                    type="password"
                    placeholder="পাসওয়ার্ড লিখুন"
                    value={password}
                    disabled={loading}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">কনফার্ম পাসওয়ার্ড</label>
                  <input
                    className="form-input"
                    type="password"
                    placeholder="আবার পাসওয়ার্ড লিখুন"
                    value={confirmPassword}
                    disabled={loading}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>

                <div className="form-btn-row">
                  <button
                    className="form-btn-submit"
                    onClick={handleRegister}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="btn-spinner"></span>
                        <span>চেক করা হচ্ছে...</span>
                      </>
                    ) : (
                      "কনফার্ম করুন"
                    )}
                  </button>
                  <button
                    className="form-btn-cancel"
                    onClick={handleCancelForm}
                    disabled={loading}
                  >
                    বাতিল
                  </button>
                </div>
              </div>
            </div>
          )}

          {showLoginModal && (
            <div className="pl-overlay">
              <div className="pl-box">
                <div className="pl-title">লগইন</div>

                <div className="pl-input-wrap">
                  <span className="pl-icon">👤</span>
                  <input
                    className="pl-input"
                    type="text"
                    placeholder="ইউজারনেম"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                  />
                  {loginUsername && (
                    <button
                      className="pl-clear-btn"
                      onClick={() => setLoginUsername("")}
                    >
                      ✕
                    </button>
                  )}
                </div>

                <div className="pl-input-wrap">
                  <span className="pl-icon">🔒</span>
                  <input
                    className="pl-input"
                    type={showLoginPassword ? "text" : "password"}
                    placeholder="পাসওয়ার্ড"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                  />
                  {loginPassword && (
                    <button
                      className="pl-clear-btn"
                      onClick={() => setLoginPassword("")}
                    >
                      ✕
                    </button>
                  )}
                  <button
                    className="pl-eye-btn"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                  >
                    {showLoginPassword ? "🙈" : "👁️"}
                  </button>
                </div>

                <div className="pl-row-between">
                  <label className="pl-remember">
                    <input
                      type="checkbox"
                      className="pl-checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    মনে রাখুন
                  </label>
                  <button className="pl-forgot">পাসওয়ার্ড ভুলে গেছেন?</button>
                </div>

                {loginError && <div className="pl-error">{loginError}</div>}

                <button
                  className="pl-login-btn"
                  onClick={handleManualLoginSubmit}
                  disabled={loginLoading}
                >
                  {loginLoading ? (
                    <>
                      <span className="btn-spinner"></span>
                      <span>অপেক্ষা...</span>
                    </>
                  ) : (
                    "লগইন"
                  )}
                </button>

                <button
                  className="pl-create-link"
                  onClick={() => {
                    setShowLoginModal(false);
                    setShowRegister(true);
                  }}
                >
                  অ্যাকাউন্ট তৈরি করুন
                </button>

                <div className="pl-divider">অথবা চালিয়ে যান</div>

                <button className="pl-google-btn" title="Google">
                  G
                </button>

                <button
                  className="pl-close-circle"
                  onClick={() => {
                    setShowLoginModal(false);
                    setLoginError("");
                  }}
                >
                  ✕
                </button>
              </div>
            </div>
          )}

          {resultPopup && (
            <div className="result-overlay">
              <div className="result-box error">
                <div className="result-icon">⚠️</div>
                <div className="result-title">{resultMessage}</div>
                <button
                  className="result-btn error"
                  onClick={() => setResultPopup(false)}
                >
                  ঠিক আছে
                </button>
              </div>
            </div>
          )}

          {successPopup && (
            <div className="result-overlay">
              <div className="result-box success">
                <div className="result-icon">🎉</div>
                <div className="result-title">
                  আপনার অ্যাকাউন্ট সফল হয়েছে, আপনি ১০ টি স্পিন ফ্রি পেয়েছেন!
                </div>
                <button className="result-btn success" onClick={handleSpinNow}>
                  স্পিন করুন
                </button>
              </div>
            </div>
          )}

          {showWheel && registeredUser && (
            <SpinWheel
              user={registeredUser}
              onClose={() => setShowWheel(false)}
              onLoginSuccess={handleWheelLoginSuccess}
            />
          )}
        </>
      )}

      {statusPopup && (
        <div className="st-overlay">
          <div className={`st-box ${statusPopup}`}>
            <div className="st-icon">
              {statusPopup === "locked" ? "🔒" : "⛔"}
            </div>
            <div className="st-title">
              {statusPopup === "locked"
                ? "অ্যাকাউন্ট লক করা হয়েছে"
                : "অ্যাকাউন্ট সাসপেন্ড করা হয়েছে"}
            </div>
            <div className="st-text">
              {statusPopup === "locked"
                ? "আপনার অ্যাকাউন্টটি লক করা হয়েছে। দয়া করে কাস্টমার সার্ভিসে যোগাযোগ করুন।"
                : "আপনার অ্যাকাউন্টটি সাসপেন্ড করা হয়েছে। আরও তথ্যের জন্য কাস্টমার সার্ভিসে যোগাযোগ করুন।"}
            </div>
            <button
              className="st-btn"
              onClick={() => setStatusPopup(null)}
            >
              ঠিক আছে
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default LoginPage;
