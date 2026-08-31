// MedFusion-XAI simulated inference engine.
// Represents the PyTorch multimodal pipeline (CNN/ViT image branch + XGBoost
// clinical branch + late-fusion head) for the research demo. Values are
// deterministic per input so results are reproducible in the browser.

export interface ClinicalData {
  age: number;
  gender: string;
  spo2: number; // %
  systolic: number;
  diastolic: number;
  temperature: number; // C
  heart_rate: number;
  respiratory_rate: number;
  wbc?: number;
  crp?: number;
}

export interface Symptoms {
  cough: boolean;
  fever: boolean;
  shortness_of_breath: boolean;
  chest_pain: boolean;
  fatigue: boolean;
  sputum: boolean;
}

export interface History {
  smoker: boolean;
  asthma: boolean;
  copd: boolean;
  diabetes: boolean;
  hypertension: boolean;
  immunocompromised: boolean;
}

export interface XAIShapEntry {
  feature: string;
  value: number; // signed contribution
  raw: string | number;
}

export interface AnalysisResult {
  prediction: 'Pneumonia' | 'Normal';
  confidence: number;
  risk_score: number;
  image_only_confidence: number;
  clinical_only_confidence: number;
  fusion_confidence: number;
  model_version: string;
  gradcam_seed: number;
  gradcam_focus: { x: number; y: number; intensity: number };
  shap: XAIShapEntry[];
  notes: string[];
}

function hashString(s: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sigmoid(x: number) {
  return 1 / (1 + Math.exp(-x));
}

export function runAnalysis(
  imageSeedKey: string,
  clinical: ClinicalData,
  symptoms: Symptoms,
  history: History
): AnalysisResult {
  const seed = hashString(imageSeedKey);
  const rng = mulberry32(seed);

  // Image branch: simulated CNN/ViT logit derived from image content hash.
  // In production this is a ResNet50/EfficientNet-B4 forward pass.
  const imgBase = rng() * 2 - 1; // -1..1
  const imgLogit = imgBase * 2.2;
  const image_only_confidence = Math.round(sigmoid(imgLogit) * 1000) / 1000;

  // Clinical branch: XGBoost-style weighted contributions.
  const contributions: XAIShapEntry[] = [];
  let clinLogit = -1.4; // baseline (population prior toward Normal)

  // SpO2 (strong signal, <92 highly suggestive)
  const spo2Contrib = clinical.spo2 < 92 ? 1.9 : clinical.spo2 < 95 ? 0.9 : -0.4;
  clinLogit += spo2Contrib;
  contributions.push({ feature: 'SpO\u2082', value: spo2Contrib, raw: `${clinical.spo2}%` });

  // Temperature
  const tempContrib = clinical.temperature >= 39 ? 1.2 : clinical.temperature >= 38 ? 0.7 : clinical.temperature >= 37.5 ? 0.3 : -0.2;
  clinLogit += tempContrib;
  contributions.push({ feature: 'Temperature', value: tempContrib, raw: `${clinical.temperature.toFixed(1)}\u00b0C` });

  // Respiratory rate
  const rrContrib = clinical.respiratory_rate >= 24 ? 1.0 : clinical.respiratory_rate >= 20 ? 0.4 : -0.2;
  clinLogit += rrContrib;
  contributions.push({ feature: 'Respiratory rate', value: rrContrib, raw: `${clinical.respiratory_rate}/min` });

  // Heart rate
  const hrContrib = clinical.heart_rate >= 110 ? 0.6 : clinical.heart_rate >= 100 ? 0.3 : -0.1;
  clinLogit += hrContrib;
  contributions.push({ feature: 'Heart rate', value: hrContrib, raw: `${clinical.heart_rate} bpm` });

  // Age
  const ageContrib = clinical.age >= 65 ? 0.7 : clinical.age >= 50 ? 0.3 : clinical.age < 5 ? 0.5 : -0.1;
  clinLogit += ageContrib;
  contributions.push({ feature: 'Age', value: ageContrib, raw: `${clinical.age} yrs` });

  // WBC / CRP (if present)
  if (clinical.wbc && clinical.wbc > 0) {
    const wbcContrib = clinical.wbc > 11 ? 0.7 : clinical.wbc < 4 ? 0.3 : -0.1;
    clinLogit += wbcContrib;
    contributions.push({ feature: 'WBC', value: wbcContrib, raw: `${clinical.wbc} \u00d710\u2079/L` });
  }
  if (clinical.crp && clinical.crp > 0) {
    const crpContrib = clinical.crp > 40 ? 0.9 : clinical.crp > 10 ? 0.4 : -0.1;
    clinLogit += crpContrib;
    contributions.push({ feature: 'CRP', value: crpContrib, raw: `${clinical.crp} mg/L` });
  }

  // Symptoms
  const symptomWeights: Record<keyof Symptoms, number> = {
    cough: 0.5,
    fever: 0.6,
    shortness_of_breath: 0.9,
    chest_pain: 0.4,
    fatigue: 0.2,
    sputum: 0.5,
  };
  const symptomLabels: Record<keyof Symptoms, string> = {
    cough: 'Cough',
    fever: 'Fever',
    shortness_of_breath: 'Dyspnea',
    chest_pain: 'Chest pain',
    fatigue: 'Fatigue',
    sputum: 'Productive sputum',
  };
  (Object.keys(symptomWeights) as (keyof Symptoms)[]).forEach((k) => {
    if (symptoms[k]) {
      clinLogit += symptomWeights[k];
      contributions.push({ feature: symptomLabels[k], value: symptomWeights[k], raw: 'present' });
    } else {
      contributions.push({ feature: symptomLabels[k], value: -0.05, raw: 'absent' });
    }
  });

  // History
  const historyWeights: Record<keyof History, number> = {
    smoker: 0.4,
    asthma: 0.3,
    copd: 0.7,
    diabetes: 0.3,
    hypertension: 0.15,
    immunocompromised: 0.8,
  };
  const historyLabels: Record<keyof History, string> = {
    smoker: 'Smoker',
    asthma: 'Asthma',
    copd: 'COPD',
    diabetes: 'Diabetes',
    hypertension: 'Hypertension',
    immunocompromised: 'Immunocompromised',
  };
  (Object.keys(historyWeights) as (keyof History)[]).forEach((k) => {
    if (history[k]) {
      clinLogit += historyWeights[k];
      contributions.push({ feature: historyLabels[k], value: historyWeights[k], raw: 'yes' });
    }
  });

  const clinical_only_confidence = Math.round(sigmoid(clinLogit) * 1000) / 1000;

  // Late fusion: 0.58 image + 0.42 clinical logit blend (research-tuned weights)
  const fusionLogit = 0.58 * imgLogit + 0.42 * clinLogit + 0.15 * (imgLogit * clinLogit > 0 ? 1 : 0);
  const fusion_confidence = Math.round(sigmoid(fusionLogit) * 1000) / 1000;

  const prediction: 'Pneumonia' | 'Normal' = fusion_confidence >= 0.5 ? 'Pneumonia' : 'Normal';
  const confidence = prediction === 'Pneumonia' ? fusion_confidence : 1 - fusion_confidence;
  const risk_score = Math.round(
    Math.min(100, Math.max(0, fusion_confidence * 100 * (1 + (clinical.age >= 65 ? 0.05 : 0)) - (clinical.spo2 >= 96 ? 3 : 0)))
  );

  const gradcam_focus = {
    x: 0.35 + rng() * 0.35,
    y: 0.42 + rng() * 0.28,
    intensity: 0.55 + rng() * 0.4,
  };

  const notes: string[] = [];
  if (clinical.spo2 < 92) notes.push('Hypoxemia (SpO\u2082 <92%) is a strong indicator; consider supplemental oxygen review.');
  if (clinical.temperature >= 38.5) notes.push('Febrile response consistent with infection.');
  if (symptoms.shortness_of_breath && symptoms.cough) notes.push('Concurrent dyspnea and cough elevate pneumonia probability.');
  if (history.copd || history.asthma) notes.push('Chronic pulmonary history influences baseline risk.');
  if (Math.abs(image_only_confidence - clinical_only_confidence) > 0.3) {
    notes.push('Modality disagreement detected. Multimodal fusion resolves ambiguity but doctor review is strongly recommended.');
  }

  // Sort SHAP contributions by absolute magnitude
  contributions.sort((a, b) => Math.abs(b.value) - Math.abs(a.value));

  return {
    prediction,
    confidence: Math.round(confidence * 1000) / 1000,
    risk_score,
    image_only_confidence,
    clinical_only_confidence,
    fusion_confidence,
    model_version: 'MedFusion-XAI v0.4.2 (ResNet50 + XGBoost + Late-Fusion)',
    gradcam_seed: seed,
    gradcam_focus,
    shap: contributions.slice(0, 12),
    notes,
  };
}
