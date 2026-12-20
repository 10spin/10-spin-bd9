import { useState, useEffect } from "react";

const PAYMENT_CHANNELS = [
  { id: "bkash_d7", label: "Bkash D7 300+", type: "bkash", min: 300 },
  { id: "dapay", label: "Dapay 200+", type: "dapay", min: 200 },
  { id: "bkash_ki", label: "Bkash KI 200+", type: "bkash", min: 200 },
  { id: "bkash_be", label: "Bkash BE 300+", type: "bkash", min: 300 },
  { id: "bkash_711", label: "Bkash-711 300+", type: "bkash", min: 300 },
  { id: "bkash_lk", label: "BKASH-LK 500+", type: "bkash", min: 500 },
  { id: "bkash_tk", label: "Bkash TK 500+", type: "bkash", min: 500 },
];

const AMOUNTS = [
  300, 500, 800, 1000, 2000,
  3000, 5000, 10000, 20000, 30000,
  40000, 50000,
];

const WALLET_NUMBERS = {
  bkash: "01959940683",
  nagad: "01888888888",
  dapay: "01777777777",
};

function DepositPage({ onBack }) {
  const [step, setStep] = useState(1);
  const [bankType, setBankType] = useState("bkash");
  const [channel, setChannel] = useState("bkash_d7");
  const [amount, setAmount] = useState("");
  const [trxId, setTrxId] = useState("");
  const [trxError, setTrxError] = useState("");

  // Countdown state (07:52 = 472 seconds)
  const [timeLeft, setTimeLeft] = useState(472);

  useEffect(() => {
    if (step !== 3) return;
    if (timeLeft <= 0) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [step, timeLeft]);

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const handleAmountSelect = (val) => {
    setAmount(String(val));
  };

  const handleNext = () => {
    if (!amount || Number(amount) < 300) return;
    setStep(2);
    setTimeout(() => {
      setTimeLeft(472);
      setStep(3);
    }, 2000);
  };

  const handleConfirmPayment = () => {
    if (!trxId.trim()) {
      setTrxError("TrxID অবশ্যই পূরণ করতে হবে!");
      return;
    }
    setTrxError("");
    alert("আপনার জমার অনুরোধ গ্রহণ করা হয়েছে। যাচাইয়ের পর ব্যালেন্স যোগ হবে।");
    onBack();
  };

  const selectedChannelObj = PAYMENT_CHANNELS.find((c) => c.id === channel);
  const walletNumber =
    bankType === "nagad"
      ? WALLET_NUMBERS.nagad
      : selectedChannelObj?.type === "dapay"
      ? WALLET_NUMBERS.dapay
      : WALLET_NUMBERS.bkash;

  const bankLabel = bankType === "nagad" ? "নগদ" : "বিকাশ";

  // ================= LOADING SCREEN (2 sec) =================
  if (step === 2) {
    return (
      <div className="loading-root">
        <style>{`
          * { margin: 0; padding: 0; box-sizing: border-box; }
          .loading-root {
            position: fixed;
            inset: 0;
            background: #33506b;
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 50000;
          }
          .loading-close {
            position: absolute;
            top: 20px;
            left: 20px;
            width: 42px;
            height: 42px;
            border-radius: 50%;
            background: #0f172a;
            color: #fff;
            font-size: 22px;
            font-weight: 800;
            border: none;
            cursor: pointer;
          }
          .orbit-spinner {
            position: relative;
            width: 70px;
            height: 70px;
            animation: orbitSpin 1.2s linear infinite;
          }
          .orbit-spinner::before,
          .orbit-spinner::after {
            content: "";
            position: absolute;
            border-radius: 50%;
            border: 3px solid transparent;
            border-top-color: #ffffff;
          }
          .orbit-spinner::before {
            inset: 0;
            transform: rotate(45deg);
          }
          .orbit-spinner::after {
            inset: 12px;
            border-top-color: #cbd5e1;
            transform: rotate(180deg);
          }
          @keyframes orbitSpin {
            to { transform: rotate(360deg); }
          }
        `}</style>

        <button className="loading-close" onClick={() => setStep(1)}>✕</button>
        <div className="orbit-spinner"></div>
      </div>
    );
  }

  // ================= PAYMENT PAGE (step 3) =================
  if (step === 3) {
    return (
      <div className="pay-root">
        <style>{`
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { background: #ffffff; color: #0f172a; font-family: "Segoe UI", Roboto, sans-serif; }
          .pay-root { min-height: 100vh; background: #fff; padding-bottom: 30px; }

          .pay-header {
            background: linear-gradient(135deg, #047857, #065f46);
            color: #fff;
            padding: 16px 16px 18px;
            position: relative;
          }
          .pay-header-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
          }
          .pay-amount-top {
            font-size: 22px;
            font-weight: 900;
          }
          .pay-sub-top {
            font-size: 13px;
            font-weight: 700;
            margin-top: 4px;
            color: #d1fae5;
          }
          .pay-service-tag {
            font-size: 16px;
            font-weight: 900;
            letter-spacing: 1px;
            display: flex;
            align-items: center;
            gap: 6px;
          }
          .pay-close-btn {
            position: absolute;
            top: 16px;
            left: 12px;
            width: 34px;
            height: 34px;
            border-radius: 50%;
            background: #0f172a;
            color: #fff;
            border: none;
            font-size: 18px;
            cursor: pointer;
          }
          .pay-lang-row {
            display: flex;
            justify-content: flex-end;
            margin-top: 8px;
            gap: 4px;
          }
          .pay-lang-btn {
            font-size: 11px;
            font-weight: 800;
            padding: 2px 10px;
            border-radius: 6px;
            background: #fff;
            color: #065f46;
          }
          .pay-lang-btn.inactive {
            background: transparent;
            color: #d1fae5;
            border: 1px solid #d1fae5;
          }

          .pay-warning {
            color: #dc2626;
            font-size: 14px;
            font-weight: 800;
            padding: 14px 16px 8px;
            line-height: 1.5;
          }

          .pay-bkash-banner {
            margin: 6px 16px;
            background: #c026d3;
            border-radius: 12px;
            padding: 12px 14px;
            display: flex;
            align-items: center;
            gap: 12px;
            color: #fff;
          }
          .pay-bkash-circle {
            width: 44px;
            height: 44px;
            border-radius: 50%;
            background: #fff;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 14px;
            font-weight: 900;
            color: #c026d3;
            overflow: hidden;
          }
          .pay-bkash-banner-text {
            font-size: 17px;
            font-weight: 900;
          }

          .pay-field-wrap {
            padding: 12px 16px 0;
          }
          .pay-field-label {
            font-size: 15px;
            font-weight: 900;
            color: #0f172a;
          }
          .pay-field-label span {
            color: #dc2626;
          }
          .pay-field-sub {
            font-size: 13px;
            font-weight: 600;
            color: #334155;
            margin-top: 2px;
            margin-bottom: 8px;
          }
          .pay-wallet-box {
            background: #f1f5f9;
            border-radius: 8px;
            padding: 14px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 17px;
            font-weight: 700;
            color: #1e293b;
          }
          .pay-copy-icon {
            font-size: 20px;
            cursor: pointer;
            color: #047857;
          }

          .pay-trx-label {
            margin-top: 16px;
            font-size: 15px;
            font-weight: 900;
            color: #0f172a;
          }
          .pay-trx-label span {
            color: #dc2626;
            font-size: 13px;
          }
          .pay-trx-input {
            width: 100%;
            margin-top: 8px;
            padding: 14px 12px;
            border: 2px solid #dc2626;
            border-radius: 8px;
            font-size: 14px;
            outline: none;
            color: #0f172a;
          }
          .pay-trx-input::placeholder {
            color: #94a3b8;
            font-weight: 600;
          }
          .pay-trx-error {
            color: #dc2626;
            font-size: 12px;
            font-weight: 700;
            margin-top: 4px;
          }
          .pay-confirm-btn {
            width: 100%;
            margin-top: 14px;
            padding: 13px;
            background: #fff;
            border: 1.5px solid #0f172a;
            border-radius: 10px;
            font-size: 15px;
            font-weight: 800;
            color: #0f172a;
            cursor: pointer;
          }
          .pay-confirm-btn:active {
            background: #f1f5f9;
          }

          .pay-mode-row {
            display: flex;
            justify-content: space-around;
            margin-top: 18px;
            padding: 0 12px;
          }
          .pay-mode-item {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 6px;
            font-size: 12px;
            font-weight: 700;
            color: #475569;
          }
          .pay-mode-box {
            width: 48px;
            height: 48px;
            border-radius: 10px;
            background: #f8fafc;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 22px;
            border: 2px solid transparent;
          }
          .pay-mode-box.active {
            border-color: #dc2626;
            background: #fef2f2;
          }

          .pay-send-title {
            text-align: center;
            margin-top: 16px;
            font-size: 19px;
            font-weight: 900;
            color: #dc2626;
          }
          .pay-timer-text {
            text-align: center;
            font-size: 14px;
            font-weight: 700;
            color: #334155;
            margin-top: 4px;
          }
          .pay-timer-text span {
            color: #dc2626;
            font-weight: 900;
          }
          .pay-timer-expired {
            text-align: center;
            font-size: 13px;
            font-weight: 800;
            color: #dc2626;
            margin-top: 6px;
          }

          .pay-note {
            margin-top: 20px;
            padding: 0 16px;
            font-size: 11px;
            color: #64748b;
            line-height: 1.6;
          }
          .pay-note strong {
            color: #dc2626;
            font-size: 12px;
          }
        `}</style>

        <div className="pay-header">
          <div className="pay-header-row">
            <div>
              <div className="pay-amount-top">BDT {amount}</div>
              <div className="pay-sub-top">বেশি করবেন না সেন্ড মানি</div>
            </div>
            <div className="pay-service-tag">💳 PAY SERVICE</div>
          </div>
          <button className="pay-close-btn" onClick={onBack}>✕</button>
          <div className="pay-lang-row">
            <span className="pay-lang-btn">EN</span>
            <span className="pay-lang-btn inactive">বা</span>
          </div>
        </div>

        <div className="pay-warning">
          আপনি যদি টাকার পরিমাণ পরিবর্তন করেন (BDT {amount}), আপনি ক্রেডিট পেতে সক্ষম হবেন না।
        </div>

        <div className="pay-bkash-banner">
          <div className="pay-bkash-circle">
            {bankType === "nagad" ? "নগদ" : "bKash"}
          </div>
          <div className="pay-bkash-banner-text">
            {bankLabel} Deposit
          </div>
        </div>

        <div className="pay-field-wrap">
          <div className="pay-field-label">
            Wallet No<span>*</span>
          </div>
          <div className="pay-field-sub">
            এই {bankLabel} নাম্বারে শুধুমাত্র সেন্ড মানি গ্রহণ করা হয়
          </div>
          <div className="pay-wallet-box">
            <span>{walletNumber}</span>
            <span
              className="pay-copy-icon"
              onClick={() => {
                navigator.clipboard?.writeText(walletNumber);
                alert("নম্বর কপি হয়েছে");
              }}
            >
              📋
            </span>
          </div>

          <div className="pay-trx-label">
            ক্যাশআউটের TrxID নাম্বারটি লিখুন <span>(প্রয়োজন)</span>
          </div>
          <input
            className="pay-trx-input"
            type="text"
            placeholder="TrxID অবশ্যই পূরণ করতে হবে!"
            value={trxId}
            onChange={(e) => setTrxId(e.target.value)}
          />
          {trxError && <div className="pay-trx-error">{trxError}</div>}

          <button className="pay-confirm-btn" onClick={handleConfirmPayment}>
            নিশ্চিত
          </button>

          <div className="pay-mode-row">
            <div className="pay-mode-item">
              <div className="pay-mode-box active">💸</div>
              সেন্ড মানি
            </div>
            <div className="pay-mode-item">
              <div className="pay-mode-box">📱</div>
              মোবাইল রিচার্জ
            </div>
            <div className="pay-mode-item">
              <div className="pay-mode-box">🤝</div>
              ক্যাশ আউট
            </div>
            <div className="pay-mode-item">
              <div className="pay-mode-box">🛍️</div>
              পেমেন্ট
            </div>
          </div>

          <div className="pay-send-title">সেন্ড মানি</div>

          {timeLeft > 0 ? (
            <div className="pay-timer-text">
              বাকি সময় <span>{formatTime(timeLeft)}</span>
            </div>
          ) : (
            <div className="pay-timer-expired">
              সময় শেষ! দয়া করে আবার চেষ্টা করুন।
            </div>
          )}

          <div className="pay-note">
            <strong>সতর্কতা:</strong>
            <br />
            লেনদেন আইডি সঠিকভাবে পূরণ করতে হবে, অন্যথায় স্কোর বর্থ হবে!
            <br />
            অনুগ্রহ করে নিশ্চিত হয়ে নিন যে আপনি {bankLabel} deposit ওয়ালেটে নাম্বারে ক্যাশ আউট করেছেন। এই নাম্বারের অন্য কোন ওয়ালেট থেকে ক্যাশ আউট করলে সেই টাকা পাওয়ার কোন সম্ভাবনা নাই।
          </div>
        </div>
      </div>
    );
  }

  // ================= STEP 1: DEPOSIT FORM =================
  return (
    <div className="dep-root">
      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: #ffffff; color: #0f172a; font-family: "Segoe UI", Roboto, sans-serif; }
        .dep-root { min-height: 100vh; background: #ffffff; padding-bottom: 80px; }

        .dep-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 14px 16px;
          background: #1e293b;
          color: #fff;
          position: sticky;
          top: 0;
          z-index: 50;
        }
        .dep-back-btn {
          background: none;
          border: none;
          color: #fff;
          font-size: 26px;
          font-weight: 700;
          cursor: pointer;
          line-height: 1;
        }
        .dep-topbar-title {
          font-size: 17px;
          font-weight: 800;
        }
        .dep-history-icon {
          font-size: 20px;
          position: relative;
        }
        .dep-history-badge {
          position: absolute;
          top: -8px;
          right: -10px;
          background: #ef4444;
          color: #fff;
          font-size: 10px;
          font-weight: 800;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .dep-content { padding: 14px 14px 0; }

        .dep-sec-title {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 15px;
          font-weight: 900;
          color: #1e293b;
          margin-bottom: 10px;
        }
        .dep-sec-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          display: inline-block;
        }
        .dot-orange { background: #f59e0b; }
        .dot-teal { background: #14b8a6; }
        .dot-pink { background: #ec4899; }

        .bank-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          margin-bottom: 16px;
        }
        .bank-card {
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          padding: 14px 8px;
          text-align: center;
          cursor: pointer;
          position: relative;
          background: #fff;
        }
        .bank-card.active {
          border-color: #e11d48;
          background: #fff5f7;
        }
        .bank-card.active::after {
          content: "✓";
          position: absolute;
          bottom: 0;
          right: 0;
          width: 24px;
          height: 24px;
          background: #e11d48;
          color: #fff;
          font-size: 13px;
          font-weight: 900;
          display: flex;
          align-items: center;
          justify-content: center;
          border-top-left-radius: 10px;
        }
        .bank-icon-box {
          width: 56px;
          height: 56px;
          border-radius: 12px;
          margin: 0 auto 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          font-weight: 900;
          color: #fff;
        }
        .bkash-bg { background: linear-gradient(135deg, #d12053, #9d174d); }
        .nagad-bg { background: linear-gradient(135deg, #f97316, #dc2626); }
        .bank-name {
          font-size: 13px;
          font-weight: 800;
          color: #1e293b;
        }
        .bank-sub {
          font-size: 11px;
          font-weight: 600;
          color: #64748b;
          margin-top: 2px;
        }

        .dep-warning-box {
          background: #fffbeb;
          border: 1px solid #fde68a;
          border-radius: 12px;
          padding: 12px 14px;
          font-size: 13px;
          font-weight: 700;
          color: #1e293b;
          line-height: 1.6;
          margin-bottom: 18px;
        }
        .dep-warning-box strong {
          color: #b45309;
        }

        .channel-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
          margin-bottom: 8px;
        }
        .channel-card {
          border: 1.5px solid #e2e8f0;
          border-radius: 10px;
          padding: 10px 4px;
          text-align: center;
          font-size: 12px;
          font-weight: 800;
          color: #1e293b;
          cursor: pointer;
          position: relative;
          background: #fff;
        }
        .channel-card.active {
          border-color: #e11d48;
          color: #e11d48;
          background: #fff5f7;
        }
        .channel-thumb {
          position: absolute;
          top: -6px;
          left: -4px;
          font-size: 14px;
        }
        .channel-selected-name {
          font-size: 15px;
          font-weight: 800;
          color: #334155;
          margin: 10px 0 14px;
        }

        .amount-grid {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 8px;
          margin-bottom: 14px;
        }
        .amount-card {
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          padding: 12px 2px;
          text-align: center;
          font-size: 13px;
          font-weight: 800;
          color: #334155;
          cursor: pointer;
          background: #fff;
        }
        .amount-card.active {
          border-color: #e11d48;
          color: #e11d48;
          background: #fff5f7;
        }

        .manual-input-box {
          display: flex;
          align-items: center;
          border: 1.5px solid #cbd5e1;
          border-radius: 10px;
          padding: 4px 12px;
          margin-bottom: 10px;
          background: #fff;
        }
        .manual-currency {
          font-size: 18px;
          font-weight: 900;
          color: #1e293b;
          margin-right: 8px;
        }
        .manual-input {
          flex: 1;
          border: none;
          outline: none;
          font-size: 16px;
          font-weight: 700;
          padding: 10px 0;
          color: #0f172a;
          background: transparent;
        }
        .manual-input::placeholder {
          color: #94a3b8;
          font-weight: 600;
        }

        .dep-note-red {
          text-align: center;
          color: #dc2626;
          font-size: 13px;
          font-weight: 800;
          padding: 6px 10px 12px;
          line-height: 1.5;
        }

        .dep-bottom-bar {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          background: #cbd5e1;
          padding: 12px;
          z-index: 60;
        }
        .dep-next-btn {
          width: 100%;
          padding: 13px;
          border: none;
          border-radius: 12px;
          background: #94a3b8;
          color: #fff;
          font-size: 16px;
          font-weight: 800;
          cursor: not-allowed;
          transition: all 0.2s ease;
        }
        .dep-next-btn.active {
          background: linear-gradient(135deg, #10b981, #059669);
          cursor: pointer;
          box-shadow: 0 4px 16px rgba(16, 185, 129, 0.45);
        }
      `}</style>

      <div className="dep-topbar">
        <button className="dep-back-btn" onClick={onBack}>‹</button>
        <div className="dep-topbar-title">জমা দিন</div>
        <div className="dep-history-icon">
          📋
          <span className="dep-history-badge">1</span>
        </div>
      </div>

      <div className="dep-content">
        <div className="dep-sec-title">
          <span className="dep-sec-dot dot-orange"></span>
          আপনার ব্যাংকিং সিস্টেম
        </div>

        <div className="bank-row">
          <div
            className={`bank-card ${bankType === "bkash" ? "active" : ""}`}
            onClick={() => setBankType("bkash")}
          >
            <div className="bank-icon-box bkash-bg">bKash</div>
            <div className="bank-name">বিকাশ</div>
            <div className="bank-sub">Send Money</div>
          </div>

          <div
            className={`bank-card ${bankType === "nagad" ? "active" : ""}`}
            onClick={() => setBankType("nagad")}
          >
            <div className="bank-icon-box nagad-bg">নগদ</div>
            <div className="bank-name">নগদ</div>
            <div className="bank-sub">Send Money</div>
          </div>
        </div>

        <div className="dep-warning-box">
          ⚠️ কারিগরি সমস্যার কারণে <strong>নগদ</strong> থেকে লেনদেন বন্ধ আছে। তাই শুধুমাত্র <strong>বিকাশ</strong> থেকে লেনদেন করুন এবং সঠিক TrxID দিন। ভুল পদ্ধতিতে টাকা পাঠালে তা গ্রহণ বা ফেরত দেওয়া হবে না।
        </div>

        <div className="dep-sec-title">
          <span className="dep-sec-dot dot-teal"></span>
          পেমেন্ট চ্যানেল
        </div>

        <div className="channel-grid">
          {PAYMENT_CHANNELS.map((ch) => (
            <div
              key={ch.id}
              className={`channel-card ${channel === ch.id ? "active" : ""}`}
              onClick={() => setChannel(ch.id)}
            >
              <span className="channel-thumb">👍</span>
              {ch.label}
            </div>
          ))}
        </div>

        <div className="channel-selected-name">
          {bankType === "nagad" ? "নগদ" : "বিকাশ"}
        </div>

        <div className="dep-sec-title">
          <span className="dep-sec-dot dot-pink"></span>
          জমা পরিমাণ
        </div>

        <div className="amount-grid">
          {AMOUNTS.map((val) => (
            <div
              key={val}
              className={`amount-card ${Number(amount) === val ? "active" : ""}`}
              onClick={() => handleAmountSelect(val)}
            >
              {val.toLocaleString("en-US")}
            </div>
          ))}
        </div>

        <div className="manual-input-box">
          <span className="manual-currency">৳</span>
          <input
            className="manual-input"
            type="number"
            placeholder="300 - 50,000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>

        <div className="dep-note-red">
          জমা তথ্য: বর্তমানে সিস্টেম স্থিতিশীলভাবে কাজ করছে।
        </div>
      </div>

      <div className="dep-bottom-bar">
        <button
          className={`dep-next-btn ${Number(amount) >= 300 ? "active" : ""}`}
          disabled={Number(amount) < 300}
          onClick={handleNext}
        >
          পরবর্তী
        </button>
      </div>
    </div>
  );
}

export default DepositPage;
