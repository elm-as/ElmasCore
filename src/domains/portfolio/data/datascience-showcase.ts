export type DataScienceDomainFilter =
  | 'Tous'
  | 'Finance & Risque'
  | 'Santé & Clinique'
  | 'Énergie & Industrie'
  | 'Psychométrie & NLP';

export interface DataScienceSystemItem {
  code: string;
  name: string;
  domain: Exclude<DataScienceDomainFilter, 'Tous'>;
  dataset: string;
  headlineMetric: string;
  summary: string;
  githubUrl: string;
}

/**
 * Complete registry of the 11 sovereign Data Science & ML submodules in elm-as/DataScience.
 */
export const DATASCIENCE_SYSTEMS: DataScienceSystemItem[] = [
  {
    code: 'PCCF',
    name: 'Predicting Credit Card Fraud',
    domain: 'Finance & Risque',
    dataset: '1 000 000 transactions (Kaggle S6E11)',
    headlineMetric: '0.95331 ROC-AUC (#26 Top 2.0%)',
    summary: 'Ensemble Spline-GLM + GBDT + Nelder-Mead Rank-Logit Blend exploitant l’empreinte décimale.',
    githubUrl: 'https://github.com/elm-as/PCCF',
  },
  {
    code: 'CCARP',
    name: 'Credit Card Approval & Profit',
    domain: 'Finance & Risque',
    dataset: '438k dossiers × 1.04M mois (17 220 cohorte)',
    headlineMetric: '0.9267 AUC · 2.94 M€ Profit',
    summary: 'Scoring sans fuite temporelle (t_obs = -12) sous StratifiedGroupKFold et seuil de profit optimal.',
    githubUrl: 'https://github.com/elm-as/CCARP',
  },
  {
    code: 'BCCRI',
    name: 'Bank Customer Churn & ROI',
    domain: 'Finance & Risque',
    dataset: '10 000 clients bancaires (20.38% churn)',
    headlineMetric: '0.8694 AUC · +460 k€ (342% ROI)',
    summary: 'Purge de fuite Complain (r = 0.9957), partition SHAP actionnable et ciblage Net EV.',
    githubUrl: 'https://github.com/elm-as/BCCRI',
  },
  {
    code: 'GCMDL',
    name: 'Global Crypto Market Liquidity',
    domain: 'Finance & Risque',
    dataset: '1 000 crypto-actifs ($2.84T cap)',
    headlineMetric: '0.9996 Tail-Risk AUC · 99.5% Acc',
    summary: 'Télémétrie Amihud & Corwin-Schultz prédisant les effondrements FDV > -85%.',
    githubUrl: 'https://github.com/elm-as/GCMDL',
  },
  {
    code: 'Pneumonia',
    name: 'Pediatric Chest Radiography',
    domain: 'Santé & Clinique',
    dataset: '5 856 radiographies pédiatriques',
    headlineMetric: '99.23% Sensibilité Clinique',
    summary: 'Transfer learning ResNet-18 à perte asymétrique et cartographie anatomique Grad-CAM.',
    githubUrl: 'https://github.com/elm-as/Pneumonia',
  },
  {
    code: 'CHDCF',
    name: 'Clinical Heart Disease Fairness',
    domain: 'Santé & Clinique',
    dataset: '246 022 adultes (CDC BRFSS 2022)',
    headlineMetric: '0.8861 AUC · 0.00017 ECE-10',
    summary: 'Calibration isotonique OOF, ablation des proxys cliniques et audit d’équité démographique.',
    githubUrl: 'https://github.com/elm-as/CHDCF',
  },
  {
    code: 'ERGF',
    name: 'European Renewable Grid Forecasting',
    domain: 'Énergie & Industrie',
    dataset: '8 784 heures réelles DE-LU 2024',
    headlineMetric: '-3.18 €/GW DML · 90.88% PICP',
    summary: 'Estimation causale Merit-Order (457h négatives) et intervalles conformes sous embargo 24h.',
    githubUrl: 'https://github.com/elm-as/ERGF',
  },
  {
    code: 'CBMX',
    name: 'Condition-Based Maintenance RUL',
    domain: 'Énergie & Industrie',
    dataset: '200 moteurs NASA C-MAPSS FD001',
    headlineMetric: '18.31 RMSE · 10.05 NASA Score',
    summary: 'LightGBM GroupKFold, courbes de survie Kaplan-Meier censurées à droite et politique à 810 €/unité.',
    githubUrl: 'https://github.com/elm-as/CBMX',
  },
  {
    code: 'ISML',
    name: 'Impact of Social Media on Life',
    domain: 'Psychométrie & NLP',
    dataset: '6 532 sujets sur 113 pays (3 cohortes)',
    headlineMetric: '0.9962 Dépression AUC · 98.69% Acc',
    summary: 'Rupture chronobiologique écran/sommeil > 1.0 (+179% stress) et effet protecteur du sport (-84%).',
    githubUrl: 'https://github.com/elm-as/ISML',
  },
  {
    code: 'FINSG',
    name: 'Financial Narrative & Graph Risk',
    domain: 'Psychométrie & NLP',
    dataset: '501 jours (12 titres) + 240 dépêches RSS',
    headlineMetric: '0.6250 ROC-AUC · 53 Arêtes',
    summary: 'Alignement zero look-ahead des actualités et propagation 1-hop de volatilité sur graphe temporel.',
    githubUrl: 'https://github.com/elm-as/FINSG',
  },
  {
    code: 'GGVCF',
    name: 'Global Gun Violence Econometrics',
    domain: 'Psychométrie & NLP',
    dataset: '95 pays (3 120 obs, 2000–2024)',
    headlineMetric: 'ρ = -0.0026 (p = 0.980)',
    summary: 'Panel Two-Way FE démontrant le rôle prépondérant de l’inégalité de Gini (59.8% importance).',
    githubUrl: 'https://github.com/elm-as/GGVCF',
  },
];
