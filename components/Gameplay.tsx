import React, { useState } from 'react';
import { Campaign, Character, NPC } from '../types';
import DiceRoller from './DiceRoller';
import CharacterSheetEditor from './CharacterSheetEditor';
import CharacterCard from './CharacterCard';
import CombatTracker from './CombatTracker';
import { UserGroupIcon } from './icons';
import { generateNpcsFromStory } from '../services/geminiService';

interface GameplayProps {
  campaign: Campaign;
  onUpdateCampaign: (updatedCampaign: Campaign) => void;
  onExit: () => void;
}

const Gameplay: React.FC<GameplayProps> = ({ campaign, onUpdateCampaign, onExit }) => {
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editableStory, setEditableStory] = useState(campaign.story);
  const [showSaveConfirmation, setShowSaveConfirmation] = useState(false);
  const [focusedCharacterId, setFocusedCharacterId] = useState<string | null>(null);
  const [isGeneratingNpcs, setIsGeneratingNpcs] = useState(false);
  
  const handleAddCharacter = (newCharacter: Character) => {
    const updatedCampaign = {
      ...campaign,
      characters: [...campaign.characters, newCharacter],
    };
    onUpdateCampaign(updatedCampaign);
  };

  const handleUpdateNpcs = (updatedNpcs: NPC[]) => {
    const updatedCampaign = { ...campaign, npcs: updatedNpcs };
    onUpdateCampaign(updatedCampaign);
  };

  const handleSaveGame = () => {
    const updatedCampaign = {
      ...campaign,
      story: editableStory,
    };
    onUpdateCampaign(updatedCampaign);
    setShowSaveConfirmation(true);
    setTimeout(() => setShowSaveConfirmation(false), 2000);
  };

  const handleActionResolved = (outcome: string) => {
    const formattedOutcome = `\n\n---\n\n${outcome}`;
    setEditableStory(prevStory => prevStory + formattedOutcome);
  };

  const handleCharacterUpdate = (updatedCharacter: Character) => {
    const updatedCampaign = {
        ...campaign,
        characters: campaign.characters.map(c => 
            c.id === updatedCharacter.id ? updatedCharacter : c
        ),
    };
    onUpdateCampaign(updatedCampaign);
  };

  const handleFocusCharacter = (characterId: string) => {
    setFocusedCharacterId(characterId);
  };

  const handleGenerateNpcsFromStory = async () => {
    setIsGeneratingNpcs(true);
    const generatedNpcs = await generateNpcsFromStory(editableStory, campaign.system);
    setIsGeneratingNpcs(false);

    if (generatedNpcs && generatedNpcs.length > 0) {
        const currentNpcNames = (campaign.npcs || []).map(npc => npc.name.toLowerCase());
        const newNpcsToAdd = generatedNpcs.filter(
            newNpc => !currentNpcNames.includes(newNpc.name.toLowerCase())
        );

        if (newNpcsToAdd.length > 0) {
            const updatedCampaign = {
                ...campaign,
                npcs: [...(campaign.npcs || []), ...newNpcsToAdd],
            };
            onUpdateCampaign(updatedCampaign);
        }
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
      {/* Main Content: Story */}
      <div className="lg:col-span-2 bg-gray-800 p-6 rounded-lg shadow-lg flex flex-col">
        <div className="flex justify-between items-center mb-4">
            <h2 className="text-3xl font-bold text-purple-400">{campaign.title}</h2>
            <button onClick={onExit} className="text-purple-400 hover:text-purple-300">&larr; Sair para o Painel</button>
        </div>
        <textarea
          value={editableStory}
          onChange={(e) => setEditableStory(e.target.value)}
          className="prose prose-invert prose-lg max-w-none text-gray-300 whitespace-pre-wrap bg-gray-900/50 rounded-md p-4 flex-grow w-full focus:ring-purple-500 focus:border-purple-500 min-h-[50vh]"
          aria-label="História da Campanha"
        />
        <div className="mt-4 flex justify-between items-center gap-4">
            <button 
                onClick={handleGenerateNpcsFromStory} 
                disabled={isGeneratingNpcs}
                className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg disabled:bg-gray-600 flex items-center justify-center gap-2"
            >
                {isGeneratingNpcs && <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>}
                {isGeneratingNpcs ? 'Analisando...' : 'Analisar História para NPCs'}
            </button>
            <div className="flex items-center gap-4">
                {showSaveConfirmation && (
                <span className="text-green-400 animate-fade-in">Jogo salvo com sucesso!</span>
                )}
                <button onClick={handleSaveGame} className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-lg">
                    Salvar Jogo
                </button>
            </div>
        </div>
      </div>

      {/* Sidebar: Characters & Dice */}
      <div className="space-y-6">
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
          <h3 className="text-xl font-semibold mb-4 text-white flex items-center gap-2"><UserGroupIcon className="h-6 w-6 text-purple-400"/> Personagens dos Jogadores</h3>
          <div className="space-y-4 max-h-80 overflow-y-auto pr-2">
            {campaign.characters.length > 0 ? (
              campaign.characters.map(char => (
                <CharacterCard 
                  key={char.id} 
                  character={char} 
                  onFocusCharacter={handleFocusCharacter}
                />
              ))
            ) : (
              <p className="text-gray-400 italic">Nenhum personagem adicionado ainda.</p>
            )}
          </div>
          <button onClick={() => setIsEditorOpen(true)} className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg">
            Adicionar Personagem
          </button>
        </div>
        
        <CombatTracker
          characters={campaign.characters}
          npcs={campaign.npcs || []}
          onUpdateNpcs={handleUpdateNpcs}
          storyContext={editableStory}
          onActionResolved={handleActionResolved}
          onCharacterUpdate={handleCharacterUpdate}
          focusedCharacterId={focusedCharacterId}
          onFocusHandled={() => setFocusedCharacterId(null)}
          system={campaign.system}
        />

        <DiceRoller dice={campaign.system.dice} />
        
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
            <h3 className="text-xl font-semibold mb-2 text-white">Regras do Sistema</h3>
            <p className="text-gray-400 italic">{campaign.system.systemName}</p>
            <p className="text-gray-300 mt-2">{campaign.system.skillCheckRule}</p>
        </div>
      </div>

      {isEditorOpen && (
        <CharacterSheetEditor 
          system={campaign.system}
          onAddCharacter={handleAddCharacter}
          onClose={() => setIsEditorOpen(false)}
        />
      )}
    </div>
  );
};

export default Gameplay;