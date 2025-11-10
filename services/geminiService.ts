
import { GoogleGenAI, Type } from "@google/genai";
import { SystemRules, NPC } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const systemGenerationSchema = {
    type: Type.OBJECT,
    properties: {
        systemName: { 
            type: Type.STRING,
            description: "Um nome legal e temático para o sistema de RPG."
        },
        description: { 
            type: Type.STRING,
            description: "Uma descrição breve e envolvente da mecânica principal e do tema do sistema."
        },
        attributes: {
            type: Type.ARRAY,
            description: "Uma lista de 4 a 6 atributos principais do personagem.",
            items: {
                type: Type.OBJECT,
                properties: {
                    name: { type: Type.STRING, description: "O nome do atributo (ex: Força, Intelecto)." },
                    description: { type: Type.STRING, description: "Uma breve descrição do que este atributo representa." }
                },
                 required: ["name", "description"]
            }
        },
        dice: {
            type: Type.ARRAY,
            description: "Uma lista de dados necessários para o jogo, em notação 'd' (ex: 'd20', 'd6').",
            items: { 
                type: Type.STRING,
            }
        },
        skillCheckRule: { 
            type: Type.STRING,
            description: "Uma regra clara explicando como realizar um teste de perícia, geralmente envolvendo rolar um dado e adicionar um modificador de atributo."
        }
    },
    required: ["systemName", "description", "attributes", "dice", "skillCheckRule"]
};


export const generateStory = async (prompt: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Gere uma introdução de história de RPG envolvente e com várias partes, baseada neste prompt: "${prompt}". Estruture-a com títulos claros para diferentes seções como 'Introdução', 'O Incidente Incitante', 'Locais Chave' e 'NPCs Principais'. Faça-a detalhada o suficiente para iniciar uma campanha.`,
        });
        return response.text;
    } catch (error) {
        console.error("Error generating story:", error);
        return "Falha ao gerar a história. Por favor, tente novamente.";
    }
};

export const generateSystem = async (prompt: string): Promise<SystemRules | null> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Gere um sistema de RPG de mesa personalizado com base na seguinte ideia: "${prompt}". O sistema deve ser simples e fácil de entender. Defina seus atributos principais, os dados necessários e uma regra clara para os testes de perícia.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: systemGenerationSchema
            }
        });
        
        const jsonText = response.text.trim();
        const parsedJson = JSON.parse(jsonText);
        return parsedJson as SystemRules;
    } catch (error) {
        console.error("Error generating system:", error);
        return null;
    }
};

export const generateNpc = async (name: string, prompt: string, system: SystemRules): Promise<Partial<NPC> | null> => {
    try {
        const attributeProperties = system.attributes.reduce((acc, attr) => {
            acc[attr.name] = { 
                type: Type.INTEGER,
                description: `Valor numérico para o atributo ${attr.name}, entre 8 e 18.`
            };
            return acc;
        }, {} as Record<string, { type: Type; description: string }>);

        const dynamicNpcSchema = {
            type: Type.OBJECT,
            properties: {
                maxHp: { type: Type.INTEGER, description: "Um valor numérico para os pontos de vida máximos do NPC, apropriado para seu conceito." },
                abilitiesDescription: { type: Type.STRING, description: "Uma descrição textual das habilidades ou táticas de combate do NPC." },
                backstory: { type: Type.STRING, description: "Uma história de fundo curta e concisa para o NPC, com 2-3 frases." },
                attributes: {
                    type: Type.OBJECT,
                    description: "Um objeto contendo os valores numéricos para os atributos do sistema de jogo.",
                    properties: attributeProperties,
                    required: system.attributes.map(a => a.name)
                }
            },
            required: ["maxHp", "abilitiesDescription", "backstory", "attributes"]
        };

        const generationPrompt = `Gere um NPC para um RPG de mesa.
        - Nome: "${name}"
        - Conceito: "${prompt}"
        - Regras do Sistema: Os valores para os atributos do sistema devem variar de 8 (fraco) a 18 (muito forte).
        - Tarefa: Preencha os detalhes do NPC de acordo com o esquema JSON fornecido. Crie uma história de fundo curta, uma descrição de suas habilidades de combate e um valor apropriado para seus pontos de vida máximos (maxHp).`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: generationPrompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: dynamicNpcSchema
            }
        });
        
        const jsonText = response.text.trim();
        const parsedJson = JSON.parse(jsonText);
        
        const npcData: Partial<NPC> = {
            name: name,
            maxHp: parsedJson.maxHp,
            hp: parsedJson.maxHp, // Começa com vida cheia
            abilitiesDescription: parsedJson.abilitiesDescription,
            backstory: parsedJson.backstory,
            attributes: parsedJson.attributes,
            statusEffects: [],
        };
        return npcData;
    } catch (error) {
        console.error("Error generating NPC:", error);
        return null;
    }
};

export const generateNpcsFromStory = async (story: string, system: SystemRules): Promise<NPC[] | null> => {
    try {
        const attributeProperties = system.attributes.reduce((acc, attr) => {
            acc[attr.name] = { 
                type: Type.INTEGER,
                description: `Valor numérico para o atributo ${attr.name}, entre 8 e 18.`
            };
            return acc;
        }, {} as Record<string, { type: Type; description: string }>);

        const dynamicNpcListSchema = {
            type: Type.ARRAY,
            description: "Uma lista de todos os NPCs identificados no texto da história.",
            items: {
                type: Type.OBJECT,
                properties: {
                    name: { type: Type.STRING, description: "O nome do NPC identificado no texto." },
                    maxHp: { type: Type.INTEGER, description: "Pontos de vida máximos, baseados em sua descrição na história." },
                    abilitiesDescription: { type: Type.STRING, description: "Descrição textual de suas habilidades ou táticas, inferida da história." },
                    backstory: { type: Type.STRING, description: "Uma história de fundo curta (2-3 frases) inferida do texto da história." },
                    attributes: {
                        type: Type.OBJECT,
                        description: "Valores numéricos para os atributos do sistema de jogo.",
                        properties: attributeProperties,
                        required: system.attributes.map(a => a.name)
                    }
                },
                required: ["name", "maxHp", "abilitiesDescription", "backstory", "attributes"]
            }
        };

        const generationPrompt = `Analise o seguinte texto de uma história de RPG:
        ---
        ${story}
        ---
        Sua tarefa é identificar todos os Personagens Não-Jogadores (NPCs) mencionados na história. Para cada NPC que você encontrar, extraia seu nome e qualquer descrição ou contexto fornecido.
        Com base nessas informações, gere uma ficha de NPC completa para cada um, seguindo o esquema JSON fornecido.
        Os valores dos atributos devem variar de 8 (fraco) a 18 (muito forte), dependendo da descrição do NPC na história.
        Se um personagem parece ser um personagem de jogador (mencionado como parte de um grupo de aventureiros, por exemplo), ignore-o. Foque apenas em personagens que parecem ser controlados pelo Mestre do Jogo.
        Retorne uma lista de objetos JSON, um para cada NPC identificado. Se nenhum NPC for encontrado, retorne uma lista vazia.`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: generationPrompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: dynamicNpcListSchema
            }
        });
        
        const jsonText = response.text.trim();
        const parsedNpcs: any[] = JSON.parse(jsonText);

        return parsedNpcs.map(npcData => ({
            id: `npc-${new Date().toISOString()}-${Math.random()}`,
            name: npcData.name,
            maxHp: npcData.maxHp,
            hp: npcData.maxHp,
            abilitiesDescription: npcData.abilitiesDescription,
            backstory: npcData.backstory,
            attributes: npcData.attributes,
            statusEffects: [],
        }));

    } catch (error) {
        console.error("Error generating NPCs from story:", error);
        return null;
    }
};

export const generateActionOutcome = async (
    characterName: string,
    abilityName: string,
    abilityDescription: string,
    targetName: string,
    storyContext: string
): Promise<string> => {
    try {
        const prompt = `Em uma campanha de RPG, o personagem ${characterName} usa a habilidade '${abilityName}: ${abilityDescription}' contra ${targetName}. O contexto atual da história é: "${storyContext.slice(-1000)}". Descreva o resultado desta ação de forma narrativa e emocionante. Seja criativo, considerando sucessos e complicações. Mantenha a descrição concisa em um ou dois parágrafos.`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Error generating action outcome:", error);
        return `Ocorreu um erro ao tentar resolver a ação de ${characterName}.`;
    }
};

export const generateNpcActionOutcome = async (
    npcName: string,
    npcAbilitiesDescription: string | undefined,
    targetName: string,
    storyContext: string
): Promise<string> => {
    let prompt: string;

    if (npcAbilitiesDescription && npcAbilitiesDescription.trim() !== '') {
        prompt = `Em uma campanha de RPG, o NPC hostil '${npcName}' ataca '${targetName}'. O NPC tem as seguintes capacidades: "${npcAbilitiesDescription}". Baseado no contexto da história ("${storyContext.slice(-1000)}"), escolha a ação mais apropriada para o NPC e descreva o resultado de forma narrativa e impactante. Não apenas liste a ação, descreva o que acontece.`;
    } else {
        prompt = `Em uma campanha de RPG, o NPC hostil '${npcName}' ataca '${targetName}'. O contexto atual da história é: "${storyContext.slice(-1000)}". Descreva o ataque do NPC de forma narrativa e emocionante, sendo criativo sobre como ele ataca.`;
    }

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Error generating NPC action outcome:", error);
        return `Ocorreu um erro ao tentar resolver a ação de ${npcName}.`;
    }
};