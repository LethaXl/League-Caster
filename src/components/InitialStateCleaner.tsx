'use client';

import { useEffect } from 'react';
import { usePrediction } from '@/contexts/PredictionContext';
import {
  FOOTBALL_SEASON_LABEL,
  FOOTBALL_SEASON_STORAGE_KEY,
} from '@/lib/season';

export default function InitialStateCleaner() {
  const { 
    setIsRaceMode, 
    setSelectedTeamIds, 
    setUnfilteredMatchesMode, 
    setTableDisplayMode 
  } = usePrediction();

  useEffect(() => {
    console.log('InitialStateCleaner - Clearing race mode settings on app initialization');
    
    // Reset race mode settings on app initialization
    setIsRaceMode(false);
    setSelectedTeamIds([]);
    setUnfilteredMatchesMode('auto');
    setTableDisplayMode('mini');
    
    const storedSeason = localStorage.getItem(FOOTBALL_SEASON_STORAGE_KEY);
    const shouldResetSeasonState = storedSeason !== FOOTBALL_SEASON_LABEL;

    // Clear any stored prediction state
    localStorage.removeItem('predictionState');

    if (shouldResetSeasonState) {
      const leagues = ['PL', 'BL1', 'FL1', 'SA', 'PD', 'CL'];

      localStorage.removeItem('completedMatchdays');
      localStorage.removeItem('completedMatches');
      localStorage.removeItem('viewingCurrentStandingsFrom');
      localStorage.removeItem('replayForecast');

      for (const key of Object.keys(localStorage)) {
        const isLeagueCache = leagues.some((league) =>
          key === `${league}_initialFetchDone` ||
          key === `matchdayCache_${league}` ||
          key === `cacheLastRefreshed_${league}` ||
          key === `teamNameMappingCleared_${league}` ||
          key === `predictions_${league}` ||
          key.startsWith(`${league}_md`) ||
          key.startsWith(`forms_cache_${league}_`) ||
          key.startsWith(`prefetched_${league}_`) ||
          key.startsWith(`prefetching_${league}`)
        );

        if (isLeagueCache) {
          localStorage.removeItem(key);
        }
      }

      localStorage.setItem(FOOTBALL_SEASON_STORAGE_KEY, FOOTBALL_SEASON_LABEL);
      console.log(`Cleared stored fixture data for ${FOOTBALL_SEASON_LABEL}`);
    }
    
    // Clear cache for all leagues
    ['PL', 'BL1', 'FL1', 'SA', 'PD', 'CL'].forEach(league => {
      localStorage.removeItem(`${league}_initialFetchDone`);
    });
    
    // This is a one-time effect on app initialization
  }, [setIsRaceMode, setSelectedTeamIds, setUnfilteredMatchesMode, setTableDisplayMode]);

  // This component doesn't render anything
  return null;
} 
