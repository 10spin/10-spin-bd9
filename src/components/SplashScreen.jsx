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
          position: relative;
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
        .splash-loading-box {
          position: absolute;
          bottom: 40px;
          left: 50%;
          transform: translateX(-50%);
          width: 150px;
          padding: 22px 16px 18px;
          border-radius: 24px;
          background: rgba(70, 70, 70, 0.92);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 16px;
          z-index: 10;
        }
        .spinner {
          position: relative;
          width: 54px;
          height: 54px;
        }
        .spinner span {
          position: absolute;
          top: 0;
          left: 50%;
          width: 6px;
          height: 16px;
          margin-left: -3px;
          border-radius: 4px;
          background: #ffffff;
          transform-origin: 3px 27px;
          animation: spinnerFade 1s linear infinite;
        }
        .spinner span:nth-child(1) { transform: rotate(0deg); animation-delay: -0.875s; }
        .spinner span:nth-child(2) { transform: rotate(45deg); animation-delay: -0.75s; }
        .spinner span:nth-child(3) { transform: rotate(90deg); animation-delay: -0.625s; }
        .spinner span:nth-child(4) { transform: rotate(135deg); animation-delay: -0.5s; }
        .spinner span:nth-child(5) { transform: rotate(180deg); animation-delay: -0.375s; }
        .spinner span:nth-child(6) { transform: rotate(225deg); animation-delay: -0.25s; }
        .spinner span:nth-child(7) { transform: rotate(270deg); animation-delay: -0.125s; }
        .spinner span:nth-child(8) { transform: rotate(315deg); animation-delay: 0s; }

        .splash-loading-text {
          font-size: 20px;
          font-weight: 400;
          letter-spacing: 0.5px;
          color: #ffffff;
          font-family: "Segoe UI", Roboto, sans-serif;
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
        @keyframes spinnerFade {
          0% { opacity: 1; }
          100% { opacity: 0.15; }
        }
      `}</style>

      <div className="splash-content">
        <img
          src="https://i.postimg.cc/HLfsxTYr/Screenshot-20261218-233138.jpg"
          alt="10 Spin"
          className="splash-image"
        />

        <div className="splash-loading-box">
          <div className="spinner">
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
          </div>
          <div className="splash-loading-text">Loading...</div>
        </div>
      </div>
    </div>
  );
}

export default SplashScreen;
