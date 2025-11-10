import React, { useState } from 'react';
import { Character } from '../types';
import { TargetIcon } from './icons';

interface CharacterCardProps {
  character: Character;
  onFocusCharacter?: (characterId: string) => void;
}

const CharacterCard: React.FC<CharacterCardProps> = ({ character, onFocusCharacter }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const hpPercentage = character.maxHp > 0 ? (character.hp / character.maxHp) * 100 : 0;

  return (
    <div className="bg-gray-700/50 rounded-lg transition-all duration-300">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full text-left p-3 flex justify-between items-center"
        aria-expanded={isExpanded}
      >
        <div className="flex items-center gap-2">
           {onFocusCharacter && (
            <button 
              onClick={(e) => {
                e.stopPropagation(); // Impede que o acordeão abra/feche
                onFocusCharacter(character.id);
              }}
              title={`Focar em ${character.name} no combate`}
              className="text-gray-400 hover:text-purple-400 transition-colors"
            >
              <TargetIcon className="h-5 w-5" />
            </button>
          )}
          <div>
            <p className="font-bold text-purple-300 text-lg">{character.name}</p>
            <p className="text-sm text-gray-400">Jogador: {character.playerName}</p>
          </div>
        </div>
        <svg
          className={`h-6 w-6 text-gray-400 transform transition-transform duration-200 ${
            isExpanded ? 'rotate-180' : ''
          }`}
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {isExpanded && (
        <div className="p-4 border-t border-gray-600 animate-fade-in space-y-4">

           <div>
            <h4 className="font-semibold text-gray-300 mb-1 text-sm">Pontos de Vida:</h4>
            <div className="w-full bg-red-900 rounded-full h-2.5">
                <div 
                    className="bg-red-500 h-2.5 rounded-full transition-all duration-300" 
                    style={{ width: `${hpPercentage}%` }}
                ></div>
            </div>
            <p className="text-right text-sm font-mono text-gray-300">{character.hp} / {character.maxHp}</p>
          </div>

          <div>
            <h4 className="font-semibold text-gray-300 mb-2">Atributos:</h4>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
              {Object.entries(character.attributes).map(([attr, value]) => (
                <div key={attr} className="flex justify-between">
                  <span className="text-gray-400">{attr}:</span>
                  <span className="font-semibold text-gray-200">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {character.skills && Object.keys(character.skills).length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-300 mb-2">Perícias:</h4>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                {Object.entries(character.skills).map(([skillName, attribute]) => (
                  <div key={skillName} className="flex justify-between">
                    <span className="text-gray-400" title={`Baseado em ${attribute}`}>{skillName}:</span>
                    {/* FIX: Cast `attribute` to string to resolve TypeScript error where it was inferred as 'unknown'. */}
                    <span className="font-semibold text-gray-200">({(attribute as string).substring(0, 3)})</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {character.abilities && character.abilities.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-300 mb-2">Habilidades:</h4>
              <ul className="space-y-2 text-sm">
                {character.abilities.map(ability => (
                  <li key={ability.id}>
                    <p className="font-semibold text-gray-200">
                      {ability.name}
                      {(ability.cost || ability.cooldown) && (
                        <span className="ml-2 text-xs font-mono text-purple-300">
                          {ability.cost && `[${ability.cost}]`} {ability.cooldown && `(${ability.cooldown})`}
                        </span>
                      )}
                    </p>
                    <p className="text-gray-400 pl-2">{ability.description}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {character.backstory && (
             <div>
                <h4 className="font-semibold text-gray-300 mb-2">História de Fundo:</h4>
                <p className="text-gray-400 text-sm whitespace-pre-wrap">{character.backstory}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CharacterCard;