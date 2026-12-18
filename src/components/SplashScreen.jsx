function SplashScreen() {
  return (
    <div className="splash-screen">
      <style>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        body {
          font-family: "Segoe UI", Roboto, sans-serif;
          background-color: #04210e;
          color: #fff;
        }
        .app-container {
          width: 100%;
          min-height: 100vh;
        }
        .splash-screen {
          position: fixed;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: radial-gradient(circle at center, #0b5d2a 0%, #04210e 100%);
          overflow: hidden;
          z-index: 9999;
          animation: fadeIn 0.6s ease-out;
        }
        .splash-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          animation: zoomIn 1.2s ease-out;
        }
        .splash-image {
          width: 100%;
          max-width: 480px;
          height: auto;
          border-radius: 16px;
          box-shadow: 0 0 40px rgba(255, 215, 0, 0.5), 0 0 80px rgba(0, 128, 0, 0.4);
          animation: pulse 1.5s infinite ease-in-out;
        }
        .splash-loading {
          margin-top: 24px;
          font-size: 1rem;
          letter-spacing: 2px;
          color: #ffd700;
          font-weight: 600;
          text-shadow: 0 0 12px rgba(255, 215, 0, 0.8);
          animation: blink 1s infinite;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes zoomIn {
          0% { transform: scale(0.6); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); box-shadow: 0 0 40px rgba(255,215,0,0.5); }
          50% { transform: scale(1.03); box-shadow: 0 0 60px rgba(255,215,0,0.9); }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>

      <div className="splash-content">
        <img
          src="https://i.postimg.cc/VsCd4PCZ/file-00000000218c820b9071d81f99de42ed.png"
          alt="10 Spin"
          className="splash-image"
        />
        <div className="splash-loading">
          <span>Loading...</span>
        </div>
      </div>
    </div>
  );
}

export default SplashScreen;
