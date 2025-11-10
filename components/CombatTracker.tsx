import React, { useState, useEffect } from 'react';
import { Character, NPC, Combatant } from '../types';
import { generateNpcActionOutcome } from '../services/geminiService';
import ActionResolver from './ActionResolver';
import { SwordIcon } from './icons';
import LoadingSpinner from './LoadingSpinner';

interface CombatTrackerProps {
  characters: Character[];
  storyContext: string;
  onActionResolved: (outcome: string) => void;
  onCharacterUpdate: (character: Character) => void;
  focusedCharacterId: string | null;
  onFocusHandled: () => void;
}

const CombatTracker: React.FC<CombatTrackerProps> = ({ characters, storyContext, onActionResolved, onCharacterUpdate, focusedCharacterId, onFocusHandled }) => {
  const [isCombatActive, setIsCombatActive] = useState(false);
  const [npcs, setNpcs] = useState<NPC[]>([]);
  const [turnOrder, setTurnOrder] = useState<Combatant[]>([]);
  const [currentTurnIndex, setCurrentTurnIndex] = useState(0);

  const [newNpcName, setNewNpcName] = useState('');
  const [newNpcHp, setNewNpcHp] = useState('');
  const [newNpcAbilities, setNewNpcAbilities] = useState('');
  
  const [npcActionTarget, setNpcActionTarget] = useState('');
  const [isResolvingNpc, setIsResolvingNpc] = useState(false);

  useEffect(() => {
    if (focusedCharacterId && isCombatActive) {
      const focusedIndex = turnOrder.findIndex(c => c.id === focusedCharacterId);
      if (focusedIndex !== -1) {
        setCurrentTurnIndex(focusedIndex);
      }
      onFocusHandled(); // Reseta o foco no componente pai
    }
  }, [focusedCharacterId, isCombatActive, turnOrder, onFocusHandled]);

  const handleAddNpc = () => {
    if (newNpcName.trim() && newNpcHp.trim()) {
      const hp = parseInt(newNpcHp, 10);
      if (!isNaN(hp) && hp > 0) {
        const newNpc: NPC = {
          id: `npc-${new Date().toISOString()}-${Math.random()}`,
          name: newNpcName.trim(),
          maxHp: hp,
          hp: hp,
          abilitiesDescription: newNpcAbilities.trim() || undefined,
        };
        setNpcs(prevNpcs => [...prevNpcs, newNpc]);

        if (isCombatActive) {
            const newCombatant: Combatant = {
                ...newNpc,
                type: 'npc',
                initiative: Math.floor(Math.random() * 20) + 1,
            };
            const newTurnOrder = [...turnOrder, newCombatant].sort((a, b) => b.initiative - a.initiative);
            setTurnOrder(newTurnOrder);
        }

        setNewNpcName('');
        setNewNpcHp('');
        setNewNpcAbilities('');
      }
    }
  };
  
  const handleRemoveNpc = (npcId: string) => {
    setNpcs(npcs.filter(npc => npc.id !== npcId));
     if (isCombatActive) {
      setTurnOrder(turnOrder.filter(c => c.id !== npcId));
    }
  };

  const startCombat = () => {
    const allCharacters: Combatant[] = characters.map(c => ({
      ...c,
      type: 'character',
      initiative: Math.floor(Math.random() * 20) + 1,
    }));
    const allNpcs: Combatant[] = npcs.map(n => ({
      ...n,
      type: 'npc',
      initiative: Math.floor(Math.random() * 20) + 1,
    }));

    const combatants = [...allCharacters, ...allNpcs];
    combatants.sort((a, b) => b.initiative - a.initiative);
    
    setTurnOrder(combatants);
    setCurrentTurnIndex(0);
    setIsCombatActive(true);
  };

  const endCombat = () => {
    setIsCombatActive(false);
    setTurnOrder([]);
    // Mantém os NPCs para o caso de querer iniciar outro combate com eles
  };
  
  const nextTurn = () => {
    setCurrentTurnIndex((prevIndex) => (prevIndex + 1) % turnOrder.length);
    setNpcActionTarget(''); // Limpa o alvo da ação do NPC
  };

  const handleHpChange = (combatantId: string, newHp: number) => {
    const updatedTurnOrder = turnOrder.map(c => {
      if (c.id === combatantId) {
        const clampedHp = Math.max(0, Math.min(c.maxHp, newHp));
        const updatedCombatant = { ...c, hp: clampedHp };

        if (updatedCombatant.type === 'character') {
          onCharacterUpdate(updatedCombatant as Character);
        }
        return updatedCombatant;
      }
      return c;
    });
    setTurnOrder(updatedTurnOrder);
  };
  
  const handleInitiativeChange = (id: string, value: string) => {
    const newInitiative = parseInt(value, 10);
    if (!isNaN(newInitiative)) {
        setTurnOrder(turnOrder.map(c => c.id === id ? { ...c, initiative: newInitiative } : c));
    }
  };
  
  const reorderTurns = () => {
    const sorted = [...turnOrder].sort((a, b) => b.initiative - a.initiative);
    setTurnOrder(sorted);
  };

  const handleNpcAction = async () => {
      const activeCombatant = turnOrder[currentTurnIndex];
      if (!npcActionTarget || activeCombatant.type !== 'npc') return;
      
      setIsResolvingNpc(true);
      const targetCharacter = characters.find(c => c.id === npcActionTarget);
      const npc = activeCombatant as NPC;

      try {
          const outcome = await generateNpcActionOutcome(
              npc.name,
              npc.abilitiesDescription,
              targetCharacter?.name || 'alvo desconhecido',
              storyContext
          );
          onActionResolved(outcome);
      } catch (error) {
          onActionResolved(`Ocorreu um erro ao resolver a ação de ${activeCombatant.name}.`);
      } finally {
          setIsResolvingNpc(false);
      }
  };

  const renderCombatantActions = () => {
    if (turnOrder.length === 0) return null;
    const activeCombatant = turnOrder[currentTurnIndex];

    if (activeCombatant.type === 'character') {
      return (
        <ActionResolver 
          character={activeCombatant as Character}
          storyContext={storyContext}
          onActionResolved={onActionResolved}
        />
      );
    }
    
    if (activeCombatant.type === 'npc') {
      return (
        <div className="bg-gray-900/50 p-4 rounded-lg space-y-4 border border-red-500/50">
            <h4 className="font-bold text-lg text-red-300 text-center">Turno de: {activeCombatant.name}</h4>
            <div>
                <label htmlFor="npc-target-select" className="block text-sm font-medium text-gray-300">Alvo</label>
                <select
                    id="npc-target-select"
                    value={npcActionTarget}
                    onChange={(e) => setNpcActionTarget(e.target.value)}
                    className="mt-1 w-full p-2 bg-gray-700 border border-gray-600 rounded-md"
                >
                    <option value="">Selecione um alvo</option>
                    {characters.filter(c => c.hp > 0).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
            </div>
            {isResolvingNpc ? (
                <LoadingSpinner message="Atacando..." />
            ) : (
                <button onClick={handleNpcAction} disabled={!npcActionTarget} className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg disabled:bg-gray-600">
                    Gerar Acao do NPC
                  </button>
            )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
      <h3 className="text-xl font-semibold mb-4 text-white flex items-center gap-2"><SwordIcon className="h-6 w-6 text-purple-400"/> Painel de Combate</h3>

        <div className="space-y-4 mb-4">
          <div>
            <h4 className="text-lg font-medium text-gray-300 mb-2">Gerenciar NPCs</h4>
            <div className="flex gap-2">
              <input type="text" placeholder="Nome do NPC" value={newNpcName} onChange={e => setNewNpcName(e.target.value)} className="flex-grow p-2 bg-gray-700 border border-gray-600 rounded-md" />
              <input type="number" placeholder="PV Máx" value={newNpcHp} onChange={e => setNewNpcHp(e.target.value)} className="w-24 p-2 bg-gray-700 border border-gray-600 rounded-md" />
              <button onClick={handleAddNpc} className="bg-blue-600 hover:bg-blue-700 text-white font-bold p-2 rounded-md">+</button>
            </div>
             <textarea 
              placeholder="Habilidades do NPC (opcional)" 
              value={newNpcAbilities} 
              onChange={e => setNewNpcAbilities(e.target.value)} 
              className="mt-2 w-full p-2 bg-gray-700 border border-gray-600 rounded-md text-sm"
              rows={2}
            />
            {npcs.length > 0 && (
                <ul className="mt-2 space-y-1 max-h-40 overflow-y-auto pr-2">
                    {npcs.map(npc => (
                        <li key={npc.id} className="flex justify-between items-center bg-gray-700/50 p-2 rounded-md">
                            <div>
                                <span className="font-semibold">{npc.name} ({npc.maxHp} PV)</span>
                                {npc.abilitiesDescription && <p className="text-xs text-gray-400 italic truncate" title={npc.abilitiesDescription}>{npc.abilitiesDescription}</p>}
                            </div>
                            <button onClick={() => handleRemoveNpc(npc.id)} className="text-red-500 hover:text-red-400 font-bold">&times;</button>
                        </li>
                    ))}
                </ul>
            )}
          </div>
        </div>

      {!isCombatActive ? (
          <button onClick={startCombat} disabled={characters.length === 0 && npcs.length === 0} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg disabled:bg-gray-600">
            Iniciar Combate
          </button>
      ) : (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h4 className="text-lg font-bold text-gray-300">Ordem de Turno</h4>
                <div className="flex items-center gap-2">
                    <button onClick={reorderTurns} className="bg-purple-600 hover:bg-purple-500 text-white font-semibold py-1 px-3 rounded-md text-sm">Reordenar Turno</button>
                    <button onClick={endCombat} className="bg-red-800 hover:bg-red-700 text-white font-semibold py-1 px-3 rounded-md text-sm">Encerrar Combate</button>
                </div>
            </div>
          <ul className="space-y-3 max-h-96 overflow-y-auto pr-2">
            {turnOrder.map((c, index) => (
              <li key={c.id} className={`p-3 rounded-md transition-all duration-300 ${index === currentTurnIndex ? 'bg-purple-900/50 ring-2 ring-purple-500' : 'bg-gray-700/50'}`}>
                <div className="flex justify-between items-center mb-2">
                  <span className={`font-bold ${c.type === 'character' ? 'text-green-300' : 'text-red-300'}`}>{c.name}</span>
                  <div className="flex items-center gap-2">
                    <label htmlFor={`init-${c.id}`} className="text-sm text-gray-400">Iniciativa:</label>
                    <input 
                      id={`init-${c.id}`}
                      type="number"
                      value={c.initiative}
                      onChange={(e) => handleInitiativeChange(c.id, e.target.value)}
                      className="w-16 p-1 text-center bg-gray-900/70 border border-gray-600 rounded-md"
                    />
                  </div>
                </div>
                <div className="w-full bg-red-900 rounded-full h-2">
                  <div className="bg-red-500 h-2 rounded-full" style={{ width: `${(c.hp / c.maxHp) * 100}%` }}></div>
                </div>
                <div className="flex justify-end items-center gap-2 mt-1">
                    <span className="text-sm font-mono text-gray-300">{c.hp} / {c.maxHp}</span>
                    <input 
                        type="number"
                        className="w-20 p-1 text-center bg-gray-900/70 border border-gray-600 rounded-md"
                        placeholder="Dano"
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                const value = parseInt((e.target as HTMLInputElement).value, 10);
                                if (!isNaN(value)) {
                                    handleHpChange(c.id, c.hp - value);
                                    (e.target as HTMLInputElement).value = '';
                                }
                            }
                        }}
                    />
                </div>
              </li>
            ))}
          </ul>
          
          <div className="mt-4">
            {renderCombatantActions()}
          </div>
          
          <button onClick={nextTurn} className="w-full mt-4 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg">
            Proximo Turno
          </button>
        </div>
      )}
    </div>
  );
};

export default CombatTracker;