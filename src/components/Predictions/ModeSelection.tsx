import { useState } from 'react';
import RaceConfiguration from './RaceConfiguration';
import Image from 'next/image';
import { Standing } from '@/services/football-api';

interface ModeSelectionProps {
  leagueCode: string;
  standings: Standing[];
  onModeSelect: (mode: 'normal' | 'race', selectedTeams?: number[], unfilteredMatchesMode?: 'auto' | 'draws', tableDisplayMode?: 'mini' | 'full') => void;
}

const modes = [
  {
    value: 'normal',
    title: 'Classic Mode',
    description: 'Predict every remaining fixture and see how your results affect the entire league table.',
    summary: 'All teams · Full league standings',
  },
  {
    value: 'race',
    title: 'Race Mode',
    description: 'Focus on selected teams competing for the title, European qualification or survival.',
    summary: 'Selected teams · Focused predictions',
  },
] as const;

const startButton = 'min-h-9 rounded-lg bg-[#f7e479] px-3 py-1 text-[11px] font-semibold text-black transition-colors enabled:hover:bg-[#ffed93] focus-visible:outline-[#f7e479] disabled:cursor-not-allowed disabled:bg-neutral-700 disabled:text-neutral-400 sm:min-h-10 sm:text-sm';

export default function ModeSelection({ standings, onModeSelect }: ModeSelectionProps) {
  const [mode, setMode] = useState<'normal' | 'race' | null>(null);
  const [selectedTeams, setSelectedTeams] = useState<number[]>([]);
  const [unfilteredMatchesMode, setUnfilteredMatchesMode] = useState<'auto' | 'draws'>('auto');
  const [tableDisplayMode, setTableDisplayMode] = useState<'mini' | 'full'>('mini');
  const [showUnfilteredOptions, setShowUnfilteredOptions] = useState(false);

  const handleSelectTeam = (teamId: number) => {
    setSelectedTeams(prev => {
      // If team is already selected, remove it
      if (prev.includes(teamId)) {
        return prev.filter(id => id !== teamId);
      }
      // Otherwise add it, but limit to 10 teams max
      if (prev.length < 10) {
        return [...prev, teamId];
      }
      return prev;
    });
  };
  
  const handleContinue = () => {
    if (mode === 'normal') {
      onModeSelect('normal');
    } else if (mode === 'race' && selectedTeams.length > 0) {
      setShowUnfilteredOptions(true);
    }
  };
  
  const handleSubmit = () => {
    if (mode === 'race' && selectedTeams.length > 0) {
      onModeSelect('race', selectedTeams, unfilteredMatchesMode, tableDisplayMode);
    }
  };

  return (
    <div className="mx-1 my-4 rounded-lg bg-card px-3 py-5 sm:mx-0 sm:my-6 sm:p-6">
      {!showUnfilteredOptions ? (
        <>
          <h2 id="forecast-mode-heading" className="text-center text-xl font-bold tracking-tight text-primary sm:text-2xl">
            Select Forecast Mode
          </h2>
          <p className="mt-1.5 text-center text-xs text-neutral-400 sm:text-sm">
            Choose how you want to forecast the season.
          </p>
          <div role="radiogroup" aria-labelledby="forecast-mode-heading" className="mt-5 grid grid-cols-1 gap-4 sm:mt-6 md:grid-cols-2 md:gap-6">
            {modes.map(option => (
              <label
                key={option.value}
                className={`relative flex cursor-pointer flex-col rounded-lg border-2 bg-background p-4 text-left transition-colors focus-within:outline-offset-2 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-white sm:p-6 ${
                  mode === option.value ? 'border-[#f7e479]' : 'border-neutral-700 hover:border-neutral-500'
                }`}
              >
                <span className="text-center text-lg font-bold text-[#f7e479] sm:text-xl">
                  {option.title}
                  <input
                    type="radio"
                    name="forecast-mode"
                    value={option.value}
                    checked={mode === option.value}
                    onChange={() => setMode(option.value)}
                    className="sr-only"
                  />
                </span>
                <span className="mb-4 mt-2 text-sm leading-relaxed text-neutral-300 sm:mt-3 sm:text-base">{option.description}</span>
                <span className="mt-auto border-t border-neutral-800 pt-3 text-xs font-medium text-neutral-400 sm:text-sm">{option.summary}</span>
              </label>
            ))}
          </div>

          <hr className="mt-5 border-neutral-700 sm:mt-6" />

          <section
            aria-labelledby="race-team-heading"
            inert={mode !== 'race'}
            className={`grid transition-[grid-template-rows,opacity] duration-500 ease-in-out motion-reduce:transition-none ${
              mode === 'race' ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
            }`}
          >
            <div className="min-h-0 overflow-hidden">
              <div className="mb-3 mt-4 grid grid-cols-[1fr_auto] items-center gap-x-2 sm:mb-4 sm:mt-5">
                <div className="flex min-h-9 items-center gap-2 sm:gap-3">
                  <h3 id="race-team-heading" className="text-base font-semibold text-primary sm:text-lg">Select Teams</h3>
                  <span aria-live="polite" className="rounded-full bg-neutral-800 px-2 py-1 text-xs font-medium leading-none text-neutral-300 tabular-nums sm:px-3">
                    {selectedTeams.length}/10<span className="max-sm:sr-only"> selected</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedTeams([])}
                  disabled={selectedTeams.length === 0}
                  className="col-start-2 row-span-2 row-start-1 min-h-9 text-xs font-medium text-[#f7e479] underline-offset-4 enabled:hover:underline disabled:text-neutral-500 sm:text-sm"
                >
                  Clear selection
                </button>
                <p className="col-start-1 text-xs text-neutral-400 sm:text-sm">Choose up to 10 teams<span className="hidden sm:inline"> to include in your forecast</span>.</p>
              </div>
              <div className="grid grid-cols-4 gap-2 sm:gap-4">
                {standings.map(standing => (
                  <button
                    type="button"
                    aria-pressed={selectedTeams.includes(standing.team.id)}
                    key={standing.team.id}
                    onClick={() => handleSelectTeam(standing.team.id)}
                    className={`flex flex-col items-center justify-center p-2 sm:p-3 rounded-lg cursor-pointer transition-all ${
                      selectedTeams.includes(standing.team.id) 
                        ? 'bg-[#f7e479]/10 border border-[#f7e479]' 
                        : 'bg-[#111111] border border-[#2a2a2a] hover:border-[#444444]'
                    }`}
                  >
                    <div className="relative w-8 h-8 sm:w-10 sm:h-10 mb-1 sm:mb-2">
                      <Image
                        src={standing.team.crest || "/placeholder-team.png"}
                        alt={standing.team.name}
                        fill
                        className="object-contain"
                      />
                    </div>
                    <span className={`text-[9px] xs:text-xs sm:text-sm font-medium text-center ${
                      selectedTeams.includes(standing.team.id) ? 'text-[#f7e479]' : 'text-primary'
                    }`}>
                      {standing.team.shortName || standing.team.name || 'Unknown Team'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          <div className="mt-5 flex justify-center sm:mt-6">
            <button
              type="button"
              onClick={handleContinue}
              disabled={!mode || (mode === 'race' && selectedTeams.length === 0)}
              className={startButton}
            >
              Start Predictions
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="mb-6 max-[750px]:mb-3">
            <h3 className="text-lg sm:text-xl font-bold text-[#f7e479] mb-4 sm:mb-6 max-[750px]:mb-4 text-center">Configure Race Mode</h3>
            <div className="mx-auto max-w-2xl max-[750px]:max-w-[98vw]">
              {/* Selected Teams Display */}
              <div className="mb-4 sm:mb-6 max-[750px]:mb-4">
                <div className="text-center">
                  <div className="mb-2 text-sm font-semibold text-neutral-300 sm:text-base">Selected Teams</div>
                  <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 sm:gap-x-6">
                    {selectedTeams.map(teamId => {
                      const team = standings.find(s => s.team.id === teamId);
                      return team && (
                        <div key={teamId} className="flex items-center gap-1.5">
                          <div className="relative size-4 shrink-0 sm:size-5">
                            <Image
                              src={team.team.crest || "/placeholder-team.png"}
                              alt={team.team.name}
                              fill
                              className="object-contain"
                            />
                          </div>
                          <span className="text-xs sm:text-sm max-[750px]:text-[10px] text-primary">{team.team.shortName || team.team.name || 'Unknown Team'}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="w-full h-[1px] bg-[#333333] mt-4 sm:mt-6 max-[750px]:mt-3"></div>
              </div>
              <RaceConfiguration
                simulation={unfilteredMatchesMode}
                display={tableDisplayMode}
                onSimulationChange={setUnfilteredMatchesMode}
                onDisplayChange={setTableDisplayMode}
              />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setShowUnfilteredOptions(false)}
              className="min-h-9 rounded-lg border border-[#f7e479] px-3 text-[11px] font-semibold text-[#f7e479] transition-colors hover:bg-[#f7e479] hover:text-black sm:min-h-10 sm:text-sm"
            >
              Back
            </button>
            <button type="button" onClick={handleSubmit} className={startButton}>
              Start Forecasting
            </button>
          </div>
        </>
      )}
    </div>
  );
}
