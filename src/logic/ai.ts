import { GoogleGenAI } from "@google/genai";
import { Team, MatchResult } from "../types/types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateMatchCommentary = async (
    result: Omit<MatchResult, 'commentary'>,
    homeTeam: Team,
    awayTeam: Team,
    homeLineup: string[],
    awayLineup: string[]
): Promise<string> => {
    const homeScorers = result.scorers.home.map(s => `${s.name} al ${s.minute}'`).join(', ') || 'Nessuno';
    const awayScorers = result.scorers.away.map(s => `${s.name} al ${s.minute}'`).join(', ') || 'Nessuno';

    const prompt = `
Sei un telecronista sportivo italiano esperto e appassionato. Devi scrivere una telecronaca avvincente per la seguente partita di calcio.
Usa uno stile colloquiale, drammatico ed emozionante, come se stessi commentando la partita in diretta. Menziona alcuni giocatori chiave delle formazioni, non solo i marcatori.
Non inventare gol o eventi che cambiano il risultato finale. Puoi menzionare azioni pericolose, parate importanti, o cartellini gialli per rendere la cronaca più viva.
NON usare nomi di giocatori che non sono nelle formazioni fornite.
Sii creativo e varia il linguaggio.

Ecco i dati della partita:
- Squadra in casa: ${result.home}
- Formazione casa: ${homeLineup.join(', ')}
- Squadra ospite: ${result.away}
- Formazione ospite: ${awayLineup.join(', ')}
- Risultato finale: ${result.home} ${result.homeScore} - ${result.awayScore} ${result.away}
- Marcatori per ${result.home}: ${homeScorers}
- Marcatori per ${result.away}: ${awayScorers}

Scrivi una telecronaca di circa 150-200 parole che riassuma i momenti salienti della partita.
`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Error generating commentary:", error);
        return "La linea con lo studio è caduta, non abbiamo ricevuto la telecronaca per questa partita.";
    }
};
