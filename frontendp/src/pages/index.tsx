import React, { useState, useEffect } from 'react';

// --- Interfaces de Données (Inchangées) ---
interface Attraction {
  name: string;
  status: 'UP' | 'DOWN';
  wait_time_minutes: number;
  availability_rate: number;
}
interface KPIs {
  current_visitors: number;
  daily_revenue_usd: number;
  revenue_target_usd: number;
  average_wait_time_minutes: number;
}
interface ReportData {
  date: string;
  park_name: string;
  kpis: KPIs;
  attractions_summary: Attraction[];
}
// -----------------------------

const DailyReportDashboard: React.FC = () => {
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [selectedDate, setSelectedDate] = useState('2025-10-13'); 
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [dataNotAvailable, setDataNotAvailable] = useState(false); 

  // Logique de chargement des données
  useEffect(() => {
    const fetchReport = async () => {
      setIsLoading(true);
      setError('');
      setDataNotAvailable(false);
      
      const apiEndpoint = `http://localhost:4000/report/daily-summary?date=${selectedDate}`; 

      try {
        const res = await fetch(apiEndpoint);
        
        if (!res.ok) {
          throw new Error(`Erreur API: ${res.status}`);
        }
        
        // 💡 CORRECTION CLÉ : GESTION DE LA RÉPONSE VIDE (où NestJS renvoie null)
        let data: ReportData | null = null;
        
        // Vérifie la taille du contenu (méthode la plus fiable pour intercepter une réponse vide)
        const contentLength = res.headers.get('content-length');
        const hasContent = contentLength && parseInt(contentLength) > 0;

        if (hasContent) {
            // Seulement si le corps n'est pas vide, on essaie de le décoder en JSON
            data = await res.json();
        } 
        // Si hasContent est faux, 'data' reste null.

        // Logique pour déterminer l'affichage
        if (!data) {
          setReportData(null);
          setDataNotAvailable(true); 
        } else {
          setReportData(data);
        }

      } catch (e) {
        // Capture les erreurs réseau, 4xx/5xx (si le throw Error est passé) ou d'autres problèmes.
        setError("Impossible de charger le rapport. Vérifiez le backend NestJS (port 4000) et la console.");
        console.error("Échec de la récupération des données:", e);
        setReportData(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchReport();
    
  }, [selectedDate]);

  // --- RENDERING ---
  const data = reportData;
  const revenueRatio = data ? (data.kpis.daily_revenue_usd / data.kpis.revenue_target_usd) * 100 : 0;
  
  // Styles CSS (à garder ou déplacer)
  const cardStyle: React.CSSProperties = { padding: '15px', borderRadius: '8px', boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)', minWidth: '250px', backgroundColor: '#f9f9f9' };
  const tableStyle: React.CSSProperties = { width: '100%', borderCollapse: 'collapse', marginTop: '15px' };
  const thStyle: React.CSSProperties = { border: '1px solid #ddd', padding: '10px', textAlign: 'left', backgroundColor: '#f2f2f2' };
  const tdStyle: React.CSSProperties = { border: '1px solid #ddd', padding: '10px', textAlign: 'left' };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', padding: '20px', maxWidth: '1200px', margin: 'auto' }}>
      <h1>🏰 Rapport Opérationnel Simple - {data?.park_name || "En attente..."}</h1>
      
      {/* Contrôle utilisateur */}
      <div style={{ marginBottom: '20px', padding: '10px', border: '1px solid #ccc', borderRadius: '5px' }}>
        <label htmlFor="report-date" style={{ fontWeight: 'bold' }}>Sélectionnez la date du rapport : </label>
        <input 
          id="report-date"
          type="date" 
          value={selectedDate} 
          onChange={(e) => setSelectedDate(e.target.value)}
          style={{ padding: '5px', marginLeft: '10px' }}
        />
      </div>
      
      {/* Affichage des messages d'erreur/absence de données */}
      {error && <p style={{ color: 'red', fontWeight: 'bold' }}>{error}</p>}
      
      {/* AFFICHAGE "PAS DE DONNÉES" (maintenant activé par le backend renvoyant un corps vide) */}
      {dataNotAvailable && !isLoading && !error && (
        <div style={{ padding: '20px', backgroundColor: '#FFFDD0', border: '1px solid #FFD700', color: '#8B8000', borderRadius: '5px' }}>
          <h3>⚠️ Pas de données disponibles</h3>
          <p>Nous n'avons pas de rapport de données opérationnelles pour la date du **{new Date(selectedDate).toLocaleDateString()}**.</p>
        </div>
      )}
      
      {isLoading && <p style={{ color: '#1E90FF', fontWeight: 'bold' }}>Chargement du rapport pour le {selectedDate}...</p>}

      {/* Affichage du tableau de bord (UNIQUEMENT si data existe et n'est pas null) */}
      {data && !isLoading && !dataNotAvailable && (
        <>
          <p>📅 Date du rapport : **{new Date(data.date).toLocaleDateString()}**</p>
          <hr style={{ margin: '20px 0' }} />

          <h2>📊 Indicateurs Clés de Performance (KPIs)</h2>
          {/* ... (Reste du contenu des KPIs, Attractions, etc.) ... */}
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
            
            {/* Carte 1: Visiteurs */}
            <div style={cardStyle}>
              <h3>🧑‍🤝‍🧑 Affluence Actuelle</h3>
              <p style={{ fontSize: '2em', color: '#1E90FF' }}>{data.kpis.current_visitors.toLocaleString()} visiteurs</p>
            </div>
            
            {/* Carte 2: Temps d'Attente Moyen */}
            <div style={cardStyle}>
              <h3>⏳ Temps d'Attente Moyen</h3>
              <p style={{ fontSize: '2em', color: '#FFD700' }}>{data.kpis.average_wait_time_minutes} min</p>
            </div>

            {/* Carte 3: Revenu */}
            <div style={cardStyle}>
              <h3>💰 Revenu Quotidien</h3>
              <p style={{ fontSize: '2em', color: revenueRatio >= 100 ? '#3CB371' : '#FF6347' }}>
                ${(data.kpis.daily_revenue_usd / 1000000).toFixed(2)}M 
              </p>
              <small>({revenueRatio.toFixed(0)}% de l'objectif)</small>
            </div>
          </div>

          <hr style={{ margin: '30px 0' }} />

          <h2>🎢 Statut des Attractions</h2>
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>Attraction</th>
                <th style={thStyle}>Statut</th>
                <th style={thStyle}>Temps d'Attente (min)</th>
                <th style={thStyle}>Taux de Disponibilité</th>
              </tr>
            </thead>
            <tbody>
              {data.attractions_summary.map((attr) => (
                <tr key={attr.name}>
                  <td style={tdStyle}>{attr.name}</td>
                  <td style={{ ...tdStyle, color: attr.status === 'UP' ? 'green' : 'red', fontWeight: 'bold' }}>
                    {attr.status === 'UP' ? '✅ Opérationnel' : '❌ Hors Service'}
                  </td>
                  <td style={tdStyle}>{attr.wait_time_minutes}</td>
                  <td style={tdStyle}>{(attr.availability_rate * 100).toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
};

export default DailyReportDashboard;