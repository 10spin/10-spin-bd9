function SplashScreen() {
  return (
    <div className="splash-screen">
      <style>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        html, body, #root {
          width: 100%;
          height: 100%;
          overflow: hidden;
          background-color: #04210e;
        }
        .app-container {
          width: 100%;
          height: 100vh;
        }
        .splash-screen {
          position: fixed;
          inset: 0;
          width: 100vw;
          height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: #04210e;
          overflow: hidden;
          z-index: 9999;
          animation: fadeIn 0.6s ease-out;
        }
        .splash-content {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: zoomIn 1.2s ease-out;
        }
        .splash-image {
          width: 100vw;
          height: 100vh;
          object-fit: cover;
          object-position: center;
          display: block;
          animation: pulse 2.5s infinite ease-in-out;
        }
        .splash-loading {
          position: absolute;
          bottom: 28px;
          left: 50%;
          transform: translateX(-50%);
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
          0% { transform: scale(0.92); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.02); }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>

      <div className="splash-content">
        <img
          src="https://i.postimg.cc/HLfsxTYr/Screenshot-20261218-233138.jpg"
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
