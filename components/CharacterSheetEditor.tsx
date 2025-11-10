import React, { useState, useEffect } from 'react';
import { Character, SystemRules, Ability } from '../types';

interface CharacterSheetEditorProps {
  system: SystemRules;
  onAddCharacter: (character: Character) => void;
  onClose: () => void;
}

const DRAFT_STORAGE_KEY = 'character_sheet_draft';

const CharacterSheetEditor: React.FC<CharacterSheetEditorProps> = ({ system, onAddCharacter, onClose }) => {
  const [name, setName] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [backstory, setBackstory] = useState('');
  const [maxHp, setMaxHp] = useState('20');
  const [attributes, setAttributes] = useState<Record<string, string>>(
    system.attributes.reduce((acc, attr) => ({ ...acc, [attr.name]: '10' }), {})
  );
  const [customAttributes, setCustomAttributes] = useState<{ id: number; name: string; value: string }[]>([]);
  const [nextId, setNextId] = useState(0);
  
  const [skills, setSkills] = useState<{ id: number; name: string; attribute: string }[]>([]);
  const [nextSkillId, setNextSkillId] = useState(0);
  
  const [abilities, setAbilities] = useState<{ id: number; name: string; description: string; cost: string; cooldown: string }[]>([]);
  const [nextAbilityId, setNextAbilityId] = useState(0);

  // Efeito para carregar o rascunho do localStorage ao montar o componente
  useEffect(() => {
    const savedDraftJSON = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (savedDraftJSON) {
      if (window.confirm('Um rascunho não salvo foi encontrado. Deseja restaurá-lo?')) {
        const savedDraft = JSON.parse(savedDraftJSON);
        setName(savedDraft.name || '');
        setPlayerName(savedDraft.playerName || '');
        setBackstory(savedDraft.backstory || '');
        setMaxHp(savedDraft.maxHp || '20');
        setAttributes(savedDraft.attributes || system.attributes.reduce((acc, attr) => ({ ...acc, [attr.name]: '10' }), {}));
        setCustomAttributes(savedDraft.customAttributes || []);
        setNextId(savedDraft.nextId || 0);
        setSkills(savedDraft.skills || []);
        setNextSkillId(savedDraft.nextSkillId || 0);
        setAbilities(savedDraft.abilities || []);
        setNextAbilityId(savedDraft.nextAbilityId || 0);
      }
    }
  }, []); // Array de dependência vazio para executar apenas na montagem

  // Efeito para salvar automaticamente as alterações no localStorage
  useEffect(() => {
    const draft = {
      name,
      playerName,
      backstory,
      maxHp,
      attributes,
      customAttributes,
      nextId,
      skills,
      nextSkillId,
      abilities,
      nextAbilityId,
    };
    
    const isDirty = name || playerName || backstory || maxHp !== '20' ||
      Object.values(attributes).some(val => val !== '10') ||
      customAttributes.some(attr => attr.name.trim() !== '') ||
      skills.some(skill => skill.name.trim() !== '') ||
      abilities.some(ability => ability.name.trim() !== '');

    if (isDirty) {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } else {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
    }
  }, [name, playerName, backstory, maxHp, attributes, customAttributes, nextId, skills, nextSkillId, abilities, nextAbilityId]);


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !playerName) return;

    // Converte todos os atributos de string para número para o objeto final do personagem
    const finalAttributes: Record<string, number> = {};

    Object.keys(attributes).forEach(attrName => {
        const numValue = parseInt(attributes[attrName], 10);
        finalAttributes[attrName] = isNaN(numValue) ? 0 : numValue;
    });

    customAttributes.forEach(attr => {
      if (attr.name.trim()) {
        const numValue = parseInt(attr.value, 10);
        finalAttributes[attr.name.trim()] = isNaN(numValue) ? 0 : numValue;
      }
    });
    
    // Processa as perícias
    const finalSkills: Record<string, string> = {};
    skills.forEach(skill => {
        if (skill.name.trim() && skill.attribute) {
            finalSkills[skill.name.trim()] = skill.attribute;
        }
    });
    
    // Processa as habilidades
    const finalAbilities: Ability[] = abilities
      .filter(ability => ability.name.trim() !== '')
      .map(ability => ({
        id: `${new Date().toISOString()}-${ability.id}`,
        name: ability.name.trim(),
        description: ability.description.trim(),
        cost: ability.cost.trim() || undefined,
        cooldown: ability.cooldown.trim() || undefined,
    }));

    const finalMaxHp = parseInt(maxHp, 10) || 0;

    const newCharacter: Character = {
      id: new Date().toISOString(),
      name,
      playerName,
      backstory,
      attributes: finalAttributes,
      skills: finalSkills,
      abilities: finalAbilities,
      maxHp: finalMaxHp,
      hp: finalMaxHp, // Personagem começa com vida cheia
      statusEffects: [],
    };
    onAddCharacter(newCharacter);
    localStorage.removeItem(DRAFT_STORAGE_KEY); // Limpa o rascunho após salvar
    onClose();
  };

  const handleAttributeChange = (attrName: string, value: string) => {
    // Permite apenas strings vazias ou inteiros não negativos
    if (/^\d*$/.test(value)) {
      setAttributes(prev => ({ ...prev, [attrName]: value }));
    }
  };
  
  const handleMaxHpChange = (value: string) => {
    if (/^\d*$/.test(value)) {
      setMaxHp(value);
    }
  };

  const handleAddCustomAttribute = () => {
    setCustomAttributes([...customAttributes, { id: nextId, name: '', value: '10' }]);
    setNextId(nextId + 1);
  };

  const handleCustomAttributeChange = (id: number, field: 'name' | 'value', text: string) => {
    if (field === 'value') {
      // Permite apenas strings vazias ou inteiros não negativos
      if (/^\d*$/.test(text)) {
        setCustomAttributes(
          customAttributes.map(attr =>
            attr.id === id ? { ...attr, [field]: text } : attr
          )
        );
      }
    } else { // Para o campo 'name'
      setCustomAttributes(
        customAttributes.map(attr =>
          attr.id === id ? { ...attr, [field]: text } : attr
        )
      );
    }
  };

  const handleRemoveCustomAttribute = (id: number) => {
    setCustomAttributes(customAttributes.filter(attr => attr.id !== id));
  };

  const handleAddSkill = () => {
    const defaultAttribute = system.attributes.length > 0 ? system.attributes[0].name : '';
    setSkills([...skills, { id: nextSkillId, name: '', attribute: defaultAttribute }]);
    setNextSkillId(nextSkillId + 1);
  };

  const handleSkillChange = (id: number, field: 'name' | 'attribute', value: string) => {
    setSkills(
      skills.map(skill =>
        skill.id === id ? { ...skill, [field]: value } : skill
      )
    );
  };

  const handleRemoveSkill = (id: number) => {
    setSkills(skills.filter(skill => skill.id !== id));
  };
  
  const handleAddAbility = () => {
    setAbilities([...abilities, { id: nextAbilityId, name: '', description: '', cost: '', cooldown: '' }]);
    setNextAbilityId(nextAbilityId + 1);
  };

  const handleAbilityChange = (id: number, field: 'name' | 'description' | 'cost' | 'cooldown', value: string) => {
    setAbilities(
      abilities.map(ability =>
        ability.id === id ? { ...ability, [field]: value } : ability
      )
    );
  };

  const handleRemoveAbility = (id: number) => {
    setAbilities(abilities.filter(ability => ability.id !== id));
  };


  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 animate-fade-in">
      <div className="bg-gray-800 rounded-lg shadow-2xl p-8 w-full max-w-2xl space-y-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-purple-400">Criar Personagem</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl font-bold">&times;</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
                <label htmlFor="char-name" className="block text-sm font-medium text-gray-300">Nome do Personagem</label>
                <input
                id="char-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="mt-1 w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-purple-500 focus:border-purple-500"
                />
            </div>
            <div>
                <label htmlFor="player-name" className="block text-sm font-medium text-gray-300">Nome do Jogador</label>
                <input
                id="player-name"
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                required
                className="mt-1 w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-purple-500 focus:border-purple-500"
                />
            </div>
          </div>

          <div>
              <label htmlFor="char-max-hp" className="block text-sm font-medium text-gray-300">Pontos de Vida Máximos</label>
              <input
                  id="char-max-hp"
                  type="number"
                  min="0"
                  value={maxHp}
                  onChange={(e) => handleMaxHpChange(e.target.value)}
                  className="mt-1 w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-purple-500 focus:border-purple-500"
              />
          </div>
          
          <div>
            <label htmlFor="char-backstory" className="block text-sm font-medium text-gray-300">História de Fundo</label>
            <textarea
              id="char-backstory"
              value={backstory}
              onChange={(e) => setBackstory(e.target.value)}
              rows={3}
              className="mt-1 w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-purple-500 focus:border-purple-500"
            />
          </div>

          <fieldset>
            <legend className="text-lg font-medium text-gray-300 mb-2">Atributos do Sistema</legend>
            <div className="grid grid-cols-3 gap-4">
              {system.attributes.map(attr => (
                <div key={attr.name}>
                  <label htmlFor={`attr-${attr.name}`} className="block text-sm font-medium text-gray-400" title={attr.description}>{attr.name}</label>
                  <input
                    id={`attr-${attr.name}`}
                    type="number"
                    min="0"
                    value={attributes[attr.name]}
                    onChange={(e) => handleAttributeChange(attr.name, e.target.value)}
                    className="mt-1 w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-purple-500 focus:border-purple-500"
                  />
                </div>
              ))}
            </div>
          </fieldset>
          
          <fieldset>
            <legend className="text-lg font-medium text-gray-300 mb-2">Atributos Personalizados</legend>
            <div className="space-y-3">
              {customAttributes.map((attr) => (
                <div key={attr.id} className="flex items-center gap-2 animate-fade-in">
                  <input
                    type="text"
                    placeholder="Nome do Atributo"
                    value={attr.name}
                    onChange={(e) => handleCustomAttributeChange(attr.id, 'name', e.target.value)}
                    className="flex-grow p-2 bg-gray-900/50 border border-gray-600 rounded-md focus:ring-purple-500 focus:border-purple-500"
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Valor"
                    value={attr.value}
                    onChange={(e) => handleCustomAttributeChange(attr.id, 'value', e.target.value)}
                    className="w-24 p-2 bg-gray-900/50 border border-gray-600 rounded-md focus:ring-purple-500 focus:border-purple-500"
                  />
                  <button type="button" onClick={() => handleRemoveCustomAttribute(attr.id)} className="text-red-500 hover:text-red-400 p-1 rounded-full hover:bg-red-500/10 text-xl font-bold flex-shrink-0">
                    &times;
                  </button>
                </div>
              ))}
            </div>
            <button type="button" onClick={handleAddCustomAttribute} className="mt-3 text-sm text-purple-400 hover:text-purple-300 font-semibold">
              + Adicionar Atributo
            </button>
          </fieldset>

          <fieldset>
            <legend className="text-lg font-medium text-gray-300 mb-2">Perícias</legend>
            <div className="space-y-3">
              {skills.map((skill) => (
                <div key={skill.id} className="flex items-center gap-2 animate-fade-in">
                  <input
                    type="text"
                    placeholder="Nome da Perícia"
                    value={skill.name}
                    onChange={(e) => handleSkillChange(skill.id, 'name', e.target.value)}
                    className="flex-grow p-2 bg-gray-900/50 border border-gray-600 rounded-md focus:ring-purple-500 focus:border-purple-500"
                  />
                  <select
                    value={skill.attribute}
                    onChange={(e) => handleSkillChange(skill.id, 'attribute', e.target.value)}
                    className="w-40 p-2 bg-gray-900/50 border border-gray-600 rounded-md focus:ring-purple-500 focus:border-purple-500"
                  >
                    {system.attributes.map(attr => (
                      <option key={attr.name} value={attr.name}>{attr.name}</option>
                    ))}
                  </select>
                  <button type="button" onClick={() => handleRemoveSkill(skill.id)} className="text-red-500 hover:text-red-400 p-1 rounded-full hover:bg-red-500/10 text-xl font-bold flex-shrink-0">
                    &times;
                  </button>
                </div>
              ))}
            </div>
            <button type="button" onClick={handleAddSkill} className="mt-3 text-sm text-purple-400 hover:text-purple-300 font-semibold">
              + Adicionar Perícia
            </button>
          </fieldset>
          
           <fieldset>
            <legend className="text-lg font-medium text-gray-300 mb-2">Habilidades / Ações</legend>
            <div className="space-y-4">
              {abilities.map((ability) => (
                <div key={ability.id} className="p-4 bg-gray-900/50 rounded-lg border border-gray-700 animate-fade-in space-y-3 relative">
                   <button type="button" onClick={() => handleRemoveAbility(ability.id)} className="absolute top-2 right-2 text-red-500 hover:text-red-400 p-1 rounded-full hover:bg-red-500/10 text-2xl font-bold leading-none">
                      &times;
                    </button>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                     <div className="md:col-span-3">
                        <label className="text-sm font-medium text-gray-400">Nome da Habilidade</label>
                        <input
                            type="text"
                            placeholder="Ex: Bola de Fogo"
                            value={ability.name}
                            onChange={(e) => handleAbilityChange(ability.id, 'name', e.target.value)}
                            className="mt-1 w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-purple-500 focus:border-purple-500"
                        />
                    </div>
                    <div>
                        <label className="text-sm font-medium text-gray-400">Custo</label>
                        <input
                            type="text"
                            placeholder="Ex: 10 Mana"
                            value={ability.cost}
                            onChange={(e) => handleAbilityChange(ability.id, 'cost', e.target.value)}
                            className="mt-1 w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-purple-500 focus:border-purple-500"
                        />
                    </div>
                     <div>
                        <label className="text-sm font-medium text-gray-400">Recarga</label>
                        <input
                            type="text"
                            placeholder="Ex: 3 Rodadas"
                            value={ability.cooldown}
                            onChange={(e) => handleAbilityChange(ability.id, 'cooldown', e.target.value)}
                            className="mt-1 w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-purple-500 focus:border-purple-500"
                        />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-400">Descrição</label>
                    <textarea
                        placeholder="O que esta habilidade faz?"
                        value={ability.description}
                        onChange={(e) => handleAbilityChange(ability.id, 'description', e.target.value)}
                        rows={2}
                        className="mt-1 w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-purple-500 focus:border-purple-500"
                    />
                  </div>
                </div>
              ))}
            </div>
            <button type="button" onClick={handleAddAbility} className="mt-3 text-sm text-purple-400 hover:text-purple-300 font-semibold">
              + Adicionar Habilidade
            </button>
          </fieldset>

          <div className="flex justify-end pt-4 space-x-4">
            <button type="button" onClick={onClose} className="py-2 px-4 bg-gray-600 hover:bg-gray-500 text-white rounded-lg">Cancelar</button>
            <button type="submit" className="py-2 px-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg">Salvar Personagem</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CharacterSheetEditor;