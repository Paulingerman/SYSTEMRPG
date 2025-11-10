import React, { useState, useEffect } from 'react';
import { Campaign, GameMaster, View } from './types';
import LoginScreen from './components/LoginScreen';
import SignUpScreen from './components/SignUpScreen';
import Dashboard from './components/Dashboard';
import CampaignCreator from './components/CampaignCreator';
import Gameplay from './components/Gameplay';
import Header from './components/Header';

// AVISO: Este é um servidor de desenvolvimento local.
// Siga as instruções no arquivo README.md para iniciar seu próprio servidor backend.
const API_URL = 'http://localhost:3001'; 

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.Login);
  const [gameMaster, setGameMaster] = useState<GameMaster | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [activeCampaign, setActiveCampaign] = useState<Campaign | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);
  
  // Efeito para salvar campanhas no localStorage sempre que elas mudarem
  useEffect(() => {
    if (gameMaster?.email) {
      try {
        localStorage.setItem(`campaigns_${gameMaster.email}`, JSON.stringify(campaigns));
      } catch (error) {
        console.error("Falha ao salvar campanhas no localStorage:", error);
      }
    }
  }, [campaigns, gameMaster]);


  const navigateTo = (view: View) => {
    setAuthError(null);
    // Limpa a mensagem de sucesso ao navegar, a menos que estejamos indo para o login
    if (view !== View.Login) {
      setAuthSuccess(null);
    }
    setCurrentView(view);
  };

  const handleLogin = async (email: string, password_plaintext: string) => {
    try {
      setAuthError(null);
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: password_plaintext }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Falha no login.');
      }
      
      const loggedInGM = { name: data.name, email: data.email };
      setGameMaster(loggedInGM);
      
      // Carregar campanhas do localStorage
      const savedCampaigns = localStorage.getItem(`campaigns_${loggedInGM.email}`);
      if (savedCampaigns) {
        setCampaigns(JSON.parse(savedCampaigns));
      } else {
        setCampaigns([]);
      }

      navigateTo(View.Dashboard);

    } catch (error) {
       if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
        setAuthError(`Erro de conexão: Não foi possível conectar ao servidor. Verifique se o backend está rodando em ${API_URL}.`);
      } else if (error instanceof Error) {
        setAuthError(error.message);
      } else {
        setAuthError("Ocorreu um erro desconhecido.");
      }
    }
  };
  
  const handleSignUp = async (name: string, email: string, password_plaintext: string) => {
    try {
        setAuthError(null);
        setAuthSuccess(null);
        const response = await fetch(`${API_URL}/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password: password_plaintext }),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Falha ao criar conta.');
        }
        
        setAuthSuccess("Conta criada com sucesso! Por favor, faça o login.");
        navigateTo(View.Login);
        
    } catch (error) {
      if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
        setAuthError(`Erro de conexão: Não foi possível conectar ao servidor. Verifique se o backend está rodando em ${API_URL}.`);
      } else if (error instanceof Error) {
        setAuthError(error.message);
      } else {
        setAuthError("Ocorreu um erro desconhecido.");
      }
    }
  };

  const handleLogout = () => {
    setGameMaster(null);
    setActiveCampaign(null);
    setCampaigns([]);
    navigateTo(View.Login);
  };

  const handleCreateCampaign = (newCampaign: Campaign) => {
    setCampaigns(prev => [...prev, newCampaign]);
    navigateTo(View.Dashboard);
  };
  
  const handleUpdateCampaign = (updatedCampaign: Campaign) => {
    setCampaigns(prev => prev.map(c => c.id === updatedCampaign.id ? updatedCampaign : c));
    if (activeCampaign?.id === updatedCampaign.id) {
        setActiveCampaign(updatedCampaign);
    }
  };

  const handlePlayCampaign = (campaignId: string) => {
    const campaignToPlay = campaigns.find(c => c.id === campaignId);
    if (campaignToPlay) {
      setActiveCampaign(campaignToPlay);
      navigateTo(View.Gameplay);
    }
  };

  const renderContent = () => {
    switch (currentView) {
      case View.Login:
        return <LoginScreen onLogin={handleLogin} onNavigateToSignUp={() => navigateTo(View.SignUp)} authSuccess={authSuccess} authError={authError} />;
      case View.SignUp:
        return <SignUpScreen onSignUp={handleSignUp} onNavigateToLogin={() => navigateTo(View.Login)} authError={authError} />;
      case View.Dashboard:
        return <Dashboard 
                  campaigns={campaigns} 
                  onPlayCampaign={handlePlayCampaign} 
                  onNavigateToCreator={() => navigateTo(View.CampaignCreator)}
                />;
      case View.CampaignCreator:
        return <CampaignCreator 
                  onCreateCampaign={handleCreateCampaign} 
                  onBackToDashboard={() => navigateTo(View.Dashboard)} 
                />;
      case View.Gameplay:
        return activeCampaign ? 
               <Gameplay 
                 campaign={activeCampaign} 
                 onUpdateCampaign={handleUpdateCampaign}
                 onExit={() => {
                   setActiveCampaign(null);
                   navigateTo(View.Dashboard);
                 }}
               /> : <div>Campanha não encontrada.</div>;
      default:
        return <LoginScreen onLogin={handleLogin} onNavigateToSignUp={() => navigateTo(View.SignUp)} authSuccess={authSuccess} authError={authError}/>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-300 font-sans antialiased">
      {gameMaster && (
        <Header 
          gameMasterName={gameMaster.name} 
          onLogout={handleLogout}
          showDashboardLink={currentView !== View.Dashboard && currentView !== View.Login && currentView !== View.SignUp}
          onNavigateDashboard={() => navigateTo(View.Dashboard)}
        />
      )}
      <main className="p-4 sm:p-6 md:p-8">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;