import { useState, useEffect } from 'react';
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
  const [isMobileGrid, setIsMobileGrid] = useState(false);
  
  useEffect(() => {
    const checkMobile = () => setIsMobileGrid(window.innerWidth < 750);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  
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
                <div className="text-base sm:text-lg font-semibold text-primary mb-2 sm:mb-3 max-[750px]:mb-2">Selected Teams:</div>
                <div className="flex flex-wrap gap-1 sm:gap-2 max-[750px]:gap-[2px]">
                  {selectedTeams.map(teamId => {
                    const team = standings.find(s => s.team.id === teamId);
                    return team && (
                      <div key={teamId} className="flex items-center bg-[#1a1a1a] rounded-full px-2 py-1 sm:px-3 sm:py-1 max-[750px]:px-1 max-[750px]:py-[2px]">
                        <div className="relative w-5 h-5 sm:w-6 sm:h-6 mr-1 sm:mr-2 max-[750px]:w-4 max-[750px]:h-4 max-[750px]:mr-1">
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
                <div className="w-full h-[1px] bg-[#333333] mt-4 sm:mt-6 max-[750px]:mt-3"></div>
              </div>
              {/* Unfiltered Matches and Table Display sections with connecting lines */}
              {isMobileGrid ? (
                <div className="mb-4">
                  <div className="text-sm font-semibold text-primary mb-2 text-center">
                    Select Point Assignment Method:
                  </div>
                  
                  {/* Auto-assign option */}
                  <div 
                    className="bg-[#111111] rounded-lg p-3 mb-2 border border-[#2a2a2a] cursor-pointer"
                    onClick={() => setUnfilteredMatchesMode('auto')}
                  >
                    <div className="flex items-center mb-1">
                      <div className="flex items-center w-full">
                        <div className="relative mr-2 flex-shrink-0">
                          <input 
                            type="radio" 
                            id="auto-assign-mobile" 
                            name="unfiltered-matches" 
                            className="opacity-0 absolute h-4 w-4"
                            checked={unfilteredMatchesMode === 'auto'}
                            onChange={() => setUnfilteredMatchesMode('auto')}
                          />
                          <div className={`border-2 rounded-full h-4 w-4 flex justify-center items-center ${
                            unfilteredMatchesMode === 'auto' ? 'border-[#f7e479]' : 'border-gray-400'
                          }`}>
                            {unfilteredMatchesMode === 'auto' && (
                              <div className="rounded-full h-2 w-2 bg-[#f7e479]"></div>
                            )}
                          </div>
                        </div>
                        <label htmlFor="auto-assign-mobile" className="font-medium text-primary text-xs cursor-pointer">
                          Auto-assign based on position
                        </label>
                      </div>
                    </div>
                    <div className="text-[9px] text-secondary ml-6 leading-tight">
                      Matches between non-selected teams: Teams with &lt;2 position gap result in draws. 
                      Teams with larger gaps result in wins for the higher-placed team.
                    </div>
                  </div>
                  
                  {/* Auto-draw option */}
                  <div 
                    className="bg-[#111111] rounded-lg p-3 border border-[#2a2a2a] cursor-pointer"
                    onClick={() => setUnfilteredMatchesMode('draws')}
                  >
                    <div className="flex items-center mb-1">
                      <div className="flex items-center w-full">
                        <div className="relative mr-2 flex-shrink-0">
                          <input 
                            type="radio" 
                            id="draws-assign-mobile" 
                            name="unfiltered-matches" 
                            className="opacity-0 absolute h-4 w-4"
                            checked={unfilteredMatchesMode === 'draws'}
                            onChange={() => setUnfilteredMatchesMode('draws')}
                          />
                          <div className={`border-2 rounded-full h-4 w-4 flex justify-center items-center ${
                            unfilteredMatchesMode === 'draws' ? 'border-[#f7e479]' : 'border-gray-400'
                          }`}>
                            {unfilteredMatchesMode === 'draws' && (
                              <div className="rounded-full h-2 w-2 bg-[#f7e479]"></div>
                            )}
                          </div>
                        </div>
                        <label htmlFor="draws-assign-mobile" className="font-medium text-primary text-xs cursor-pointer">
                          Auto-draw unfiltered matches
                        </label>
                      </div>
                    </div>
                    <div className="text-[9px] text-secondary ml-6 leading-tight">
                      All matches between non-selected teams end in draws.
                    </div>
                  </div>
                </div>
              ) : (
                <div className="relative flex flex-col sm:flex-row justify-between mb-6 sm:mb-8 gap-y-8 sm:gap-x-8 min-h-[220px] sm:min-h-0">
                  {/* Connecting lines for both mobile and desktop, but adjust position for mobile */}
                  <div className="absolute inset-0 pointer-events-none z-0">
                {/* Top horizontal line (auto -> mini) */}
                <div 
                      className="hidden sm:block"
                  style={{
                    position: 'absolute',
                    zIndex: 20,
                    top: '12px',
                    right: '43%',
                    width: '12%',
                    height: '3px',
                    backgroundColor: unfilteredMatchesMode === 'auto' && tableDisplayMode === 'mini' ? '#f7e479' : 'transparent',
                    transition: 'background-color 0.3s'
                  }}
                ></div>
                {/* Bottom horizontal line (draws -> full) */}
                <div 
                      className="hidden sm:block"
                  style={{
                    position: 'absolute',
                    zIndex: 20,
                    top: '136px',
                    right: '43%',
                    width: '12%',
                    height: '3px',
                    backgroundColor: unfilteredMatchesMode === 'draws' && tableDisplayMode === 'full' ? '#f7e479' : 'transparent',
                    transition: 'background-color 0.3s'
                  }}
                ></div>
                {/* Diagonal line (auto -> full) - top left to bottom right */}
                <div 
                      className="hidden sm:block"
                  style={{
                    position: 'absolute',
                    zIndex: 19,
                    top: '120px',
                    right: '42%',
                    width: '20%',
                    height: '3px',
                    backgroundColor: unfilteredMatchesMode === 'auto' && tableDisplayMode === 'full' ? '#f7e479' : 'transparent',
                    transition: 'background-color 0.3s',
                    transform: 'rotate(46deg)',
                    transformOrigin: 'right'
                  }}
                ></div>
                {/* Diagonal line (draws -> mini) - bottom left to top right */}
                <div 
                      className="hidden sm:block"
                  style={{
                    position: 'absolute',
                    zIndex: 19,
                    top: '23px',
                    right: '42%',
                    width: '20%',
                    height: '3px',
                    backgroundColor: unfilteredMatchesMode === 'draws' && tableDisplayMode === 'mini' ? '#f7e479' : 'transparent',
                    transition: 'background-color 0.3s',
                    transform: 'rotate(-46deg)',
                    transformOrigin: 'right'
                  }}
                ></div>
                  </div>
                  {/* Option containers */}
                  <div className="w-full sm:w-5/12 z-10 mb-4 sm:mb-0 max-[750px]:mb-2">
                    <div className="h-[70px] sm:h-[80px] max-[750px]:h-[40px]">
                      <div className="flex items-center mb-1 sm:mb-2 justify-between max-[750px]:mb-0" style={{paddingRight: '10px'}}>
                        <label htmlFor="auto-assign" className="font-medium text-primary text-center whitespace-nowrap mr-2 sm:mr-4 text-xs sm:text-base max-[750px]:text-[10px]">
                        Auto-assign based on position
                      </label>
                        <div className="relative" style={{paddingLeft: "20px"}}>
                        <input 
                          type="radio" 
                          id="auto-assign" 
                          name="unfiltered-matches" 
                          className="opacity-0 absolute h-5 w-5"
                          checked={unfilteredMatchesMode === 'auto'}
                          onChange={() => setUnfilteredMatchesMode('auto')}
                        />
                        <div className={`border-2 rounded-full h-5 w-5 flex justify-center items-center ${
                          unfilteredMatchesMode === 'auto' ? 'border-[#f7e479]' : 'border-gray-400'
                        }`}>
                          {unfilteredMatchesMode === 'auto' && (
                            <div className="rounded-full h-3 w-3 bg-[#f7e479]"></div>
                          )}
                        </div>
                      </div>
                    </div>
                      <div className="ml-0 text-xs sm:text-sm text-secondary max-[750px]:text-[9px]">
                      Unfiltered teams: ≤ 2-place gap → draw; larger gap → higher-placed wins.
                    </div>
                  </div>
                    <div className="h-[70px] sm:h-[80px] mt-4 sm:mt-[45px] max-[750px]:h-[40px] max-[750px]:mt-2">
                      <div className="flex items-center mb-1 sm:mb-2 justify-between max-[750px]:mb-0" style={{paddingRight: '10px'}}>
                        <label htmlFor="all-draws" className="font-medium text-primary text-center whitespace-nowrap mr-2 sm:mr-4 text-xs sm:text-base max-[750px]:text-[10px]">
                        Auto-draw unfiltered matches
                      </label>
                        <div className="relative" style={{paddingLeft: "20px"}}>
                        <input 
                          type="radio" 
                          id="all-draws" 
                          name="unfiltered-matches" 
                          className="opacity-0 absolute h-5 w-5"
                          checked={unfilteredMatchesMode === 'draws'}
                          onChange={() => setUnfilteredMatchesMode('draws')}
                        />
                        <div className={`border-2 rounded-full h-5 w-5 flex justify-center items-center ${
                          unfilteredMatchesMode === 'draws' ? 'border-[#f7e479]' : 'border-gray-400'
                        }`}>
                          {unfilteredMatchesMode === 'draws' && (
                            <div className="rounded-full h-3 w-3 bg-[#f7e479]"></div>
                          )}
                        </div>
                      </div>
                    </div>
                      <div className="ml-0 text-[10px] text-secondary leading-tight max-[750px]:leading-tight min-[751px]:leading-normal min-[751px]:text-sm">
                        <span className="block min-[751px]:inline">All unfiltered </span>
                        <span className="block min-[751px]:inline">matches that do </span>
                        <span className="block min-[751px]:inline">not involve your </span>
                        <span className="block min-[751px]:inline">selected teams </span>
                        <span className="block min-[751px]:inline">end in draws.</span>
                      </div>
                    </div>
                  </div>
                  <div className="w-full sm:w-5/12 z-10 max-[750px]:mt-2">
                    <div className="h-[70px] sm:h-[80px] max-[750px]:h-[40px]">
                      <div className="flex items-center mb-1 sm:mb-2 max-[750px]:mb-0">
                        <div className="relative mr-3 sm:mr-6 max-[750px]:mr-2">
                        <input 
                          type="radio" 
                          id="mini-table" 
                          name="table-display" 
                          className="opacity-0 absolute h-5 w-5"
                          checked={tableDisplayMode === 'mini'}
                          onChange={() => setTableDisplayMode('mini')}
                        />
                        <div className={`border-2 rounded-full h-5 w-5 flex justify-center items-center ${
                          tableDisplayMode === 'mini' ? 'border-[#f7e479]' : 'border-gray-400'
                        }`}>
                          {tableDisplayMode === 'mini' && (
                            <div className="rounded-full h-3 w-3 bg-[#f7e479]"></div>
                          )}
                        </div>
                      </div>
                        <label htmlFor="mini-table" className="font-medium text-primary text-center w-full text-xs sm:text-base max-[750px]:text-[10px]">
                        Mini table
                      </label>
                    </div>
                      <div className="ml-8 sm:ml-14 text-xs sm:text-sm text-secondary max-[750px]:text-[9px]">
                      Only show selected teams
                    </div>
                  </div>
                    <div className="h-[70px] sm:h-[80px] mt-4 sm:mt-[45px] max-[750px]:h-[40px] max-[750px]:mt-2">
                      <div className="flex items-center mb-1 sm:mb-2 max-[750px]:mb-0">
                        <div className="relative mr-3 sm:mr-6 max-[750px]:mr-2">
                        <input 
                          type="radio" 
                          id="full-table" 
                          name="table-display" 
                          className="opacity-0 absolute h-5 w-5"
                          checked={tableDisplayMode === 'full'}
                          onChange={() => setTableDisplayMode('full')}
                        />
                        <div className={`border-2 rounded-full h-5 w-5 flex justify-center items-center ${
                          tableDisplayMode === 'full' ? 'border-[#f7e479]' : 'border-gray-400'
                        }`}>
                          {tableDisplayMode === 'full' && (
                            <div className="rounded-full h-3 w-3 bg-[#f7e479]"></div>
                          )}
                        </div>
                      </div>
                        <label htmlFor="full-table" className="font-medium text-primary text-center w-full text-xs sm:text-base max-[750px]:text-[10px]">
                        Full table
                      </label>
                    </div>
                      <div className="ml-8 sm:ml-14 text-xs sm:text-sm text-secondary max-[750px]:text-[9px]">
                      Show all teams in standings
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="mt-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowUnfilteredOptions(false)}
              className="min-h-9 rounded-lg border border-[#f7e479] px-3 text-[11px] font-semibold text-[#f7e479] transition-colors hover:bg-[#f7e479] hover:text-black sm:min-h-10 sm:text-sm"
            >
              Back
            </button>
            <button type="button" onClick={handleSubmit} className={startButton}>
              Start Predictions
            </button>
          </div>
        </>
      )}
    </div>
  );
}
