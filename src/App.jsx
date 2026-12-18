import { useState, useEffect } from "react";
import SplashScreen from "./components/SplashScreen.jsx";
import LoginPage from "./pages/LoginPage.jsx";

function App() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="app-container">
      {showSplash ? <SplashScreen /> : <LoginPage />}
    </div>
  );
}

export default App;
