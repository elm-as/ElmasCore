export type DataScienceDomainFilter =
  | 'Tous'
  | 'Finance & Risque'
  | 'Santé & Clinique'
  | 'Industrie, Climat & Supply'
  | 'Sécurité, Éco & NLP';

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
 * Complete registry of all 15 sovereign Data Science & ML submodules in elm-as/DataScience (1,483,124 observations).
 */
export const DATASCIENCE_SYSTEMS: DataScienceSystemItem[] = [
  {
    code: 'PCCF',
    name: 'Predicting Credit Card Fraud',
    domain: 'Finance & Risque',
    dataset: '1 000 000 transactions (Kaggle S6E11)',
    headlineMetric: '0.95331 ROC-AUC (#26 Top 2.0%)',
    summary: 'Ensemble Spline-GLM + GBDT + Nelder-Mead Rank-Logit Blend exploitant l’empreinte décimale de Benford.',
    githubUrl: 'https://github.com/elm-as/PCCF',
  },
  {
    code: 'CCARP',
    name: 'Credit Card Approval & Profit',
    domain: 'Finance & Risque',
    dataset: '438k dossiers × 1.04M mois (17 220 cohorte)',
    headlineMetric: '0.9267 AUC · 2.94 M€ Profit',
    summary: 'Scoring sans fuite temporelle (t_obs = -12) sous StratifiedGroupKFold et seuil de profit espéré.',
    githubUrl: 'https://github.com/elm-as/CCARP',
  },
  {
    code: 'BCCRI',
    name: 'Bank Customer Churn & ROI',
    domain: 'Finance & Risque',
    dataset: '10 000 clients bancaires (20.38% churn)',
    headlineMetric: '0.8694 AUC · +460 k€ (342% ROI)',
    summary: 'Purge de fuite Complain (r = 0.9957), partition SHAP actionnable et ciblage par valeur nette attendue.',
    githubUrl: 'https://github.com/elm-as/BCCRI',
  },
  {
    code: 'GCMDL',
    name: 'Global Crypto Market Liquidity',
    domain: 'Finance & Risque',
    dataset: '1 000 crypto-actifs ($2.84T cap)',
    headlineMetric: '0.9996 Tail-Risk AUC · 99.5% Acc',
    summary: 'Télémétrie Amihud & Corwin-Schultz prédisant les effondrements structurels FDV > -85%.',
    githubUrl: 'https://github.com/elm-as/GCMDL',
  },
  {
    code: 'Pneumonia',
    name: 'Pediatric Chest Radiography',
    domain: 'Santé & Clinique',
    dataset: '5 856 radiographies pédiatriques',
    headlineMetric: '99.23% Sensibilité Clinique',
    summary: 'Transfer learning ResNet-18 à perte asymétrique et localisation anatomique par Grad-CAM.',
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
    code: 'HREOP',
    name: 'Hospital Readmission & HRRP Triage',
    domain: 'Santé & Clinique',
    dataset: '99 343 séjours (69 990 patients)',
    headlineMetric: '0.6787 AUC · +$4.42M HRRP',
    summary: 'Purge décès/hospice, Patient GroupKFold éliminant 41.57% de fuite et triage Top 15% optimal.',
    githubUrl: 'https://github.com/elm-as/HREOP',
  },
  {
    code: 'ERGF',
    name: 'European Renewable Grid Forecasting',
    domain: 'Industrie, Climat & Supply',
    dataset: '8 784 heures réelles DE-LU 2024',
    headlineMetric: '-3.18 €/GW DML · 90.88% PICP',
    summary: 'Estimation causale Merit-Order (457h de prix négatifs) et intervalles conformes sous embargo 24h.',
    githubUrl: 'https://github.com/elm-as/ERGF',
  },
  {
    code: 'CBMX',
    name: 'Condition-Based Maintenance RUL',
    domain: 'Industrie, Climat & Supply',
    dataset: '200 moteurs NASA C-MAPSS FD001',
    headlineMetric: '18.31 RMSE · 10.05 NASA Score',
    summary: 'LightGBM GroupKFold, courbes de survie Kaplan-Meier censurées à droite et politique à 810 €/unité.',
    githubUrl: 'https://github.com/elm-as/CBMX',
  },
  {
    code: 'SCLDO',
    name: 'Supply Chain & SLA Optimization',
    domain: 'Industrie, Climat & Supply',
    dataset: '96 470 commandes (Olist 9 tables)',
    headlineMetric: '0.7346 AUC · +46.2 pp (4-7j)',
    summary: 'Validation OOT multi-tables, falaise causale 1★ dès J+4 par IPW et alerte SLA asymétrique 8:1.',
    githubUrl: 'https://github.com/elm-as/SCLDO',
  },
  {
    code: 'AGCRS',
    name: 'Agricultural Climate Resilience',
    domain: 'Industrie, Climat & Supply',
    dataset: '13 130 panel unique (101 pays)',
    headlineMetric: '0.9658 R² · 89.77% PICP',
    summary: 'Déduplication -53.51%, panel FE des chocs sécheresse (Sorgho/Maïs) et assurance conforme adaptative.',
    githubUrl: 'https://github.com/elm-as/AGCRS',
  },
  {
    code: 'NIDSZ',
    name: 'Zero-Day Network Intrusion SOC',
    domain: 'Sécurité, Éco & NLP',
    dataset: '257 673 flux réseau (UNSW-NB15)',
    headlineMetric: '80.77% @ 0.1% FPR · 143k/s',
    summary: 'Protocole Leave-One-Attack-Out (LOAO), calibration Platt bas-FPR SOC et ablation des raccourcis lab.',
    githubUrl: 'https://github.com/elm-as/NIDSZ',
  },
  {
    code: 'ISML',
    name: 'Impact of Social Media on Life',
    domain: 'Sécurité, Éco & NLP',
    dataset: '6 532 sujets sur 113 pays (3 cohortes)',
    headlineMetric: '0.9962 Dépression AUC · 98.69% Acc',
    summary: 'Rupture chronobiologique écran/sommeil > 1.0 (+179% stress) et effet protecteur du sport (-84%).',
    githubUrl: 'https://github.com/elm-as/ISML',
  },
  {
    code: 'FINSG',
    name: 'Financial Narrative & Graph Risk',
    domain: 'Sécurité, Éco & NLP',
    dataset: '501 jours (12 titres) + 240 dépêches RSS',
    headlineMetric: '0.6250 ROC-AUC · 0.6571 Macro-F1',
    summary: 'Alignement zero look-ahead des actualités et propagation 1-hop de volatilité sur graphe temporel.',
    githubUrl: 'https://github.com/elm-as/FINSG',
  },
  {
    code: 'GGVCF',
    name: 'Global Gun Violence Econometrics',
    domain: 'Sécurité, Éco & NLP',
    dataset: '95 pays (3 120 obs, 2000–2024)',
    headlineMetric: 'ρ = -0.0026 (p = 0.980)',
    summary: 'Panel Two-Way FE démontrant le rôle prépondérant de l’inégalité de Gini (59.8% importance).',
    githubUrl: 'https://github.com/elm-as/GGVCF',
  },
];
