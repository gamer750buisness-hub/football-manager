export type Player = {
  name: string;
  position: string;
  power: number;
  forma: number;
  goals: number;
  goalsConceded: number;
};

export type Team = {
  name: string;
  players: Player[];
};

export type AllTeams = {
    [key: string]: Team;
}

export type LeagueTeam = {
  name: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  points: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
};

export type MatchPairing = {
    home: string;
    away: string;
};

export type MatchResult = {
    home: string;
    away: string;
    homeScore: number;
    awayScore: number;
    scorers: { home: { name: string, minute: number }[], away: { name: string, minute: number }[] };
    commentary?: string;
};

export type GameState = 'intro' | 'league_selection' | 'team_selection' | 'dashboard' | 'lineup_selection' | 'matchday_results' | 'season_newspaper' | 'playoffs' | 'final_standings_simulation' | 'transfer_market';

export type ModalInfo = {
    player: Player;
    action: 'buy' | 'sell';
    fromTeamName?: string;
}

export type NegotiationState = {
  status: 'pending' | 'counter_offer' | 'resolved';
  player: Player;
  action: 'buy' | 'sell';
  fromTeamName?: string;
  buyerTeamName?: string; 
  originalValue: number;
  counterValue?: number;
  message: string;
} | null;

export type PlayoffMatch = {
    home: LeagueTeam;
    away: LeagueTeam;
    homeScore: number;
    awayScore: number;
    winner: string;
}

export type PlayoffBracket = {
    preliminary: PlayoffMatch[];
    semiFinals: PlayoffMatch[];
    final: PlayoffMatch;
    winner: string;
}