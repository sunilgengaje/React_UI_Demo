// src/App.tsx
import React from "react";
import LoginCard from "./components/LoginCard";
import "./App.css";

const App: React.FC = () => {
  return (
    <div className="login-container">
      <div className="login-right">
        <LoginCard />
      </div>
    </div>
  );
};

export default App;
