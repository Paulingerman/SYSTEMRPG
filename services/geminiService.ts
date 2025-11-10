
import { GoogleGenAI, Type } from "@google/genai";
import { SystemRules } from '../types';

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