export type FieldType =
  | 'text'
  | 'textarea'
  | 'date'
  | 'select'
  | 'radio'
  | 'multiselect'
  | 'yes_no'
  | 'address'
  | 'phone'
  | 'email'
  | 'passport'
  | 'repeatable_group';

export interface RepeatableSubField {
  key: string;
  label: string;
  type: 'text' | 'date' | 'select' | 'textarea';
  placeholder?: string;
  options?: SelectOption[];
  fullWidth?: boolean;
}

export type ConditionOperator = 'equals' | 'not_equals' | 'in' | 'not_in';

export interface DisplayCondition {
  fieldId: string;
  operator: ConditionOperator;
  value: string | string[];
}

export interface SelectOption {
  value: string;
  label: string;
  ceacCode?: string;
}

export interface OfficialCeacMapping {
  officialSection: string;
  officialQuestionEn: string;
  ceacSelectorId: string;
  ceacTransform?: 'UPPERCASE_ASCII' | 'DATE_DD_MMM_YYYY' | 'YES_NO_BOOL' | 'PHONE_DIGITS' | 'DIRECT';
  verifiedStatus: 'VERIFIED' | 'DOCUMENTED_LIMITATION';
  limitationNote?: string;
}

export interface QuestionValidationRule {
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  patternMessage?: string;
  allowNA?: boolean;
  dateConstraint?: 'PAST_ONLY' | 'FUTURE_OR_TODAY' | 'ANY';
}

export interface QuestionDefinition {
  id: string;
  version: string;
  sectionId: string;
  stepId: string;
  label: string;
  type: FieldType;
  required: boolean;
  placeholder?: string;
  helperText?: string;
  exampleText?: string;
  contextualExplanation?: string;
  options?: SelectOption[];
  fullWidth?: boolean;
  repeatableItemLabel?: string;
  repeatableAddLabel?: string;
  repeatableMaxItems?: number;
  repeatableFields?: RepeatableSubField[];
  conditions?: DisplayCondition[];
  validation?: QuestionValidationRule;
  ceacMapping: OfficialCeacMapping;
}

export function parseRepeatableItems(
  raw: string | string[] | undefined,
): Array<Record<string, string>> {
  if (!raw || Array.isArray(raw)) return [];
  const trimmed = raw.trim();
  if (!trimmed || !trimmed.startsWith('[')) return [];
  try {
    const parsed = JSON.parse(trimmed);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Record<string, unknown> => !!item && typeof item === 'object' && !Array.isArray(item))
      .map((item) => {
        const clean: Record<string, string> = {};
        for (const [k, v] of Object.entries(item)) {
          clean[k] = typeof v === 'string' ? v : String(v ?? '');
        }
        return clean;
      });
  } catch {
    return [];
  }
}

export function serializeRepeatableItems(items: Array<Record<string, string>>): string {
  if (!items || items.length === 0) return '';
  return JSON.stringify(items);
}

export interface QuestionnaireStep {
  id: string;
  sectionId: string;
  sectionTitle: string;
  title: string;
  description: string;
  mode: 'GROUPED' | 'SINGLE_COMPLEX';
  questions: QuestionDefinition[];
}

export type AnswerMap = Record<string, string | string[] | undefined>;

export interface ValidationIssue {
  fieldId: string;
  stepId: string;
  sectionTitle: string;
  label: string;
  severity: 'ERROR' | 'WARNING';
  code: string;
  message: string;
}

export const QUESTIONNAIRE_VERSION = 'DS160-2026.1';

export const COUNTRIES_CATALOG: SelectOption[] = [
  { value: 'MEX', label: 'México', ceacCode: 'MEX' },
  { value: 'COL', label: 'Colombia', ceacCode: 'COL' },
  { value: 'ESP', label: 'España', ceacCode: 'ESP' },
  { value: 'ARG', label: 'Argentina', ceacCode: 'ARG' },
  { value: 'CHL', label: 'Chile', ceacCode: 'CHL' },
  { value: 'PER', label: 'Perú', ceacCode: 'PER' },
  { value: 'ECU', label: 'Ecuador', ceacCode: 'ECU' },
  { value: 'DOM', label: 'República Dominicana', ceacCode: 'DOM' },
  { value: 'CRI', label: 'Costa Rica', ceacCode: 'CRI' },
  { value: 'PAN', label: 'Panamá', ceacCode: 'PAN' },
  { value: 'GTM', label: 'Guatemala', ceacCode: 'GTM' },
  { value: 'URY', label: 'Uruguay', ceacCode: 'URY' },
  { value: 'VEN', label: 'Venezuela', ceacCode: 'VEN' },
  { value: 'BOL', label: 'Bolivia', ceacCode: 'BOL' },
  { value: 'PRY', label: 'Paraguay', ceacCode: 'PRY' },
  { value: 'SLV', label: 'El Salvador', ceacCode: 'SLV' },
  { value: 'HND', label: 'Honduras', ceacCode: 'HND' },
  { value: 'NIC', label: 'Nicaragua', ceacCode: 'NIC' },
  { value: 'USA', label: 'Estados Unidos', ceacCode: 'USA' },
  { value: 'CAN', label: 'Canadá', ceacCode: 'CAN' },
  { value: 'OTRO', label: 'Otro país (especificar en revisión)', ceacCode: 'OTH' },
];

export const US_STATES_CATALOG: SelectOption[] = [
  { value: 'CA', label: 'California (CA)', ceacCode: 'CA' },
  { value: 'FL', label: 'Florida (FL)', ceacCode: 'FL' },
  { value: 'NY', label: 'Nueva York (NY)', ceacCode: 'NY' },
  { value: 'TX', label: 'Texas (TX)', ceacCode: 'TX' },
  { value: 'NV', label: 'Nevada (NV)', ceacCode: 'NV' },
  { value: 'IL', label: 'Illinois (IL)', ceacCode: 'IL' },
  { value: 'MA', label: 'Massachusetts (MA)', ceacCode: 'MA' },
  { value: 'GA', label: 'Georgia (GA)', ceacCode: 'GA' },
  { value: 'WA', label: 'Washington (WA)', ceacCode: 'WA' },
  { value: 'DC', label: 'Distrito de Columbia (DC)', ceacCode: 'DC' },
  { value: 'AZ', label: 'Arizona (AZ)', ceacCode: 'AZ' },
  { value: 'CO', label: 'Colorado (CO)', ceacCode: 'CO' },
  { value: 'NJ', label: 'Nueva Jersey (NJ)', ceacCode: 'NJ' },
  { value: 'PA', label: 'Pensilvania (PA)', ceacCode: 'PA' },
  { value: 'OTRO_US', label: 'Otro estado o territorio de EE. UU.', ceacCode: 'OTH' },
];

export const EMBASSY_LOCATIONS: SelectOption[] = [
  { value: 'MEX_CDMX', label: 'México — Ciudad de México', ceacCode: 'MEX' },
  { value: 'MEX_GDL', label: 'México — Guadalajara', ceacCode: 'GDL' },
  { value: 'MEX_MTY', label: 'México — Monterrey', ceacCode: 'MTY' },
  { value: 'COL_BOG', label: 'Colombia — Bogotá', ceacCode: 'BGT' },
  { value: 'ESP_MAD', label: 'España — Madrid', ceacCode: 'MDD' },
  { value: 'ARG_BUE', label: 'Argentina — Buenos Aires', ceacCode: 'BNS' },
  { value: 'CHL_SCL', label: 'Chile — Santiago', ceacCode: 'SNT' },
  { value: 'PER_LIM', label: 'Perú — Lima', ceacCode: 'LMA' },
  { value: 'DOM_SDQ', label: 'República Dominicana — Santo Domingo', ceacCode: 'SDO' },
  { value: 'ECU_UIO', label: 'Ecuador — Quito', ceacCode: 'QTO' },
  { value: 'ECU_GYE', label: 'Ecuador — Guayaquil', ceacCode: 'GYQ' },
  { value: 'CRI_SJO', label: 'Costa Rica — San José', ceacCode: 'SNJ' },
  { value: 'PAN_PTY', label: 'Panamá — Ciudad de Panamá', ceacCode: 'PNM' },
];

export const DS160_STEPS: QuestionnaireStep[] = [
  {
    id: 'step-personal-basic',
    sectionId: 'personal',
    sectionTitle: 'Datos personales',
    title: 'Identidad y nacimiento',
    description: 'Escribe tus nombres y apellidos exactamente como figuran en tu pasaporte vigente.',
    mode: 'GROUPED',
    questions: [
      {
        id: 'embassyLocation',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'personal',
        stepId: 'step-personal-basic',
        label: 'Consulado o Embajada donde presentarás tu solicitud',
        type: 'select',
        required: true,
        options: EMBASSY_LOCATIONS,
        helperText: 'Selecciona la sede consular donde acudirás a tu entrevista.',
        ceacMapping: {
          officialSection: 'Getting Started',
          officialQuestionEn: 'Location where you will be submitting your application',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_ucLocation_ddlLocation',
          ceacTransform: 'DIRECT',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'surname',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'personal',
        stepId: 'step-personal-basic',
        label: 'Apellidos (tal como aparecen en el pasaporte)',
        type: 'text',
        required: true,
        placeholder: 'Ej. GARCIA LOPEZ',
        helperText: 'Incluye todos los apellidos que aparecen en la zona impresa de tu pasaporte.',
        validation: { minLength: 2, maxLength: 60 },
        ceacMapping: {
          officialSection: 'Personal Information 1',
          officialQuestionEn: 'Surnames',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_SURNAME',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'givenNames',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'personal',
        stepId: 'step-personal-basic',
        label: 'Nombres (tal como aparecen en el pasaporte)',
        type: 'text',
        required: true,
        placeholder: 'Ej. MARIA FERNANDA',
        helperText: 'Incluye tu primer y segundo nombre si ambos constan en el pasaporte.',
        validation: { minLength: 2, maxLength: 60 },
        ceacMapping: {
          officialSection: 'Personal Information 1',
          officialQuestionEn: 'Given Names',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_GIVEN_NAME',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'fullNameNative',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'personal',
        stepId: 'step-personal-basic',
        label: 'Nombre completo en alfabeto nativo (con acentos o letra ñ, o escribe NO APLICA)',
        type: 'text',
        required: true,
        placeholder: 'Ej. María Fernanda García López o NO APLICA',
        helperText: 'En el formulario oficial, los campos principales no aceptan tildes ni ñ; este campo sí las permite.',
        validation: { minLength: 2, maxLength: 100, allowNA: true },
        ceacMapping: {
          officialSection: 'Personal Information 1',
          officialQuestionEn: 'Full Name in Native Alphabet',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_FULL_NAME_NATIVE',
          ceacTransform: 'DIRECT',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'sex',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'personal',
        stepId: 'step-personal-basic',
        label: 'Sexo (según consta en el pasaporte)',
        type: 'radio',
        required: true,
        options: [
          { value: 'F', label: 'Femenino', ceacCode: 'F' },
          { value: 'M', label: 'Masculino', ceacCode: 'M' },
        ],
        ceacMapping: {
          officialSection: 'Personal Information 1',
          officialQuestionEn: 'Sex',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlAPP_GENDER',
          ceacTransform: 'DIRECT',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'birthDate',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'personal',
        stepId: 'step-personal-basic',
        label: 'Fecha de nacimiento',
        type: 'date',
        required: true,
        validation: { dateConstraint: 'PAST_ONLY' },
        ceacMapping: {
          officialSection: 'Personal Information 1',
          officialQuestionEn: 'Date of Birth',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlDOBDay',
          ceacTransform: 'DATE_DD_MMM_YYYY',
          verifiedStatus: 'VERIFIED',
        },
      },
    ],
  },
  {
    id: 'step-personal-othernames',
    sectionId: 'personal',
    sectionTitle: 'Datos personales',
    title: 'Uso de otros nombres o apellidos',
    description: 'Esta pregunta requiere atención especial para evitar confusiones frecuentes.',
    mode: 'SINGLE_COMPLEX',
    questions: [
      {
        id: 'otherNamesUsed',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'personal',
        stepId: 'step-personal-othernames',
        label: '¿Has utilizado alguna vez otros nombres o apellidos (de soltera/o, apellido de casada, nombre artístico, religioso o alias legal)?',
        type: 'yes_no',
        required: true,
        contextualExplanation:
          'Responde «Sí» únicamente si en documentos oficiales, bancarios, académicos o legales has figurado con un nombre distinto al actual (por ejemplo, si cambiaste tu apellido al casarte). No respondas «Sí» por apodos familiares informales.',
        ceacMapping: {
          officialSection: 'Personal Information 1',
          officialQuestionEn: 'Have you ever used other names (i.e., maiden, religious, professional, alias, etc.)?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblOtherNames',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'otherSurnames',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'personal',
        stepId: 'step-personal-othernames',
        label: 'Otros apellidos utilizados anteriormente',
        type: 'text',
        required: true,
        placeholder: 'Ej. GARCIA DE PEREZ',
        conditions: [{ fieldId: 'otherNamesUsed', operator: 'equals', value: 'SI' }],
        validation: { minLength: 2, maxLength: 60 },
        ceacMapping: {
          officialSection: 'Personal Information 1',
          officialQuestionEn: 'Other Surnames Used',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlOTHER_NAME_ctl00_tbxSURNAME',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'otherGivenNames',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'personal',
        stepId: 'step-personal-othernames',
        label: 'Otros nombres utilizados anteriormente',
        type: 'text',
        required: true,
        placeholder: 'Ej. MARIA',
        conditions: [{ fieldId: 'otherNamesUsed', operator: 'equals', value: 'SI' }],
        validation: { minLength: 2, maxLength: 60 },
        ceacMapping: {
          officialSection: 'Personal Information 1',
          officialQuestionEn: 'Other Given Names Used',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlOTHER_NAME_ctl00_tbxGIVEN_NAME',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'hasTelecode',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'personal',
        stepId: 'step-personal-othernames',
        label: '¿Tienes un código telegráfico (Telecode) que represente tu nombre?',
        type: 'yes_no',
        required: true,
        contextualExplanation:
          'Los telecódigos son códigos numéricos de 4 dígitos que representan caracteres de algunos alfabetos no latinos (por ejemplo, chino). Si tu nombre se escribe en español o alfabeto latino, responde «No».',
        ceacMapping: {
          officialSection: 'Personal Information 1',
          officialQuestionEn: 'Do you have a telecode that represents your name?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblTelecodeQuestion',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
    ],
  },
  {
    id: 'step-personal-origin',
    sectionId: 'personal',
    sectionTitle: 'Datos personales',
    title: 'Lugar de nacimiento y nacionalidad',
    description: 'Indica dónde naciste y tu nacionalidad actual junto con tu documento de identidad nacional.',
    mode: 'GROUPED',
    questions: [
      {
        id: 'birthCity',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'personal',
        stepId: 'step-personal-origin',
        label: 'Ciudad de nacimiento',
        type: 'text',
        required: true,
        placeholder: 'Ej. Guadalajara',
        validation: { minLength: 2, maxLength: 50 },
        ceacMapping: {
          officialSection: 'Personal Information 1',
          officialQuestionEn: 'City of Birth',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_POB_CITY',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'birthState',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'personal',
        stepId: 'step-personal-origin',
        label: 'Estado, provincia o departamento de nacimiento',
        type: 'text',
        required: true,
        placeholder: 'Ej. Jalisco',
        validation: { minLength: 2, maxLength: 50, allowNA: true },
        ceacMapping: {
          officialSection: 'Personal Information 1',
          officialQuestionEn: 'State/Province of Birth',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_POB_ST_PROVINCE',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'birthCountry',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'personal',
        stepId: 'step-personal-origin',
        label: 'País de nacimiento',
        type: 'select',
        required: true,
        options: COUNTRIES_CATALOG,
        ceacMapping: {
          officialSection: 'Personal Information 1',
          officialQuestionEn: 'Country/Region of Birth',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlAPP_POB_CNTRY',
          ceacTransform: 'DIRECT',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'nationality',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'personal',
        stepId: 'step-personal-origin',
        label: 'Nacionalidad actual (según el pasaporte con el que viajas)',
        type: 'select',
        required: true,
        options: COUNTRIES_CATALOG,
        ceacMapping: {
          officialSection: 'Personal Information 2',
          officialQuestionEn: 'Country/Region of Origin (Nationality)',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlAPP_NATL',
          ceacTransform: 'DIRECT',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'nationalIdNumber',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'personal',
        stepId: 'step-personal-origin',
        label: 'Número de identificación nacional (CURP, DNI, Cédula, RUN, o escribe NO APLICA)',
        type: 'text',
        required: true,
        placeholder: 'Ej. CURP de 18 caracteres o DNI',
        helperText: 'Es tu documento oficial de identidad de tu país (distinto al número de pasaporte).',
        validation: { minLength: 4, maxLength: 30, allowNA: true },
        ceacMapping: {
          officialSection: 'Personal Information 2',
          officialQuestionEn: 'National Identification Number',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_NATIONAL_ID',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'otherNationality',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'personal',
        stepId: 'step-personal-origin',
        label: '¿Posees o has poseído alguna otra nacionalidad?',
        type: 'yes_no',
        required: true,
        ceacMapping: {
          officialSection: 'Personal Information 2',
          officialQuestionEn: 'Do you hold or have you held any nationality other than the one indicated above?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblAPP_OTH_NATL_IND',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'otherNationalityCountry',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'personal',
        stepId: 'step-personal-origin',
        label: 'Selecciona tu otra nacionalidad',
        type: 'select',
        required: true,
        options: COUNTRIES_CATALOG,
        conditions: [{ fieldId: 'otherNationality', operator: 'equals', value: 'SI' }],
        ceacMapping: {
          officialSection: 'Personal Information 2',
          officialQuestionEn: 'Other Country/Region of Origin (Nationality)',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlOTHER_NATL_ctl00_ddlOTHER_NATL',
          ceacTransform: 'DIRECT',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'otherPermanentResident',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'personal',
        stepId: 'step-personal-origin',
        label: '¿Eres residente permanente de un país distinto al de tu nacionalidad actual?',
        type: 'yes_no',
        required: true,
        contextualExplanation:
          'Se considera residente permanente a quien tiene permiso legal de otro país para vivir y trabajar ahí sin límite de tiempo.',
        ceacMapping: {
          officialSection: 'Personal Information 2',
          officialQuestionEn: 'Are you a permanent resident of a country/region other than your country/region of origin (nationality) indicated above?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblPermResOtherCntryInd',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'usSsn',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'personal',
        stepId: 'step-personal-origin',
        label: 'Número de Seguro Social de EE. UU. (escribe NO APLICA si nunca has tenido uno)',
        type: 'text',
        required: false,
        placeholder: 'NO APLICA',
        helperText: 'Si nunca has trabajado legalmente en EE. UU., déjalo vacío o escribe NO APLICA.',
        validation: { allowNA: true, maxLength: 15 },
        ceacMapping: {
          officialSection: 'Personal Information 2',
          officialQuestionEn: 'U.S. Social Security Number',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_SSN1',
          ceacTransform: 'DIRECT',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'usTaxId',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'personal',
        stepId: 'step-personal-origin',
        label: 'Número de identificación fiscal de EE. UU. / ITIN (escribe NO APLICA si no tienes)',
        type: 'text',
        required: false,
        placeholder: 'NO APLICA',
        helperText: 'Solo aplica si tienes un ITIN emitido por el IRS de EE. UU. Si no, déjalo vacío o escribe NO APLICA.',
        validation: { allowNA: true, maxLength: 20 },
        ceacMapping: {
          officialSection: 'Personal Information 2',
          officialQuestionEn: 'U.S. Taxpayer ID Number',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_TAX_ID',
          ceacTransform: 'DIRECT',
          verifiedStatus: 'VERIFIED',
        },
      },
    ],
  },
  {
    id: 'step-passport-main',
    sectionId: 'passport',
    sectionTitle: 'Información del pasaporte',
    title: 'Datos de tu pasaporte vigente',
    description: 'Ten tu pasaporte a la mano y verifica cuidadosamente cada letra, número y fecha.',
    mode: 'GROUPED',
    questions: [
      {
        id: 'passportType',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'passport',
        stepId: 'step-passport-main',
        label: 'Tipo de pasaporte',
        type: 'select',
        required: true,
        options: [
          { value: 'REGULAR', label: 'Ordinario / Regular', ceacCode: 'R' },
          { value: 'OFFICIAL', label: 'Oficial', ceacCode: 'O' },
          { value: 'DIPLOMATIC', label: 'Diplomático', ceacCode: 'D' },
        ],
        ceacMapping: {
          officialSection: 'Passport Information',
          officialQuestionEn: 'Passport/Travel Document Type',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlPPT_TYPE',
          ceacTransform: 'DIRECT',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'passportNumber',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'passport',
        stepId: 'step-passport-main',
        label: 'Número de pasaporte',
        type: 'passport',
        required: true,
        placeholder: 'Ej. G12345678',
        helperText: 'Sin espacios ni guiones. Verifica no confundir la letra O con el número 0.',
        validation: {
          minLength: 6,
          maxLength: 15,
          pattern: '^[A-Za-z0-9]{6,15}$',
          patternMessage: 'El número de pasaporte debe contener entre 6 y 15 letras o números, sin espacios.',
        },
        ceacMapping: {
          officialSection: 'Passport Information',
          officialQuestionEn: 'Passport/Travel Document Number',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxPPT_NUM',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'passportBookNumber',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'passport',
        stepId: 'step-passport-main',
        label: 'Número de libreta de pasaporte (escribe NO APLICA si tu pasaporte no lo tiene)',
        type: 'text',
        required: true,
        placeholder: 'NO APLICA',
        helperText: 'En la mayoría de los pasaportes hispanoamericanos este dato no existe y se marca «Does Not Apply».',
        validation: { minLength: 2, maxLength: 25, allowNA: true },
        ceacMapping: {
          officialSection: 'Passport Information',
          officialQuestionEn: 'Passport Book Number',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxPPT_BOOK_NUM',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'passportCountry',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'passport',
        stepId: 'step-passport-main',
        label: 'País o autoridad que emitió el pasaporte',
        type: 'select',
        required: true,
        options: COUNTRIES_CATALOG,
        ceacMapping: {
          officialSection: 'Passport Information',
          officialQuestionEn: 'Country/Authority that Issued Passport',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlPPT_ISSUED_CNTRY',
          ceacTransform: 'DIRECT',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'passportIssueCity',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'passport',
        stepId: 'step-passport-main',
        label: 'Ciudad donde se expidió el pasaporte',
        type: 'text',
        required: true,
        placeholder: 'Ej. Ciudad de México / Bogotá / Madrid',
        validation: { minLength: 2, maxLength: 50 },
        ceacMapping: {
          officialSection: 'Passport Information',
          officialQuestionEn: 'City where issued',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxPPT_ISSUED_IN_CITY',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'passportIssueDate',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'passport',
        stepId: 'step-passport-main',
        label: 'Fecha de expedición',
        type: 'date',
        required: true,
        validation: { dateConstraint: 'PAST_ONLY' },
        ceacMapping: {
          officialSection: 'Passport Information',
          officialQuestionEn: 'Issuance Date',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlPPT_ISSUED_DTEDay',
          ceacTransform: 'DATE_DD_MMM_YYYY',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'passportExpiryDate',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'passport',
        stepId: 'step-passport-main',
        label: 'Fecha de vencimiento',
        type: 'date',
        required: true,
        validation: { dateConstraint: 'FUTURE_OR_TODAY' },
        ceacMapping: {
          officialSection: 'Passport Information',
          officialQuestionEn: 'Expiration Date',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlPPT_EXPIRE_DTEDay',
          ceacTransform: 'DATE_DD_MMM_YYYY',
          verifiedStatus: 'VERIFIED',
        },
      },
    ],
  },
  {
    id: 'step-passport-lost',
    sectionId: 'passport',
    sectionTitle: 'Información del pasaporte',
    title: 'Historial de pasaportes perdidos o robados',
    description: 'El consulado solicita confirmar si alguna vez extraviaste o te robaron un pasaporte anterior.',
    mode: 'SINGLE_COMPLEX',
    questions: [
      {
        id: 'lostPassportEver',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'passport',
        stepId: 'step-passport-lost',
        label: '¿Alguna vez has perdido un pasaporte o te lo han robado?',
        type: 'yes_no',
        required: true,
        contextualExplanation:
          'Si alguna vez levantaste un reporte por extravío o robo de un pasaporte anterior (incluso si ya estaba vencido o tenía una visa anterior), debes responder «Sí» e indicar brevemente el año aproximado y qué ocurrió.',
        ceacMapping: {
          officialSection: 'Passport Information',
          officialQuestionEn: 'Have you ever lost a passport or had one stolen?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblLOST_PPT_IND',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'lostPassportExplain',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'passport',
        stepId: 'step-passport-lost',
        label: 'Explica brevemente en qué año ocurrió y las circunstancias (y el número si lo recuerdas)',
        type: 'textarea',
        required: true,
        fullWidth: true,
        placeholder: 'Ej. Extraviado durante una mudanza en 2019; no recuerdo el número del documento.',
        conditions: [{ fieldId: 'lostPassportEver', operator: 'equals', value: 'SI' }],
        validation: { minLength: 10, maxLength: 400 },
        ceacMapping: {
          officialSection: 'Passport Information',
          officialQuestionEn: 'Explain circumstances of lost/stolen passport',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlLOST_PPT_ctl00_tbxLOST_PPT_EXPL',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
    ],
  },
  {
    id: 'step-travel-plan',
    sectionId: 'travel',
    sectionTitle: 'Información del viaje',
    title: 'Motivo, fechas y estancia en EE. UU.',
    description: 'Si aún no has comprado boletos, indica la fecha aproximada y el lugar previsto donde planeas hospedarte.',
    mode: 'GROUPED',
    questions: [
      {
        id: 'visaClass',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'travel',
        stepId: 'step-travel-plan',
        label: 'Motivo principal del viaje (Categoría de visa)',
        type: 'select',
        required: true,
        options: [
          { value: 'B1/B2', label: 'Turismo, vacaciones, visita familiar o negocios breves (B1/B2)', ceacCode: 'B1-B2' },
          { value: 'B2', label: 'Turismo o tratamiento médico únicamente (B2)', ceacCode: 'B2' },
          { value: 'B1', label: 'Negocios o conferencia profesional (B1)', ceacCode: 'B1' },
          { value: 'F1', label: 'Estudios académicos (F1 — Requiere formulario I-20 / SEVIS en sitio oficial)', ceacCode: 'F1' },
          { value: 'OTRA', label: 'Otra categoría de no inmigrante (ver nota de alcance)', ceacCode: 'OTH' },
        ],
        helperText: 'La categoría B1/B2 es la más habitual para viajes de turismo, compras, visitas o conferencias.',
        ceacMapping: {
          officialSection: 'Travel Information',
          officialQuestionEn: 'Purpose of Trip to the U.S. (Specify)',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dlPrincipalAppTravel_ctl00_ddlPurposeOfTrip',
          ceacTransform: 'DIRECT',
          verifiedStatus: 'DOCUMENTED_LIMITATION',
          limitationNote: 'Si eliges una categoría distinta a B1/B2 (como F1 o visas de trabajo H/L), el formulario oficial CEAC solicitará datos adicionales de SEVIS o petición USCIS.',
        },
      },
      {
        id: 'hasSpecificPlans',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'travel',
        stepId: 'step-travel-plan',
        label: '¿Ya tienes planes de viaje específicos con fechas e itinerario definidos?',
        type: 'yes_no',
        required: true,
        ceacMapping: {
          officialSection: 'Travel Information',
          officialQuestionEn: 'Have you made specific travel plans?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblSpecificTravel',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'arrivalDate',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'travel',
        stepId: 'step-travel-plan',
        label: 'Fecha prevista de llegada a EE. UU.',
        type: 'date',
        required: true,
        validation: { dateConstraint: 'FUTURE_OR_TODAY' },
        ceacMapping: {
          officialSection: 'Travel Information',
          officialQuestionEn: 'Intended Date of Arrival',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlARRIVAL_US_DTEDay',
          ceacTransform: 'DATE_DD_MMM_YYYY',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'arrivalCity',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'travel',
        stepId: 'step-travel-plan',
        label: 'Ciudad de llegada a EE. UU.',
        type: 'text',
        required: true,
        placeholder: 'Ej. NEW YORK / MIAMI / LOS ANGELES',
        conditions: [{ fieldId: 'hasSpecificPlans', operator: 'equals', value: 'SI' }],
        validation: { minLength: 2, maxLength: 50 },
        ceacMapping: {
          officialSection: 'Travel Information',
          officialQuestionEn: 'Arrival City',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxARRIVAL_US_CITY',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'departureDate',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'travel',
        stepId: 'step-travel-plan',
        label: 'Fecha prevista de salida de EE. UU.',
        type: 'date',
        required: true,
        conditions: [{ fieldId: 'hasSpecificPlans', operator: 'equals', value: 'SI' }],
        validation: { dateConstraint: 'FUTURE_OR_TODAY' },
        ceacMapping: {
          officialSection: 'Travel Information',
          officialQuestionEn: 'Date of Departure from U.S.',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlDEPARTURE_US_DTEDay',
          ceacTransform: 'DATE_DD_MMM_YYYY',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'departureCity',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'travel',
        stepId: 'step-travel-plan',
        label: 'Ciudad de salida de EE. UU.',
        type: 'text',
        required: true,
        placeholder: 'Ej. NEW YORK / MIAMI',
        conditions: [{ fieldId: 'hasSpecificPlans', operator: 'equals', value: 'SI' }],
        validation: { minLength: 2, maxLength: 50 },
        ceacMapping: {
          officialSection: 'Travel Information',
          officialQuestionEn: 'Departure City',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxDEPARTURE_US_CITY',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'travelLocations',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'travel',
        stepId: 'step-travel-plan',
        label: 'Ciudad o lugar principal que planeas visitar en EE. UU.',
        type: 'text',
        required: true,
        placeholder: 'Ej. NEW YORK, NY',
        conditions: [{ fieldId: 'hasSpecificPlans', operator: 'equals', value: 'SI' }],
        validation: { minLength: 2, maxLength: 80 },
        ceacMapping: {
          officialSection: 'Travel Information',
          officialQuestionEn: 'Specific Locations You Plan to Visit in the U.S.',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlTravelLoc_ctl00_tbxSPECTRAVEL_LOCATION',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'stayLengthValue',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'travel',
        stepId: 'step-travel-plan',
        label: 'Duración aproximada de la estancia',
        type: 'text',
        required: true,
        placeholder: 'Ej. 10 días / 2 semanas',
        validation: { minLength: 2, maxLength: 40 },
        ceacMapping: {
          officialSection: 'Travel Information',
          officialQuestionEn: 'Intended Length of Stay in U.S.',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxTRAVEL_LOS',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'usStayStreet',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'travel',
        stepId: 'step-travel-plan',
        label: 'Dirección donde te hospedarás en EE. UU. (Calle y número, o nombre y calle del hotel)',
        type: 'address',
        required: true,
        fullWidth: true,
        placeholder: 'Ej. 1500 Broadway, Hotel Marriott Marquis',
        validation: { minLength: 5, maxLength: 120 },
        ceacMapping: {
          officialSection: 'Travel Information',
          officialQuestionEn: 'Address Where You Will Stay in the U.S. (Street Address)',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxStreetAddress1',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'usStayCity',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'travel',
        stepId: 'step-travel-plan',
        label: 'Ciudad de estancia en EE. UU.',
        type: 'text',
        required: true,
        placeholder: 'Ej. Orlando / New York / Miami',
        validation: { minLength: 2, maxLength: 50 },
        ceacMapping: {
          officialSection: 'Travel Information',
          officialQuestionEn: 'City (U.S. Stay)',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxCity',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'usStayState',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'travel',
        stepId: 'step-travel-plan',
        label: 'Estado de EE. UU. donde te hospedarás',
        type: 'select',
        required: true,
        options: US_STATES_CATALOG,
        ceacMapping: {
          officialSection: 'Travel Information',
          officialQuestionEn: 'State (U.S. Stay)',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlTravelState',
          ceacTransform: 'DIRECT',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'usStayZip',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'travel',
        stepId: 'step-travel-plan',
        label: 'Código postal en EE. UU. (ZIP Code, 5 dígitos)',
        type: 'text',
        required: false,
        placeholder: 'Ej. 32830',
        validation: { pattern: '^\\d{5}(-\\d{4})?$', patternMessage: 'El código ZIP de EE. UU. consta de 5 dígitos (ej. 32830).' },
        ceacMapping: {
          officialSection: 'Travel Information',
          officialQuestionEn: 'ZIP Code (U.S. Stay)',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxZipCode',
          ceacTransform: 'DIRECT',
          verifiedStatus: 'VERIFIED',
        },
      },
    ],
  },
  {
    id: 'step-travel-funding-companions',
    sectionId: 'travel',
    sectionTitle: 'Información del viaje',
    title: 'Financiamiento, acompañantes y contacto en EE. UU.',
    description: 'Indica quién cubrirá los gastos del viaje, si viajas acompañado y tu punto de contacto.',
    mode: 'GROUPED',
    questions: [
      {
        id: 'tripPayer',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'travel',
        stepId: 'step-travel-funding-companions',
        label: '¿Quién pagará los gastos de tu viaje?',
        type: 'select',
        required: true,
        options: [
          { value: 'YO_MISMO', label: 'Yo mismo/a (Self)', ceacCode: 'S' },
          { value: 'OTRA_PERSONA', label: 'Otra persona (Familiar, cónyuge, padre/madre)', ceacCode: 'O' },
          { value: 'EMPRESA_ACTUAL', label: 'Mi empleador o empresa actual', ceacCode: 'C' },
          { value: 'EMPRESA_EEUU', label: 'Una empresa u organización en EE. UU.', ceacCode: 'U' },
        ],
        ceacMapping: {
          officialSection: 'Travel Information',
          officialQuestionEn: 'Person/Entity Paying for Your Trip',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlWhoIsPaying',
          ceacTransform: 'DIRECT',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'payerNameOrCompany',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'travel',
        stepId: 'step-travel-funding-companions',
        label: 'Nombre completo de la persona o empresa que paga el viaje y su relación contigo',
        type: 'text',
        required: true,
        fullWidth: true,
        placeholder: 'Ej. Roberto García (Padre) — Tel: +52 55 1234 5678',
        conditions: [{ fieldId: 'tripPayer', operator: 'not_equals', value: 'YO_MISMO' }],
        validation: { minLength: 4, maxLength: 120 },
        ceacMapping: {
          officialSection: 'Travel Information',
          officialQuestionEn: 'Name of Person/Company Paying for Trip & Relationship',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxPayerSurname',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'travelWithOthers',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'travel',
        stepId: 'step-travel-funding-companions',
        label: '¿Viajas con otras personas?',
        type: 'yes_no',
        required: true,
        ceacMapping: {
          officialSection: 'Travel Companions',
          officialQuestionEn: 'Are there other persons traveling with you?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblOtherPersonsTravelingWithYou',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'companionDetails',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'travel',
        stepId: 'step-travel-funding-companions',
        label: 'Nombres completos y parentesco de las personas que viajan contigo',
        type: 'textarea',
        required: true,
        fullWidth: true,
        placeholder: 'Ej. Carlos Pérez (Esposo), Lucía Pérez García (Hija)',
        conditions: [{ fieldId: 'travelWithOthers', operator: 'equals', value: 'SI' }],
        validation: { minLength: 4, maxLength: 250 },
        ceacMapping: {
          officialSection: 'Travel Companions',
          officialQuestionEn: 'Enter Person(s) Traveling With You (Surname, Given Names, Relationship)',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dlTravelCompanions',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'usContactName',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'travel',
        stepId: 'step-travel-funding-companions',
        label: 'Punto de contacto en EE. UU. (Nombre del hotel, anfitrión, familiar o empresa)',
        type: 'text',
        required: true,
        placeholder: 'Ej. Hotel Marriott Marquis / Juan López',
        helperText: 'Si viajas por turismo sin conocer a nadie en EE. UU., indica el nombre del hotel o comercio donde te alojarás.',
        validation: { minLength: 2, maxLength: 80 },
        ceacMapping: {
          officialSection: 'U.S. Point of Contact',
          officialQuestionEn: 'Contact Person or Organization in the United States',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxUS_POC_ORG_NAME',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'usContactRelation',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'travel',
        stepId: 'step-travel-funding-companions',
        label: 'Relación del punto de contacto contigo',
        type: 'select',
        required: true,
        options: [
          { value: 'HOTEL_TURISMO', label: 'Hotel / Alojamiento comercial / Otro', ceacCode: 'O' },
          { value: 'FAMILIAR', label: 'Familiar (Relative)', ceacCode: 'R' },
          { value: 'AMIGO', label: 'Amigo/a o conocido/a (Friend)', ceacCode: 'F' },
          { value: 'NEGOCIOS', label: 'Socio o contacto comercial (Business Associate)', ceacCode: 'B' },
          { value: 'ESCUELA', label: 'Institución educativa (School Official)', ceacCode: 'H' },
        ],
        ceacMapping: {
          officialSection: 'U.S. Point of Contact',
          officialQuestionEn: 'Relationship to You',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlUS_POC_REL_TO_APP',
          ceacTransform: 'DIRECT',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'usContactPhone',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'travel',
        stepId: 'step-travel-funding-companions',
        label: 'Teléfono del contacto o hotel en EE. UU.',
        type: 'phone',
        required: true,
        placeholder: 'Ej. +1 407 555 0199',
        validation: { minLength: 7, maxLength: 20, pattern: '^[0-9+()\\-\\s]{7,20}$', patternMessage: 'Introduce un número telefónico válido (7 a 15 dígitos).' },
        ceacMapping: {
          officialSection: 'U.S. Point of Contact',
          officialQuestionEn: 'U.S. Contact Phone Number',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxUS_POC_TEL',
          ceacTransform: 'PHONE_DIGITS',
          verifiedStatus: 'VERIFIED',
        },
      },
    ],
  },
  {
    id: 'step-contact-address',
    sectionId: 'contact',
    sectionTitle: 'Direcciones y contacto',
    title: 'Domicilio actual, teléfono, correo y redes sociales',
    description: 'Proporciona tu dirección de residencia habitual y tus medios de contacto.',
    mode: 'GROUPED',
    questions: [
      {
        id: 'homeStreet',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'contact',
        stepId: 'step-contact-address',
        label: 'Dirección de domicilio actual (Calle, número exterior e interior, colonia/barrio)',
        type: 'address',
        required: true,
        fullWidth: true,
        placeholder: 'Ej. Av. Insurgentes Sur 1450, Depto 302, Col. Del Valle',
        validation: { minLength: 5, maxLength: 120 },
        ceacMapping: {
          officialSection: 'Address and Phone Information',
          officialQuestionEn: 'Home Address (Street Address Line 1 & 2)',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_ADDR_LN1',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'homeCity',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'contact',
        stepId: 'step-contact-address',
        label: 'Ciudad de residencia',
        type: 'text',
        required: true,
        placeholder: 'Ej. Ciudad de México',
        validation: { minLength: 2, maxLength: 50 },
        ceacMapping: {
          officialSection: 'Address and Phone Information',
          officialQuestionEn: 'City',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_ADDR_CITY',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'homeState',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'contact',
        stepId: 'step-contact-address',
        label: 'Estado, provincia o departamento',
        type: 'text',
        required: true,
        placeholder: 'Ej. CDMX',
        validation: { minLength: 2, maxLength: 50 },
        ceacMapping: {
          officialSection: 'Address and Phone Information',
          officialQuestionEn: 'State/Province',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_ADDR_STATE',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'homePostalCode',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'contact',
        stepId: 'step-contact-address',
        label: 'Código postal',
        type: 'text',
        required: false,
        placeholder: 'Ej. 03100',
        ceacMapping: {
          officialSection: 'Address and Phone Information',
          officialQuestionEn: 'Postal Zone/ZIP Code',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_ADDR_POSTAL_CD',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'homeCountry',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'contact',
        stepId: 'step-contact-address',
        label: 'País de residencia actual',
        type: 'select',
        required: true,
        options: COUNTRIES_CATALOG,
        ceacMapping: {
          officialSection: 'Address and Phone Information',
          officialQuestionEn: 'Country/Region',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlAPP_ADDR_CNTRY',
          ceacTransform: 'DIRECT',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'primaryPhone',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'contact',
        stepId: 'step-contact-address',
        label: 'Teléfono principal (con código de país o área)',
        type: 'phone',
        required: true,
        placeholder: 'Ej. 525512345678',
        validation: { minLength: 7, maxLength: 20, pattern: '^[0-9+()\\-\\s]{7,20}$', patternMessage: 'Introduce un teléfono válido de 7 a 15 dígitos.' },
        ceacMapping: {
          officialSection: 'Address and Phone Information',
          officialQuestionEn: 'Primary Phone Number',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_HOME_TEL',
          ceacTransform: 'PHONE_DIGITS',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'emailAddress',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'contact',
        stepId: 'step-contact-address',
        label: 'Correo electrónico personal',
        type: 'email',
        required: true,
        placeholder: 'tu.correo@ejemplo.com',
        validation: { pattern: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$', patternMessage: 'Introduce un correo electrónico válido (ej. nombre@dominio.com).' },
        ceacMapping: {
          officialSection: 'Address and Phone Information',
          officialQuestionEn: 'Email Address',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_EMAIL_ADDR',
          ceacTransform: 'DIRECT',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'socialMediaPlatform',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'contact',
        stepId: 'step-contact-address',
        label: 'Red social principal utilizada en los últimos 5 años',
        type: 'select',
        required: true,
        options: [
          { value: 'INSTAGRAM', label: 'Instagram', ceacCode: 'INST' },
          { value: 'FACEBOOK', label: 'Facebook', ceacCode: 'FCBK' },
          { value: 'LINKEDIN', label: 'LinkedIn', ceacCode: 'LINK' },
          { value: 'X_TWITTER', label: 'X (Twitter)', ceacCode: 'TWIT' },
          { value: 'YOUTUBE', label: 'YouTube', ceacCode: 'YTUB' },
          { value: 'NINGUNA', label: 'No he utilizado redes sociales en los últimos 5 años', ceacCode: 'NONE' },
        ],
        helperText: 'El formulario DS-160 exige declarar las plataformas de redes sociales utilizadas en los últimos 5 años.',
        ceacMapping: {
          officialSection: 'Address and Phone Information',
          officialQuestionEn: 'Social Media Provider/Platform',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlSocial_ctl00_ddlSocialMedia',
          ceacTransform: 'DIRECT',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'socialMediaHandle',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'contact',
        stepId: 'step-contact-address',
        label: 'Nombre de usuario o perfil público en dicha red social (nunca escribas tu contraseña)',
        type: 'text',
        required: true,
        placeholder: 'Ej. @maria.garcia',
        conditions: [{ fieldId: 'socialMediaPlatform', operator: 'not_equals', value: 'NINGUNA' }],
        validation: { minLength: 2, maxLength: 60 },
        ceacMapping: {
          officialSection: 'Address and Phone Information',
          officialQuestionEn: 'Social Media Identifier',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlSocial_ctl00_tbxSocialMediaIdent',
          ceacTransform: 'DIRECT',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'mailingSameAsHome',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'contact',
        stepId: 'step-contact-address',
        label: '¿Tu dirección postal de envío es la misma que tu domicilio actual?',
        type: 'yes_no',
        required: true,
        ceacMapping: {
          officialSection: 'Address and Phone Information',
          officialQuestionEn: 'Is your Mailing Address the same as your Home Address?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblMailingAddrSame',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'otherPhones5Years',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'contact',
        stepId: 'step-contact-address',
        label: '¿Has utilizado algún otro número de teléfono en los últimos cinco años?',
        type: 'yes_no',
        required: true,
        ceacMapping: {
          officialSection: 'Address and Phone Information',
          officialQuestionEn: 'Have you used any other phone numbers in the last five years?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblAddPhone',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'otherEmails5Years',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'contact',
        stepId: 'step-contact-address',
        label: '¿Has utilizado alguna otra dirección de correo electrónico en los últimos cinco años?',
        type: 'yes_no',
        required: true,
        ceacMapping: {
          officialSection: 'Address and Phone Information',
          officialQuestionEn: 'Have you used any other email addresses in the last five years?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblAddEmail',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'otherSocialMedia',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'contact',
        stepId: 'step-contact-address',
        label: '¿Deseas proporcionar información sobre otros sitios web o aplicaciones donde compartas contenido?',
        type: 'yes_no',
        required: true,
        ceacMapping: {
          officialSection: 'Address and Phone Information',
          officialQuestionEn: 'Do you wish to provide information about your presence on any other websites or applications?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblAddSocial',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
    ],
  },
  {
    id: 'step-family-info',
    sectionId: 'family',
    sectionTitle: 'Información familiar',
    title: 'Estado civil, padres y familiares en EE. UU.',
    description: 'Responde según tu situación familiar actual y los datos de tus padres.',
    mode: 'GROUPED',
    questions: [
      {
        id: 'maritalStatus',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'family',
        stepId: 'step-family-info',
        label: 'Estado civil actual',
        type: 'select',
        required: true,
        options: [
          { value: 'SOLTERO', label: 'Soltero/a (Single)', ceacCode: 'S' },
          { value: 'CASADO', label: 'Casado/a (Married)', ceacCode: 'M' },
          { value: 'UNION_LIBRE', label: 'Unión libre / Unión de hecho (Common Law Marriage)', ceacCode: 'C' },
          { value: 'DIVORCIADO', label: 'Divorciado/a (Divorced)', ceacCode: 'D' },
          { value: 'VIUDO', label: 'Viudo/a (Widowed)', ceacCode: 'W' },
          { value: 'SEPARADO', label: 'Separado/a legalmente (Legally Separated)', ceacCode: 'L' },
        ],
        ceacMapping: {
          officialSection: 'Personal Information 1',
          officialQuestionEn: 'Marital Status',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlAPP_MARITAL_STATUS',
          ceacTransform: 'DIRECT',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'spouseFullName',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'family',
        stepId: 'step-family-info',
        label: 'Nombre y apellidos de tu cónyuge o pareja',
        type: 'text',
        required: true,
        placeholder: 'Ej. CARLOS PEREZ MENDOZA',
        conditions: [{ fieldId: 'maritalStatus', operator: 'in', value: ['CASADO', 'UNION_LIBRE', 'SEPARADO'] }],
        validation: { minLength: 3, maxLength: 80 },
        ceacMapping: {
          officialSection: 'Family Information: Spouse',
          officialQuestionEn: "Spouse's Full Name",
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxSPOUSE_SURNAME',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'spouseBirthDate',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'family',
        stepId: 'step-family-info',
        label: 'Fecha de nacimiento de tu cónyuge o pareja',
        type: 'date',
        required: true,
        conditions: [{ fieldId: 'maritalStatus', operator: 'in', value: ['CASADO', 'UNION_LIBRE', 'SEPARADO'] }],
        validation: { dateConstraint: 'PAST_ONLY' },
        ceacMapping: {
          officialSection: 'Family Information: Spouse',
          officialQuestionEn: "Spouse's Date of Birth",
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlSPOUSE_DOBDay',
          ceacTransform: 'DATE_DD_MMM_YYYY',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'fatherSurname',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'family',
        stepId: 'step-family-info',
        label: 'Apellidos de tu padre (o escribe NO LO SÉ si lo desconoces)',
        type: 'text',
        required: true,
        placeholder: 'Ej. GARCIA RUIZ',
        validation: { minLength: 2, maxLength: 60 },
        ceacMapping: {
          officialSection: 'Family Information: Relatives',
          officialQuestionEn: "Father's Surnames",
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxFATHER_SURNAME',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'fatherGivenName',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'family',
        stepId: 'step-family-info',
        label: 'Nombres de tu padre (o escribe NO LO SÉ)',
        type: 'text',
        required: true,
        placeholder: 'Ej. ROBERTO',
        validation: { minLength: 2, maxLength: 60 },
        ceacMapping: {
          officialSection: 'Family Information: Relatives',
          officialQuestionEn: "Father's Given Names",
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxFATHER_GIVEN_NAME',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'fatherInUs',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'family',
        stepId: 'step-family-info',
        label: '¿Tu padre se encuentra actualmente en los Estados Unidos?',
        type: 'yes_no',
        required: true,
        ceacMapping: {
          officialSection: 'Family Information: Relatives',
          officialQuestionEn: 'Is your father in the U.S.?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblFATHER_LIVE_IN_US_IND',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'fatherUsStatus',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'family',
        stepId: 'step-family-info',
        label: 'Estatus migratorio de tu padre en EE. UU.',
        type: 'select',
        required: true,
        options: [
          { value: 'S', label: 'Ciudadano estadounidense (U.S. Citizen)', ceacCode: 'S' },
          { value: 'C', label: 'Residente permanente legal (LPR)', ceacCode: 'C' },
          { value: 'P', label: 'No inmigrante (Nonimmigrant)', ceacCode: 'P' },
          { value: 'O', label: 'Otro / No lo sé (Other/I Don’t Know)', ceacCode: 'O' },
        ],
        conditions: [{ fieldId: 'fatherInUs', operator: 'equals', value: 'SI' }],
        ceacMapping: {
          officialSection: 'Family Information: Relatives',
          officialQuestionEn: "Father's Status",
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlFATHER_US_STATUS',
          ceacTransform: 'DIRECT',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'motherSurname',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'family',
        stepId: 'step-family-info',
        label: 'Apellidos de tu madre (o escribe NO LO SÉ)',
        type: 'text',
        required: true,
        placeholder: 'Ej. LOPEZ SANCHEZ',
        validation: { minLength: 2, maxLength: 60 },
        ceacMapping: {
          officialSection: 'Family Information: Relatives',
          officialQuestionEn: "Mother's Surnames",
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxMOTHER_SURNAME',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'motherGivenName',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'family',
        stepId: 'step-family-info',
        label: 'Nombres de tu madre (o escribe NO LO SÉ)',
        type: 'text',
        required: true,
        placeholder: 'Ej. ELENA',
        validation: { minLength: 2, maxLength: 60 },
        ceacMapping: {
          officialSection: 'Family Information: Relatives',
          officialQuestionEn: "Mother's Given Names",
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxMOTHER_GIVEN_NAME',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'motherInUs',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'family',
        stepId: 'step-family-info',
        label: '¿Tu madre se encuentra actualmente en los Estados Unidos?',
        type: 'yes_no',
        required: true,
        ceacMapping: {
          officialSection: 'Family Information: Relatives',
          officialQuestionEn: 'Is your mother in the U.S.?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblMOTHER_LIVE_IN_US_IND',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'motherUsStatus',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'family',
        stepId: 'step-family-info',
        label: 'Estatus migratorio de tu madre en EE. UU.',
        type: 'select',
        required: true,
        options: [
          { value: 'S', label: 'Ciudadana estadounidense (U.S. Citizen)', ceacCode: 'S' },
          { value: 'C', label: 'Residente permanente legal (LPR)', ceacCode: 'C' },
          { value: 'P', label: 'No inmigrante (Nonimmigrant)', ceacCode: 'P' },
          { value: 'O', label: 'Otro / No lo sé (Other/I Don’t Know)', ceacCode: 'O' },
        ],
        conditions: [{ fieldId: 'motherInUs', operator: 'equals', value: 'SI' }],
        ceacMapping: {
          officialSection: 'Family Information: Relatives',
          officialQuestionEn: "Mother's Status",
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlMOTHER_US_STATUS',
          ceacTransform: 'DIRECT',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'immediateRelativesInUs',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'family',
        stepId: 'step-family-info',
        label: '¿Tienes otros familiares inmediatos en EE. UU. (esposo/a, prometido/a, hijos o hermanos)?',
        type: 'yes_no',
        required: true,
        ceacMapping: {
          officialSection: 'Family Information: Relatives',
          officialQuestionEn: 'Do you have any immediate relatives, not including parents, in the United States?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblUS_IMMED_RELATIVE_IND',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'otherRelativesInUs',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'family',
        stepId: 'step-family-info',
        label: '¿Tienes algún otro familiar (tíos, primos, abuelos, etc.) en los Estados Unidos?',
        type: 'yes_no',
        required: true,
        conditions: [{ fieldId: 'immediateRelativesInUs', operator: 'equals', value: 'NO' }],
        ceacMapping: {
          officialSection: 'Family Information: Relatives',
          officialQuestionEn: 'Do you have any other relatives in the United States?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblUS_OTHER_RELATIVE_IND',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'immediateRelativeSurname',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'family',
        stepId: 'step-family-info',
        label: 'Apellidos del familiar directo en EE. UU.',
        type: 'text',
        required: true,
        placeholder: 'Ej. GARCIA LOPEZ',
        conditions: [{ fieldId: 'immediateRelativesInUs', operator: 'equals', value: 'SI' }],
        ceacMapping: {
          officialSection: 'Family Information: Relatives',
          officialQuestionEn: 'Immediate Relative Surnames',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dlUSRelatives_ctl00_tbxUS_REL_SURNAME',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'immediateRelativeGivenName',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'family',
        stepId: 'step-family-info',
        label: 'Nombres del familiar directo en EE. UU.',
        type: 'text',
        required: true,
        placeholder: 'Ej. CARLOS',
        conditions: [{ fieldId: 'immediateRelativesInUs', operator: 'equals', value: 'SI' }],
        ceacMapping: {
          officialSection: 'Family Information: Relatives',
          officialQuestionEn: 'Immediate Relative Given Names',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dlUSRelatives_ctl00_tbxUS_REL_GIVEN_NAME',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'immediateRelativeRelation',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'family',
        stepId: 'step-family-info',
        label: 'Relación del familiar directo contigo',
        type: 'select',
        required: true,
        options: [
          { value: 'S', label: 'Cónyuge (Spouse)', ceacCode: 'S' },
          { value: 'F', label: 'Prometido/a (Fiancé/Fiancée)', ceacCode: 'F' },
          { value: 'C', label: 'Hijo/a (Child)', ceacCode: 'C' },
          { value: 'B', label: 'Hermano/a (Sibling)', ceacCode: 'B' },
        ],
        conditions: [{ fieldId: 'immediateRelativesInUs', operator: 'equals', value: 'SI' }],
        ceacMapping: {
          officialSection: 'Family Information: Relatives',
          officialQuestionEn: 'Relationship to You',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dlUSRelatives_ctl00_ddlUS_REL_TYPE',
          ceacTransform: 'DIRECT',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'immediateRelativeStatus',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'family',
        stepId: 'step-family-info',
        label: 'Estatus migratorio del familiar directo en EE. UU.',
        type: 'select',
        required: true,
        options: [
          { value: 'S', label: 'Ciudadano estadounidense (U.S. Citizen)', ceacCode: 'S' },
          { value: 'C', label: 'Residente permanente legal (LPR)', ceacCode: 'C' },
          { value: 'P', label: 'No inmigrante (Nonimmigrant)', ceacCode: 'P' },
          { value: 'O', label: 'Otro / No lo sé (Other/I Don’t Know)', ceacCode: 'O' },
        ],
        conditions: [{ fieldId: 'immediateRelativesInUs', operator: 'equals', value: 'SI' }],
        ceacMapping: {
          officialSection: 'Family Information: Relatives',
          officialQuestionEn: "Relative's Status",
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dlUSRelatives_ctl00_ddlUS_REL_STATUS',
          ceacTransform: 'DIRECT',
          verifiedStatus: 'VERIFIED',
        },
      },
    ],
  },
  {
    id: 'step-work-education',
    sectionId: 'work',
    sectionTitle: 'Trabajo y estudios',
    title: 'Ocupación actual e ingresos',
    description: 'Prepara los datos de tu actividad laboral o académica actual.',
    mode: 'GROUPED',
    questions: [
      {
        id: 'primaryOccupation',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-education',
        label: 'Ocupación principal actual',
        type: 'select',
        required: true,
        options: [
          { value: 'EMPLEADO_PRIVADO', label: 'Empleado/a o profesional en sector privado / negocios', ceacCode: 'B' },
          { value: 'INDEPENDIENTE', label: 'Trabajador/a independiente o propietario/a de negocio', ceacCode: 'S' },
          { value: 'INGENIERIA_TECH', label: 'Ingeniería, informática o ciencias', ceacCode: 'E' },
          { value: 'SALUD_MEDICINA', label: 'Sector salud o medicina', ceacCode: 'M' },
          { value: 'EDUCACION', label: 'Docencia o investigación', ceacCode: 'T' },
          { value: 'ESTUDIANTE', label: 'Estudiante', ceacCode: 'ST' },
          { value: 'HOGAR', label: 'Dedicado/a al hogar (Homemaker)', ceacCode: 'H' },
          { value: 'JUBILADO', label: 'Jubilado/a o pensionado/a (Retired)', ceacCode: 'R' },
          { value: 'DESEMPLEADO', label: 'Sin empleo actual (Not Employed)', ceacCode: 'N' },
        ],
        ceacMapping: {
          officialSection: 'Work / Education / Training',
          officialQuestionEn: 'Primary Occupation',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlPRESENT_OCCUPATION',
          ceacTransform: 'DIRECT',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'employerOrSchoolName',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-education',
        label: 'Nombre de la empresa actual, negocio o institución educativa',
        type: 'text',
        required: true,
        placeholder: 'Ej. Grupo Industrial del Norte S.A. / Universidad Nacional',
        conditions: [{ fieldId: 'primaryOccupation', operator: 'not_in', value: ['JUBILADO', 'DESEMPLEADO', 'HOGAR'] }],
        validation: { minLength: 2, maxLength: 80 },
        ceacMapping: {
          officialSection: 'Work / Education / Training',
          officialQuestionEn: 'Present Employer or School Name',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxEmpSchName',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'employerAddress',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-education',
        label: 'Dirección completa del trabajo o centro de estudios (Calle, ciudad y teléfono)',
        type: 'address',
        required: true,
        fullWidth: true,
        placeholder: 'Ej. Paseo de la Reforma 250, CDMX — Tel: 55 5000 1000',
        conditions: [{ fieldId: 'primaryOccupation', operator: 'not_in', value: ['JUBILADO', 'DESEMPLEADO', 'HOGAR'] }],
        validation: { minLength: 5, maxLength: 140 },
        ceacMapping: {
          officialSection: 'Work / Education / Training',
          officialQuestionEn: 'Present Employer or School Address',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxEmpSchAddr1',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'workStartDate',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-education',
        label: 'Fecha de inicio en este empleo o centro de estudios',
        type: 'date',
        required: true,
        conditions: [{ fieldId: 'primaryOccupation', operator: 'not_in', value: ['JUBILADO', 'DESEMPLEADO', 'HOGAR'] }],
        validation: { dateConstraint: 'PAST_ONLY' },
        ceacMapping: {
          officialSection: 'Work / Education / Training',
          officialQuestionEn: 'Start Date',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlEmpDateFromDay',
          ceacTransform: 'DATE_DD_MMM_YYYY',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'monthlyIncomeLocal',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-education',
        label: 'Ingreso mensual aproximado en tu moneda local (o escribe NO APLICA si eres estudiante)',
        type: 'text',
        required: true,
        placeholder: 'Ej. 35000 MXN o NO APLICA',
        conditions: [{ fieldId: 'primaryOccupation', operator: 'not_in', value: ['JUBILADO', 'DESEMPLEADO', 'HOGAR'] }],
        validation: { minLength: 2, maxLength: 40, allowNA: true },
        ceacMapping: {
          officialSection: 'Work / Education / Training',
          officialQuestionEn: 'Monthly Income in Local Currency (if employed)',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxCURR_MONTHLY_SALARY',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'jobDutiesDescription',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-education',
        label: 'Describe brevemente tus actividades, responsabilidades o situación actual',
        type: 'textarea',
        required: true,
        fullWidth: true,
        placeholder: 'Ej. Supervisión de contabilidad y facturación / Estudiante de ingeniería civil / Jubilado del sector bancario.',
        validation: { minLength: 8, maxLength: 300 },
        ceacMapping: {
          officialSection: 'Work / Education / Training',
          officialQuestionEn: 'Briefly describe your duties',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxDescribeDuties',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'previouslyEmployed',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-education',
        label: '¿Has tenido empleos anteriores en los últimos 5 años?',
        type: 'yes_no',
        required: true,
        ceacMapping: {
          officialSection: 'Work / Education / Training',
          officialQuestionEn: 'Were you previously employed?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblPreviouslyEmployed',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'prevEmployerName',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-education',
        label: 'Nombre de tu empleador anterior',
        type: 'text',
        required: true,
        placeholder: 'Ej. Consultores Tecnologicos SA',
        conditions: [{ fieldId: 'previouslyEmployed', operator: 'equals', value: 'SI' }],
        ceacMapping: {
          officialSection: 'Work / Education / Training',
          officialQuestionEn: 'Previous Employer Name',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_ctl00_tbEmployerName',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'prevEmployerStreet',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-education',
        label: 'Dirección del empleador anterior (calle y número)',
        type: 'text',
        required: true,
        placeholder: 'Ej. Av. Americas 1200',
        conditions: [{ fieldId: 'previouslyEmployed', operator: 'equals', value: 'SI' }],
        ceacMapping: {
          officialSection: 'Work / Education / Training',
          officialQuestionEn: 'Previous Employer Street Address',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_ctl00_tbEmployerStreetAddress1',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'prevJobTitle',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-education',
        label: 'Puesto o título profesional en ese empleo anterior',
        type: 'text',
        required: true,
        placeholder: 'Ej. Analista de Sistemas',
        conditions: [{ fieldId: 'previouslyEmployed', operator: 'equals', value: 'SI' }],
        ceacMapping: {
          officialSection: 'Work / Education / Training',
          officialQuestionEn: 'Job Title',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_ctl00_tbJobTitle',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'prevEmplStartDate',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-education',
        label: 'Fecha de inicio del empleo anterior',
        type: 'date',
        required: true,
        conditions: [{ fieldId: 'previouslyEmployed', operator: 'equals', value: 'SI' }],
        validation: { dateConstraint: 'PAST_ONLY' },
        ceacMapping: {
          officialSection: 'Work / Education / Training',
          officialQuestionEn: 'Employment Date From',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_ctl00_ddlEmpDateFromDay',
          ceacTransform: 'DATE_DD_MMM_YYYY',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'prevEmplEndDate',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-education',
        label: 'Fecha de fin del empleo anterior',
        type: 'date',
        required: true,
        conditions: [{ fieldId: 'previouslyEmployed', operator: 'equals', value: 'SI' }],
        validation: { dateConstraint: 'PAST_ONLY' },
        ceacMapping: {
          officialSection: 'Work / Education / Training',
          officialQuestionEn: 'Employment Date To',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_ctl00_ddlEmpDateToDay',
          ceacTransform: 'DATE_DD_MMM_YYYY',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'prevEmplDuties',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-education',
        label: 'Describe brevemente tus funciones en el empleo anterior',
        type: 'textarea',
        required: true,
        fullWidth: true,
        placeholder: 'Ej. Desarrollo y soporte de aplicaciones internas.',
        conditions: [{ fieldId: 'previouslyEmployed', operator: 'equals', value: 'SI' }],
        ceacMapping: {
          officialSection: 'Work / Education / Training',
          officialQuestionEn: 'Previous Employment Duties',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_ctl00_tbDescribeDuties',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'additionalPrevEmployers',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-education',
        label: 'Empleos anteriores adicionales (opcional)',
        type: 'repeatable_group',
        required: false,
        fullWidth: true,
        helperText: 'Si tuviste más de un empleo en los últimos 5 años, agrégalos aquí. En CEAC haz clic en «+ Agregar otro» y vuelve a transferir.',
        repeatableItemLabel: 'Empleo anterior adicional',
        repeatableAddLabel: '+ Agregar otro empleo anterior',
        repeatableMaxItems: 4,
        repeatableFields: [
          { key: 'employerName', label: 'Nombre del empleador', type: 'text', placeholder: 'Ej. Consultores Norte SA' },
          { key: 'street', label: 'Dirección (calle y número)', type: 'text', placeholder: 'Ej. Av. Juarez 500' },
          { key: 'jobTitle', label: 'Puesto o título profesional', type: 'text', placeholder: 'Ej. Coordinador de Proyectos' },
          { key: 'startDate', label: 'Fecha de inicio', type: 'date' },
          { key: 'endDate', label: 'Fecha de fin', type: 'date' },
          { key: 'duties', label: 'Funciones principales', type: 'textarea', fullWidth: true, placeholder: 'Describe brevemente tus funciones.' },
        ],
        conditions: [{ fieldId: 'previouslyEmployed', operator: 'equals', value: 'SI' }],
        ceacMapping: {
          officialSection: 'Work / Education / Training',
          officialQuestionEn: 'Additional Previous Employers (ctl01+)',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_ctl01_tbEmployerName',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'attendedSecondaryOrHigher',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-education',
        label: '¿Has asistido a alguna institución educativa de nivel secundario o superior (preparatoria, universidad, posgrado)?',
        type: 'yes_no',
        required: true,
        ceacMapping: {
          officialSection: 'Work / Education / Training',
          officialQuestionEn: 'Have you attended any educational institutions at a secondary level or above?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblOtherEduc',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'educSchoolName',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-education',
        label: 'Nombre de la universidad o institución educativa',
        type: 'text',
        required: true,
        placeholder: 'Ej. Universidad de Guadalajara',
        conditions: [{ fieldId: 'attendedSecondaryOrHigher', operator: 'equals', value: 'SI' }],
        ceacMapping: {
          officialSection: 'Work / Education / Training',
          officialQuestionEn: 'Name of Institution',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_tbxSchoolName',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'educStreet',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-education',
        label: 'Dirección de la institución educativa (calle y número)',
        type: 'text',
        required: true,
        placeholder: 'Ej. Av. Juarez 976',
        conditions: [{ fieldId: 'attendedSecondaryOrHigher', operator: 'equals', value: 'SI' }],
        ceacMapping: {
          officialSection: 'Work / Education / Training',
          officialQuestionEn: 'Institution Street Address',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_tbxSchoolAddr1',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'educCourseOfStudy',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-education',
        label: 'Plan de estudios / Carrera o especialidad',
        type: 'text',
        required: true,
        placeholder: 'Ej. Ingenieria en Computacion o Academico',
        conditions: [{ fieldId: 'attendedSecondaryOrHigher', operator: 'equals', value: 'SI' }],
        ceacMapping: {
          officialSection: 'Work / Education / Training',
          officialQuestionEn: 'Course of Study',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_tbxSchoolCourseOfStudy',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'educStartDate',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-education',
        label: 'Fecha de inicio de estudios',
        type: 'date',
        required: true,
        conditions: [{ fieldId: 'attendedSecondaryOrHigher', operator: 'equals', value: 'SI' }],
        validation: { dateConstraint: 'PAST_ONLY' },
        ceacMapping: {
          officialSection: 'Work / Education / Training',
          officialQuestionEn: 'Date of Attendance From',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_ddlSchoolFromDay',
          ceacTransform: 'DATE_DD_MMM_YYYY',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'educEndDate',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-education',
        label: 'Fecha de finalización de estudios',
        type: 'date',
        required: true,
        conditions: [{ fieldId: 'attendedSecondaryOrHigher', operator: 'equals', value: 'SI' }],
        validation: { dateConstraint: 'PAST_ONLY' },
        ceacMapping: {
          officialSection: 'Work / Education / Training',
          officialQuestionEn: 'Date of Attendance To',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_ddlSchoolToDTEDay',
          ceacTransform: 'DATE_DD_MMM_YYYY',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'additionalEducations',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-education',
        label: 'Otras instituciones educativas (opcional)',
        type: 'repeatable_group',
        required: false,
        fullWidth: true,
        helperText: 'Agrega aquí preparatoria, posgrado u otra universidad adicional.',
        repeatableItemLabel: 'Institución educativa adicional',
        repeatableAddLabel: '+ Agregar otra escuela o universidad',
        repeatableMaxItems: 4,
        repeatableFields: [
          { key: 'schoolName', label: 'Nombre de la institución', type: 'text', placeholder: 'Ej. Preparatoria No 5' },
          { key: 'street', label: 'Dirección (calle y número)', type: 'text', placeholder: 'Ej. Av. Hidalgo 200' },
          { key: 'courseOfStudy', label: 'Plan de estudios / Especialidad', type: 'text', placeholder: 'Ej. Bachillerato General o Maestria' },
          { key: 'startDate', label: 'Fecha de inicio', type: 'date' },
          { key: 'endDate', label: 'Fecha de fin', type: 'date' },
        ],
        conditions: [{ fieldId: 'attendedSecondaryOrHigher', operator: 'equals', value: 'SI' }],
        ceacMapping: {
          officialSection: 'Work / Education / Training',
          officialQuestionEn: 'Additional Educational Institutions (ctl01+)',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl01_tbxSchoolName',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
    ],
  },
  {
    id: 'step-work-additional',
    sectionId: 'work',
    sectionTitle: 'Trabajo y educación',
    title: 'Información adicional (idiomas, viajes y servicio)',
    description: 'Preguntas adicionales del formulario oficial sobre idiomas, viajes recientes en los últimos 5 años y organizaciones.',
    mode: 'GROUPED',
    questions: [
      {
        id: 'belongsToClanOrTribe',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-additional',
        label: '¿Perteneces a algún clan o tribu?',
        type: 'yes_no',
        required: true,
        ceacMapping: {
          officialSection: 'Work / Education / Training: Additional',
          officialQuestionEn: 'Do you belong to a clan or tribe?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblCLAN_TRIBE_IND',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'clanOrTribeName',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-additional',
        label: 'Nombre del clan o tribu',
        type: 'text',
        required: true,
        conditions: [{ fieldId: 'belongsToClanOrTribe', operator: 'equals', value: 'SI' }],
        ceacMapping: {
          officialSection: 'Work / Education / Training: Additional',
          officialQuestionEn: 'Clan or Tribe Name',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxCLAN_TRIBE_NAME',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'primaryLanguageSpoken',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-additional',
        label: 'Idioma principal que hablas',
        type: 'text',
        required: true,
        placeholder: 'Ej. SPANISH (o ESPAÑOL)',
        helperText: 'En el portal CEAC puedes escribir el idioma en inglés (ej. SPANISH) o español sin acentos.',
        validation: { minLength: 2, maxLength: 40 },
        ceacMapping: {
          officialSection: 'Work / Education / Training: Additional',
          officialQuestionEn: 'Language Name',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlLANGUAGES_ctl00_tbxLANGUAGE_NAME',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'additionalLanguages',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-additional',
        label: 'Idiomas adicionales que hablas (opcional)',
        type: 'repeatable_group',
        required: false,
        fullWidth: true,
        helperText: 'Agrega otros idiomas además del principal (ej. ENGLISH, FRENCH).',
        repeatableItemLabel: 'Idioma adicional',
        repeatableAddLabel: '+ Agregar otro idioma',
        repeatableMaxItems: 4,
        repeatableFields: [
          { key: 'language', label: 'Nombre del idioma', type: 'text', placeholder: 'Ej. ENGLISH', fullWidth: true },
        ],
        ceacMapping: {
          officialSection: 'Work / Education / Training: Additional',
          officialQuestionEn: 'Additional Languages (ctl01+)',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlLANGUAGES_ctl01_tbxLANGUAGE_NAME',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'traveledLastFiveYears',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-additional',
        label: '¿Has viajado a algún otro país o región en los últimos 5 años?',
        type: 'yes_no',
        required: true,
        ceacMapping: {
          officialSection: 'Work / Education / Training: Additional',
          officialQuestionEn: 'Have you traveled to any countries/regions within the last five years?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblCOUNTRIES_VISITED_IND',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'countryVisitedLastFiveYears',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-additional',
        label: 'País principal visitado en los últimos 5 años',
        type: 'select',
        required: true,
        options: COUNTRIES_CATALOG,
        conditions: [{ fieldId: 'traveledLastFiveYears', operator: 'equals', value: 'SI' }],
        ceacMapping: {
          officialSection: 'Work / Education / Training: Additional',
          officialQuestionEn: 'Country/Region Visited',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlCountriesVisited_ctl00_ddlCOUNTRIES_VISITED',
          ceacTransform: 'DIRECT',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'additionalCountriesVisited',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-additional',
        label: 'Otros países visitados en los últimos 5 años (opcional)',
        type: 'repeatable_group',
        required: false,
        fullWidth: true,
        helperText: 'Si visitaste más de un país en los últimos 5 años, agrégalos aquí.',
        repeatableItemLabel: 'País adicional visitado',
        repeatableAddLabel: '+ Agregar otro país',
        repeatableMaxItems: 4,
        repeatableFields: [
          { key: 'country', label: 'País / Región', type: 'select', options: COUNTRIES_CATALOG, fullWidth: true },
        ],
        conditions: [{ fieldId: 'traveledLastFiveYears', operator: 'equals', value: 'SI' }],
        ceacMapping: {
          officialSection: 'Work / Education / Training: Additional',
          officialQuestionEn: 'Additional Countries Visited (ctl01+)',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlCountriesVisited_ctl01_ddlCOUNTRIES_VISITED',
          ceacTransform: 'DIRECT',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'belongedToOrganization',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-additional',
        label: '¿Has pertenecido, contribuido o trabajado para alguna organización profesional, social o benéfica?',
        type: 'yes_no',
        required: true,
        ceacMapping: {
          officialSection: 'Work / Education / Training: Additional',
          officialQuestionEn: 'Have you belonged to, contributed to, or worked for any professional, social, or charitable organization?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblORGANIZATION_IND',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'organizationName',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-additional',
        label: 'Nombre de la organización',
        type: 'text',
        required: true,
        conditions: [{ fieldId: 'belongedToOrganization', operator: 'equals', value: 'SI' }],
        ceacMapping: {
          officialSection: 'Work / Education / Training: Additional',
          officialQuestionEn: 'Organization Name',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlORGANIZATIONS_ctl00_tbxORGANIZATION_NAME',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'hasSpecializedSkills',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-additional',
        label: '¿Posees alguna habilidad o formación especializada (armas de fuego, explosivos, energía nuclear, biológica o química)?',
        type: 'yes_no',
        required: true,
        ceacMapping: {
          officialSection: 'Work / Education / Training: Additional',
          officialQuestionEn: 'Do you have any specialized skills or training, such as firearms, explosives, nuclear, biological, or chemical experience?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblSPECIALIZED_SKILLS_IND',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'specializedSkillsExplain',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-additional',
        label: 'Explica tu formación o habilidad especializada',
        type: 'textarea',
        required: true,
        fullWidth: true,
        conditions: [{ fieldId: 'hasSpecializedSkills', operator: 'equals', value: 'SI' }],
        ceacMapping: {
          officialSection: 'Work / Education / Training: Additional',
          officialQuestionEn: 'Explain Specialized Skills',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxSPECIALIZED_SKILLS_EXPL',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'servedInMilitary',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-additional',
        label: '¿Alguna vez has prestado servicio militar?',
        type: 'yes_no',
        required: true,
        ceacMapping: {
          officialSection: 'Work / Education / Training: Additional',
          officialQuestionEn: 'Have you ever served in the military?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblMILITARY_SERVICE_IND',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'servedInInsurgentOrg',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-additional',
        label: '¿Alguna vez has prestado servicio, sido miembro o estado involucrado con una unidad paramilitar, grupo de autodefensa, rebelde, guerrillero o insurgente?',
        type: 'yes_no',
        required: true,
        ceacMapping: {
          officialSection: 'Work / Education / Training: Additional',
          officialQuestionEn: 'Have you ever served in, been a member of, or been involved with a paramilitary unit, vigilante unit, rebel group, guerrilla group, or insurgent organization?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblINSURGENT_ORG_IND',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'insurgentOrgExplain',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'work',
        stepId: 'step-work-additional',
        label: 'Explica tu relación con la unidad o grupo indicado',
        type: 'textarea',
        required: true,
        fullWidth: true,
        conditions: [{ fieldId: 'servedInInsurgentOrg', operator: 'equals', value: 'SI' }],
        ceacMapping: {
          officialSection: 'Work / Education / Training: Additional',
          officialQuestionEn: 'Explain Insurgent Organization Involvement',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxINSURGENT_ORG_EXPL',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
    ],
  },
  {
    id: 'step-previous-travel',
    sectionId: 'previous_travel',
    sectionTitle: 'Viajes anteriores',
    title: 'Visitas y visas previas en Estados Unidos',
    description: 'Indica si has viajado antes a EE. UU. o si ya contaste con una visa estadounidense.',
    mode: 'GROUPED',
    questions: [
      {
        id: 'prevUsTravel',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'previous_travel',
        stepId: 'step-previous-travel',
        label: '¿Has estado alguna vez en los Estados Unidos?',
        type: 'yes_no',
        required: true,
        ceacMapping: {
          officialSection: 'Previous U.S. Travel Information',
          officialQuestionEn: 'Have you ever been in the U.S.?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblPREV_US_TRAVEL_IND',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'prevUsTravelDetails',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'previous_travel',
        stepId: 'step-previous-travel',
        label: 'Fecha aproximada de tu última visita a EE. UU. y duración de esa estancia',
        type: 'text',
        required: true,
        fullWidth: true,
        placeholder: 'Ej. Julio de 2023 — 12 días en Orlando',
        conditions: [{ fieldId: 'prevUsTravel', operator: 'equals', value: 'SI' }],
        validation: { minLength: 4, maxLength: 120 },
        ceacMapping: {
          officialSection: 'Previous U.S. Travel Information',
          officialQuestionEn: 'Date Arrived and Length of Stay',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPREV_US_VISIT',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'prevUsVisitDate',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'previous_travel',
        stepId: 'step-previous-travel',
        label: 'Fecha de llegada de tu última visita a EE. UU.',
        type: 'date',
        required: true,
        conditions: [{ fieldId: 'prevUsTravel', operator: 'equals', value: 'SI' }],
        validation: { dateConstraint: 'PAST_ONLY' },
        ceacMapping: {
          officialSection: 'Previous U.S. Travel Information',
          officialQuestionEn: 'Date Arrived (Last U.S. Visit)',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPREV_US_VISIT_ctl00_ddlPREV_US_VISIT_DTEDay',
          ceacTransform: 'DATE_DD_MMM_YYYY',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'prevUsVisitStayDays',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'previous_travel',
        stepId: 'step-previous-travel',
        label: 'Duración de esa última estancia (en días)',
        type: 'text',
        required: true,
        placeholder: 'Ej. 8',
        conditions: [{ fieldId: 'prevUsTravel', operator: 'equals', value: 'SI' }],
        validation: { pattern: '^\\d{1,3}$', patternMessage: 'Introduce solo el número de días (ej. 8).' },
        ceacMapping: {
          officialSection: 'Previous U.S. Travel Information',
          officialQuestionEn: 'Length of Stay (Days)',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPREV_US_VISIT_ctl00_tbxPREV_US_VISIT_LOS',
          ceacTransform: 'DIRECT',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'additionalPrevUsVisits',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'previous_travel',
        stepId: 'step-previous-travel',
        label: 'Otras visitas anteriores a EE. UU. (opcional)',
        type: 'repeatable_group',
        required: false,
        fullWidth: true,
        helperText: 'CEAC permite registrar hasta las 5 visitas más recientes a Estados Unidos.',
        repeatableItemLabel: 'Visita anterior adicional',
        repeatableAddLabel: '+ Agregar otro viaje previo a EE. UU.',
        repeatableMaxItems: 4,
        repeatableFields: [
          { key: 'visitDate', label: 'Fecha de llegada', type: 'date' },
          { key: 'stayDays', label: 'Duración de la estancia (días)', type: 'text', placeholder: 'Ej. 7' },
        ],
        conditions: [{ fieldId: 'prevUsTravel', operator: 'equals', value: 'SI' }],
        ceacMapping: {
          officialSection: 'Previous U.S. Travel Information',
          officialQuestionEn: 'Additional Previous U.S. Visits (ctl01+)',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPREV_US_VISIT_ctl01_ddlPREV_US_VISIT_DTEDay',
          ceacTransform: 'DATE_DD_MMM_YYYY',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'prevUsDriverLicense',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'previous_travel',
        stepId: 'step-previous-travel',
        label: '¿Tienes o has tenido alguna vez una licencia de conducir de EE. UU.?',
        type: 'yes_no',
        required: true,
        conditions: [{ fieldId: 'prevUsTravel', operator: 'equals', value: 'SI' }],
        ceacMapping: {
          officialSection: 'Previous U.S. Travel Information',
          officialQuestionEn: 'Do you or have you ever held a U.S. Driver’s License?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblPREV_US_DRIVER_LIC_IND',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'prevUsDriverLicenseNumber',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'previous_travel',
        stepId: 'step-previous-travel',
        label: 'Número de licencia de conducir de EE. UU. (o escribe NO LO SÉ)',
        type: 'text',
        required: true,
        placeholder: 'Ej. D1234567 o NO LO SÉ',
        conditions: [
          { fieldId: 'prevUsTravel', operator: 'equals', value: 'SI' },
          { fieldId: 'prevUsDriverLicense', operator: 'equals', value: 'SI' },
        ],
        validation: { minLength: 3, maxLength: 25, allowNA: true },
        ceacMapping: {
          officialSection: 'Previous U.S. Travel Information',
          officialQuestionEn: "Driver's License Number",
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlUS_DRIVER_LICENSE_ctl00_tbxUS_DRIVER_LICENSE',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'prevUsDriverLicenseState',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'previous_travel',
        stepId: 'step-previous-travel',
        label: 'Estado de EE. UU. que emitió la licencia de conducir',
        type: 'select',
        required: true,
        options: US_STATES_CATALOG,
        conditions: [
          { fieldId: 'prevUsTravel', operator: 'equals', value: 'SI' },
          { fieldId: 'prevUsDriverLicense', operator: 'equals', value: 'SI' },
        ],
        ceacMapping: {
          officialSection: 'Previous U.S. Travel Information',
          officialQuestionEn: "State of Driver's License",
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlUS_DRIVER_LICENSE_ctl00_ddlUS_DRIVER_LICENSE_STATE',
          ceacTransform: 'DIRECT',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'prevUsVisaIssued',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'previous_travel',
        stepId: 'step-previous-travel',
        label: '¿Te han emitido alguna vez una visa para los Estados Unidos?',
        type: 'yes_no',
        required: true,
        ceacMapping: {
          officialSection: 'Previous U.S. Travel Information',
          officialQuestionEn: 'Have you ever been issued a U.S. Visa?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblPREV_VISA_IND',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'prevUsVisaIssueDate',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'previous_travel',
        stepId: 'step-previous-travel',
        label: 'Fecha en que se expidió tu última visa estadounidense',
        type: 'date',
        required: true,
        conditions: [{ fieldId: 'prevUsVisaIssued', operator: 'equals', value: 'SI' }],
        validation: { dateConstraint: 'PAST_ONLY' },
        ceacMapping: {
          officialSection: 'Previous U.S. Travel Information',
          officialQuestionEn: 'Date Last Visa Was Issued',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlPREV_VISA_ISSUED_DTEDay',
          ceacTransform: 'DATE_DD_MMM_YYYY',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'prevUsVisaNumber',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'previous_travel',
        stepId: 'step-previous-travel',
        label: 'Número de tu visa anterior (impreso en color rojo, o escribe NO LO SÉ)',
        type: 'text',
        required: true,
        placeholder: 'Ej. K1234567 o NO LO SÉ',
        conditions: [{ fieldId: 'prevUsVisaIssued', operator: 'equals', value: 'SI' }],
        validation: { minLength: 4, maxLength: 20 },
        ceacMapping: {
          officialSection: 'Previous U.S. Travel Information',
          officialQuestionEn: 'Visa Number',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxPREV_VISA_FOIL_NUMBER',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'prevVisaSameType',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'previous_travel',
        stepId: 'step-previous-travel',
        label: '¿Estás solicitando el mismo tipo de visa que la anterior?',
        type: 'yes_no',
        required: true,
        conditions: [{ fieldId: 'prevUsVisaIssued', operator: 'equals', value: 'SI' }],
        ceacMapping: {
          officialSection: 'Previous U.S. Travel Information',
          officialQuestionEn: 'Are you applying for the same type of visa?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblPREV_VISA_SAME_TYPE_IND',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'prevVisaSameCountry',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'previous_travel',
        stepId: 'step-previous-travel',
        label: '¿Solicitas la visa en el mismo país donde se emitió la anterior y es tu residencia principal?',
        type: 'yes_no',
        required: true,
        conditions: [{ fieldId: 'prevUsVisaIssued', operator: 'equals', value: 'SI' }],
        ceacMapping: {
          officialSection: 'Previous U.S. Travel Information',
          officialQuestionEn: 'Are you applying in the same country or location where the visa above was issued?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblPREV_VISA_SAME_CNTRY_IND',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'prevVisaTenPrinted',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'previous_travel',
        stepId: 'step-previous-travel',
        label: '¿Te tomaron las diez huellas dactilares cuando tramitaste tu visa anterior?',
        type: 'yes_no',
        required: true,
        conditions: [{ fieldId: 'prevUsVisaIssued', operator: 'equals', value: 'SI' }],
        ceacMapping: {
          officialSection: 'Previous U.S. Travel Information',
          officialQuestionEn: 'Have you been ten-printed?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblPREV_VISA_TEN_PRINT_IND',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'prevVisaLostOrStolen',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'previous_travel',
        stepId: 'step-previous-travel',
        label: '¿Alguna vez se te ha perdido o te han robado tu visa estadounidense?',
        type: 'yes_no',
        required: true,
        conditions: [{ fieldId: 'prevUsVisaIssued', operator: 'equals', value: 'SI' }],
        ceacMapping: {
          officialSection: 'Previous U.S. Travel Information',
          officialQuestionEn: 'Has your U.S. Visa ever been lost or stolen?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblPREV_VISA_LOST_IND',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'prevVisaCancelled',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'previous_travel',
        stepId: 'step-previous-travel',
        label: '¿Alguna vez te han cancelado o revocado tu visa estadounidense?',
        type: 'yes_no',
        required: true,
        conditions: [{ fieldId: 'prevUsVisaIssued', operator: 'equals', value: 'SI' }],
        ceacMapping: {
          officialSection: 'Previous U.S. Travel Information',
          officialQuestionEn: 'Has your U.S. Visa ever been cancelled or revoked?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblPREV_VISA_CANCELLED_IND',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'immigrantPetitionEver',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'previous_travel',
        stepId: 'step-previous-travel',
        label: '¿Alguien ha presentado alguna vez una petición de residencia o inmigrante en tu nombre ante USCIS?',
        type: 'yes_no',
        required: true,
        ceacMapping: {
          officialSection: 'Previous U.S. Travel Information',
          officialQuestionEn: 'Has anyone ever filed an immigrant petition on your behalf with USCIS?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblIV_PETITION_IND',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
    ],
  },
  {
    id: 'step-previous-refusal',
    sectionId: 'previous_travel',
    sectionTitle: 'Viajes anteriores',
    title: 'Negativas previas de visa o admisión',
    description: 'Es fundamental responder con total exactitud y honestidad a esta pregunta.',
    mode: 'SINGLE_COMPLEX',
    questions: [
      {
        id: 'prevVisaRefused',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'previous_travel',
        stepId: 'step-previous-refusal',
        label: '¿Alguna vez te han negado una visa de EE. UU., te han rechazado la entrada en un aeropuerto/frontera, o retiraste tu solicitud de admisión?',
        type: 'yes_no',
        required: true,
        contextualExplanation:
          'El consulado cuenta con el historial completo de solicitudes anteriores. Haber tenido una negativa previa (por ejemplo, bajo la sección 214(b)) no impide volver a solicitar una visa, pero omitirla puede considerarse declaración falsa. Si ocurrió, responde «Sí» y explica el año y el consulado.',
        ceacMapping: {
          officialSection: 'Previous U.S. Travel Information',
          officialQuestionEn: 'Have you ever been refused a U.S. Visa, been refused admission to the U.S., or withdrawn your application for admission at the port of entry?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblPREV_VISA_REFUSED_IND',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'prevVisaRefusedExplain',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'previous_travel',
        stepId: 'step-previous-refusal',
        label: 'Indica en qué año, tipo de visa y consulado o puerto de entrada ocurrió',
        type: 'textarea',
        required: true,
        fullWidth: true,
        placeholder: 'Ej. En 2021 solicité visa de turismo B1/B2 en el Consulado de Guadalajara y fue rechazada bajo la sección 214(b).',
        conditions: [{ fieldId: 'prevVisaRefused', operator: 'equals', value: 'SI' }],
        validation: { minLength: 10, maxLength: 400 },
        ceacMapping: {
          officialSection: 'Previous U.S. Travel Information',
          officialQuestionEn: 'Explain Visa Refusal / Admission Withdrawal',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxPREV_VISA_REFUSED_EXPL',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
    ],
  },
  {
    id: 'step-security-background',
    sectionId: 'security',
    sectionTitle: 'Seguridad y antecedentes',
    title: 'Preguntas oficiales de elegibilidad y seguridad',
    description: 'En el formulario oficial DS-160 (Partes 1 a 5 de Security and Background) deberás confirmar cada declaración individualmente.',
    mode: 'SINGLE_COMPLEX',
    questions: [
      {
        id: 'securityHealthFlag',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'security',
        stepId: 'step-security-background',
        label: 'Salud pública (Parte 1): ¿Padeces alguna enfermedad transmisible de importancia para la salud pública, trastorno que represente una amenaza para la seguridad, o adicción/abuso de sustancias?',
        type: 'yes_no',
        required: true,
        contextualExplanation:
          'Se refiere a enfermedades infecciosas de cuarentena o trastornos asociados a conductas dañinas según las normas de salud pública de EE. UU., no a afecciones médicas comunes controladas.',
        ceacMapping: {
          officialSection: 'Security and Background: Part 1',
          officialQuestionEn: 'Do you have a communicable disease of public health significance or a mental/physical disorder that poses a threat?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblDisease',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'securityArrestFlag',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'security',
        stepId: 'step-security-background',
        label: 'Antecedentes penales (Parte 2): ¿Alguna vez has sido arrestado o condenado por algún delito o infracción, aunque haya sido objeto de indulto o amnistía?',
        type: 'yes_no',
        required: true,
        contextualExplanation:
          'Incluye cualquier detención policial o sentencia judicial en cualquier país. Si tienes dudas legales sobre un antecedente, es recomendable consultar a un abogado especializado antes de presentar el DS-160.',
        ceacMapping: {
          officialSection: 'Security and Background: Part 2',
          officialQuestionEn: 'Have you ever been arrested or convicted for any offense or crime, even though subject of a pardon, amnesty, or other similar action?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblArrested',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'VERIFIED',
        },
      },
      {
        id: 'securityViolationFlag',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'security',
        stepId: 'step-security-background',
        label: 'Seguridad y leyes migratorias (Partes 3 a 5): ¿Alguna vez has infringido leyes migratorias de EE. UU. (presencia ilegal, deportación, fraude de visa) o participado en actividades ilícitas de seguridad?',
        type: 'yes_no',
        required: true,
        contextualExplanation:
          'En el sitio oficial CEAC esta sección se desglosa en ~25 preguntas específicas de seguridad, terrorismo, infracciones migratorias y custodia infantil. Si todas son negativas en tu caso, responde «No».',
        ceacMapping: {
          officialSection: 'Security and Background: Part 3–5',
          officialQuestionEn: 'Have you ever violated U.S. immigration law, sought a visa by fraud, or engaged in security-related inadmissibility grounds?',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_rblImmigrationFraud',
          ceacTransform: 'YES_NO_BOOL',
          verifiedStatus: 'DOCUMENTED_LIMITATION',
          limitationNote: 'En el formulario oficial CEAC, las Partes 3, 4 y 5 se presentan como ~25 casillas Sí/No individuales que el solicitante debe marcar directamente.',
        },
      },
      {
        id: 'securityExplanation',
        version: QUESTIONNAIRE_VERSION,
        sectionId: 'security',
        stepId: 'step-security-background',
        label: 'Si respondiste «Sí» a alguna de las preguntas anteriores, detalla la situación para revisarla con cuidado',
        type: 'textarea',
        required: false,
        fullWidth: true,
        placeholder: 'Deja en blanco si respondiste «No» a todas las preguntas anteriores.',
        ceacMapping: {
          officialSection: 'Security and Background',
          officialQuestionEn: 'Explain Security/Background Affirmative Response',
          ceacSelectorId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxArrestedExpl',
          ceacTransform: 'UPPERCASE_ASCII',
          verifiedStatus: 'VERIFIED',
        },
      },
    ],
  },
];

export function isQuestionVisible(question: QuestionDefinition, answers: AnswerMap): boolean {
  if (!question.conditions || question.conditions.length === 0) {
    return true;
  }
  return question.conditions.every((cond) => {
    const rawVal = answers[cond.fieldId];
    const strVal = Array.isArray(rawVal) ? rawVal[0] || '' : String(rawVal || '');
    if (cond.operator === 'equals') {
      return strVal === cond.value;
    }
    if (cond.operator === 'not_equals') {
      return strVal !== '' && strVal !== cond.value;
    }
    if (cond.operator === 'in' && Array.isArray(cond.value)) {
      return cond.value.includes(strVal);
    }
    if (cond.operator === 'not_in' && Array.isArray(cond.value)) {
      return strVal !== '' && !cond.value.includes(strVal);
    }
    return true;
  });
}

export function validateQuestionAnswer(question: QuestionDefinition, answers: AnswerMap): ValidationIssue | null {
  if (!isQuestionVisible(question, answers)) {
    return null;
  }
  const raw = answers[question.id];
  const value = Array.isArray(raw) ? raw.join(', ').trim() : String(raw || '').trim();
  const step = DS160_STEPS.find((s) => s.id === question.stepId);
  const sectionTitle = step?.sectionTitle || question.sectionId;

  if (question.required && value === '') {
    return {
      fieldId: question.id,
      stepId: question.stepId,
      sectionTitle,
      label: question.label,
      severity: 'ERROR',
      code: 'REQUIRED_FIELD_MISSING',
      message: `Este campo es obligatorio para completar la sección «${sectionTitle}».`,
    };
  }

  if (value === '') {
    return null;
  }

  if (question.validation?.allowNA && ['NO APLICA', 'N/A', 'NA', 'NO LO SE', 'NO LO SÉ'].includes(value.toUpperCase())) {
    return null;
  }

  if (question.validation?.minLength && value.length < question.validation.minLength) {
    return {
      fieldId: question.id,
      stepId: question.stepId,
      sectionTitle,
      label: question.label,
      severity: 'ERROR',
      code: 'MIN_LENGTH',
      message: `Debe tener al menos ${question.validation.minLength} caracteres.`,
    };
  }

  if (question.validation?.maxLength && value.length > question.validation.maxLength) {
    return {
      fieldId: question.id,
      stepId: question.stepId,
      sectionTitle,
      label: question.label,
      severity: 'ERROR',
      code: 'MAX_LENGTH',
      message: `No debe exceder ${question.validation.maxLength} caracteres.`,
    };
  }

  if (question.validation?.pattern) {
    const regex = new RegExp(question.validation.pattern);
    if (!regex.test(value)) {
      return {
        fieldId: question.id,
        stepId: question.stepId,
        sectionTitle,
        label: question.label,
        severity: 'ERROR',
        code: 'INVALID_FORMAT',
        message: question.validation.patternMessage || 'El formato introducido no es válido.',
      };
    }
  }

  if (question.type === 'date') {
    const parsed = new Date(value + 'T00:00:00');
    if (Number.isNaN(parsed.getTime())) {
      return {
        fieldId: question.id,
        stepId: question.stepId,
        sectionTitle,
        label: question.label,
        severity: 'ERROR',
        code: 'INVALID_DATE',
        message: 'Introduce una fecha válida en formato AAAA-MM-DD.',
      };
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (question.validation?.dateConstraint === 'PAST_ONLY' && parsed > today) {
      return {
        fieldId: question.id,
        stepId: question.stepId,
        sectionTitle,
        label: question.label,
        severity: 'ERROR',
        code: 'DATE_MUST_BE_PAST',
        message: 'La fecha no puede ser posterior al día de hoy.',
      };
    }
    if (question.validation?.dateConstraint === 'FUTURE_OR_TODAY' && parsed < today) {
      return {
        fieldId: question.id,
        stepId: question.stepId,
        sectionTitle,
        label: question.label,
        severity: 'ERROR',
        code: 'DATE_MUST_BE_FUTURE',
        message: 'La fecha debe ser igual o posterior al día de hoy (verifica que no esté vencida).',
      };
    }
  }

  return null;
}

export function evaluateCrossFieldRules(answers: AnswerMap): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const str = (key: string) => String(answers[key] || '').trim();

  // Regla 1: Fecha de expedición del pasaporte posterior a la fecha de vencimiento
  const issueDate = str('passportIssueDate');
  const expiryDate = str('passportExpiryDate');
  if (issueDate && expiryDate && issueDate >= expiryDate) {
    issues.push({
      fieldId: 'passportExpiryDate',
      stepId: 'step-passport-main',
      sectionTitle: 'Información del pasaporte',
      label: 'Fecha de vencimiento del pasaporte',
      severity: 'ERROR',
      code: 'PASSPORT_EXPIRY_BEFORE_ISSUE',
      message: 'Inconsistencia comprobable: La fecha de vencimiento del pasaporte debe ser posterior a su fecha de expedición.',
    });
  }

  // Regla 2: Fecha de expedición del pasaporte anterior a la fecha de nacimiento
  const birthDate = str('birthDate');
  if (birthDate && issueDate && issueDate < birthDate) {
    issues.push({
      fieldId: 'passportIssueDate',
      stepId: 'step-passport-main',
      sectionTitle: 'Información del pasaporte',
      label: 'Fecha de expedición del pasaporte',
      severity: 'ERROR',
      code: 'PASSPORT_ISSUE_BEFORE_BIRTH',
      message: 'Inconsistencia comprobable: La fecha de expedición del pasaporte no puede ser anterior a tu fecha de nacimiento.',
    });
  }

  // Regla 3: Pasaporte vence antes de la fecha prevista de llegada a EE. UU.
  const arrivalDate = str('arrivalDate');
  if (expiryDate && arrivalDate && expiryDate <= arrivalDate) {
    issues.push({
      fieldId: 'passportExpiryDate',
      stepId: 'step-passport-main',
      sectionTitle: 'Información del pasaporte',
      label: 'Vigencia del pasaporte para el viaje',
      severity: 'ERROR',
      code: 'PASSPORT_EXPIRED_AT_ARRIVAL',
      message: 'Inconsistencia comprobable: Tu pasaporte estará vencido en la fecha prevista de llegada a EE. UU.',
    });
  } else if (expiryDate && arrivalDate) {
    // Advertencia: Menos de 6 meses de vigencia desde la llegada prevista
    const arr = new Date(arrivalDate + 'T00:00:00');
    const exp = new Date(expiryDate + 'T00:00:00');
    const diffDays = (exp.getTime() - arr.getTime()) / (1000 * 60 * 60 * 24);
    if (diffDays > 0 && diffDays < 180) {
      issues.push({
        fieldId: 'passportExpiryDate',
        stepId: 'step-passport-main',
        sectionTitle: 'Información del pasaporte',
        label: 'Vigencia menor a 6 meses tras la llegada',
        severity: 'WARNING',
        code: 'PASSPORT_LESS_THAN_6_MONTHS',
        message: 'Advertencia para revisión humana: Tu pasaporte tendrá menos de 6 meses de vigencia al llegar a EE. UU. Verifica si tu país está exento de la regla de los 6 meses o considera renovarlo antes.',
      });
    }
  }

  // Regla 4: Fecha de inicio laboral anterior a la fecha de nacimiento
  const workStartDate = str('workStartDate');
  if (birthDate && workStartDate && workStartDate < birthDate) {
    issues.push({
      fieldId: 'workStartDate',
      stepId: 'step-work-education',
      sectionTitle: 'Trabajo y estudios',
      label: 'Fecha de inicio laboral o de estudios',
      severity: 'ERROR',
      code: 'WORK_START_BEFORE_BIRTH',
      message: 'Inconsistencia comprobable: La fecha de inicio de tu empleo o estudios no puede ser anterior a tu fecha de nacimiento.',
    });
  }

  // Regla 5: País emisor de pasaporte distinto a nacionalidad declarada (Advertencia)
  const nationality = str('nationality');
  const passportCountry = str('passportCountry');
  if (nationality && passportCountry && nationality !== passportCountry) {
    issues.push({
      fieldId: 'passportCountry',
      stepId: 'step-passport-main',
      sectionTitle: 'Información del pasaporte',
      label: 'País emisor del pasaporte vs. Nacionalidad',
      severity: 'WARNING',
      code: 'NATIONALITY_PASSPORT_MISMATCH',
      message: 'Advertencia para revisión humana: El país emisor del pasaporte no coincide con tu nacionalidad principal declarada. Confirma que sea correcto.',
    });
  }

  // Regla 6: Respuesta afirmativa en preguntas de seguridad sin explicación
  const anySecFlag =
    str('securityHealthFlag') === 'SI' ||
    str('securityArrestFlag') === 'SI' ||
    str('securityViolationFlag') === 'SI';
  if (anySecFlag && str('securityExplanation').length < 10) {
    issues.push({
      fieldId: 'securityExplanation',
      stepId: 'step-security-background',
      sectionTitle: 'Seguridad y antecedentes',
      label: 'Explicación de antecedentes o elegibilidad',
      severity: 'ERROR',
      code: 'SECURITY_EXPLANATION_REQUIRED',
      message: 'Respondiste «Sí» a una pregunta de elegibilidad/seguridad. El formulario oficial exige una explicación detallada.',
    });
  }

  if (anySecFlag) {
    issues.push({
      fieldId: 'securityArrestFlag',
      stepId: 'step-security-background',
      sectionTitle: 'Seguridad y antecedentes',
      label: 'Respuesta afirmativa en sección de seguridad',
      severity: 'WARNING',
      code: 'SECURITY_AFFIRMATIVE_HUMAN_REVIEW',
      message: 'Advertencia para revisión humana: Has marcado «Sí» en una pregunta de seguridad y antecedentes. Verifica que no sea un error de lectura antes de transferir al DS-160 oficial.',
    });
  }

  // Regla 7: Categoría de visa distinta de B1/B2/B1/B2 (Limitación documentada)
  const visaClass = str('visaClass');
  if (visaClass === 'F1' || visaClass === 'OTRA') {
    issues.push({
      fieldId: 'visaClass',
      stepId: 'step-travel-plan',
      sectionTitle: 'Información del viaje',
      label: 'Categoría de visa con secciones adicionales en CEAC',
      severity: 'WARNING',
      code: 'VISA_CLASS_EXTRA_CEAC_FIELDS',
      message: 'Limitación documentada: Para visas de estudiante (F1) u otras categorías especiales, el portal oficial CEAC solicitará información adicional de SEVIS (I-20) o petición USCIS que deberás tener a la mano.',
    });
  }

  return issues;
}

export function evaluateFullApplication(answers: AnswerMap): {
  issues: ValidationIssue[];
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  completionPercent: number;
  totalRequired: number;
  completedRequired: number;
  stepStatuses: Record<string, { complete: boolean; missingCount: number; errorCount: number }>;
} {
  const issues: ValidationIssue[] = [];
  let totalRequired = 0;
  let completedRequired = 0;
  const stepStatuses: Record<string, { complete: boolean; missingCount: number; errorCount: number }> = {};

  for (const step of DS160_STEPS) {
    let missingCount = 0;
    let errorCount = 0;

    for (const q of step.questions) {
      if (!isQuestionVisible(q, answers)) {
        continue;
      }
      const raw = answers[q.id];
      const val = Array.isArray(raw) ? raw.join(', ').trim() : String(raw || '').trim();
      if (q.required) {
        totalRequired++;
        if (val !== '') {
          completedRequired++;
        } else {
          missingCount++;
        }
      }
      const issue = validateQuestionAnswer(q, answers);
      if (issue) {
        issues.push(issue);
        if (issue.severity === 'ERROR') {
          errorCount++;
        }
      }
    }

    stepStatuses[step.id] = {
      complete: missingCount === 0 && errorCount === 0,
      missingCount,
      errorCount,
    };
  }

  const crossIssues = evaluateCrossFieldRules(answers);
  for (const ci of crossIssues) {
    issues.push(ci);
    if (ci.severity === 'ERROR' && stepStatuses[ci.stepId]) {
      stepStatuses[ci.stepId].errorCount++;
      stepStatuses[ci.stepId].complete = false;
    }
  }

  const completionPercent = totalRequired === 0 ? 0 : Math.round((completedRequired / totalRequired) * 100);

  return {
    issues,
    errors: issues.filter((i) => i.severity === 'ERROR'),
    warnings: issues.filter((i) => i.severity === 'WARNING'),
    completionPercent,
    totalRequired,
    completedRequired,
    stepStatuses,
  };
}
