export interface User {
  name: string;
  email: string;
}

export interface GameMaster {
  name: string;
  email: string;
}

export interface Campaign {
  id: string;
  title: string;
  story: string;
  system: SystemRules;
  characters: Character[];
  npcs: NPC[];
}

export interface SystemRules {
  systemName: string;
  description: string;
  attributes: Attribute[];
  dice: string[];
  skillCheckRule: string;
}

export interface Attribute {
  name: string;
  description: string;
}

export interface Ability {
  id: string;
  name: string;
  description: string;
  cost?: string;
  cooldown?: string;
}

export interface StatusEffect {
  id: string;
  name: string;
  duration: number; // in turns, -1 for indefinite
  icon: string; // emoji
}

export interface Character {
  id: string;
  name: string;
  playerName: string;
  backstory: string;
  attributes: Record<string, number>;
  skills?: Record<string, string>; // Key: nome da perícia, Value: nome do atributo associado
  abilities?: Ability[];
  hp: number;
  maxHp: number;
  statusEffects?: StatusEffect[];
}

export interface NPC {
  id: string;
  name: string;
  hp: number;
  maxHp: number;
  abilitiesDescription?: string;
  backstory?: string;
  attributes?: Record<string, number>;
  statusEffects?: StatusEffect[];
}

export type Combatant = (Character | NPC) & {
  initiative: number;
  type: 'character' | 'npc';
};


export enum View {
  Login,
  SignUp,
  Dashboard,
  CampaignCreator,
  Gameplay,
}
