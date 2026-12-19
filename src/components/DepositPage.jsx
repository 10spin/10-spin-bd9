import { useState, useEffect } from "react";

const CHANNELS = [
  "Bkash D7 300+",
  "Dapay 200+",
  "Bkash KI 200+",
  "Bkash BE 300+",
  "Bkash-711 300+",
  "BKASH-LK 500+",
  "Bkash TK 500+",
];

const AMOUNTS = [
  300, 500, 800, 1000, 2000,
  3000, 5000, 10000, 20000, 30000,
  40000, 50000,
];

const CHANNEL_WALLET = {
  "Bkash D7 300+": "01959940683",
  "Dapay 200+": "01959940683",
  "Bkash KI 200+": "01959940683",
  "Bkash BE 300+": "01959940683",
  "Bkash-711 300+": "01959940683",
  "BKASH-LK 500+": "01959940683",
  "Bkash TK 500+": "01959940683",
};

function DepositPage({ onClose }) {
  const [method, setMethod] = useState("bkash");
  const [channel, setChannel] = useState(CHANNELS[0]);
  const [amount, setAmount] = useState("");
  const [step, setStep] = useState("form"); // "form" | "loading" | "payment"
  const [trxId, setTrxId] = useState("");
  const [copied, setCopied] = useState(false);

  // কপি ফাংশন
  const handleCopy = () => {
    const wallet = CHANNEL_WALLET[channel] || "01959940683";
    if (navigator.clipboard) {
      navigator.clipboard.writeText(wallet);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  // পরবর্তী বাটনে চাপ দিলে ২ সেকেন্ডের লোডিং অ্যানিমেশন
  const handleNext = () => {
    if (!amount || Number(amount) < 300) return;
    setStep("loading");
    setTimeout(() => {
      setStep("payment");
    }, 2000);
  };

  // ===== ২ সেকেন্ডের লোডিং স্ক্রিন (২য় ছবি) =====
  if (step === "loading") {
    return (
      <div className="dp-loading-screen">
        <style>{`
          .dp-loading-screen {
            position: fixed;
            inset: 0;
            background: #3b4a5a;
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 40000;
          }
          .dp-loading-close {
            position: absolute;
            top: 24px;
            left: 20px;
            width: 36px;
            height: 36px;
            border-radius: 50%;
            background: #1e293b;
            color: #fff;
            border: none;
            font-size: 18px;
            font-weight: 700;
            cursor: pointer;
          }
          .dp-spinner {
            width: 60px;
            height: 60px;
            border: 3px solid rgba(255,255,255,0.15);
            border-top-color: #ffffff;
            border-right-color: #ffffff;
            border-radius: 50%;
            animation: dpSpin 0.9s linear infinite;
          }
          @keyframes dpSpin {
            to { transform: rotate(360deg); }
          }
        `}</style>

        <button className="dp-loading-close" onClick={onClose}>✕</button>
        <div className="dp-spinner"></div>
      </div>
    );
  }

  // ===== পেমেন্ট পেজ (৩য় ছবি) =====
  if (step === "payment") {
    const wallet = CHANNEL_WALLET[channel] || "01959940683";
    return (
      <div className="pay-root">
        <style>{`
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { background: #ffffff; color: #111827; font-family: "Segoe UI", Roboto, sans-serif; }
          .pay-root { min-height: 100vh; background: #ffffff; position: fixed; inset: 0; overflow-y: auto; z-index: 40000; }

          /* Green Header */
          .pay-header {
            background: linear-gradient(90deg, #006a4e, #00875a);
            color: #fff;
            padding: 12px 14px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            position: relative;
          }
          .pay-header-left {
            font-size: 20px;
            font-weight: 900;
            line-height: 1.1;
          }
          .pay-header-sub {
            font-size: 11px;
            font-weight: 600;
            opacity: 0.9;
          }
          .pay-header-right {
            display: flex;
            flex-direction: column;
            align-items: flex-end;
            gap: 4px;
          }
          .pay-service-tag {
            background: #fff;
            color: #006a4e;
            font-size: 10px;
            font-weight: 900;
            padding: 3px 8px;
            border-radius: 6px;
            letter-spacing: 1px;
          }
          .pay-lang {
            display: flex;
            gap: 4px;
            font-size: 10px;
            font-weight: 800;
          }
          .pay-lang span {
            background: rgba(255,255,255,0.25);
            padding: 2px 6px;
            border-radius: 4px;
          }
          .pay-lang span.active {
            background: #fff;
            color: #006a4e;
          }
          .pay-close-btn {
            position: absolute;
            top: 46px;
            left: 14px;
            width: 32px;
            height: 32px;
            border-radius: 50%;
            background: #111827;
            color: #fff;
            border: none;
            font-size: 16px;
            font-weight: 800;
            cursor: pointer;
            z-index: 10;
          }

          .pay-body { padding: 20px 16px 40px; }

          .pay-warning-text {
            color: #dc2626;
            font-size: 14px;
            font-weight: 800;
            line-height: 1.5;
            margin-bottom: 14px;
          }

          /* Bkash Deposit Banner */
          .pay-bkash-banner {
            background: linear-gradient(90deg, #e2136e, #c2185b);
            color: #fff;
            border-radius: 8px;
            padding: 12px 14px;
            display: flex;
            align-items: center;
            gap: 10px;
            margin-bottom: 14px;
          }
          .pay-bkash-circle {
            width: 44px;
            height: 44px;
            border-radius: 50%;
            background: #fff;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 10px;
            font-weight: 800;
            color: #e2136e;
            flex-direction: column;
            line-height: 1;
          }
          .pay-bkash-title {
            font-size: 18px;
            font-weight: 900;
          }

          .pay-label {
            font-size: 14px;
            font-weight: 800;
            color: #111827;
            margin-bottom: 4px;
          }
          .pay-label span { color: #dc2626; }
          .pay-sub-label {
            font-size: 13px;
            color: #374151;
            margin-bottom: 8px;
          }

          .pay-wallet-box {
            background: #f3f4f6;
            border-radius: 6px;
            padding: 14px 12px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 18px;
          }
          .pay-wallet-number {
            font-size: 17px;
            font-weight: 800;
            color: #111827;
          }
          .pay-copy-btn {
            background: none;
            border: none;
            font-size: 20px;
            color: #006a4e;
            cursor: pointer;
            font-weight: 800;
          }

          .pay-trx-label {
            font-size: 14px;
            font-weight: 800;
            margin-bottom: 8px;
          }
          .pay-trx-label span { color: #dc2626; }
          .pay-trx-input {
            width: 100%;
            padding: 14px 12px;
            border: 2px solid #dc2626;
            border-radius: 6px;
            font-size: 14px;
            outline: none;
            margin-bottom: 16px;
          }
          .pay-trx-input::placeholder { color: #9ca3af; }

          .pay-confirm-btn {
            width: 100%;
            padding: 13px;
            background: #fff;
            border: 1px solid #111827;
            border-radius: 8px;
            font-size: 16px;
            font-weight: 800;
            color: #111827;
            cursor: pointer;
            margin-bottom: 22px;
          }

          /* Payment type icons */
          .pay-icons-row {
            display: flex;
            justify-content: space-around;
            margin-bottom: 16px;
          }
          .pay-icon-item {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 6px;
            font-size: 11px;
            font-weight: 700;
            color: #374151;
          }
          .pay-icon-box {
            width: 52px;
            height: 52px;
            border-radius: 10px;
            background: #fef3c7;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
            border: 2px solid transparent;
          }
          .pay-icon-item.active .pay-icon-box {
            border-color: #ef4444;
            background: #fee2e2;
          }
          .pay-icon-item.active { color: #dc2626; }

          .pay-send-title {
            text-align: center;
            font-size: 20px;
            font-weight: 900;
            color: #dc2626;
            margin-bottom: 4px;
          }
          .pay-timer-row {
            text-align: center;
            font-size: 14px;
            color: #374151;
            margin-bottom: 16px;
          }
          .pay-timer-row b { color: #dc2626; }

          .pay-sotorkota-title {
            font-size: 13px;
            font-weight: 900;
            color: #111827;
            margin-bottom: 4px;
          }
          .pay-sotorkota-red {
            font-size: 12px;
            font-weight: 800;
            color: #dc2626;
            margin-bottom: 6px;
          }
          .pay-sotorkota-text {
            font-size: 11px;
            color: #6b7280;
            line-height: 1.5;
          }
        `}</style>

        <div className="pay-header">
          <div>
            <div className="pay-header-left">BDT {amount}</div>
            <div className="pay-header-sub">বেশি করবেন না সেন্ড মানি</div>
          </div>
          <div className="pay-header-right">
            <div className="pay-service-tag">PAY SERVICE</div>
            <div className="pay-lang">
              <span className="active">EN</span>
              <span>বাং</span>
            </div>
          </div>
        </div>

        <button className="pay-close-btn" onClick={onClose}>✕</button>

        <div className="pay-body">
          <div className="pay-warning-text">
            আপনি যদি টাকার পরিমাণ পরিবর্তন করেন (BDT {amount}), আপনি ক্রেডিট পেতে সক্ষম হবেন না।
          </div>

          <div className="pay-bkash-banner">
            <div className="pay-bkash-circle">
              <span>bKash</span>
            </div>
            <div className="pay-bkash-title">বিকাশ Deposit</div>
          </div>

          <div className="pay-label">Wallet No<span>*</span></div>
          <div className="pay-sub-label">এই বিকাশ নাম্বারে শুধুমাত্র সেন্ড মানি গ্রহণ করা হয়</div>

          <div className="pay-wallet-box">
            <span className="pay-wallet-number">{CHANNEL_WALLET[channel] || "01959940683"}</span>
            <button className="pay-copy-btn" onClick={handleCopy}>📋</button>
          </div>

          <div className="pay-trx-label">ক্যাশআউটের TrxID নাম্বারটি লিখুন<span>(প্রয়োজন)</span></div>
          <input
            className="pay-trx-input"
            type="text"
            placeholder="TrxID অবশ্যই পূরণ করতে হবে!"
            value={trxId}
            onChange={(e) => setTrxId(e.target.value)}
          />

          <button className="pay-confirm-btn">নিশ্চিত</button>

          <div className="pay-icons-row">
            <div className="pay-icon-item active">
              <div className="pay-icon-box">💸</div>
              <span>সেন্ড মানি</span>
            </div>
            <div className="pay-icon-item">
              <div className="pay-icon-box">📱</div>
              <span>মোবাইল রিচার্জ</span>
            </div>
            <div className="pay-icon-item">
              <div className="pay-icon-box">💳</div>
              <span>ক্যাশ আউট</span>
            </div>
            <div className="pay-icon-item">
              <div className="pay-icon-box">🛍️</div>
              <span>পেমেন্ট</span>
            </div>
          </div>

          <div className="pay-send-title">সেন্ড মানি</div>
          <div className="pay-timer-row">
            বাকি সময় <b>07:52</b>
          </div>

          <div className="pay-sotorkota-title">সতর্কতা:</div>
          <div className="pay-sotorkota-red">
            লেনদেন আইডি সঠিকভাবে পূরণ করতে হবে, অন্যথায় স্কোর বাতিল হবে!
          </div>
          <div className="pay-sotorkota-text">
            অনুগ্রহ করে নিশ্চিত হয়ে নিন যে আপনি বিকাশ deposit ওয়ালেটে নাম্বারে ক্যাশ আউট করছেন। এই নাম্বারের অন্য কোন ওয়ালেট থেকে ক্যাশ আউট করলে সেই টাকা পাওয়ার কোন সম্ভাবনা নাই।
          </div>
        </div>
      </div>
    );
  }

  // ===== ডিপোজিট ফর্ম পেজ (১ম ছবি) =====
  return (
    <div className="dp-root">
      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: #ffffff; color: #111827; font-family: "Segoe UI", Roboto, sans-serif; }
        .dp-root { position: fixed; inset: 0; background: #fff; overflow-y: auto; z-index: 40000; padding-bottom: 30px; }

        .dp-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 14px 16px;
          background: linear-gradient(90deg, #111827, #1f2937);
          color: #fff;
          position: sticky;
          top: 0;
          z-index: 10;
        }
        .dp-back-btn {
          background: none;
          border: none;
          color: #fff;
          font-size: 26px;
          cursor: pointer;
          line-height: 1;
        }
        .dp-title {
          font-size: 18px;
          font-weight: 800;
        }
        .dp-header-icon {
          font-size: 20px;
          position: relative;
          cursor: pointer;
        }
        .dp-header-badge {
          position: absolute;
          top: -6px;
          right: -8px;
          background: #ef4444;
          color: #fff;
          font-size: 10px;
          font-weight: 800;
          width: 17px;
          height: 17px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .dp-section { padding: 14px 14px 0; }
        .dp-section-title {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 15px;
          font-weight: 800;
          color: #111827;
          margin-bottom: 10px;
        }
        .dp-dot-orange {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #f59e0b;
        }
        .dp-dot-teal {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #14b8a6;
        }
        .dp-dot-pink {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #ec4899;
        }

        /* Method boxes */
        .dp-method-row {
          display: flex;
          gap: 10px;
          margin-bottom: 18px;
        }
        .dp-method-box {
          flex: 1;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          padding: 14px 6px 10px;
          text-align: center;
          cursor: pointer;
          position: relative;
          background: #fff;
        }
        .dp-method-box.active {
          border: 2px solid #dc2626;
        }
        .dp-method-box.active::after {
          content: "✓";
          position: absolute;
          bottom: 0;
          right: 0;
          background: #dc2626;
          color: #fff;
          font-size: 11px;
          width: 20px;
          height: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-top-left-radius: 8px;
          border-bottom-right-radius: 8px;
        }
        .dp-thumb-tag {
          position: absolute;
          top: 4px;
          left: 4px;
          font-size: 13px;
        }
        .dp-method-icon {
          width: 46px;
          height: 46px;
          border-radius: 10px;
          margin: 0 auto 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          font-weight: 900;
          color: #fff;
        }
        .dp-method-name {
          font-size: 12px;
          font-weight: 800;
          color: #111827;
          line-height: 1.3;
        }
        .dp-method-box.active .dp-method-name {
          color: #dc2626;
        }

        /* Warning box */
        .dp-warning {
          background: #fefce8;
          border-radius: 8px;
          padding: 12px;
          font-size: 13px;
          line-height: 1.6;
          color: #1f2937;
          margin-bottom: 18px;
        }
        .dp-warning b { font-weight: 900; }

        /* Channel grid */
        .dp-channel-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
          margin-bottom: 16px;
        }
        .dp-channel-box {
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          padding: 16px 6px 12px;
          text-align: center;
          font-size: 13px;
          font-weight: 800;
          color: #111827;
          cursor: pointer;
          position: relative;
          background: #fff;
        }
        .dp-channel-box.active {
          border: 2px solid #dc2626;
          color: #dc2626;
        }
        .dp-channel-tag {
          position: absolute;
          top: 2px;
          left: 2px;
          font-size: 13px;
        }
        .dp-channel-note {
          font-size: 14px;
          font-weight: 700;
          color: #374151;
          margin-bottom: 6px;
        }
        .dp-channel-name {
          font-size: 15px;
          font-weight: 800;
          color: #111827;
          margin-bottom: 14px;
        }

        /* Amount grid */
        .dp-amount-grid {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 8px;
          margin-bottom: 14px;
        }
        .dp-amount-box {
          border: 1px solid #fca5a5;
          border-radius: 8px;
          padding: 10px 4px;
          text-align: center;
          font-size: 13px;
          font-weight: 800;
          color: #374151;
          cursor: pointer;
          background: #fff;
        }
        .dp-amount-box.active {
          border: 2px solid #dc2626;
          color: #dc2626;
          background: #fef2f2;
        }

        .dp-manual-box {
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          padding: 12px 14px;
          display: flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 10px;
        }
        .dp-taka-symbol {
          font-size: 18px;
          font-weight: 800;
          color: #6b7280;
        }
        .dp-manual-input {
          flex: 1;
          border: none;
          outline: none;
          font-size: 16px;
          font-weight: 700;
          color: #111827;
          background: transparent;
        }
        .dp-manual-input::placeholder {
          color: #9ca3af;
          font-weight: 600;
        }

        .dp-red-note {
          color: #dc2626;
          font-size: 14px;
          font-weight: 700;
          text-align: center;
          margin-bottom: 14px;
        }

        .dp-next-btn {
          width: 100%;
          padding: 13px;
          background: #9ca3af;
          color: #fff;
          border: none;
          border-radius: 10px;
          font-size: 16px;
          font-weight: 800;
          cursor: not-allowed;
        }
        .dp-next-btn.active {
          background: linear-gradient(90deg, #10b981, #059669);
          cursor: pointer;
          box-shadow: 0 4px 16px rgba(16, 185, 129, 0.5);
        }
      `}</style>

      {/* Header */}
      <div className="dp-header">
        <button className="dp-back-btn" onClick={onClose}>‹</button>
        <div className="dp-title">জমা দিন</div>
        <div className="dp-header-icon">
          📋
          <span className="dp-header-badge">1</span>
        </div>
      </div>

      {/* Banking Method */}
      <div className="dp-section">
        <div className="dp-section-title">
          <span className="dp-dot-orange"></span>
          <span>আমানতের মোড</span>
        </div>

        <div className="dp-method-row">
          <div
            className={`dp-method-box ${method === "bkash" ? "active" : ""}`}
            onClick={() => setMethod("bkash")}
          >
            <span className="dp-thumb-tag">👍</span>
            <div
              className="dp-method-icon"
              style={{ background: "linear-gradient(135deg,#e2136e,#9d174d)" }}
            >
              bKash
            </div>
            <div className="dp-method-name">বিকাশ সেন্ড মানি</div>
          </div>

          <div
            className={`dp-method-box ${method === "nagad" ? "active" : ""}`}
            onClick={() => setMethod("nagad")}
          >
            <span className="dp-thumb-tag">👍</span>
            <div
              className="dp-method-icon"
              style={{ background: "linear-gradient(135deg,#f97316,#dc2626)" }}
            >
              নগদ
            </div>
            <div className="dp-method-name">নগদ সেন্ড মানি</div>
          </div>
        </div>
      </div>

      {/* Warning */}
      <div className="dp-section">
        <div className="dp-warning">
          ⚠️ কারিগরি সমস্যার কারণে নগদ থেকে লেনদেন বন্ধ আছে। তাই শুধুমাত্র বিকাশ থেকে লেনদেন করুন এবং সঠিক <b>TrxID</b> দিন। ভুল পদ্ধতিতে বা অন্য ওয়ালেট থেকে পাঠানো টাকা গ্রহণ বা ফেরত দেওয়া হবে না।
        </div>
      </div>

      {/* Payment Channel */}
      <div className="dp-section">
        <div className="dp-section-title">
          <span className="dp-dot-teal"></span>
          <span>পেমেন্ট চ্যানেল</span>
        </div>

        <div className="dp-channel-grid">
          {CHANNELS.map((ch) => (
            <div
              key={ch}
              className={`dp-channel-box ${channel === ch ? "active" : ""}`}
              onClick={() => setChannel(ch)}
            >
              <span className="dp-channel-tag">👍</span>
              {ch}
            </div>
          ))}
        </div>

        <div className="dp-channel-note">Bkash</div>
        <div className="dp-channel-name">{channel}</div>
      </div>

      {/* Amount */}
      <div className="dp-section">
        <div className="dp-section-title">
          <span className="dp-dot-pink"></span>
          <span>জমা পরিমাণ</span>
        </div>

        <div className="dp-amount-grid">
          {AMOUNTS.map((amt) => (
            <div
              key={amt}
              className={`dp-amount-box ${Number(amount) === amt ? "active" : ""}`}
              onClick={() => setAmount(String(amt))}
            >
              {amt.toLocaleString("en-US")}
            </div>
          ))}
        </div>

        <div className="dp-manual-box">
          <span className="dp-taka-symbol">৳</span>
          <input
            className="dp-manual-input"
            type="number"
            placeholder="300 - 50,000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>

        <div className="dp-red-note">
          জমা তথ্য: বর্তমানে সিস্টেম স্থিতিশীলভাবে কাজ করছে।
        </div>

        <button
          className={`dp-next-btn ${
            amount && Number(amount) >= 300 ? "active" : ""
          }`}
          disabled={!amount || Number(amount) < 300}
          onClick={handleNext}
        >
          পরবর্তী
        </button>
      </div>
    </div>
  );
}

export default DepositPage;
