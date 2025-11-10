import React, { useState } from 'react';
import { Character } from '../types';
import { generateActionOutcome } from '../services/geminiService';
import LoadingSpinner from './LoadingSpinner';

interface ActionResolverProps {
  character: Character;
  storyContext: string;
  onActionResolved: (outcome: string) => void;
}

const ActionResolver: React.FC<ActionResolverProps> = ({ character, storyContext, onActionResolved }) => {
  const [targetName, setTargetName] = useState('');
  const [selectedAbilityId, setSelectedAbilityId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleResolveAction = async () => {
    if (!selectedAbilityId || !targetName) {
      setError("Por favor, selecione uma habilidade e um alvo.");
      return;
    }

    const ability = character.abilities?.find(a => a.id === selectedAbilityId);
    if (!ability) {
      setError("Habilidade selecionada não encontrada.");
      return;
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      const outcome = await generateActionOutcome(
        character.name,
        ability.name,
        ability.description,
        targetName,
        storyContext
      );
      onActionResolved(outcome);
      setTargetName('');
      setSelectedAbilityId('');
    } catch (e) {
      setError("Falha ao gerar o resultado da ação.");
    } finally {
      setIsLoading(false);
    }
  };

  const selectedAbility = character.abilities?.find(a => a.id === selectedAbilityId);
  const isButtonDisabled = !selectedAbilityId || !targetName.trim() || isLoading;

  return (
    <div className="bg-gray-900/50 p-4 rounded-lg space-y-4 border border-purple-500/50">
        <h4 className="font-bold text-lg text-purple-300 text-center">Turno de: {character.name}</h4>

      {error && <p className="text-red-400 bg-red-900/50 p-2 rounded-md">{error}</p>}
      
      <div className="space-y-3">
        <div>
          <label htmlFor={`target-name-${character.id}`} className="block text-sm font-medium text-gray-300">Alvo</label>
          <input
            id={`target-name-${character.id}`}
            type="text"
            value={targetName}
            onChange={(e) => setTargetName(e.target.value)}
            placeholder="Ex: Boss, Guarda, Armadilha"
            className="mt-1 w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-purple-500 focus:border-purple-500"
          />
        </div>
        
        <div>
            <label htmlFor={`ability-select-${character.id}`} className="block text-sm font-medium text-gray-300">Habilidade</label>
            <select
                id={`ability-select-${character.id}`}
                value={selectedAbilityId}
                onChange={(e) => setSelectedAbilityId(e.target.value)}
                className="mt-1 w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-purple-500 focus:border-purple-500"
            >
                <option value="">Selecione uma habilidade</option>
                {character.abilities?.map(ability => (
                <option key={ability.id} value={ability.id} title={ability.description}>
                    {ability.name}
                </option>
                ))}
            </select>
            {selectedAbility && (selectedAbility.cost || selectedAbility.cooldown) && (
              <div className="mt-2 text-xs text-purple-300 font-mono bg-gray-800 p-2 rounded-md">
                {selectedAbility.cost && <span>Custo: {selectedAbility.cost}</span>}
                {selectedAbility.cost && selectedAbility.cooldown && <span className="mx-2">|</span>}
                {selectedAbility.cooldown && <span>Recarga: {selectedAbility.cooldown}</span>}
              </div>
            )}
        </div>
      </div>

      <div className="pt-2">
        {isLoading ? (
          <div className="flex justify-center">
            <LoadingSpinner message="Resolvendo..." />
          </div>
        ) : (
          <button
            onClick={handleResolveAction}
            disabled={isButtonDisabled}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105"
          >
            Resolver Ação com IA
          </button>
        )}
      </div>
    </div>
  );
};

export default ActionResolver;