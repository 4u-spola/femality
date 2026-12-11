export type StageId =
  | 'primeros-ciclos'
  | 'ciclo-regular'
  | 'embarazo'
  | 'posparto'
  | 'perimenopausia'
  | 'menopausia';

export type ShareRecipient = 'Pareja' | 'Mamá o Papá' | 'Amiga';

export type ShareKey =
  | 'fechas'
  | 'toallas'
  | 'anticonceptivos'
  | 'tratamientos'
  | 'visitas';

export const CONTRACEPTIVE_TYPES = [
  'Pastillas',
  'Anillo vaginal',
  'Parche',
  'DIU',
  'Inyección',
  'Implante',
  'Otro',
] as const;

export interface StageDefinition {
  id: StageId;
  name: string;
  description: string;
  iconName: 'eco' | 'autorenew' | 'favorite' | 'nest_eco_leaf' | 'wb_twilight' | 'wb_sunny';
  iconVariant: 'primary' | 'secondary';
  summaryKicker: string;
  summaryTitle: string;
  summaryBadge: string;
  summaryBody: string;
  summaryTone: 'primary' | 'secondary';
  moodPrompt: string;
  moods: { id: string; label: string; icon: 'spa' | 'bolt' | 'water_drop' | 'bedtime' | 'wb_sunny' | 'air' | 'mood_bad' }[];
  symptomsTitle: string;
  symptoms: string[];
  showContraceptiveReminder: boolean;
  reliefTipTitle?: string;
  reliefTipBody?: string;
}

export interface MedicalVisit {
  id: string;
  date: string; // YYYY-MM-DD
  displayDatetime: string;
  title: string;
  notes: string;
}

export type ShareSettingsMap = Record<ShareRecipient, Record<ShareKey, boolean>>;

export interface DailyLogEntry {
  moods: string[];
  symptoms: string[];
}

export interface FemalityState {
  deviceId: string;
  stage: StageId;
  stageConfirmed: boolean;
  usesContraceptives: boolean;
  contraceptiveType: string;
  contraceptiveBrand: string;
  contraceptiveSchedule: string;
  contraceptiveNotes: string;
  contraceptiveReminder: boolean;
  contraceptiveNextDate: string;
  dailyLogs: Record<string, DailyLogEntry>; // key: `${date}__${mode}`
  periodDays: string[]; // YYYY-MM-DD
  notes: Record<string, string>; // key: YYYY-MM-DD
  medicalVisits: MedicalVisit[];
  shareSettings: ShareSettingsMap;
  padBrand: string;
  padDetails: string;
  padWings: boolean;
  reliefTreatments: string[];
  updatedAt: string;
}

export const STAGES: StageDefinition[] = [
  {
    id: 'primeros-ciclos',
    name: 'Primeros ciclos',
    description: 'Conocer tu ritmo con calma y sin tabúes',
    iconName: 'eco',
    iconVariant: 'primary',
    summaryKicker: 'Resumen · Primeros ciclos',
    summaryTitle: 'Tu ritmo está cambiando',
    summaryBadge: 'Aprendiendo juntas',
    summaryBody:
      'Es normal que tus primeros ciclos varíen en duración. Anota cómo te sientes para descubrir tu propio patrón sin prisas.',
    summaryTone: 'primary',
    moodPrompt: '¿Cómo está tu ánimo?',
    moods: [
      { id: 'Tranquila', label: 'Tranquila', icon: 'spa' },
      { id: 'Con energía', label: 'Con energía', icon: 'bolt' },
      { id: 'Sensible', label: 'Sensible', icon: 'water_drop' },
      { id: 'Cansada', label: 'Cansada', icon: 'bedtime' },
    ],
    symptomsTitle: 'Síntomas físicos',
    symptoms: ['Sin molestias', 'Cólicos leves', 'Dolor de cabeza', 'Hinchazón'],
    showContraceptiveReminder: true,
  },
  {
    id: 'ciclo-regular',
    name: 'Ciclo regular',
    description: 'Seguimiento mensual claro y sin presiones',
    iconName: 'autorenew',
    iconVariant: 'primary',
    summaryKicker: 'Resumen · Ciclo regular',
    summaryTitle: 'Día 14 de tu ciclo',
    summaryBadge: 'Fase media',
    summaryBody:
      'Tu última regla fue del 27 de noviembre al 1 de diciembre. Próxima estimada alrededor del 25 de diciembre.',
    summaryTone: 'primary',
    moodPrompt: '¿Cómo está tu ánimo?',
    moods: [
      { id: 'Tranquila', label: 'Tranquila', icon: 'spa' },
      { id: 'Con energía', label: 'Con energía', icon: 'bolt' },
      { id: 'Sensible', label: 'Sensible', icon: 'water_drop' },
      { id: 'Cansada', label: 'Cansada', icon: 'bedtime' },
    ],
    symptomsTitle: 'Síntomas físicos',
    symptoms: ['Sin molestias', 'Cólicos leves', 'Dolor de cabeza', 'Hinchazón'],
    showContraceptiveReminder: true,
  },
  {
    id: 'embarazo',
    name: 'Embarazo',
    description: 'Cuidados diarios, ánimo y visitas médicas',
    iconName: 'favorite',
    iconVariant: 'secondary',
    summaryKicker: 'Resumen · Embarazo',
    summaryTitle: 'Cuidados de hoy',
    summaryBadge: 'Sin ciclo activo',
    summaryBody:
      'Prioriza hidratación, comidas pequeñas y pausas cómodas. Tu próxima revisión médica está agendada en el calendario.',
    summaryTone: 'secondary',
    moodPrompt: '¿Cómo te sientes hoy?',
    moods: [
      { id: 'Serena', label: 'Serena', icon: 'wb_sunny' },
      { id: 'Con energía', label: 'Con energía', icon: 'bolt' },
      { id: 'Sensible', label: 'Sensible', icon: 'water_drop' },
      { id: 'Fatigada', label: 'Fatigada', icon: 'bedtime' },
    ],
    symptomsTitle: 'Sensaciones de hoy',
    symptoms: ['Sin molestias', 'Náuseas leves', 'Espalda cargada', 'Piernas cansadas'],
    showContraceptiveReminder: false,
    reliefTipTitle: 'Lo que te ayuda hoy',
    reliefTipBody: 'Almohada entre las rodillas al descansar, agua tibia con jengibre y caminatas suaves.',
  },
  {
    id: 'posparto',
    name: 'Posparto',
    description: 'Recuperación, descanso y apoyo cercano',
    iconName: 'nest_eco_leaf',
    iconVariant: 'secondary',
    summaryKicker: 'Resumen · Posparto',
    summaryTitle: 'Recuperación paso a paso',
    summaryBadge: 'Apoyo cercano',
    summaryBody:
      'Tu cuerpo está sanando. Permite que quienes te cuidan conozcan qué te alivia y pide apoyo cuando necesites descansar.',
    summaryTone: 'secondary',
    moodPrompt: '¿Cómo te sientes hoy?',
    moods: [
      { id: 'Serena', label: 'Serena', icon: 'wb_sunny' },
      { id: 'Despejada', label: 'Despejada', icon: 'air' },
      { id: 'Sensible', label: 'Sensible', icon: 'water_drop' },
      { id: 'Fatigada', label: 'Fatigada', icon: 'bedtime' },
    ],
    symptomsTitle: 'Cuidados y síntomas',
    symptoms: ['Descanso necesario', 'Tensión en hombros', 'Sudoración nocturna', 'Sin molestias'],
    showContraceptiveReminder: true,
    reliefTipTitle: 'Cuidados que te alivian',
    reliefTipBody: 'Infusión tibia sin cafeína, compresas tibias y turnos de descanso protegido.',
  },
  {
    id: 'perimenopausia',
    name: 'Perimenopausia',
    description: 'Cambios de ritmo, síntomas y equilibrio',
    iconName: 'wb_twilight',
    iconVariant: 'primary',
    summaryKicker: 'Resumen · Perimenopausia',
    summaryTitle: 'Equilibrio y señales',
    summaryBadge: 'Ritmo variable',
    summaryBody:
      'Los intervalos entre reglas pueden variar. Registrar tus noches y síntomas te ayuda a conversar con claridad en consulta.',
    summaryTone: 'primary',
    moodPrompt: '¿Cómo te sientes hoy?',
    moods: [
      { id: 'Serena', label: 'Serena', icon: 'wb_sunny' },
      { id: 'Despejada', label: 'Despejada', icon: 'air' },
      { id: 'Irritable', label: 'Irritable', icon: 'mood_bad' },
      { id: 'Fatigada', label: 'Fatigada', icon: 'bedtime' },
    ],
    symptomsTitle: 'Síntomas frecuentes',
    symptoms: ['Sofocos', 'Sudoración nocturna', 'Dolor de cabeza', 'Hinchazón'],
    showContraceptiveReminder: true,
    reliefTipTitle: 'Tratamientos que te alivian',
    reliefTipBody: 'Ropa ligera en capas, infusión tibia de salvia y habitación fresca antes de dormir.',
  },
  {
    id: 'menopausia',
    name: 'Menopausia',
    description: 'Bienestar diario, descanso y alivio',
    iconName: 'wb_sunny',
    iconVariant: 'secondary',
    summaryKicker: 'Resumen · Menopausia',
    summaryTitle: 'Bienestar y descanso',
    summaryBadge: 'Sin ciclo activo',
    summaryBody:
      'Esta semana dormiste mejor 4 noches seguidas. Sigue priorizando hidratación y pausas frescas.',
    summaryTone: 'secondary',
    moodPrompt: '¿Cómo te sientes hoy?',
    moods: [
      { id: 'Serena', label: 'Serena', icon: 'wb_sunny' },
      { id: 'Despejada', label: 'Despejada', icon: 'air' },
      { id: 'Irritable', label: 'Irritable', icon: 'mood_bad' },
      { id: 'Fatigada', label: 'Fatigada', icon: 'bedtime' },
    ],
    symptomsTitle: 'Síntomas frecuentes',
    symptoms: ['Sofocos', 'Sudoración nocturna', 'Sequedad', 'Dolor articular'],
    showContraceptiveReminder: false,
    reliefTipTitle: 'Tratamientos que te alivian',
    reliefTipBody: 'Ropa ligera en capas, infusión tibia de salvia y habitación fresca antes de dormir.',
  },
];

export const DEFAULT_DATE_KEY = '2026-12-10';

export function createInitialFemalityState(deviceId = 'local-device'): FemalityState {
  return {
    deviceId,
    stage: 'ciclo-regular',
    stageConfirmed: false,
    usesContraceptives: false,
    contraceptiveType: 'Pastillas',
    contraceptiveBrand: '',
    contraceptiveSchedule: '',
    contraceptiveNotes: '',
    contraceptiveReminder: false,
    contraceptiveNextDate: '18 de diciembre',
    dailyLogs: {
      [`${DEFAULT_DATE_KEY}__ciclo-regular`]: {
        moods: ['Tranquila'],
        symptoms: ['Cólicos leves'],
      },
      [`${DEFAULT_DATE_KEY}__menopausia`]: {
        moods: ['Serena'],
        symptoms: ['Sofocos'],
      },
    },
    periodDays: [
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
      '2026-12-04',
      '2026-12-05',
    ],
    notes: {
      '2026-12-01': 'Primer día de regla. Descansé por la tarde y tomé algo caliente.',
      '2026-12-08': 'Buen nivel de energía, caminata suave.',
      '2026-12-10': 'Dormí 7 horas y salí a caminar 20 minutos. Sin molestias fuertes hoy.',
      '2026-12-16': 'Visita médica por la mañana con la Dra. Elena Ruiz.',
    },
    medicalVisits: [
      {
        id: 'visit-elena-ruiz',
        date: '2026-12-16',
        displayDatetime: 'Miércoles, 16 de diciembre · 10:30',
        title: 'Revisión anual con Dra. Elena Ruiz',
        notes: 'Recordar llevar notas de los últimos tres meses.',
      },
    ],
    shareSettings: {
      Pareja: {
        fechas: false,
        toallas: false,
        anticonceptivos: false,
        tratamientos: false,
        visitas: false,
      },
      'Mamá o Papá': {
        fechas: false,
        toallas: false,
        anticonceptivos: false,
        tratamientos: false,
        visitas: false,
      },
      Amiga: {
        fechas: false,
        toallas: false,
        anticonceptivos: false,
        tratamientos: false,
        visitas: false,
      },
    },
    padBrand: 'Algodón Orgánico · Flujo medio',
    padDetails: 'Paquete verde salvia de 12 unidades, sin fragancia ni blanqueadores.',
    padWings: true,
    reliefTreatments: [
      'Bolsa de agua tibia en el abdomen durante 15–20 minutos.',
      'Infusión tibia de manzanilla o salvia sin cafeína.',
      'Ambiente tranquilo, luz suave y descanso sin prisas.',
    ],
    updatedAt: '2026-12-10T00:00:00.000Z',
  };
}
