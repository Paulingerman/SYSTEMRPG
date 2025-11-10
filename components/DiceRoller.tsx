
import React, { useState } from 'react';

interface DiceRollerProps {
  dice: string[];
}

const DiceRoller: React.FC<DiceRollerProps> = ({ dice }) => {
  const [rollResult, setRollResult] = useState<{ die: string, result: number } | null>(null);
  const [isRolling, setIsRolling] = useState(false);

  const rollDie = (die: string) => {
    const sides = parseInt(die.substring(1));
    if (isNaN(sides)) return;
    
    setIsRolling(true);
    setRollResult(null);

    setTimeout(() => {
        const result = Math.floor(Math.random() * sides) + 1;
        setRollResult({ die, result });
        setIsRolling(false);
    }, 300);
  };

  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
      <h3 className="text-xl font-semibold mb-4 text-white">Rolador de Dados</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {dice.map((d) => (
          <button
            key={d}
            onClick={() => rollDie(d)}
            className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg transition-transform duration-200 transform hover:scale-110"
          >
            Rolar {d.toUpperCase()}
          </button>
        ))}
      </div>
      {(isRolling || rollResult) && (
        <div className="mt-4 text-center bg-gray-900/50 p-4 rounded-md h-24 flex items-center justify-center">
            {isRolling && (
                <div className="text-4xl font-bold text-gray-500 animate-pulse">...</div>
            )}
            {rollResult && (
                <div className="animate-fade-in">
                    <p className="text-gray-400">Rolou um {rollResult.die.toUpperCase()}:</p>
                    <p className="text-5xl font-bold text-purple-300">{rollResult.result}</p>
                </div>
            )}
        </div>
      )}
    </div>
  );
};

export default DiceRoller;
