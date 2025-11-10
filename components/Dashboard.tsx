
import React from 'react';
import { Campaign } from '../types';
import { PlusCircleIcon, BookOpenIcon, CogIcon } from './icons';

interface DashboardProps {
  campaigns: Campaign[];
  onPlayCampaign: (campaignId: string) => void;
  onNavigateToCreator: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ campaigns, onPlayCampaign, onNavigateToCreator }) => {
  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-white">Painel de Campanhas</h2>
        <button
          onClick={onNavigateToCreator}
          className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg transition-transform duration-200 transform hover:scale-105"
        >
          <PlusCircleIcon className="h-6 w-6" />
          Criar Nova Campanha
        </button>
      </div>

      {campaigns.length === 0 ? (
        <div className="text-center py-16 px-6 bg-gray-800 rounded-lg">
          <h3 className="text-xl font-semibold text-gray-300">Nenhuma campanha ainda!</h3>
          <p className="text-gray-400 mt-2">Clique em "Criar Nova Campanha" para começar sua próxima aventura.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {campaigns.map((campaign) => (
            <div key={campaign.id} className="bg-gray-800 rounded-lg shadow-lg overflow-hidden flex flex-col justify-between transition-all duration-300 hover:shadow-purple-500/20 hover:ring-1 hover:ring-purple-500">
              <div className="p-6">
                <h3 className="text-2xl font-bold text-purple-400 mb-2">{campaign.title}</h3>
                <div className="space-y-3 text-gray-400">
                    <div className="flex items-start gap-2">
                        <BookOpenIcon className="h-5 w-5 mt-1 text-purple-400 flex-shrink-0" />
                        <p><span className="font-semibold text-gray-300">História:</span> {campaign.story.substring(0, 100)}...</p>
                    </div>
                    <div className="flex items-start gap-2">
                        <CogIcon className="h-5 w-5 mt-1 text-purple-400 flex-shrink-0" />
                         <p><span className="font-semibold text-gray-300">Sistema:</span> {campaign.system.systemName}</p>
                    </div>
                </div>
                <p className="mt-4 text-sm text-gray-500">Jogadores: {campaign.characters.length}</p>
              </div>
              <div className="bg-gray-700/50 p-4">
                 <button
                    onClick={() => onPlayCampaign(campaign.id)}
                    className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition-transform duration-200 transform hover:scale-105"
                    >
                    Jogar Campanha
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
