import { Injectable } from '@nestjs/common';
// Importe tous les rapports statiques depuis le JSON
import * as staticReports from './data.json'; 

@Injectable()
export class ReportService {

  /**
   * Récupère le rapport quotidien.
   * Le rapport est retourné uniquement s'il correspond à une clé (date) dans data.json.
   * Sinon, retourne null.
   * * @param date La date demandée par l'utilisateur (format AAAA-MM-JJ).
   * @returns Les données du rapport (ReportData) ou null.
   */
  getDailyReport(date?: string) {
    // Détermine la date cible. Si aucune date n'est fournie, utilise la première date du JSON comme défaut.
    const defaultDate = Object.keys(staticReports)[0];
    const targetDate = date || defaultDate; 
    
    // ------------------------------------------------------------------
    // 1. VÉRIFICATION DES DATES STATIQUES
   
    if (staticReports[targetDate]) {
        console.log(`[NestJS] Chargement du rapport STATIQUE pour le ${targetDate}.`);
        
        // Retourne l'objet complet avec la date insérée au niveau racine
        return { 
            date: targetDate, 
            ...staticReports[targetDate]
        };
    }
    
    // ------------------------------------------------------------------
    // 2. GESTION DES DATES NON TROUVÉES
    
    
    console.log(`[NestJS] ERREUR: Aucune donnée disponible pour la date: ${targetDate}.`);
    
    
    return null;
  }
}