
import React from 'react';

interface HeaderProps {
  gameMasterName: string;
  onLogout: () => void;
  showDashboardLink: boolean;
  onNavigateDashboard: () => void;
}

const Header: React.FC<HeaderProps> = ({ gameMasterName, onLogout, showDashboardLink, onNavigateDashboard }) => {
  return (
    <header className="bg-gray-800 shadow-lg p-4 flex justify-between items-center">
      <h1 className="text-xl md:text-2xl font-bold text-purple-400 tracking-wider font-mono">
        MESTRE DE RPG GEMINI
      </h1>
      <div className="flex items-center space-x-4">
        {showDashboardLink && (
            <button
                onClick={onNavigateDashboard}
                className="text-gray-300 hover:text-white transition-colors duration-200"
            >
                Painel
            </button>
        )}
        <span className="text-gray-400 hidden sm:block">Bem-vindo, <span className="font-semibold text-purple-300">{gameMasterName}</span></span>
        <button
          onClick={onLogout}
          className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-transform duration-200 transform hover:scale-105"
        >
          Sair
        </button>
      </div>
    </header>
  );
};

export default Header;
