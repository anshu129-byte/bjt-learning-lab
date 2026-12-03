export type TransistorType = 'NPN' | 'PNP';

export type OperatingRegion = 'cutoff' | 'active' | 'saturation' | 'reverse-active' | 'transition';

export type JunctionBias = 'Forward' | 'Reverse' | 'Zero / Sub-threshold';

export type PageId =
  | 'dashboard'
  | 'learn'
  | 'lab'
  | 'regions'
  | 'graphs'
  | 'circuits'
  | 'practicals'
  | 'quiz';

export type ConfigurationType = 'CB' | 'CE' | 'CC';

export interface BjtParameters {
  type: TransistorType;
  /** Base-Emitter drive magnitude in V (0.0 to 1.2V) or applied bias magnitude */
  vbeDrive: number;
  /** Collector-Emitter bias voltage magnitude in V (0.0 to 15.0V) */
  vceSupply: number;
  /** Base current drive override in uA (used when operating in IB-control mode) */
  ibTargetUa: number;
  /** Control mode: voltage-driven V_BE or current-driven I_B */
  driveMode: 'voltage' | 'current';
  /** Forward current gain beta_F (50 to 300) */
  betaF: number;
  /** Reverse current gain beta_R */
  betaR: number;
  /** Reverse-active toggle / manual override */
  forceReverseActive?: boolean;
}

export interface BjtSimulationResult {
  type: TransistorType;
  region: OperatingRegion;
  regionLabel: string;
  /** Signed terminal voltages relative to Emitter (or absolute magnitudes clearly noted) */
  vbeSigned: number;
  vceSigned: number;
  vbcSigned: number;
  /** Magnitudes for intuitive junction inspection */
  vbeMag: number;
  vceMag: number;
  vbcMag: number;
  /**
   * Terminal current magnitudes in mA. In forward operation IE = IB + IC;
   * in reverse-active operation IC = IB + IE because terminal current
   * directions reverse relative to their forward-operation references.
   */
  ibMa: number;
  icMa: number;
  ieMa: number;
  /** Current gains */
  betaEffective: number;
  alphaEffective: number;
  /** Power dissipation in mW */
  powerMw: number;
  /** Junction states */
  ebBias: JunctionBias;
  cbBias: JunctionBias;
  /** Normalized depletion layer widths (0.15 = narrow/forward, 1.0 = wide/reverse) */
  ebDepletionRatio: number;
  cbDepletionRatio: number;
  /** Carrier flow animation intensities (0 to 1) */
  electronIntensity: number;
  holeIntensity: number;
  recombinationRatio: number;
  /** Diagnostic summary */
  explanation: string;
}

export interface LearningLesson {
  id: string;
  title: string;
  durationMin: number;
  summary: string;
  keyTakeaways: string[];
  sections: {
    heading: string;
    body: string[];
    formula?: string;
    callout?: {
      label: string;
      text: string;
    };
  }[];
  diagramType:
    | 'intro-switch-amp'
    | 'bipolar-carriers'
    | 'npn-vs-pnp-structure'
    | 'terminal-doping'
    | 'symbols'
    | 'npn-operation'
    | 'pnp-operation'
    | 'junction-biasing'
    | 'current-kcl'
    | 'region-cutoff'
    | 'region-active'
    | 'region-saturation'
    | 'region-reverse'
    | 'region-map'
    | 'config-cb'
    | 'config-ce'
    | 'config-cc'
    | 'config-comparison'
    | 'char-input'
    | 'char-output'
    | 'gain-alpha-beta'
    | 'dc-load-line'
    | 'numerical-solver';
}

export interface LearningModule {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  lessons: LearningLesson[];
}

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type QuestionCategory =
  | 'MCQ'
  | 'Concept'
  | 'Numerical'
  | 'Diagram'
  | 'Region';

export interface QuizQuestion {
  id: string;
  difficulty: DifficultyLevel;
  category: QuestionCategory;
  prompt: string;
  diagramHint?: {
    kind: 'npn-symbol' | 'pnp-symbol' | 'ce-config' | 'cb-config' | 'cc-config' | 'junction-bias';
    label?: string;
    vbe?: string;
    vbc?: string;
  };
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ObservationRow {
  id: string;
  vbbOrVin: number;
  vcc: number;
  ibUa: number;
  icMa: number;
  vceV: number;
  region: string;
}

export interface PracticalExperiment {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  transistorType: TransistorType;
  objective: string;
  components: string[];
  theory: string[];
  formulas: string[];
  procedure: string[];
  defaultParams: {
    vIn: number;
    vcc: number;
    rbKohm: number;
    rcOhm: number;
    beta: number;
  };
  resultSummary: string;
  vivaQuestions: {
    q: string;
    a: string;
  }[];
  limitations: string[];
}
