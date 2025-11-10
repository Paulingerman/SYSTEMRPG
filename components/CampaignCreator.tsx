import React, { useState } from 'react';
import { Campaign, SystemRules } from '../types';
import { generateStory, generateSystem } from '../services/geminiService';
import LoadingSpinner from './LoadingSpinner';
import { BookOpenIcon, CogIcon } from './icons';

interface CampaignCreatorProps {
  onCreateCampaign: (newCampaign: Campaign) => void;
  onBackToDashboard: () => void;
}

const CampaignCreator: React.FC<CampaignCreatorProps> = ({ onCreateCampaign, onBackToDashboard }) => {
  const [title, setTitle] = useState('');
  const [storyPrompt, setStoryPrompt] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [generatedStory, setGeneratedStory] = useState<string | null>(null);
  const [generatedSystem, setGeneratedSystem] = useState<SystemRules | null>(null);
  const [isLoadingStory, setIsLoadingStory] = useState(false);
  const [isLoadingSystem, setIsLoadingSystem] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateStory = async () => {
    if (!storyPrompt) return;
    setIsLoadingStory(true);
    setError(null);
    try {
      const story = await generateStory(storyPrompt);
      setGeneratedStory(story);
    } catch (e) {
      setError('Falha ao gerar a história.');
    } finally {
      setIsLoadingStory(false);
    }
  };

  const handleGenerateSystem = async () => {
    if (!systemPrompt) return;
    setIsLoadingSystem(true);
    setError(null);
    try {
      const system = await generateSystem(systemPrompt);
      setGeneratedSystem(system);
    } catch (e) {
      setError('Falha ao gerar as regras do sistema.');
    } finally {
      setIsLoadingSystem(false);
    }
  };

  const handleSaveCampaign = () => {
    if (title && generatedStory && generatedSystem) {
      const newCampaign: Campaign = {
        id: new Date().toISOString(),
        title,
        story: generatedStory,
        system: generatedSystem,
        characters: [],
        npcs: [],
      };
      onCreateCampaign(newCampaign);
    } else {
        setError("Por favor, forneça um título e gere uma história e um sistema antes de salvar.");
    }
  };

  const isReadyToSave = title && generatedStory && generatedSystem;

  return (
    <div className="space-y-8 max-w-4xl mx-auto animate-fade-in">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-white">Criar Nova Campanha</h2>
        <button onClick={onBackToDashboard} className="text-purple-400 hover:text-purple-300">&larr; Voltar para o Painel</button>
      </div>

      {error && <div className="bg-red-900/50 border border-red-700 text-red-300 p-3 rounded-lg">{error}</div>}
      
      <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
        <label htmlFor="campaign-title" className="block text-lg font-medium text-gray-300 mb-2">Título da Campanha</label>
        <input
            id="campaign-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex: Os Picos Sussurrantes"
            className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-purple-500 focus:border-purple-500"
        />
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Story Generation */}
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg space-y-4">
          <h3 className="text-xl font-semibold text-purple-400 flex items-center gap-2"><BookOpenIcon className="h-6 w-6"/> Crie a História</h3>
          <textarea
            value={storyPrompt}
            onChange={(e) => setStoryPrompt(e.target.value)}
            placeholder="Ex: Uma aventura de alta fantasia em um mundo de ilhas flutuantes..."
            className="w-full h-32 p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-purple-500 focus:border-purple-500"
            rows={4}
          />
          <button onClick={handleGenerateStory} disabled={isLoadingStory || !storyPrompt} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg disabled:bg-gray-600 disabled:cursor-not-allowed">
            {isLoadingStory ? 'Gerando...' : 'Gerar História'}
          </button>
          {isLoadingStory && <LoadingSpinner message="Tecendo a narrativa..." />}
          {generatedStory && (
            <div className="mt-4 p-4 bg-gray-900/50 rounded-md max-h-96 overflow-y-auto">
              <h4 className="font-semibold text-gray-300 mb-2">História Gerada:</h4>
              <p className="text-gray-400 whitespace-pre-wrap">{generatedStory}</p>
            </div>
          )}
        </div>

        {/* System Generation */}
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg space-y-4">
          <h3 className="text-xl font-semibold text-purple-400 flex items-center gap-2"><CogIcon className="h-6 w-6"/> Criar o Sistema</h3>
          <textarea
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            placeholder="Ex: Um sistema d20 simples com atributos como Força, Destreza e Magia. Defina as regras para testes de perícia."
            className="w-full h-32 p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-purple-500 focus:border-purple-500"
            rows={4}
          />
          <button onClick={handleGenerateSystem} disabled={isLoadingSystem || !systemPrompt} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg disabled:bg-gray-600 disabled:cursor-not-allowed">
            {isLoadingSystem ? 'Gerando...' : 'Gerar Sistema'}
          </button>
          {isLoadingSystem && <LoadingSpinner message="Forjando as regras..." />}
          {generatedSystem && (
            <div className="mt-4 p-4 bg-gray-900/50 rounded-md max-h-60 overflow-y-auto">
              <h4 className="font-semibold text-gray-300 mb-2">Sistema Gerado: <span className="text-purple-300">{generatedSystem.systemName}</span></h4>
              <p className="text-gray-400 text-sm">{generatedSystem.description}</p>
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <button 
            onClick={handleSaveCampaign} 
            disabled={!isReadyToSave}
            className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg text-lg disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105"
        >
          Salvar Campanha
        </button>
      </div>
    </div>
  );
};

export default CampaignCreator;