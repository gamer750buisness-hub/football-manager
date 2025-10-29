import { AllTeams } from '../types/types';
import { teamDataSerieA } from './teamsSerieA';
import { teamDataSerieB } from './teamsSerieB';

export const ALL_TEAMS_DATA: AllTeams = { ...teamDataSerieA, ...teamDataSerieB };