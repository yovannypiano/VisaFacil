import {
  AnswerMap,
  DS160_STEPS,
  isQuestionVisible,
  parseRepeatableItems,
  QUESTIONNAIRE_VERSION,
} from './ds160Schema';

export interface CeacFieldTransferItem {
  internalFieldId: string;
  sectionTitleEs: string;
  labelEs: string;
  officialSectionEn: string;
  officialQuestionEn: string;
  ceacSelectorId: string;
  rawUserValue: string;
  transformedCeacValue: string;
  verifiedStatus: 'VERIFIED' | 'DOCUMENTED_LIMITATION';
  limitationNote?: string;
}

export interface CeacTransferBundle {
  schemaVersion: string;
  applicationCode: string;
  generatedAt: string;
  officialTargetUrl: string;
  autoSubmitEnabled: false;
  captchaBypassEnabled: false;
  extensionVerificationNotice: string;
  items: CeacFieldTransferItem[];
}

export interface CeacDobParts {
  day: string; // '01'..'31' (preserva cero inicial)
  dayUnpadded: string; // '1'..'31' (para compatibilidad si el select oficial usa '1' o '01')
  monthAbbr: string; // 'JAN'..'DEC'
  monthNumeric: string; // '01'..'12'
  monthUnpadded: string; // '1'..'12' (usado por ddlARRIVAL_US_DTEMonth en CEAC)
  year: string; // 'YYYY'
  formattedCeac: string; // 'DD MMM YYYY'
  isoDate: string; // 'YYYY-MM-DD'
}

export interface CeacPhase1ControlSpec {
  controlKey:
    | 'surname'
    | 'givenNames'
    | 'fullNameNative'
    | 'otherNamesUsed'
    | 'hasTelecode'
    | 'sex'
    | 'maritalStatus'
    | 'dobDay'
    | 'dobMonth'
    | 'dobYear'
    | 'birthCity'
    | 'birthState'
    | 'birthCountry'
    | 'nationality'
    | 'otherNationality'
    | 'otherPermanentResident'
    | 'nationalIdNumber'
    | 'usSsn'
    | 'usTaxId'
    | 'visaPurposeCategory'
    | 'visaPurposeSpecify'
    | 'hasSpecificPlans'
    | 'arrivalDay'
    | 'arrivalMonth'
    | 'arrivalYear'
    | 'arrivalCity'
    | 'departureDay'
    | 'departureMonth'
    | 'departureYear'
    | 'departureCity'
    | 'travelLocations'
    | 'stayLengthValue'
    | 'usStayStreet'
    | 'usStayCity'
    | 'usStayState'
    | 'usStayZip'
    | 'tripPayer'
    | 'travelWithOthers'
    | 'prevUsTravel'
    | 'prevUsVisitDay'
    | 'prevUsVisitMonth'
    | 'prevUsVisitYear'
    | 'prevUsVisitStayDays'
    | 'prevUsVisitStayUnit'
    | 'prevUsDriverLicense'
    | 'prevUsDriverLicenseNumber'
    | 'prevUsDriverLicenseState'
    | 'prevUsVisaIssued'
    | 'prevUsVisaDay'
    | 'prevUsVisaMonth'
    | 'prevUsVisaYear'
    | 'prevUsVisaNumber'
    | 'prevVisaSameType'
    | 'prevVisaSameCountry'
    | 'prevVisaTenPrinted'
    | 'prevVisaLostOrStolen'
    | 'prevVisaCancelled'
    | 'prevVisaRefused'
    | 'immigrantPetitionEver'
    | 'homeStreet'
    | 'homeCity'
    | 'homeState'
    | 'homePostalCode'
    | 'homeCountry'
    | 'mailingSameAsHome'
    | 'primaryPhone'
    | 'secondaryPhone'
    | 'workPhone'
    | 'otherPhones5Years'
    | 'emailAddress'
    | 'otherEmails5Years'
    | 'socialMediaPlatform'
    | 'socialMediaHandle'
    | 'otherSocialMedia'
    | 'passportType'
    | 'passportNumber'
    | 'passportBookNumber'
    | 'passportCountry'
    | 'passportIssueCity'
    | 'passportIssueCountry'
    | 'passportIssueDay'
    | 'passportIssueMonth'
    | 'passportIssueYear'
    | 'passportExpiryDay'
    | 'passportExpiryMonth'
    | 'passportExpiryYear'
    | 'lostPassportEver'
    | 'usContactPersonNA'
    | 'usContactOrgName'
    | 'usContactRelation'
    | 'usContactStreet'
    | 'usContactCity'
    | 'usContactState'
    | 'usContactZip'
    | 'usContactPhone'
    | 'usContactEmail'
    | 'fatherSurname'
    | 'fatherGivenName'
    | 'fatherDobNA'
    | 'fatherInUs'
    | 'fatherUsStatus'
    | 'motherSurname'
    | 'motherGivenName'
    | 'motherDobNA'
    | 'motherInUs'
    | 'motherUsStatus'
    | 'immediateRelativesInUs'
    | 'otherRelativesInUs'
    | 'immediateRelativeSurname'
    | 'immediateRelativeGivenName'
    | 'immediateRelativeRelation'
    | 'immediateRelativeStatus'
    | 'primaryOccupation'
    | 'employerOrSchoolName'
    | 'employerAddress'
    | 'employerCity'
    | 'employerState'
    | 'employerPostalCode'
    | 'employerCountry'
    | 'employerPhone'
    | 'workStartDay'
    | 'workStartMonth'
    | 'workStartYear'
    | 'monthlyIncomeLocal'
    | 'jobDutiesDescription'
    | 'previouslyEmployed'
    | 'prevEmployerName'
    | 'prevEmployerStreet'
    | 'prevEmployerCity'
    | 'prevEmployerState'
    | 'prevEmployerPostal'
    | 'prevEmployerPhone'
    | 'prevJobTitle'
    | 'prevSupervisorSurnameNA'
    | 'prevSupervisorGivenNA'
    | 'prevEmplStartDay'
    | 'prevEmplStartMonth'
    | 'prevEmplStartYear'
    | 'prevEmplEndDay'
    | 'prevEmplEndMonth'
    | 'prevEmplEndYear'
    | 'prevEmplDuties'
    | 'attendedSecondaryOrHigher'
    | 'educSchoolName'
    | 'educStreet'
    | 'educCity'
    | 'educState'
    | 'educPostal'
    | 'educCourseOfStudy'
    | 'educStartDay'
    | 'educStartMonth'
    | 'educStartYear'
    | 'educEndDay'
    | 'educEndMonth'
    | 'educEndYear'
    | 'belongsToClanOrTribe'
    | 'clanOrTribeName'
    | 'primaryLanguageSpoken'
    | 'traveledLastFiveYears'
    | 'countryVisitedLastFiveYears'
    | 'belongedToOrganization'
    | 'organizationName'
    | 'hasSpecializedSkills'
    | 'specializedSkillsExplain'
    | 'servedInMilitary'
    | 'servedInInsurgentOrg'
    | 'insurgentOrgExplain'
    | 'secDisease'
    | 'secDisorder'
    | 'secDruguser'
    | 'secArrested'
    | 'secControlledSubstances'
    | 'secProstitution'
    | 'secMoneyLaundering'
    | 'secHumanTrafficking'
    | 'secAssistedSevereTrafficking'
    | 'secHumanTraffickingRelated'
    | 'secIllegalActivity'
    | 'secTerroristActivity'
    | 'secTerroristSupport'
    | 'secTerroristOrg'
    | 'secTerroristRel'
    | 'secGenocide'
    | 'secTorture'
    | 'secExViolence'
    | 'secChildSoldier'
    | 'secReligiousFreedom'
    | 'secPopulationControls'
    | 'secTransplant'
    | 'secRemovalHearing'
    | 'secImmigrationFraud'
    | 'secFailToAttend'
    | 'secVisaViolation'
    | 'secDeport'
    | 'secChildCustody'
    | 'secVotingViolation'
    | 'secRenounceExp'
    | 'secAttWoReimb'
    | `multi_${string}`;
  logicalGroup:
    | 'FULL_NAME'
    | 'PERSONAL_1_EXTRA'
    | 'BIRTH_DATE'
    | 'BIRTH_PLACE'
    | 'PERSONAL_2'
    | 'TRAVEL'
    | 'TRAVEL_COMPANIONS'
    | 'PREVIOUS_US_TRAVEL'
    | 'ADDRESS_PHONE'
    | 'PASSPORT_NUMBER'
    | 'US_CONTACT'
    | 'FAMILY'
    | 'WORK_EDUCATION'
    | 'SECURITY';
  labelEs: string;
  officialQuestionEn: string;
  officialSectionEn:
    | 'Personal Information 1'
    | 'Personal Information 2'
    | 'Travel Information'
    | 'Travel Companions'
    | 'Previous U.S. Travel'
    | 'Address and Phone Information'
    | 'Passport Information'
    | 'U.S. Point of Contact'
    | 'Family Information'
    | 'Work / Education / Training'
    | 'Work / Education / Training: Additional'
    | 'Security and Background: Part 1'
    | 'Security and Background: Part 2'
    | 'Security and Background: Part 3'
    | 'Security and Background: Part 4'
    | 'Security and Background: Part 5';
  ceacId: string;
  alternateCeacIds?: string[];
  ceacIdSuffixes?: string[];
  ceacNameSubstring: string;
  expectedTagName: 'INPUT' | 'SELECT' | 'RADIO' | 'TEXTAREA';
  value: string;
  alternateSelectValue?: string;
  alternateSelectLabels?: string[];
  naCheckboxId?: string;
  isNA?: boolean;
  rawSourceValue: string;
}

export interface CeacPhase1TransferPayload {
  phase: 'PHASE_1_THREE_FIELDS' | 'PERSONAL_1_COMPLETE';
  schemaVersion: string;
  applicationCode: string;
  generatedAt: string;
  autoSubmitEnabled: false;
  autoSignEnabled: false;
  captchaBypassEnabled: false;
  requiresUserConfirmation: true;
  summary: {
    surname: string;
    givenNames: string;
    fullNameNative?: string;
    otherNamesUsed?: string;
    hasTelecode?: string;
    sex?: string;
    maritalStatus?: string;
    birthDateFormatted: string;
    birthDateIso: string;
    birthPlace?: string;
    passportNumber: string;
  };
  controls: CeacPhase1ControlSpec[];
}

const MONTHS_EN = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

/**
 * Normaliza cadenas para campos CEAC que solo aceptan caracteres ASCII en mayúsculas (sin tildes ni ñ).
 * Importante: Esta función solo genera la vista de transferencia CEAC; NUNCA altera la respuesta original guardada del solicitante.
 */
export function toCeacAsciiUppercase(input: string): string {
  return String(input || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ñ/gi, 'N')
    .toUpperCase()
    .trim();
}

/**
 * Normaliza un número de pasaporte como cadena estricta (String), sin convertir jamás a Number,
 * preservando ceros iniciales (ej. "00123456") y caracteres alfanuméricos válidos (ej. "TEST123456").
 */
export function sanitizeCeacPassportNumber(rawPassport: string): string {
  return String(rawPassport ?? '')
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, '');
}

/**
 * Parsea una fecha de nacimiento en formato ISO (YYYY-MM-DD) o formato DD/MM/YYYY (ej. 15/06/1990)
 * y devuelve las partes exactas requeridas por los 3 controles oficiales de CEAC (ddlDOBDay, ddlDOBMonth, tbxDOBYear).
 */
export function parseCeacDateParts(rawDate: string): CeacDobParts | null {
  const trimmed = String(rawDate || '').trim();
  if (!trimmed) return null;

  let year = '';
  let monthNum = 0;
  let dayNum = 0;

  // Formato ISO: YYYY-MM-DD
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (isoMatch) {
    year = isoMatch[1];
    monthNum = parseInt(isoMatch[2], 10);
    dayNum = parseInt(isoMatch[3], 10);
  } else {
    // Formato DD/MM/YYYY o DD-MM-YYYY (ej. 15/06/1990)
    const dmyMatch = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(trimmed);
    if (dmyMatch) {
      dayNum = parseInt(dmyMatch[1], 10);
      monthNum = parseInt(dmyMatch[2], 10);
      year = dmyMatch[3];
    }
  }

  if (!year || monthNum < 1 || monthNum > 12 || dayNum < 1 || dayNum > 31) {
    return null;
  }

  const maxDaysInMonth = new Date(parseInt(year, 10), monthNum, 0).getDate();
  if (dayNum > maxDaysInMonth) {
    return null;
  }

  const dayPadded = String(dayNum).padStart(2, '0');
  const dayUnpadded = String(dayNum);
  const monthNumeric = String(monthNum).padStart(2, '0');
  const monthAbbr = MONTHS_EN[monthNum - 1];

  return {
    day: dayPadded,
    dayUnpadded,
    monthAbbr,
    monthNumeric,
    monthUnpadded: String(monthNum),
    year,
    formattedCeac: `${dayPadded} ${monthAbbr} ${year}`,
    isoDate: `${year}-${monthNumeric}-${dayPadded}`,
  };
}

export function toCeacDateFormat(isoOrDmyDate: string): string {
  const parts = parseCeacDateParts(isoOrDmyDate);
  if (!parts) return String(isoOrDmyDate || '').trim();
  return parts.formattedCeac;
}

export function transformValueForCeac(
  rawValue: string,
  transformType?: 'UPPERCASE_ASCII' | 'DATE_DD_MMM_YYYY' | 'YES_NO_BOOL' | 'PHONE_DIGITS' | 'DIRECT',
  options?: { value: string; label: string; ceacCode?: string }[]
): string {
  const trimmed = String(rawValue ?? '').trim();
  if (!trimmed) return '';

  if (options && options.length > 0) {
    const matched = options.find((o) => o.value === trimmed);
    if (matched?.ceacCode) {
      return `${matched.ceacCode} (${matched.label})`;
    }
  }

  switch (transformType) {
    case 'UPPERCASE_ASCII':
      return toCeacAsciiUppercase(trimmed);
    case 'DATE_DD_MMM_YYYY':
      return toCeacDateFormat(trimmed);
    case 'YES_NO_BOOL':
      return trimmed === 'SI' ? 'YES (Y)' : trimmed === 'NO' ? 'NO (N)' : trimmed;
    case 'PHONE_DIGITS':
      return trimmed.replace(/[^0-9]/g, '');
    case 'DIRECT':
    default:
      return trimmed;
  }
}

/**
 * Construye el paquete verificable de Fase 1 (únicamente Nombre y apellidos, Fecha de nacimiento y Número de pasaporte)
 * con sus selectores oficiales CEAC exactos.
 */
export function buildPhase1TransferPayload(
  applicationCode: string,
  answers: AnswerMap
): CeacPhase1TransferPayload {
  const rawSurname = String(answers.surname ?? '').trim();
  const rawGivenNames = String(answers.givenNames ?? '').trim();
  const rawBirthDate = String(answers.birthDate ?? '').trim();
  const rawPassportNumber = String(answers.passportNumber ?? '').trim();

  const ceacSurname = toCeacAsciiUppercase(rawSurname);
  const ceacGivenNames = toCeacAsciiUppercase(rawGivenNames);
  const dobParts = parseCeacDateParts(rawBirthDate);
  const ceacPassport = sanitizeCeacPassportNumber(rawPassportNumber);

  const controls: CeacPhase1ControlSpec[] = [
    {
      controlKey: 'surname',
      logicalGroup: 'FULL_NAME',
      labelEs: 'Apellidos (Surnames)',
      officialQuestionEn: 'Surnames',
      officialSectionEn: 'Personal Information 1',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_SURNAME',
      ceacNameSubstring: 'tbxAPP_SURNAME',
      expectedTagName: 'INPUT',
      value: ceacSurname,
      rawSourceValue: rawSurname,
    },
    {
      controlKey: 'givenNames',
      logicalGroup: 'FULL_NAME',
      labelEs: 'Nombres (Given Names)',
      officialQuestionEn: 'Given Names',
      officialSectionEn: 'Personal Information 1',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_GIVEN_NAME',
      ceacNameSubstring: 'tbxAPP_GIVEN_NAME',
      expectedTagName: 'INPUT',
      value: ceacGivenNames,
      rawSourceValue: rawGivenNames,
    },
    {
      controlKey: 'dobDay',
      logicalGroup: 'BIRTH_DATE',
      labelEs: 'Fecha de nacimiento — Día (Day)',
      officialQuestionEn: 'Date of Birth (Day)',
      officialSectionEn: 'Personal Information 1',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlDOBDay',
      ceacNameSubstring: 'ddlDOBDay',
      expectedTagName: 'SELECT',
      value: dobParts?.day || '',
      alternateSelectValue: dobParts?.dayUnpadded || '',
      rawSourceValue: rawBirthDate,
    },
    {
      controlKey: 'dobMonth',
      logicalGroup: 'BIRTH_DATE',
      labelEs: 'Fecha de nacimiento — Mes (Month)',
      officialQuestionEn: 'Date of Birth (Month)',
      officialSectionEn: 'Personal Information 1',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlDOBMonth',
      ceacNameSubstring: 'ddlDOBMonth',
      expectedTagName: 'SELECT',
      value: dobParts?.monthAbbr || '',
      alternateSelectValue: dobParts?.monthNumeric || '',
      rawSourceValue: rawBirthDate,
    },
    {
      controlKey: 'dobYear',
      logicalGroup: 'BIRTH_DATE',
      labelEs: 'Fecha de nacimiento — Año (Year)',
      officialQuestionEn: 'Date of Birth (Year)',
      officialSectionEn: 'Personal Information 1',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxDOBYear',
      ceacNameSubstring: 'tbxDOBYear',
      expectedTagName: 'INPUT',
      value: dobParts?.year || '',
      rawSourceValue: rawBirthDate,
    },
    {
      controlKey: 'passportNumber',
      logicalGroup: 'PASSPORT_NUMBER',
      labelEs: 'Número de pasaporte (Passport/Travel Document Number)',
      officialQuestionEn: 'Passport/Travel Document Number',
      officialSectionEn: 'Passport Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxPPT_NUM',
      ceacNameSubstring: 'tbxPPT_NUM',
      expectedTagName: 'INPUT',
      value: ceacPassport,
      rawSourceValue: rawPassportNumber,
    },
  ];

  return {
    phase: 'PHASE_1_THREE_FIELDS',
    schemaVersion: QUESTIONNAIRE_VERSION,
    applicationCode,
    generatedAt: new Date().toISOString(),
    autoSubmitEnabled: false,
    autoSignEnabled: false,
    captchaBypassEnabled: false,
    requiresUserConfirmation: true,
    summary: {
      surname: ceacSurname,
      givenNames: ceacGivenNames,
      birthDateFormatted: dobParts?.formattedCeac || '',
      birthDateIso: dobParts?.isoDate || '',
      passportNumber: ceacPassport,
    },
    controls,
  };
}

const COUNTRY_CEAC_ALIASES: Record<string, { ceacCode: string; labels: string[] }> = {
  MEX: { ceacCode: 'MEX', labels: ['MEXICO', 'MÉXICO'] },
  COL: { ceacCode: 'COL', labels: ['COLOMBIA'] },
  ESP: { ceacCode: 'SPN', labels: ['SPAIN', 'ESPAÑA'] },
  ARG: { ceacCode: 'ARG', labels: ['ARGENTINA'] },
  CHL: { ceacCode: 'CHIL', labels: ['CHILE'] },
  PER: { ceacCode: 'PERU', labels: ['PERU', 'PERÚ'] },
  ECU: { ceacCode: 'ECUA', labels: ['ECUADOR'] },
  DOM: { ceacCode: 'DOMR', labels: ['DOMINICAN REPUBLIC', 'REPÚBLICA DOMINICANA'] },
  CRI: { ceacCode: 'CSTR', labels: ['COSTA RICA'] },
  PAN: { ceacCode: 'PAN', labels: ['PANAMA', 'PANAMÁ'] },
  GTM: { ceacCode: 'GUAT', labels: ['GUATEMALA'] },
  URY: { ceacCode: 'URU', labels: ['URUGUAY'] },
  VEN: { ceacCode: 'VENZ', labels: ['VENEZUELA'] },
  BOL: { ceacCode: 'BOL', labels: ['BOLIVIA'] },
  PRY: { ceacCode: 'PARA', labels: ['PARAGUAY'] },
  SLV: { ceacCode: 'ELSL', labels: ['EL SALVADOR'] },
  HND: { ceacCode: 'HOND', labels: ['HONDURAS'] },
  NIC: { ceacCode: 'NICA', labels: ['NICARAGUA'] },
  USA: { ceacCode: 'USA', labels: ['UNITED STATES OF AMERICA', 'ESTADOS UNIDOS'] },
  CAN: { ceacCode: 'CAN', labels: ['CANADA', 'CANADÁ'] },
};

const MARITAL_CEAC_ALIASES: Record<string, { ceacCode: string; altValues?: string[]; labels: string[] }> = {
  SOLTERO: {
    ceacCode: 'S',
    altValues: ['SINGLE', 'SGL', '1'],
    labels: ['SINGLE', 'SOLTERO', 'SOLTERA', 'SOLTERO/A', 'SOLTERO (SINGLE)', 'UNICO', 'UNICA', 'INDIVIDUAL'],
  },
  CASADO: {
    ceacCode: 'M',
    altValues: ['MARRIED', 'MRD'],
    labels: ['MARRIED', 'CASADO', 'CASADA', 'CASADO/A', 'CASADO (MARRIED)'],
  },
  UNION_LIBRE: {
    ceacCode: 'C',
    altValues: ['COMMON LAW MARRIAGE'],
    labels: ['COMMON LAW MARRIAGE', 'UNION LIBRE', 'UNION DE HECHO', 'MATRIMONIO DE DERECHO CONSUETUDINARIO'],
  },
  DIVORCIADO: {
    ceacCode: 'D',
    altValues: ['DIVORCED'],
    labels: ['DIVORCED', 'DIVORCIADO', 'DIVORCIADA', 'DIVORCIADO/A'],
  },
  VIUDO: {
    ceacCode: 'W',
    altValues: ['WIDOWED'],
    labels: ['WIDOWED', 'VIUDO', 'VIUDA', 'VIUDO/A'],
  },
  SEPARADO: {
    ceacCode: 'L',
    altValues: ['LEGALLY SEPARATED'],
    labels: ['LEGALLY SEPARATED', 'SEPARADO', 'SEPARADA', 'SEPARADO/A LEGALMENTE'],
  },
};

function isNotApplicableValue(val: string): boolean {
  return ['NO APLICA', 'N/A', 'NA', 'DOES NOT APPLY'].includes(val.trim().toUpperCase());
}

/**
 * Construye el paquete completo de la pantalla oficial CEAC «Personal Information 1»
 * (Apellidos, Nombres, Nombre nativo, Otros nombres, Telecode, Sexo, Estado civil,
 * Fecha de nacimiento, Ciudad, Estado/Provincia y País de nacimiento) más Número de pasaporte.
 */
export function buildCeacPersonal1TransferPayload(
  applicationCode: string,
  answers: AnswerMap
): CeacPhase1TransferPayload {
  const base = buildPhase1TransferPayload(applicationCode, answers);

  const rawNative = String(answers.fullNameNative ?? '').trim();
  const nativeIsNA = isNotApplicableValue(rawNative);

  const rawOtherNames = String(answers.otherNamesUsed ?? '').trim().toUpperCase();
  const otherNamesCeac = rawOtherNames === 'SI' ? 'Y' : rawOtherNames === 'NO' ? 'N' : '';

  const rawTelecode = String(answers.hasTelecode ?? '').trim().toUpperCase();
  const telecodeCeac = rawTelecode === 'SI' ? 'Y' : rawTelecode === 'NO' ? 'N' : '';

  const rawSex = String(answers.sex ?? '').trim().toUpperCase();
  const rawMarital = String(answers.maritalStatus ?? '').trim().toUpperCase();
  const maritalAlias = MARITAL_CEAC_ALIASES[rawMarital];
  const maritalCeac = maritalAlias?.ceacCode || rawMarital;

  const rawBirthCity = String(answers.birthCity ?? '').trim();
  const ceacBirthCity = toCeacAsciiUppercase(rawBirthCity);

  const rawBirthState = String(answers.birthState ?? '').trim();
  const birthStateIsNA = isNotApplicableValue(rawBirthState);
  const ceacBirthState = birthStateIsNA ? '' : toCeacAsciiUppercase(rawBirthState);

  const rawBirthCountry = String(answers.birthCountry ?? '').trim().toUpperCase();
  const countryAlias = COUNTRY_CEAC_ALIASES[rawBirthCountry];
  const birthCountryLabels: string[] = [];
  if (rawBirthCountry === 'MEX' && ceacBirthState) {
    birthCountryLabels.push(`MEXICO - ${ceacBirthState}`, `MÉXICO - ${ceacBirthState}`);
  }
  if (countryAlias?.labels) {
    birthCountryLabels.push(...countryAlias.labels);
  }

  // Campos de Personal Information 2
  const rawNationality = String(answers.nationality ?? '').trim().toUpperCase();
  const natlAlias = COUNTRY_CEAC_ALIASES[rawNationality];

  const rawOtherNatl = String(answers.otherNationality ?? '').trim().toUpperCase();
  const otherNatlCeac = rawOtherNatl === 'SI' ? 'Y' : rawOtherNatl === 'NO' ? 'N' : '';

  const rawPermRes = String(answers.otherPermanentResident ?? '').trim().toUpperCase();
  const permResCeac = rawPermRes === 'SI' ? 'Y' : rawPermRes === 'NO' ? 'N' : '';

  const rawNationalId = String(answers.nationalIdNumber ?? '').trim();
  const nationalIdIsNA = isNotApplicableValue(rawNationalId);

  const rawUsSsn = String(answers.usSsn ?? '').trim();
  const usSsnIsNA = !rawUsSsn || isNotApplicableValue(rawUsSsn);

  const rawUsTaxId = String(answers.usTaxId ?? '').trim();
  const usTaxIdIsNA = !rawUsTaxId || isNotApplicableValue(rawUsTaxId);

  // Campos de Travel Information (Información de viaje)
  const rawVisaClass = String(answers.visaClass ?? '').trim().toUpperCase();
  const visaPurposeMap: Record<
    string,
    { categoryCode: string; categoryLabels: string[]; specifyCode: string; specifyLabels: string[] }
  > = {
    'B1/B2': {
      categoryCode: 'B',
      categoryLabels: ['TEMP. BUSINESS OR PLEASURE VISITOR (B)', 'VISITANTE TEMPORAL DE NEGOCIOS O PLACER (B)'],
      specifyCode: 'B1-B2',
      specifyLabels: ['BUSINESS OR TOURISM (TEMPORARY VISITOR) (B1/B2)', 'NEGOCIOS O TURISMO (VISITANTE TEMPORAL) (B1/B2)'],
    },
    B2: {
      categoryCode: 'B',
      categoryLabels: ['TEMP. BUSINESS OR PLEASURE VISITOR (B)', 'VISITANTE TEMPORAL DE NEGOCIOS O PLACER (B)'],
      specifyCode: 'B2',
      specifyLabels: ['TOURISM/MEDICAL TREATMENT (B2)', 'TURISMO/TRATAMIENTO MEDICO (B2)'],
    },
    B1: {
      categoryCode: 'B',
      categoryLabels: ['TEMP. BUSINESS OR PLEASURE VISITOR (B)', 'VISITANTE TEMPORAL DE NEGOCIOS O PLACER (B)'],
      specifyCode: 'B1',
      specifyLabels: ['BUSINESS & CONFERENCE (B1)', 'NEGOCIOS O CONFERENCIA (B1)'],
    },
    F1: {
      categoryCode: 'F',
      categoryLabels: ['ACADEMIC OR LANGUAGE STUDENT (F)', 'ESTUDIANTE ACADEMICO O DE IDIOMAS (F)'],
      specifyCode: 'F1',
      specifyLabels: ['ACADEMIC OR LANGUAGE STUDENT (F1)'],
    },
  };
  const visaInfo = visaPurposeMap[rawVisaClass];

  const rawSpecificPlans = String(answers.hasSpecificPlans ?? '').trim().toUpperCase();
  const specificPlansCeac = rawSpecificPlans === 'SI' ? 'Y' : rawSpecificPlans === 'NO' ? 'N' : '';

  const arrivalParts = parseCeacDateParts(String(answers.arrivalDate ?? ''));
  const rawArrivalCity = toCeacAsciiUppercase(String(answers.arrivalCity ?? ''));
  const departureParts = parseCeacDateParts(String(answers.departureDate ?? ''));
  const rawDepartureCity = toCeacAsciiUppercase(String(answers.departureCity ?? ''));
  const rawTravelLocations = toCeacAsciiUppercase(String(answers.travelLocations ?? ''));
  const rawStayLength = String(answers.stayLengthValue ?? '').trim();
  const stayDigits = rawStayLength.match(/\d+/)?.[0] || rawStayLength;

  const rawUsStayStreet = toCeacAsciiUppercase(String(answers.usStayStreet ?? ''));
  const rawUsStayCity = toCeacAsciiUppercase(String(answers.usStayCity ?? ''));
  const rawUsStayState = String(answers.usStayState ?? '').trim().toUpperCase();
  const rawUsStayZip = String(answers.usStayZip ?? '').trim();

  const rawTripPayer = String(answers.tripPayer ?? '').trim().toUpperCase();
  const payerMap: Record<string, { code: string; labels: string[] }> = {
    YO_MISMO: { code: 'S', labels: ['SELF', 'YO MISMO', 'UNO MISMO', 'PROPIO', 'MISMO'] },
    OTRA_PERSONA: { code: 'O', labels: ['OTHER PERSON', 'OTRA PERSONA'] },
    EMPRESA_ACTUAL: { code: 'C', labels: ['PRESENT EMPLOYER', 'EMPLEADOR ACTUAL', 'EMPRESA ACTUAL'] },
    EMPRESA_EEUU: { code: 'U', labels: ['OTHER COMPANY/ORGANIZATION', 'OTRA EMPRESA/ORGANIZACION'] },
  };
  const payerInfo = payerMap[rawTripPayer];

  // Campos de Travel Companions (Compañeros de viaje) y Previous U.S. Travel (Viajes anteriores)
  const toYesNoCeac = (val: unknown) => {
    const s = String(val ?? '').trim().toUpperCase();
    return s === 'SI' ? 'Y' : s === 'NO' ? 'N' : '';
  };
  const travelWithOthersCeac = toYesNoCeac(answers.travelWithOthers);
  const prevUsTravelCeac = toYesNoCeac(answers.prevUsTravel);
  const prevUsVisitParts = parseCeacDateParts(String(answers.prevUsVisitDate ?? ''));
  const prevUsVisitStayDigits = String(answers.prevUsVisitStayDays ?? '').match(/\d+/)?.[0] || '';
  const prevUsDriverLicCeac = toYesNoCeac(answers.prevUsDriverLicense);
  const rawDriverLicNum = String(answers.prevUsDriverLicenseNumber ?? '').trim();
  const driverLicNumUnknown = ['NO LO SE', 'NO LO SÉ', 'DO NOT KNOW', 'UNKNOWN'].includes(
    rawDriverLicNum.toUpperCase()
  );
  const rawDriverLicState = String(answers.prevUsDriverLicenseState ?? '').trim().toUpperCase();

  const prevUsVisaCeac = toYesNoCeac(answers.prevUsVisaIssued);
  const prevUsVisaParts = parseCeacDateParts(String(answers.prevUsVisaIssueDate ?? ''));
  const rawPrevVisaNumber = String(answers.prevUsVisaNumber ?? '').trim();
  const prevVisaNumberUnknown = ['NO LO SE', 'NO LO SÉ', 'DO NOT KNOW', 'UNKNOWN'].includes(
    rawPrevVisaNumber.toUpperCase()
  );
  const prevVisaSameTypeCeac = toYesNoCeac(answers.prevVisaSameType);
  const prevVisaSameCountryCeac = toYesNoCeac(answers.prevVisaSameCountry);
  const prevVisaTenPrintCeac = toYesNoCeac(answers.prevVisaTenPrinted);
  const prevVisaLostCeac = toYesNoCeac(answers.prevVisaLostOrStolen);
  const prevVisaCancelledCeac = toYesNoCeac(answers.prevVisaCancelled);

  const prevVisaRefusedCeac = toYesNoCeac(answers.prevVisaRefused);
  const immigrantPetitionCeac = toYesNoCeac(answers.immigrantPetitionEver);

  // Campos de Address and Phone Information (Dirección y teléfono)
  const rawHomeStreet = toCeacAsciiUppercase(String(answers.homeStreet ?? ''));
  const rawHomeCity = toCeacAsciiUppercase(String(answers.homeCity ?? ''));
  const rawHomeState = String(answers.homeState ?? '').trim();
  const homeStateIsNA = !rawHomeState || isNotApplicableValue(rawHomeState);
  const rawHomePostal = String(answers.homePostalCode ?? '').trim();
  const homePostalIsNA = !rawHomePostal || isNotApplicableValue(rawHomePostal);
  const rawHomeCountry = String(answers.homeCountry ?? '').trim().toUpperCase();
  const homeCountryAlias = COUNTRY_CEAC_ALIASES[rawHomeCountry];
  const mailingSameCeac = toYesNoCeac(answers.mailingSameAsHome);
  const rawPrimaryPhone = String(answers.primaryPhone ?? '').replace(/[^0-9]/g, '');
  const rawSecondaryPhone = String(answers.secondaryPhone ?? '').replace(/[^0-9]/g, '');
  const otherPhonesCeac = toYesNoCeac(answers.otherPhones5Years);
  const rawEmailAddr = String(answers.emailAddress ?? '').trim();
  const otherEmailsCeac = toYesNoCeac(answers.otherEmails5Years);
  const rawSocialPlatform = String(answers.socialMediaPlatform ?? '').trim().toUpperCase();
  const socialPlatformMap: Record<string, { code: string; labels: string[] }> = {
    INSTAGRAM: { code: 'INST', labels: ['INSTAGRAM'] },
    FACEBOOK: { code: 'FCBK', labels: ['FACEBOOK'] },
    LINKEDIN: { code: 'LINK', labels: ['LINKEDIN'] },
    X_TWITTER: { code: 'TWIT', labels: ['TWITTER', 'X (TWITTER)'] },
    YOUTUBE: { code: 'YTUB', labels: ['YOUTUBE'] },
    NINGUNA: { code: 'NONE', labels: ['NONE', 'NINGUNA'] },
  };
  const socialInfo = socialPlatformMap[rawSocialPlatform];
  const rawSocialHandle = String(answers.socialMediaHandle ?? '').trim();
  const otherSocialCeac = toYesNoCeac(answers.otherSocialMedia);

  // Campos de Passport Information (Información sobre pasaportes)
  const rawPassportType = String(answers.passportType ?? '').trim().toUpperCase();
  const passportTypeMap: Record<string, { code: string; labels: string[] }> = {
    REGULAR: { code: 'R', labels: ['REGULAR', 'ORDINARIO'] },
    OFFICIAL: { code: 'O', labels: ['OFFICIAL', 'OFICIAL'] },
    DIPLOMATIC: { code: 'D', labels: ['DIPLOMATIC', 'DIPLOMATICO'] },
  };
  const passportTypeInfo = passportTypeMap[rawPassportType];
  const rawPassportBook = String(answers.passportBookNumber ?? '').trim();
  const passportBookIsNA = !rawPassportBook || isNotApplicableValue(rawPassportBook);
  const rawPassportCountry = String(answers.passportCountry ?? '').trim().toUpperCase();
  const passportCountryAlias = COUNTRY_CEAC_ALIASES[rawPassportCountry];
  const rawPassportIssueCity = toCeacAsciiUppercase(String(answers.passportIssueCity ?? ''));
  const passportIssueParts = parseCeacDateParts(String(answers.passportIssueDate ?? ''));
  const passportExpiryParts = parseCeacDateParts(String(answers.passportExpiryDate ?? ''));
  const lostPassportCeac = toYesNoCeac(answers.lostPassportEver);

  // Campos de U.S. Point of Contact (Información de contacto en EE. UU.)
  const rawUsContactName = toCeacAsciiUppercase(String(answers.usContactName ?? ''));
  const rawUsContactRel = String(answers.usContactRelation ?? '').trim().toUpperCase();
  const usContactRelMap: Record<string, { code: string; labels: string[] }> = {
    HOTEL_TURISMO: { code: 'O', labels: ['OTHER', 'OTRO'] },
    FAMILIAR: { code: 'R', labels: ['RELATIVE', 'FAMILIAR', 'PARIENTE'] },
    AMIGO: { code: 'F', labels: ['FRIEND', 'AMIGO'] },
    NEGOCIOS: { code: 'B', labels: ['BUSINESS ASSOCIATE', 'SOCIO COMERCIAL'] },
    ESCUELA: { code: 'H', labels: ['SCHOOL OFFICIAL', 'FUNCIONARIO ESCOLAR'] },
  };
  const usContactRelInfo = usContactRelMap[rawUsContactRel];
  const rawUsContactPhone = String(answers.usContactPhone ?? '').replace(/[^0-9]/g, '');

  // Campos de Family Information (Familia)
  const rawFatherSurname = String(answers.fatherSurname ?? '').trim();
  const fatherSurnameUnk = ['NO LO SE', 'NO LO SÉ', 'DO NOT KNOW'].includes(rawFatherSurname.toUpperCase());
  const rawFatherGiven = String(answers.fatherGivenName ?? '').trim();
  const fatherGivenUnk = ['NO LO SE', 'NO LO SÉ', 'DO NOT KNOW'].includes(rawFatherGiven.toUpperCase());
  const fatherInUsCeac = toYesNoCeac(answers.fatherInUs);

  const rawMotherSurname = String(answers.motherSurname ?? '').trim();
  const motherSurnameUnk = ['NO LO SE', 'NO LO SÉ', 'DO NOT KNOW'].includes(rawMotherSurname.toUpperCase());
  const rawMotherGiven = String(answers.motherGivenName ?? '').trim();
  const motherGivenUnk = ['NO LO SE', 'NO LO SÉ', 'DO NOT KNOW'].includes(rawMotherGiven.toUpperCase());
  const motherInUsCeac = toYesNoCeac(answers.motherInUs);
  const immediateRelCeac = toYesNoCeac(answers.immediateRelativesInUs);
  const otherRelCeac = toYesNoCeac(answers.otherRelativesInUs);

  // Campos de Work / Education / Training — Present (Trabajo y estudios)
  const rawOccupation = String(answers.primaryOccupation ?? '').trim().toUpperCase();
  const occupationMap: Record<string, { code: string; labels: string[] }> = {
    EMPLEADO_PRIVADO: { code: 'B', labels: ['BUSINESS', 'NEGOCIOS'] },
    INDEPENDIENTE: { code: 'B', labels: ['BUSINESS', 'NEGOCIOS'] },
    INGENIERIA_TECH: { code: 'CS', labels: ['COMPUTER SCIENCE', 'INFORMATICA', 'CIENCIAS DE LA COMPUTACION', 'ENGINEERING', 'INGENIERIA'] },
    SALUD_MEDICINA: { code: 'M', labels: ['MEDICAL/HEALTH', 'MEDICINA/SALUD', 'MEDICO/SALUD'] },
    EDUCACION: { code: 'ED', labels: ['EDUCATION', 'EDUCACION'] },
    ESTUDIANTE: { code: 'S', labels: ['STUDENT', 'ESTUDIANTE'] },
    HOGAR: { code: 'H', labels: ['HOMEMAKER', 'AMA DE CASA', 'HOGAR'] },
    JUBILADO: { code: 'RT', labels: ['RETIRED', 'JUBILADO'] },
    DESEMPLEADO: { code: 'N', labels: ['NOT EMPLOYED', 'NO EMPLEADO', 'DESEMPLEADO'] },
  };
  const occupationInfo = occupationMap[rawOccupation];
  const workStartParts = parseCeacDateParts(String(answers.workStartDate ?? ''));
  const rawMonthlyIncome = String(answers.monthlyIncomeLocal ?? '').trim();
  const monthlyIncomeIsNA = !rawMonthlyIncome || isNotApplicableValue(rawMonthlyIncome);
  const monthlyIncomeDigits = rawMonthlyIncome.replace(/[^0-9]/g, '');
  const prevEmployedCeac = toYesNoCeac(answers.previouslyEmployed);
  const prevEmplStartParts = parseCeacDateParts(String(answers.prevEmplStartDate ?? ''));
  const prevEmplEndParts = parseCeacDateParts(String(answers.prevEmplEndDate ?? ''));
  const otherEducCeac = toYesNoCeac(answers.attendedSecondaryOrHigher);
  const educStartParts = parseCeacDateParts(String(answers.educStartDate ?? ''));
  const educEndParts = parseCeacDateParts(String(answers.educEndDate ?? ''));
  const clanTribeCeac = toYesNoCeac(answers.belongsToClanOrTribe);
  const traveledFiveYrsCeac = toYesNoCeac(answers.traveledLastFiveYears);
  const visitedCountryAlias = COUNTRY_CEAC_ALIASES[String(answers.countryVisitedLastFiveYears ?? '').trim()];
  const organizationCeac = toYesNoCeac(answers.belongedToOrganization);
  const specializedSkillsCeac = toYesNoCeac(answers.hasSpecializedSkills);
  const militaryServiceCeac = toYesNoCeac(answers.servedInMilitary);
  const insurgentOrgCeac = toYesNoCeac(answers.servedInInsurgentOrg);
  // Seguridad y antecedentes: solo marca 'N' si el solicitante declaró explícitamente 'NO' en VisaFácil.
  // Si declaró 'SI' o dejó en blanco, se deja vacío ('') para que responda y explique directamente en CEAC.
  const secPart1Val = toYesNoCeac(answers.securityHealthFlag) === 'N' ? 'N' : '';
  const secPart2Val =
    toYesNoCeac(answers.securityArrestFlag) === 'N' &&
    toYesNoCeac(answers.securityViolationFlag) === 'N'
      ? 'N'
      : '';
  const secPart3to5Val = toYesNoCeac(answers.securityViolationFlag) === 'N' ? 'N' : '';
  const makeSecNoControl = (
    controlKey: CeacPhase1ControlSpec['controlKey'],
    rblSuffix: string,
    labelEs: string,
    officialQuestionEn: string,
    partLabel: 'Part 1' | 'Part 2' | 'Part 3' | 'Part 4' | 'Part 5',
    val: string,
    rawSource: unknown,
  ): CeacPhase1ControlSpec => ({
    controlKey,
    logicalGroup: 'SECURITY',
    labelEs,
    officialQuestionEn,
    officialSectionEn: `Security and Background: ${partLabel}`,
    ceacId: `ctl00_SiteContentPlaceHolder_FormView1_${rblSuffix}_1`,
    ceacIdSuffixes: [`${rblSuffix}_1`],
    ceacNameSubstring: rblSuffix,
    expectedTagName: 'RADIO',
    value: val,
    rawSourceValue: String(rawSource ?? ''),
  });
  const cleanCeacOrg = (v: unknown) =>
    toCeacAsciiUppercase(String(v ?? ''))
      .replace(/[^A-Z0-9\-'&\s]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 40);

  const [surnameCtrl, givenNamesCtrl, dobDayCtrl, dobMonthCtrl, dobYearCtrl, passportCtrl] =
    base.controls;

  const controls: CeacPhase1ControlSpec[] = [
    surnameCtrl,
    givenNamesCtrl,
    {
      controlKey: 'fullNameNative',
      logicalGroup: 'FULL_NAME',
      labelEs: 'Nombre completo en alfabeto nativo',
      officialQuestionEn: 'Full Name in Native Alphabet',
      officialSectionEn: 'Personal Information 1',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_FULL_NAME_NATIVE',
      ceacNameSubstring: 'tbxAPP_FULL_NAME_NATIVE',
      expectedTagName: 'INPUT',
      value: nativeIsNA ? '' : rawNative,
      naCheckboxId: 'ctl00_SiteContentPlaceHolder_FormView1_cbexAPP_FULL_NAME_NATIVE_NA',
      isNA: nativeIsNA,
      rawSourceValue: rawNative,
    },
    {
      controlKey: 'otherNamesUsed',
      logicalGroup: 'PERSONAL_1_EXTRA',
      labelEs: '¿Has utilizado otros nombres?',
      officialQuestionEn: 'Have you ever used other names?',
      officialSectionEn: 'Personal Information 1',
      ceacId:
        otherNamesCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblOtherNames_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblOtherNames_1',
      ceacNameSubstring: 'rblOtherNames',
      expectedTagName: 'RADIO',
      value: otherNamesCeac,
      rawSourceValue: rawOtherNames,
    },
    {
      controlKey: 'hasTelecode',
      logicalGroup: 'PERSONAL_1_EXTRA',
      labelEs: '¿Tienes código telegráfico (Telecode)?',
      officialQuestionEn: 'Do you have a telecode that represents your name?',
      officialSectionEn: 'Personal Information 1',
      ceacId:
        telecodeCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblTelecodeQuestion_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblTelecodeQuestion_1',
      ceacNameSubstring: 'rblTelecodeQuestion',
      expectedTagName: 'RADIO',
      value: telecodeCeac,
      rawSourceValue: rawTelecode,
    },
    {
      controlKey: 'sex',
      logicalGroup: 'PERSONAL_1_EXTRA',
      labelEs: 'Sexo (Sex)',
      officialQuestionEn: 'Sex',
      officialSectionEn: 'Personal Information 1',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlAPP_GENDER',
      ceacNameSubstring: 'ddlAPP_GENDER',
      expectedTagName: 'SELECT',
      value: rawSex,
      alternateSelectLabels: rawSex === 'F' ? ['FEMALE', 'FEMENINO'] : rawSex === 'M' ? ['MALE', 'MASCULINO'] : [],
      rawSourceValue: rawSex,
    },
    {
      controlKey: 'maritalStatus',
      logicalGroup: 'PERSONAL_1_EXTRA',
      labelEs: 'Estado civil (Marital Status)',
      officialQuestionEn: 'Marital Status',
      officialSectionEn: 'Personal Information 1',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlAPP_MARITAL_STATUS',
      alternateCeacIds: ['ctl00_SiteContentPlaceHolder_FormView1_ddlMARITAL_STATUS'],
      ceacNameSubstring: 'MARITAL_STATUS',
      expectedTagName: 'SELECT',
      value: maritalCeac,
      alternateSelectValue: maritalAlias?.altValues?.[0] || rawMarital,
      alternateSelectLabels: [...(maritalAlias?.labels || []), ...(maritalAlias?.altValues || [])],
      rawSourceValue: rawMarital,
    },
    dobDayCtrl,
    dobMonthCtrl,
    dobYearCtrl,
    {
      controlKey: 'birthCity',
      logicalGroup: 'BIRTH_PLACE',
      labelEs: 'Ciudad de nacimiento',
      officialQuestionEn: 'City of Birth',
      officialSectionEn: 'Personal Information 1',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_POB_CITY',
      ceacNameSubstring: 'tbxAPP_POB_CITY',
      expectedTagName: 'INPUT',
      value: ceacBirthCity,
      rawSourceValue: rawBirthCity,
    },
    {
      controlKey: 'birthState',
      logicalGroup: 'BIRTH_PLACE',
      labelEs: 'Estado/Provincia de nacimiento',
      officialQuestionEn: 'State/Province of Birth',
      officialSectionEn: 'Personal Information 1',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_POB_ST_PROVINCE',
      ceacNameSubstring: 'tbxAPP_POB_ST_PROVINCE',
      expectedTagName: 'INPUT',
      value: ceacBirthState,
      naCheckboxId: 'ctl00_SiteContentPlaceHolder_FormView1_cbexAPP_POB_ST_PROVINCE_NA',
      isNA: birthStateIsNA,
      rawSourceValue: rawBirthState,
    },
    {
      controlKey: 'birthCountry',
      logicalGroup: 'BIRTH_PLACE',
      labelEs: 'País/Región de nacimiento',
      officialQuestionEn: 'Country/Region of Birth',
      officialSectionEn: 'Personal Information 1',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlAPP_POB_CNTRY',
      ceacNameSubstring: 'ddlAPP_POB_CNTRY',
      expectedTagName: 'SELECT',
      value: countryAlias?.ceacCode || rawBirthCountry,
      alternateSelectValue: rawBirthCountry,
      alternateSelectLabels: birthCountryLabels,
      rawSourceValue: rawBirthCountry,
    },
    // --- Personal Information 2 ---
    {
      controlKey: 'nationality',
      logicalGroup: 'PERSONAL_2',
      labelEs: 'País/Región de origen (Nacionalidad)',
      officialQuestionEn: 'Country/Region of Origin (Nationality)',
      officialSectionEn: 'Personal Information 2',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlAPP_NATL',
      ceacNameSubstring: 'ddlAPP_NATL',
      expectedTagName: 'SELECT',
      value: natlAlias?.ceacCode || rawNationality,
      alternateSelectValue: rawNationality,
      alternateSelectLabels: natlAlias?.labels || [],
      rawSourceValue: rawNationality,
    },
    {
      controlKey: 'otherNationality',
      logicalGroup: 'PERSONAL_2',
      labelEs: '¿Posee o ha poseído otra nacionalidad?',
      officialQuestionEn: 'Do you hold or have you held any other nationality?',
      officialSectionEn: 'Personal Information 2',
      ceacId:
        otherNatlCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblAPP_OTH_NATL_IND_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblAPP_OTH_NATL_IND_1',
      ceacNameSubstring: 'rblAPP_OTH_NATL_IND',
      expectedTagName: 'RADIO',
      value: otherNatlCeac,
      rawSourceValue: rawOtherNatl,
    },
    {
      controlKey: 'otherPermanentResident',
      logicalGroup: 'PERSONAL_2',
      labelEs: '¿Es residente permanente de otro país?',
      officialQuestionEn: 'Are you a permanent resident of another country?',
      officialSectionEn: 'Personal Information 2',
      ceacId:
        permResCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblPermResOtherCntryInd_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblPermResOtherCntryInd_1',
      ceacNameSubstring: 'rblPermResOtherCntryInd',
      expectedTagName: 'RADIO',
      value: permResCeac,
      rawSourceValue: rawPermRes,
    },
    {
      controlKey: 'nationalIdNumber',
      logicalGroup: 'PERSONAL_2',
      labelEs: 'Número de Identificación Nacional',
      officialQuestionEn: 'National Identification Number',
      officialSectionEn: 'Personal Information 2',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_NATIONAL_ID',
      alternateCeacIds: ['ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_NATL_ID'],
      ceacNameSubstring: 'NAT',
      expectedTagName: 'INPUT',
      value: nationalIdIsNA ? '' : toCeacAsciiUppercase(rawNationalId),
      naCheckboxId: 'ctl00_SiteContentPlaceHolder_FormView1_cbexAPP_NATIONAL_ID_NA',
      isNA: nationalIdIsNA,
      rawSourceValue: rawNationalId,
    },
    {
      controlKey: 'usSsn',
      logicalGroup: 'PERSONAL_2',
      labelEs: 'Número de Seguro Social de EE. UU.',
      officialQuestionEn: 'U.S. Social Security Number',
      officialSectionEn: 'Personal Information 2',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_SSN1',
      ceacNameSubstring: 'APP_SSN',
      expectedTagName: 'INPUT',
      value: usSsnIsNA ? '' : rawUsSsn,
      naCheckboxId: 'ctl00_SiteContentPlaceHolder_FormView1_cbexAPP_SSN_NA',
      isNA: usSsnIsNA,
      rawSourceValue: rawUsSsn || 'NO APLICA',
    },
    {
      controlKey: 'usTaxId',
      logicalGroup: 'PERSONAL_2',
      labelEs: 'Número de identificación fiscal de EE. UU.',
      officialQuestionEn: 'U.S. Taxpayer ID Number',
      officialSectionEn: 'Personal Information 2',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_TAX_ID',
      ceacNameSubstring: 'APP_TAX_ID',
      expectedTagName: 'INPUT',
      value: usTaxIdIsNA ? '' : toCeacAsciiUppercase(rawUsTaxId),
      naCheckboxId: 'ctl00_SiteContentPlaceHolder_FormView1_cbexAPP_TAX_ID_NA',
      isNA: usTaxIdIsNA,
      rawSourceValue: rawUsTaxId || 'NO APLICA',
    },
    // --- Travel Information (Información de viaje) ---
    {
      controlKey: 'visaPurposeCategory',
      logicalGroup: 'TRAVEL',
      labelEs: 'Propósito del viaje a Estados Unidos',
      officialQuestionEn: 'Purpose of Trip to the U.S.',
      officialSectionEn: 'Travel Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dlPrincipalAppTravel_ctl00_ddlPurposeOfTrip',
      ceacNameSubstring: 'ddlPurposeOfTrip',
      expectedTagName: 'SELECT',
      value: visaInfo?.categoryCode || '',
      alternateSelectLabels: visaInfo?.categoryLabels || [],
      rawSourceValue: rawVisaClass,
    },
    {
      controlKey: 'visaPurposeSpecify',
      logicalGroup: 'TRAVEL',
      labelEs: 'Especificar clase de visa (Specify)',
      officialQuestionEn: 'Specify (Visa Class)',
      officialSectionEn: 'Travel Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dlPrincipalAppTravel_ctl00_ddlOtherPurpose',
      ceacNameSubstring: 'ddlOtherPurpose',
      expectedTagName: 'SELECT',
      value: visaInfo?.specifyCode || '',
      alternateSelectLabels: visaInfo?.specifyLabels || [],
      rawSourceValue: rawVisaClass,
    },
    {
      controlKey: 'hasSpecificPlans',
      logicalGroup: 'TRAVEL',
      labelEs: '¿Has hecho planes de viaje concretos?',
      officialQuestionEn: 'Have you made specific travel plans?',
      officialSectionEn: 'Travel Information',
      ceacId:
        specificPlansCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblSpecificTravel_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblSpecificTravel_1',
      ceacNameSubstring: 'rblSpecificTravel',
      expectedTagName: 'RADIO',
      value: specificPlansCeac,
      rawSourceValue: rawSpecificPlans,
    },
    {
      controlKey: 'arrivalDay',
      logicalGroup: 'TRAVEL',
      labelEs: 'Fecha prevista de llegada — Día',
      officialQuestionEn: 'Intended Date of Arrival (Day)',
      officialSectionEn: 'Travel Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlARRIVAL_US_DTEDay',
      alternateCeacIds: ['ctl00_SiteContentPlaceHolder_FormView1_ddlTRAVEL_DTEDay'],
      ceacNameSubstring: 'DTEDay',
      expectedTagName: 'SELECT',
      value: arrivalParts?.day || '',
      alternateSelectValue: arrivalParts?.dayUnpadded || '',
      rawSourceValue: String(answers.arrivalDate ?? ''),
    },
    {
      controlKey: 'arrivalMonth',
      logicalGroup: 'TRAVEL',
      labelEs: 'Fecha prevista de llegada — Mes',
      officialQuestionEn: 'Intended Date of Arrival (Month)',
      officialSectionEn: 'Travel Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlARRIVAL_US_DTEMonth',
      alternateCeacIds: ['ctl00_SiteContentPlaceHolder_FormView1_ddlTRAVEL_DTEMonth'],
      ceacNameSubstring: 'DTEMonth',
      expectedTagName: 'SELECT',
      value: arrivalParts?.monthUnpadded || '',
      alternateSelectValue: arrivalParts?.monthAbbr || '',
      alternateSelectLabels: arrivalParts
        ? [arrivalParts.monthAbbr, arrivalParts.monthNumeric, arrivalParts.monthUnpadded]
        : [],
      rawSourceValue: String(answers.arrivalDate ?? ''),
    },
    {
      controlKey: 'arrivalYear',
      logicalGroup: 'TRAVEL',
      labelEs: 'Fecha prevista de llegada — Año',
      officialQuestionEn: 'Intended Date of Arrival (Year)',
      officialSectionEn: 'Travel Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxARRIVAL_US_DTEYear',
      alternateCeacIds: ['ctl00_SiteContentPlaceHolder_FormView1_tbxTRAVEL_DTEYear'],
      ceacNameSubstring: 'DTEYear',
      expectedTagName: 'INPUT',
      value: arrivalParts?.year || '',
      rawSourceValue: String(answers.arrivalDate ?? ''),
    },
    {
      controlKey: 'arrivalCity',
      logicalGroup: 'TRAVEL',
      labelEs: 'Ciudad de llegada a EE. UU.',
      officialQuestionEn: 'Arrival City',
      officialSectionEn: 'Travel Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxArriveCity',
      alternateCeacIds: [
        'ctl00_SiteContentPlaceHolder_FormView1_tbxARRIVAL_CITY',
        'ctl00_SiteContentPlaceHolder_FormView1_tbxARRIVE_CITY',
        'ctl00_SiteContentPlaceHolder_FormView1_tbxARRIVE_US_CITY',
        'ctl00_SiteContentPlaceHolder_FormView1_tbxARRIVAL_US_CITY',
      ],
      ceacIdSuffixes: [
        'tbxArriveCity',
        'tbxARRIVAL_CITY',
        'tbxARRIVE_CITY',
        'tbxARRIVE_US_CITY',
        'tbxARRIVAL_US_CITY',
        'tbxArrivalCity',
      ],
      ceacNameSubstring: 'CITY',
      expectedTagName: 'INPUT',
      value: rawArrivalCity,
      rawSourceValue: String(answers.arrivalCity ?? ''),
    },
    {
      controlKey: 'departureDay',
      logicalGroup: 'TRAVEL',
      labelEs: 'Fecha de salida de EE. UU. — Día',
      officialQuestionEn: 'Date of Departure from U.S. (Day)',
      officialSectionEn: 'Travel Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlDEPARTURE_US_DTEDay',
      alternateCeacIds: ['ctl00_SiteContentPlaceHolder_FormView1_ddlDEPART_US_DTEDay'],
      ceacIdSuffixes: ['ddlDEPARTURE_US_DTEDay', 'ddlDEPART_US_DTEDay'],
      ceacNameSubstring: 'DTEDay',
      expectedTagName: 'SELECT',
      value: departureParts?.day || '',
      alternateSelectValue: departureParts?.dayUnpadded || '',
      rawSourceValue: String(answers.departureDate ?? ''),
    },
    {
      controlKey: 'departureMonth',
      logicalGroup: 'TRAVEL',
      labelEs: 'Fecha de salida de EE. UU. — Mes',
      officialQuestionEn: 'Date of Departure from U.S. (Month)',
      officialSectionEn: 'Travel Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlDEPARTURE_US_DTEMonth',
      alternateCeacIds: ['ctl00_SiteContentPlaceHolder_FormView1_ddlDEPART_US_DTEMonth'],
      ceacIdSuffixes: ['ddlDEPARTURE_US_DTEMonth', 'ddlDEPART_US_DTEMonth'],
      ceacNameSubstring: 'DTEMonth',
      expectedTagName: 'SELECT',
      value: departureParts?.monthUnpadded || '',
      alternateSelectValue: departureParts?.monthAbbr || '',
      alternateSelectLabels: departureParts
        ? [departureParts.monthAbbr, departureParts.monthNumeric, departureParts.monthUnpadded]
        : [],
      rawSourceValue: String(answers.departureDate ?? ''),
    },
    {
      controlKey: 'departureYear',
      logicalGroup: 'TRAVEL',
      labelEs: 'Fecha de salida de EE. UU. — Año',
      officialQuestionEn: 'Date of Departure from U.S. (Year)',
      officialSectionEn: 'Travel Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxDEPARTURE_US_DTEYear',
      alternateCeacIds: ['ctl00_SiteContentPlaceHolder_FormView1_tbxDEPART_US_DTEYear'],
      ceacIdSuffixes: ['tbxDEPARTURE_US_DTEYear', 'tbxDEPART_US_DTEYear'],
      ceacNameSubstring: 'DTEYear',
      expectedTagName: 'INPUT',
      value: departureParts?.year || '',
      rawSourceValue: String(answers.departureDate ?? ''),
    },
    {
      controlKey: 'departureCity',
      logicalGroup: 'TRAVEL',
      labelEs: 'Ciudad de salida de EE. UU.',
      officialQuestionEn: 'Departure City',
      officialSectionEn: 'Travel Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxDepartCity',
      alternateCeacIds: [
        'ctl00_SiteContentPlaceHolder_FormView1_tbxDEPARTURE_CITY',
        'ctl00_SiteContentPlaceHolder_FormView1_tbxDEPART_CITY',
        'ctl00_SiteContentPlaceHolder_FormView1_tbxDEPART_US_CITY',
        'ctl00_SiteContentPlaceHolder_FormView1_tbxDEPARTURE_US_CITY',
      ],
      ceacIdSuffixes: [
        'tbxDepartCity',
        'tbxDEPARTURE_CITY',
        'tbxDEPART_CITY',
        'tbxDEPART_US_CITY',
        'tbxDEPARTURE_US_CITY',
        'tbxDepartureCity',
      ],
      ceacNameSubstring: 'CITY',
      expectedTagName: 'INPUT',
      value: rawDepartureCity,
      rawSourceValue: String(answers.departureCity ?? ''),
    },
    {
      controlKey: 'travelLocations',
      logicalGroup: 'TRAVEL',
      labelEs: 'Ubicación que planea visitar en EE. UU.',
      officialQuestionEn: 'Specific Locations You Plan to Visit',
      officialSectionEn: 'Travel Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlTravelLoc_ctl00_tbxSPECTRAVEL_LOCATION',
      ceacIdSuffixes: ['tbxSPECTRAVEL_LOCATION'],
      ceacNameSubstring: 'SPECTRAVEL_LOCATION',
      expectedTagName: 'INPUT',
      value: rawTravelLocations,
      rawSourceValue: String(answers.travelLocations ?? ''),
    },
    {
      controlKey: 'stayLengthValue',
      logicalGroup: 'TRAVEL',
      labelEs: 'Duración prevista de la estancia',
      officialQuestionEn: 'Intended Length of Stay in U.S.',
      officialSectionEn: 'Travel Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxTRAVEL_LOS',
      ceacNameSubstring: 'tbxTRAVEL_LOS',
      expectedTagName: 'INPUT',
      value: stayDigits,
      rawSourceValue: rawStayLength,
    },
    {
      controlKey: 'usStayStreet',
      logicalGroup: 'TRAVEL',
      labelEs: 'Dirección de estancia en EE. UU. (Calle)',
      officialQuestionEn: 'Address Where You Will Stay in the U.S. (Street)',
      officialSectionEn: 'Travel Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxStreetAddress1',
      ceacNameSubstring: 'tbxStreetAddress1',
      expectedTagName: 'INPUT',
      value: rawUsStayStreet,
      rawSourceValue: String(answers.usStayStreet ?? ''),
    },
    {
      controlKey: 'usStayCity',
      logicalGroup: 'TRAVEL',
      labelEs: 'Ciudad de estancia en EE. UU.',
      officialQuestionEn: 'City (U.S. Stay)',
      officialSectionEn: 'Travel Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxCity',
      ceacNameSubstring: 'tbxCity',
      expectedTagName: 'INPUT',
      value: rawUsStayCity,
      rawSourceValue: String(answers.usStayCity ?? ''),
    },
    {
      controlKey: 'usStayState',
      logicalGroup: 'TRAVEL',
      labelEs: 'Estado de estancia en EE. UU.',
      officialQuestionEn: 'State (U.S. Stay)',
      officialSectionEn: 'Travel Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlTravelState',
      ceacNameSubstring: 'ddlTravelState',
      expectedTagName: 'SELECT',
      value: rawUsStayState,
      rawSourceValue: rawUsStayState,
    },
    {
      controlKey: 'usStayZip',
      logicalGroup: 'TRAVEL',
      labelEs: 'Código postal (ZIP) en EE. UU.',
      officialQuestionEn: 'ZIP Code (U.S. Stay)',
      officialSectionEn: 'Travel Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxZIPCode',
      alternateCeacIds: [
        'ctl00_SiteContentPlaceHolder_FormView1_tbxZipCode',
        'ctl00_SiteContentPlaceHolder_FormView1_tbxTravelZIPCode',
        'ctl00_SiteContentPlaceHolder_FormView1_tbxStreetZIPCode',
      ],
      ceacIdSuffixes: ['tbxZIPCode', 'tbxZipCode', 'tbxZIPCode1', 'tbxTravelZIPCode', 'tbxStreetZIPCode', 'tbxZIP'],
      ceacNameSubstring: 'ZIP',
      expectedTagName: 'INPUT',
      value: rawUsStayZip,
      rawSourceValue: rawUsStayZip,
    },
    {
      controlKey: 'tripPayer',
      logicalGroup: 'TRAVEL',
      labelEs: 'Persona/Entidad que paga su viaje',
      officialQuestionEn: 'Person/Entity Paying for Your Trip',
      officialSectionEn: 'Travel Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlWhoIsPaying',
      ceacNameSubstring: 'ddlWhoIsPaying',
      expectedTagName: 'SELECT',
      value: payerInfo?.code || '',
      alternateSelectLabels: payerInfo?.labels || [],
      rawSourceValue: rawTripPayer,
    },
    // --- Travel Companions (Compañeros de viaje) ---
    {
      controlKey: 'travelWithOthers',
      logicalGroup: 'TRAVEL_COMPANIONS',
      labelEs: '¿Viajas con otras personas?',
      officialQuestionEn: 'Are there other persons traveling with you?',
      officialSectionEn: 'Travel Companions',
      ceacId:
        travelWithOthersCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblOtherPersonsTravelingWithYou_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblOtherPersonsTravelingWithYou_1',
      ceacNameSubstring: 'rblOtherPersonsTravelingWithYou',
      expectedTagName: 'RADIO',
      value: travelWithOthersCeac,
      rawSourceValue: String(answers.travelWithOthers ?? ''),
    },
    // --- Previous U.S. Travel (Viajes anteriores a EE. UU.) ---
    {
      controlKey: 'prevUsTravel',
      logicalGroup: 'PREVIOUS_US_TRAVEL',
      labelEs: '¿Has estado alguna vez en los Estados Unidos?',
      officialQuestionEn: 'Have you ever been in the U.S.?',
      officialSectionEn: 'Previous U.S. Travel',
      ceacId:
        prevUsTravelCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblPREV_US_TRAVEL_IND_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblPREV_US_TRAVEL_IND_1',
      ceacNameSubstring: 'rblPREV_US_TRAVEL_IND',
      expectedTagName: 'RADIO',
      value: prevUsTravelCeac,
      rawSourceValue: String(answers.prevUsTravel ?? ''),
    },
    {
      controlKey: 'prevUsVisitDay',
      logicalGroup: 'PREVIOUS_US_TRAVEL',
      labelEs: 'Última visita a EE. UU. — Día',
      officialQuestionEn: 'Date Arrived (Day)',
      officialSectionEn: 'Previous U.S. Travel',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPREV_US_VISIT_ctl00_ddlPREV_US_VISIT_DTEDay',
      ceacIdSuffixes: ['ddlPREV_US_VISIT_DTEDay'],
      ceacNameSubstring: 'PREV_US_VISIT_DTEDay',
      expectedTagName: 'SELECT',
      value: prevUsVisitParts?.day || '',
      alternateSelectValue: prevUsVisitParts?.dayUnpadded || '',
      rawSourceValue: String(answers.prevUsVisitDate ?? ''),
    },
    {
      controlKey: 'prevUsVisitMonth',
      logicalGroup: 'PREVIOUS_US_TRAVEL',
      labelEs: 'Última visita a EE. UU. — Mes',
      officialQuestionEn: 'Date Arrived (Month)',
      officialSectionEn: 'Previous U.S. Travel',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPREV_US_VISIT_ctl00_ddlPREV_US_VISIT_DTEMonth',
      ceacIdSuffixes: ['ddlPREV_US_VISIT_DTEMonth'],
      ceacNameSubstring: 'PREV_US_VISIT_DTEMonth',
      expectedTagName: 'SELECT',
      value: prevUsVisitParts?.monthUnpadded || '',
      alternateSelectValue: prevUsVisitParts?.monthAbbr || '',
      alternateSelectLabels: prevUsVisitParts
        ? [prevUsVisitParts.monthAbbr, prevUsVisitParts.monthNumeric, prevUsVisitParts.monthUnpadded]
        : [],
      rawSourceValue: String(answers.prevUsVisitDate ?? ''),
    },
    {
      controlKey: 'prevUsVisitYear',
      logicalGroup: 'PREVIOUS_US_TRAVEL',
      labelEs: 'Última visita a EE. UU. — Año',
      officialQuestionEn: 'Date Arrived (Year)',
      officialSectionEn: 'Previous U.S. Travel',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPREV_US_VISIT_ctl00_tbxPREV_US_VISIT_DTEYear',
      ceacIdSuffixes: ['tbxPREV_US_VISIT_DTEYear'],
      ceacNameSubstring: 'PREV_US_VISIT_DTEYear',
      expectedTagName: 'INPUT',
      value: prevUsVisitParts?.year || '',
      rawSourceValue: String(answers.prevUsVisitDate ?? ''),
    },
    {
      controlKey: 'prevUsVisitStayDays',
      logicalGroup: 'PREVIOUS_US_TRAVEL',
      labelEs: 'Duración de estancia anterior (cantidad)',
      officialQuestionEn: 'Length of Stay',
      officialSectionEn: 'Previous U.S. Travel',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPREV_US_VISIT_ctl00_tbxPREV_US_VISIT_LOS',
      ceacIdSuffixes: ['tbxPREV_US_VISIT_LOS'],
      ceacNameSubstring: 'PREV_US_VISIT_LOS',
      expectedTagName: 'INPUT',
      value: prevUsVisitStayDigits,
      rawSourceValue: String(answers.prevUsVisitStayDays ?? ''),
    },
    {
      controlKey: 'prevUsVisitStayUnit',
      logicalGroup: 'PREVIOUS_US_TRAVEL',
      labelEs: 'Duración de estancia anterior (unidad: Días)',
      officialQuestionEn: 'Length of Stay Unit',
      officialSectionEn: 'Previous U.S. Travel',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPREV_US_VISIT_ctl00_ddlPREV_US_VISIT_LOS_CD',
      ceacIdSuffixes: ['ddlPREV_US_VISIT_LOS_CD'],
      ceacNameSubstring: 'PREV_US_VISIT_LOS_CD',
      expectedTagName: 'SELECT',
      value: prevUsVisitStayDigits ? 'D' : '',
      alternateSelectLabels: ['DAY(S)', 'DIAS', 'DIA(S)'],
      rawSourceValue: prevUsVisitStayDigits ? 'D' : '',
    },
    {
      controlKey: 'prevUsDriverLicense',
      logicalGroup: 'PREVIOUS_US_TRAVEL',
      labelEs: '¿Tienes o has tenido licencia de conducir de EE. UU.?',
      officialQuestionEn: 'Do you or have you ever held a U.S. Driver’s License?',
      officialSectionEn: 'Previous U.S. Travel',
      ceacId:
        prevUsDriverLicCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblPREV_US_DRIVER_LIC_IND_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblPREV_US_DRIVER_LIC_IND_1',
      ceacNameSubstring: 'PREV_US_DRIVER_LIC_IND',
      expectedTagName: 'RADIO',
      value: prevUsDriverLicCeac,
      rawSourceValue: String(answers.prevUsDriverLicense ?? ''),
    },
    {
      controlKey: 'prevUsDriverLicenseNumber',
      logicalGroup: 'PREVIOUS_US_TRAVEL',
      labelEs: 'Número de licencia de conducir de EE. UU.',
      officialQuestionEn: "Driver's License Number",
      officialSectionEn: 'Previous U.S. Travel',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlUS_DRIVER_LICENSE_ctl00_tbxUS_DRIVER_LICENSE',
      ceacIdSuffixes: ['tbxUS_DRIVER_LICENSE'],
      ceacNameSubstring: 'US_DRIVER_LICENSE',
      expectedTagName: 'INPUT',
      value: driverLicNumUnknown ? '' : sanitizeCeacPassportNumber(rawDriverLicNum),
      naCheckboxId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlUS_DRIVER_LICENSE_ctl00_cbxUS_DRIVER_LICENSE_NA',
      isNA: driverLicNumUnknown,
      rawSourceValue: rawDriverLicNum,
    },
    {
      controlKey: 'prevUsDriverLicenseState',
      logicalGroup: 'PREVIOUS_US_TRAVEL',
      labelEs: 'Estado de la licencia de conducir de EE. UU.',
      officialQuestionEn: "State of Driver's License",
      officialSectionEn: 'Previous U.S. Travel',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlUS_DRIVER_LICENSE_ctl00_ddlUS_DRIVER_LICENSE_STATE',
      ceacIdSuffixes: ['ddlUS_DRIVER_LICENSE_STATE'],
      ceacNameSubstring: 'US_DRIVER_LICENSE_STATE',
      expectedTagName: 'SELECT',
      value: rawDriverLicState,
      rawSourceValue: rawDriverLicState,
    },
    {
      controlKey: 'prevUsVisaIssued',
      logicalGroup: 'PREVIOUS_US_TRAVEL',
      labelEs: '¿Te han emitido alguna vez una visa de EE. UU.?',
      officialQuestionEn: 'Have you ever been issued a U.S. Visa?',
      officialSectionEn: 'Previous U.S. Travel',
      ceacId:
        prevUsVisaCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblPREV_VISA_IND_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblPREV_VISA_IND_1',
      ceacNameSubstring: 'rblPREV_VISA_IND',
      expectedTagName: 'RADIO',
      value: prevUsVisaCeac,
      rawSourceValue: String(answers.prevUsVisaIssued ?? ''),
    },
    {
      controlKey: 'prevUsVisaDay',
      logicalGroup: 'PREVIOUS_US_TRAVEL',
      labelEs: 'Fecha de emisión del último visado — Día',
      officialQuestionEn: 'Date Last Visa Was Issued (Day)',
      officialSectionEn: 'Previous U.S. Travel',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlPREV_VISA_ISSUED_DTEDay',
      ceacIdSuffixes: ['ddlPREV_VISA_ISSUED_DTEDay'],
      ceacNameSubstring: 'PREV_VISA_ISSUED_DTEDay',
      expectedTagName: 'SELECT',
      value: prevUsVisaParts?.day || '',
      alternateSelectValue: prevUsVisaParts?.dayUnpadded || '',
      rawSourceValue: String(answers.prevUsVisaIssueDate ?? ''),
    },
    {
      controlKey: 'prevUsVisaMonth',
      logicalGroup: 'PREVIOUS_US_TRAVEL',
      labelEs: 'Fecha de emisión del último visado — Mes',
      officialQuestionEn: 'Date Last Visa Was Issued (Month)',
      officialSectionEn: 'Previous U.S. Travel',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlPREV_VISA_ISSUED_DTEMonth',
      ceacIdSuffixes: ['ddlPREV_VISA_ISSUED_DTEMonth'],
      ceacNameSubstring: 'PREV_VISA_ISSUED_DTEMonth',
      expectedTagName: 'SELECT',
      value: prevUsVisaParts?.monthUnpadded || '',
      alternateSelectValue: prevUsVisaParts?.monthAbbr || '',
      alternateSelectLabels: prevUsVisaParts
        ? [prevUsVisaParts.monthAbbr, prevUsVisaParts.monthNumeric, prevUsVisaParts.monthUnpadded]
        : [],
      rawSourceValue: String(answers.prevUsVisaIssueDate ?? ''),
    },
    {
      controlKey: 'prevUsVisaYear',
      logicalGroup: 'PREVIOUS_US_TRAVEL',
      labelEs: 'Fecha de emisión del último visado — Año',
      officialQuestionEn: 'Date Last Visa Was Issued (Year)',
      officialSectionEn: 'Previous U.S. Travel',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxPREV_VISA_ISSUED_DTEYear',
      ceacIdSuffixes: ['tbxPREV_VISA_ISSUED_DTEYear'],
      ceacNameSubstring: 'PREV_VISA_ISSUED_DTEYear',
      expectedTagName: 'INPUT',
      value: prevUsVisaParts?.year || '',
      rawSourceValue: String(answers.prevUsVisaIssueDate ?? ''),
    },
    {
      controlKey: 'prevUsVisaNumber',
      logicalGroup: 'PREVIOUS_US_TRAVEL',
      labelEs: 'Número de visa anterior',
      officialQuestionEn: 'Visa Number',
      officialSectionEn: 'Previous U.S. Travel',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxPREV_VISA_FOIL_NUMBER',
      ceacIdSuffixes: ['tbxPREV_VISA_FOIL_NUMBER'],
      ceacNameSubstring: 'PREV_VISA_FOIL_NUMBER',
      expectedTagName: 'INPUT',
      value: prevVisaNumberUnknown ? '' : sanitizeCeacPassportNumber(rawPrevVisaNumber),
      naCheckboxId: 'ctl00_SiteContentPlaceHolder_FormView1_cbxPREV_VISA_FOIL_NUMBER_NA',
      isNA: prevVisaNumberUnknown,
      rawSourceValue: rawPrevVisaNumber,
    },
    {
      controlKey: 'prevVisaSameType',
      logicalGroup: 'PREVIOUS_US_TRAVEL',
      labelEs: '¿Estás solicitando el mismo tipo de visa?',
      officialQuestionEn: 'Are you applying for the same type of visa?',
      officialSectionEn: 'Previous U.S. Travel',
      ceacId:
        prevVisaSameTypeCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblPREV_VISA_SAME_TYPE_IND_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblPREV_VISA_SAME_TYPE_IND_1',
      ceacNameSubstring: 'PREV_VISA_SAME_TYPE_IND',
      expectedTagName: 'RADIO',
      value: prevVisaSameTypeCeac,
      rawSourceValue: String(answers.prevVisaSameType ?? ''),
    },
    {
      controlKey: 'prevVisaSameCountry',
      logicalGroup: 'PREVIOUS_US_TRAVEL',
      labelEs: '¿Solicitas en el mismo país donde se emitió la visa anterior?',
      officialQuestionEn: 'Are you applying in the same country where the visa was issued?',
      officialSectionEn: 'Previous U.S. Travel',
      ceacId:
        prevVisaSameCountryCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblPREV_VISA_SAME_CNTRY_IND_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblPREV_VISA_SAME_CNTRY_IND_1',
      ceacNameSubstring: 'PREV_VISA_SAME_CNTRY_IND',
      expectedTagName: 'RADIO',
      value: prevVisaSameCountryCeac,
      rawSourceValue: String(answers.prevVisaSameCountry ?? ''),
    },
    {
      controlKey: 'prevVisaTenPrinted',
      logicalGroup: 'PREVIOUS_US_TRAVEL',
      labelEs: '¿Te tomaron las diez huellas dactilares?',
      officialQuestionEn: 'Have you been ten-printed?',
      officialSectionEn: 'Previous U.S. Travel',
      ceacId:
        prevVisaTenPrintCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblPREV_VISA_TEN_PRINT_IND_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblPREV_VISA_TEN_PRINT_IND_1',
      ceacNameSubstring: 'PREV_VISA_TEN_PRINT_IND',
      expectedTagName: 'RADIO',
      value: prevVisaTenPrintCeac,
      rawSourceValue: String(answers.prevVisaTenPrinted ?? ''),
    },
    {
      controlKey: 'prevVisaLostOrStolen',
      logicalGroup: 'PREVIOUS_US_TRAVEL',
      labelEs: '¿Alguna vez se perdió o robaron tu visa?',
      officialQuestionEn: 'Has your U.S. Visa ever been lost or stolen?',
      officialSectionEn: 'Previous U.S. Travel',
      ceacId:
        prevVisaLostCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblPREV_VISA_LOST_IND_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblPREV_VISA_LOST_IND_1',
      ceacNameSubstring: 'PREV_VISA_LOST_IND',
      expectedTagName: 'RADIO',
      value: prevVisaLostCeac,
      rawSourceValue: String(answers.prevVisaLostOrStolen ?? ''),
    },
    {
      controlKey: 'prevVisaCancelled',
      logicalGroup: 'PREVIOUS_US_TRAVEL',
      labelEs: '¿Alguna vez cancelaron o revocaron tu visa?',
      officialQuestionEn: 'Has your U.S. Visa ever been cancelled or revoked?',
      officialSectionEn: 'Previous U.S. Travel',
      ceacId:
        prevVisaCancelledCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblPREV_VISA_CANCELLED_IND_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblPREV_VISA_CANCELLED_IND_1',
      ceacNameSubstring: 'PREV_VISA_CANCELLED_IND',
      expectedTagName: 'RADIO',
      value: prevVisaCancelledCeac,
      rawSourceValue: String(answers.prevVisaCancelled ?? ''),
    },
    {
      controlKey: 'prevVisaRefused',
      logicalGroup: 'PREVIOUS_US_TRAVEL',
      labelEs: '¿Alguna vez te han negado una visa o admisión a EE. UU.?',
      officialQuestionEn: 'Have you ever been refused a U.S. Visa or admission?',
      officialSectionEn: 'Previous U.S. Travel',
      ceacId:
        prevVisaRefusedCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblPREV_VISA_REFUSED_IND_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblPREV_VISA_REFUSED_IND_1',
      ceacNameSubstring: 'rblPREV_VISA_REFUSED_IND',
      expectedTagName: 'RADIO',
      value: prevVisaRefusedCeac,
      rawSourceValue: String(answers.prevVisaRefused ?? ''),
    },
    {
      controlKey: 'immigrantPetitionEver',
      logicalGroup: 'PREVIOUS_US_TRAVEL',
      labelEs: '¿Alguien ha presentado una petición de inmigrante en tu nombre?',
      officialQuestionEn: 'Has anyone ever filed an immigrant petition on your behalf?',
      officialSectionEn: 'Previous U.S. Travel',
      ceacId:
        immigrantPetitionCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblIV_PETITION_IND_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblIV_PETITION_IND_1',
      ceacNameSubstring: 'rblIV_PETITION_IND',
      expectedTagName: 'RADIO',
      value: immigrantPetitionCeac,
      rawSourceValue: String(answers.immigrantPetitionEver ?? ''),
    },
    // --- Address and Phone Information (Dirección y teléfono) ---
    {
      controlKey: 'homeStreet',
      logicalGroup: 'ADDRESS_PHONE',
      labelEs: 'Dirección particular (Línea 1)',
      officialQuestionEn: 'Home Address (Street Address Line 1)',
      officialSectionEn: 'Address and Phone Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_ADDR_LN1',
      ceacNameSubstring: 'APP_ADDR_LN1',
      expectedTagName: 'INPUT',
      value: rawHomeStreet.slice(0, 40),
      rawSourceValue: String(answers.homeStreet ?? ''),
    },
    {
      controlKey: 'homeCity',
      logicalGroup: 'ADDRESS_PHONE',
      labelEs: 'Ciudad de residencia',
      officialQuestionEn: 'City',
      officialSectionEn: 'Address and Phone Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_ADDR_CITY',
      ceacNameSubstring: 'APP_ADDR_CITY',
      expectedTagName: 'INPUT',
      value: rawHomeCity,
      rawSourceValue: String(answers.homeCity ?? ''),
    },
    {
      controlKey: 'homeState',
      logicalGroup: 'ADDRESS_PHONE',
      labelEs: 'Estado/Provincia de residencia',
      officialQuestionEn: 'State/Province',
      officialSectionEn: 'Address and Phone Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_ADDR_STATE',
      ceacNameSubstring: 'APP_ADDR_STATE',
      expectedTagName: 'INPUT',
      value: homeStateIsNA ? '' : toCeacAsciiUppercase(rawHomeState),
      naCheckboxId: 'ctl00_SiteContentPlaceHolder_FormView1_cbexAPP_ADDR_STATE_NA',
      isNA: homeStateIsNA,
      rawSourceValue: rawHomeState,
    },
    {
      controlKey: 'homePostalCode',
      logicalGroup: 'ADDRESS_PHONE',
      labelEs: 'Zona postal / Código postal',
      officialQuestionEn: 'Postal Zone/ZIP Code',
      officialSectionEn: 'Address and Phone Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_ADDR_POSTAL_CD',
      ceacNameSubstring: 'APP_ADDR_POSTAL_CD',
      expectedTagName: 'INPUT',
      value: homePostalIsNA ? '' : toCeacAsciiUppercase(rawHomePostal),
      naCheckboxId: 'ctl00_SiteContentPlaceHolder_FormView1_cbexAPP_ADDR_POSTAL_CD_NA',
      isNA: homePostalIsNA,
      rawSourceValue: rawHomePostal,
    },
    {
      controlKey: 'homeCountry',
      logicalGroup: 'ADDRESS_PHONE',
      labelEs: 'País/Región de residencia',
      officialQuestionEn: 'Country/Region',
      officialSectionEn: 'Address and Phone Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlCountry',
      alternateCeacIds: ['ctl00_SiteContentPlaceHolder_FormView1_ddlAPP_ADDR_CNTRY'],
      ceacIdSuffixes: ['ddlCountry', 'ddlAPP_ADDR_CNTRY'],
      ceacNameSubstring: 'C',
      expectedTagName: 'SELECT',
      value: homeCountryAlias?.ceacCode || rawHomeCountry,
      alternateSelectValue: rawHomeCountry,
      alternateSelectLabels: homeCountryAlias?.labels || [],
      rawSourceValue: rawHomeCountry,
    },
    {
      controlKey: 'mailingSameAsHome',
      logicalGroup: 'ADDRESS_PHONE',
      labelEs: '¿Dirección postal igual que domicilio particular?',
      officialQuestionEn: 'Is your Mailing Address the same as your Home Address?',
      officialSectionEn: 'Address and Phone Information',
      ceacId:
        mailingSameCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblMailingAddrSame_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblMailingAddrSame_1',
      ceacNameSubstring: 'MailingAddrSame',
      expectedTagName: 'RADIO',
      value: mailingSameCeac,
      rawSourceValue: String(answers.mailingSameAsHome ?? ''),
    },
    {
      controlKey: 'primaryPhone',
      logicalGroup: 'ADDRESS_PHONE',
      labelEs: 'Número de teléfono principal',
      officialQuestionEn: 'Primary Phone Number',
      officialSectionEn: 'Address and Phone Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_HOME_TEL',
      ceacNameSubstring: 'APP_HOME_TEL',
      expectedTagName: 'INPUT',
      value: rawPrimaryPhone,
      rawSourceValue: String(answers.primaryPhone ?? ''),
    },
    {
      controlKey: 'secondaryPhone',
      logicalGroup: 'ADDRESS_PHONE',
      labelEs: 'Número de teléfono secundario',
      officialQuestionEn: 'Secondary Phone Number',
      officialSectionEn: 'Address and Phone Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_MOBILE_TEL',
      ceacNameSubstring: 'APP_MOBILE_TEL',
      expectedTagName: 'INPUT',
      value: rawSecondaryPhone,
      naCheckboxId: 'ctl00_SiteContentPlaceHolder_FormView1_cbexAPP_MOBILE_TEL_NA',
      isNA: !rawSecondaryPhone,
      rawSourceValue: rawSecondaryPhone || 'NO APLICA',
    },
    {
      controlKey: 'workPhone',
      logicalGroup: 'ADDRESS_PHONE',
      labelEs: 'Número de teléfono del trabajo',
      officialQuestionEn: 'Work Phone Number',
      officialSectionEn: 'Address and Phone Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_BUS_TEL',
      ceacNameSubstring: 'APP_BUS_TEL',
      expectedTagName: 'INPUT',
      value: '',
      naCheckboxId: 'ctl00_SiteContentPlaceHolder_FormView1_cbexAPP_BUS_TEL_NA',
      isNA: true,
      rawSourceValue: 'NO APLICA',
    },
    {
      controlKey: 'otherPhones5Years',
      logicalGroup: 'ADDRESS_PHONE',
      labelEs: '¿Has utilizado otro número de teléfono en los últimos 5 años?',
      officialQuestionEn: 'Have you used any other phone numbers in the last five years?',
      officialSectionEn: 'Address and Phone Information',
      ceacId:
        otherPhonesCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblAddPhone_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblAddPhone_1',
      ceacNameSubstring: 'rblAddPhone',
      expectedTagName: 'RADIO',
      value: otherPhonesCeac,
      rawSourceValue: String(answers.otherPhones5Years ?? ''),
    },
    {
      controlKey: 'emailAddress',
      logicalGroup: 'ADDRESS_PHONE',
      labelEs: 'Dirección de correo electrónico',
      officialQuestionEn: 'Email Address',
      officialSectionEn: 'Address and Phone Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_EMAIL_ADDR',
      ceacNameSubstring: 'APP_EMAIL_ADDR',
      expectedTagName: 'INPUT',
      value: rawEmailAddr,
      rawSourceValue: rawEmailAddr,
    },
    {
      controlKey: 'otherEmails5Years',
      logicalGroup: 'ADDRESS_PHONE',
      labelEs: '¿Has utilizado otro correo electrónico en los últimos 5 años?',
      officialQuestionEn: 'Have you used any other email addresses in the last five years?',
      officialSectionEn: 'Address and Phone Information',
      ceacId:
        otherEmailsCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblAddEmail_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblAddEmail_1',
      alternateCeacIds: [
        otherEmailsCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblOtherEmail_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblOtherEmail_1',
      ],
      ceacIdSuffixes: [
        otherEmailsCeac === 'Y' ? 'rblAddEmail_0' : 'rblAddEmail_1',
        otherEmailsCeac === 'Y' ? 'rblOtherEmail_0' : 'rblOtherEmail_1',
      ],
      ceacNameSubstring: 'Email',
      expectedTagName: 'RADIO',
      value: otherEmailsCeac,
      rawSourceValue: String(answers.otherEmails5Years ?? ''),
    },
    {
      controlKey: 'socialMediaPlatform',
      logicalGroup: 'ADDRESS_PHONE',
      labelEs: 'Proveedor/Plataforma de redes sociales',
      officialQuestionEn: 'Social Media Provider/Platform',
      officialSectionEn: 'Address and Phone Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlSocial_ctl00_ddlSocialMedia',
      ceacIdSuffixes: ['ddlSocialMedia'],
      ceacNameSubstring: 'ddlSocialMedia',
      expectedTagName: 'SELECT',
      value: socialInfo?.code || '',
      alternateSelectLabels: socialInfo?.labels || [],
      rawSourceValue: rawSocialPlatform,
    },
    {
      controlKey: 'socialMediaHandle',
      logicalGroup: 'ADDRESS_PHONE',
      labelEs: 'Identificador de redes sociales',
      officialQuestionEn: 'Social Media Identifier',
      officialSectionEn: 'Address and Phone Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlSocial_ctl00_tbxSocialMediaIdent',
      alternateCeacIds: [
        'ctl00_SiteContentPlaceHolder_FormView1_dtlSocial_ctl00_tbxSocialMediaIdentifier',
      ],
      ceacIdSuffixes: ['tbxSocialMediaIdent', 'tbxSocialMediaIdentifier'],
      ceacNameSubstring: 'SocialMediaIdent',
      expectedTagName: 'INPUT',
      value: rawSocialPlatform === 'NINGUNA' ? '' : rawSocialHandle,
      rawSourceValue: rawSocialHandle,
    },
    {
      controlKey: 'otherSocialMedia',
      logicalGroup: 'ADDRESS_PHONE',
      labelEs: '¿Presencia en otros sitios web o aplicaciones?',
      officialQuestionEn: 'Presence on any other websites or applications?',
      officialSectionEn: 'Address and Phone Information',
      ceacId:
        otherSocialCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblAddSocial_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblAddSocial_1',
      ceacNameSubstring: 'rblAddSocial',
      expectedTagName: 'RADIO',
      value: otherSocialCeac,
      rawSourceValue: String(answers.otherSocialMedia ?? ''),
    },
    // --- Passport Information (Información sobre pasaportes) ---
    {
      controlKey: 'passportType',
      logicalGroup: 'PASSPORT_NUMBER',
      labelEs: 'Tipo de pasaporte/documento de viaje',
      officialQuestionEn: 'Passport/Travel Document Type',
      officialSectionEn: 'Passport Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlPPT_TYPE',
      ceacNameSubstring: 'PPT_TYPE',
      expectedTagName: 'SELECT',
      value: passportTypeInfo?.code || '',
      alternateSelectLabels: passportTypeInfo?.labels || [],
      rawSourceValue: rawPassportType,
    },
    passportCtrl,
    {
      controlKey: 'passportBookNumber',
      logicalGroup: 'PASSPORT_NUMBER',
      labelEs: 'Número de libreta del pasaporte',
      officialQuestionEn: 'Passport Book Number',
      officialSectionEn: 'Passport Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxPPT_BOOK_NUM',
      ceacNameSubstring: 'PPT_BOOK_NUM',
      expectedTagName: 'INPUT',
      value: passportBookIsNA ? '' : toCeacAsciiUppercase(rawPassportBook),
      naCheckboxId: 'ctl00_SiteContentPlaceHolder_FormView1_cbexPPT_BOOK_NUM_NA',
      isNA: passportBookIsNA,
      rawSourceValue: rawPassportBook || 'NO APLICA',
    },
    {
      controlKey: 'passportCountry',
      logicalGroup: 'PASSPORT_NUMBER',
      labelEs: 'País/Autoridad que emitió el pasaporte',
      officialQuestionEn: 'Country/Authority that Issued Passport',
      officialSectionEn: 'Passport Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlPPT_ISSUED_CNTRY',
      ceacNameSubstring: 'PPT_ISSUED_CNTRY',
      expectedTagName: 'SELECT',
      value: passportCountryAlias?.ceacCode || rawPassportCountry,
      alternateSelectValue: rawPassportCountry,
      alternateSelectLabels: passportCountryAlias?.labels || [],
      rawSourceValue: rawPassportCountry,
    },
    {
      controlKey: 'passportIssueCity',
      logicalGroup: 'PASSPORT_NUMBER',
      labelEs: 'Ciudad donde se expidió el pasaporte',
      officialQuestionEn: 'City where issued',
      officialSectionEn: 'Passport Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxPPT_ISSUED_IN_CITY',
      ceacNameSubstring: 'PPT_ISSUED_IN_CITY',
      expectedTagName: 'INPUT',
      value: rawPassportIssueCity,
      rawSourceValue: String(answers.passportIssueCity ?? ''),
    },
    {
      controlKey: 'passportIssueCountry',
      logicalGroup: 'PASSPORT_NUMBER',
      labelEs: 'País/Región donde se expidió el pasaporte',
      officialQuestionEn: 'Country/Region where issued',
      officialSectionEn: 'Passport Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlPPT_ISSUED_IN_CNTRY',
      ceacNameSubstring: 'PPT_ISSUED_IN_CNTRY',
      expectedTagName: 'SELECT',
      value: passportCountryAlias?.ceacCode || rawPassportCountry,
      alternateSelectValue: rawPassportCountry,
      alternateSelectLabels: passportCountryAlias?.labels || [],
      rawSourceValue: rawPassportCountry,
    },
    {
      controlKey: 'passportIssueDay',
      logicalGroup: 'PASSPORT_NUMBER',
      labelEs: 'Fecha de emisión del pasaporte — Día',
      officialQuestionEn: 'Issuance Date (Day)',
      officialSectionEn: 'Passport Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlPPT_ISSUED_DTEDay',
      ceacNameSubstring: 'PPT_ISSUED_DTEDay',
      expectedTagName: 'SELECT',
      value: passportIssueParts?.day || '',
      alternateSelectValue: passportIssueParts?.dayUnpadded || '',
      rawSourceValue: String(answers.passportIssueDate ?? ''),
    },
    {
      controlKey: 'passportIssueMonth',
      logicalGroup: 'PASSPORT_NUMBER',
      labelEs: 'Fecha de emisión del pasaporte — Mes',
      officialQuestionEn: 'Issuance Date (Month)',
      officialSectionEn: 'Passport Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlPPT_ISSUED_DTEMonth',
      ceacNameSubstring: 'PPT_ISSUED_DTEMonth',
      expectedTagName: 'SELECT',
      value: passportIssueParts?.monthUnpadded || '',
      alternateSelectValue: passportIssueParts?.monthAbbr || '',
      alternateSelectLabels: passportIssueParts
        ? [passportIssueParts.monthAbbr, passportIssueParts.monthNumeric, passportIssueParts.monthUnpadded]
        : [],
      rawSourceValue: String(answers.passportIssueDate ?? ''),
    },
    {
      controlKey: 'passportIssueYear',
      logicalGroup: 'PASSPORT_NUMBER',
      labelEs: 'Fecha de emisión del pasaporte — Año',
      officialQuestionEn: 'Issuance Date (Year)',
      officialSectionEn: 'Passport Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxPPT_ISSUEDYear',
      alternateCeacIds: [
        'ctl00_SiteContentPlaceHolder_FormView1_tbxPPT_ISSUED_DTEYear',
        'ctl00_SiteContentPlaceHolder_FormView1_tbxPPT_ISSUED_Year',
      ],
      ceacIdSuffixes: ['tbxPPT_ISSUEDYear', 'tbxPPT_ISSUED_DTEYear', 'tbxPPT_ISSUED_Year'],
      ceacNameSubstring: 'PPT_ISSUED',
      expectedTagName: 'INPUT',
      value: passportIssueParts?.year || '',
      rawSourceValue: String(answers.passportIssueDate ?? ''),
    },
    {
      controlKey: 'passportExpiryDay',
      logicalGroup: 'PASSPORT_NUMBER',
      labelEs: 'Fecha de expiración del pasaporte — Día',
      officialQuestionEn: 'Expiration Date (Day)',
      officialSectionEn: 'Passport Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlPPT_EXPIRE_DTEDay',
      ceacNameSubstring: 'PPT_EXPIRE_DTEDay',
      expectedTagName: 'SELECT',
      value: passportExpiryParts?.day || '',
      alternateSelectValue: passportExpiryParts?.dayUnpadded || '',
      rawSourceValue: String(answers.passportExpiryDate ?? ''),
    },
    {
      controlKey: 'passportExpiryMonth',
      logicalGroup: 'PASSPORT_NUMBER',
      labelEs: 'Fecha de expiración del pasaporte — Mes',
      officialQuestionEn: 'Expiration Date (Month)',
      officialSectionEn: 'Passport Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlPPT_EXPIRE_DTEMonth',
      ceacNameSubstring: 'PPT_EXPIRE_DTEMonth',
      expectedTagName: 'SELECT',
      value: passportExpiryParts?.monthUnpadded || '',
      alternateSelectValue: passportExpiryParts?.monthAbbr || '',
      alternateSelectLabels: passportExpiryParts
        ? [passportExpiryParts.monthAbbr, passportExpiryParts.monthNumeric, passportExpiryParts.monthUnpadded]
        : [],
      rawSourceValue: String(answers.passportExpiryDate ?? ''),
    },
    {
      controlKey: 'passportExpiryYear',
      logicalGroup: 'PASSPORT_NUMBER',
      labelEs: 'Fecha de expiración del pasaporte — Año',
      officialQuestionEn: 'Expiration Date (Year)',
      officialSectionEn: 'Passport Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxPPT_EXPIREYear',
      alternateCeacIds: [
        'ctl00_SiteContentPlaceHolder_FormView1_tbxPPT_EXPIRE_DTEYear',
        'ctl00_SiteContentPlaceHolder_FormView1_tbxPPT_EXPIRE_Year',
      ],
      ceacIdSuffixes: ['tbxPPT_EXPIREYear', 'tbxPPT_EXPIRE_DTEYear', 'tbxPPT_EXPIRE_Year'],
      ceacNameSubstring: 'PPT_EXPIRE',
      expectedTagName: 'INPUT',
      value: passportExpiryParts?.year || '',
      rawSourceValue: String(answers.passportExpiryDate ?? ''),
    },
    {
      controlKey: 'lostPassportEver',
      logicalGroup: 'PASSPORT_NUMBER',
      labelEs: '¿Alguna vez has perdido tu pasaporte o te lo han robado?',
      officialQuestionEn: 'Have you ever lost a passport or had one stolen?',
      officialSectionEn: 'Passport Information',
      ceacId:
        lostPassportCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblLOST_PPT_IND_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblLOST_PPT_IND_1',
      ceacNameSubstring: 'LOST_PPT_IND',
      expectedTagName: 'RADIO',
      value: lostPassportCeac,
      rawSourceValue: String(answers.lostPassportEver ?? ''),
    },
    // --- U.S. Point of Contact (Información de contacto en EE. UU.) ---
    {
      controlKey: 'usContactPersonNA',
      logicalGroup: 'US_CONTACT',
      labelEs: 'Persona de contacto — No lo sé (cuando es hotel/organización)',
      officialQuestionEn: 'Contact Person (Do Not Know)',
      officialSectionEn: 'U.S. Point of Contact',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxUS_POC_SURNAME',
      ceacNameSubstring: 'US_POC_SURNAME',
      expectedTagName: 'INPUT',
      value: '',
      naCheckboxId: 'ctl00_SiteContentPlaceHolder_FormView1_cbxUS_POC_NAME_NA',
      isNA: rawUsContactRel === 'HOTEL_TURISMO' || rawUsContactRel === 'ESCUELA',
      rawSourceValue: 'NO LO SE',
    },
    {
      controlKey: 'usContactOrgName',
      logicalGroup: 'US_CONTACT',
      labelEs: 'Nombre de la organización o hotel en EE. UU.',
      officialQuestionEn: 'Organization Name',
      officialSectionEn: 'U.S. Point of Contact',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxUS_POC_ORGANIZATION',
      alternateCeacIds: ['ctl00_SiteContentPlaceHolder_FormView1_tbxUS_POC_ORG_NAME'],
      ceacIdSuffixes: ['tbxUS_POC_ORGANIZATION', 'tbxUS_POC_ORG_NAME'],
      ceacNameSubstring: 'US_POC_ORG',
      expectedTagName: 'INPUT',
      value: rawUsContactName,
      rawSourceValue: String(answers.usContactName ?? ''),
    },
    {
      controlKey: 'usContactRelation',
      logicalGroup: 'US_CONTACT',
      labelEs: 'Relación contigo',
      officialQuestionEn: 'Relationship to You',
      officialSectionEn: 'U.S. Point of Contact',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlUS_POC_REL_TO_APP',
      ceacNameSubstring: 'US_POC_REL_TO_APP',
      expectedTagName: 'SELECT',
      value: usContactRelInfo?.code || '',
      alternateSelectLabels: usContactRelInfo?.labels || [],
      rawSourceValue: rawUsContactRel,
    },
    {
      controlKey: 'usContactStreet',
      logicalGroup: 'US_CONTACT',
      labelEs: 'Dirección del contacto en EE. UU. (Línea 1)',
      officialQuestionEn: 'U.S. Street Address (Line 1)',
      officialSectionEn: 'U.S. Point of Contact',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxUS_POC_ADDR_LN1',
      ceacNameSubstring: 'US_POC_ADDR_LN1',
      expectedTagName: 'INPUT',
      value: rawUsStayStreet.slice(0, 40),
      rawSourceValue: String(answers.usStayStreet ?? ''),
    },
    {
      controlKey: 'usContactCity',
      logicalGroup: 'US_CONTACT',
      labelEs: 'Ciudad del contacto en EE. UU.',
      officialQuestionEn: 'City (U.S. Contact)',
      officialSectionEn: 'U.S. Point of Contact',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxUS_POC_ADDR_CITY',
      ceacNameSubstring: 'US_POC_ADDR_CITY',
      expectedTagName: 'INPUT',
      value: rawUsStayCity,
      rawSourceValue: String(answers.usStayCity ?? ''),
    },
    {
      controlKey: 'usContactState',
      logicalGroup: 'US_CONTACT',
      labelEs: 'Estado del contacto en EE. UU.',
      officialQuestionEn: 'State (U.S. Contact)',
      officialSectionEn: 'U.S. Point of Contact',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlUS_POC_ADDR_STATE',
      ceacNameSubstring: 'US_POC_ADDR_STATE',
      expectedTagName: 'SELECT',
      value: rawUsStayState,
      rawSourceValue: rawUsStayState,
    },
    {
      controlKey: 'usContactZip',
      logicalGroup: 'US_CONTACT',
      labelEs: 'Código postal del contacto en EE. UU.',
      officialQuestionEn: 'ZIP Code (U.S. Contact)',
      officialSectionEn: 'U.S. Point of Contact',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxUS_POC_ADDR_POSTAL_CD',
      ceacNameSubstring: 'US_POC_ADDR_POSTAL_CD',
      expectedTagName: 'INPUT',
      value: rawUsStayZip,
      rawSourceValue: rawUsStayZip,
    },
    {
      controlKey: 'usContactPhone',
      logicalGroup: 'US_CONTACT',
      labelEs: 'Teléfono del contacto en EE. UU.',
      officialQuestionEn: 'Phone Number (U.S. Contact)',
      officialSectionEn: 'U.S. Point of Contact',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxUS_POC_HOME_TEL',
      alternateCeacIds: ['ctl00_SiteContentPlaceHolder_FormView1_tbxUS_POC_TEL'],
      ceacIdSuffixes: ['tbxUS_POC_HOME_TEL', 'tbxUS_POC_TEL'],
      ceacNameSubstring: 'US_POC',
      expectedTagName: 'INPUT',
      value: rawUsContactPhone,
      rawSourceValue: String(answers.usContactPhone ?? ''),
    },
    {
      controlKey: 'usContactEmail',
      logicalGroup: 'US_CONTACT',
      labelEs: 'Correo electrónico del contacto en EE. UU.',
      officialQuestionEn: 'Email Address (U.S. Contact)',
      officialSectionEn: 'U.S. Point of Contact',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxUS_POC_EMAIL_ADDR',
      ceacNameSubstring: 'US_POC_EMAIL_ADDR',
      expectedTagName: 'INPUT',
      value: '',
      naCheckboxId: 'ctl00_SiteContentPlaceHolder_FormView1_cbexUS_POC_EMAIL_ADDR_NA',
      isNA: true,
      rawSourceValue: 'NO APLICA',
    },
    // --- Family Information (Familia) ---
    {
      controlKey: 'fatherSurname',
      logicalGroup: 'FAMILY',
      labelEs: 'Apellidos del padre',
      officialQuestionEn: "Father's Surnames",
      officialSectionEn: 'Family Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxFATHER_SURNAME',
      ceacNameSubstring: 'FATHER_SURNAME',
      expectedTagName: 'INPUT',
      value: fatherSurnameUnk ? '' : toCeacAsciiUppercase(rawFatherSurname),
      naCheckboxId: 'ctl00_SiteContentPlaceHolder_FormView1_cbxFATHER_SURNAME_UNK_IND',
      isNA: fatherSurnameUnk,
      rawSourceValue: rawFatherSurname,
    },
    {
      controlKey: 'fatherGivenName',
      logicalGroup: 'FAMILY',
      labelEs: 'Nombres del padre',
      officialQuestionEn: "Father's Given Names",
      officialSectionEn: 'Family Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxFATHER_GIVEN_NAME',
      ceacNameSubstring: 'FATHER_GIVEN_NAME',
      expectedTagName: 'INPUT',
      value: fatherGivenUnk ? '' : toCeacAsciiUppercase(rawFatherGiven),
      naCheckboxId: 'ctl00_SiteContentPlaceHolder_FormView1_cbxFATHER_GIVEN_NAME_UNK_IND',
      isNA: fatherGivenUnk,
      rawSourceValue: rawFatherGiven,
    },
    {
      controlKey: 'fatherDobNA',
      logicalGroup: 'FAMILY',
      labelEs: 'Fecha de nacimiento del padre (No lo sé)',
      officialQuestionEn: "Father's Date of Birth (Do Not Know)",
      officialSectionEn: 'Family Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxFathersDOBYear',
      ceacNameSubstring: 'FathersDOB',
      expectedTagName: 'INPUT',
      value: '',
      naCheckboxId: 'ctl00_SiteContentPlaceHolder_FormView1_cbxFATHER_DOB_UNK_IND',
      isNA: true,
      rawSourceValue: 'NO LO SE',
    },
    {
      controlKey: 'fatherInUs',
      logicalGroup: 'FAMILY',
      labelEs: '¿Tu padre está en Estados Unidos?',
      officialQuestionEn: 'Is your father in the U.S.?',
      officialSectionEn: 'Family Information',
      ceacId:
        fatherInUsCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblFATHER_LIVE_IN_US_IND_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblFATHER_LIVE_IN_US_IND_1',
      ceacNameSubstring: 'FATHER_LIVE_IN_US_IND',
      expectedTagName: 'RADIO',
      value: fatherInUsCeac,
      rawSourceValue: String(answers.fatherInUs ?? ''),
    },
    {
      controlKey: 'fatherUsStatus',
      logicalGroup: 'FAMILY',
      labelEs: 'Estado del padre en EE. UU.',
      officialQuestionEn: "Father's Status",
      officialSectionEn: 'Family Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlFATHER_US_STATUS',
      ceacNameSubstring: 'FATHER_US_STATUS',
      expectedTagName: 'SELECT',
      value: String(answers.fatherUsStatus ?? '').trim().toUpperCase(),
      rawSourceValue: String(answers.fatherUsStatus ?? ''),
    },
    {
      controlKey: 'motherSurname',
      logicalGroup: 'FAMILY',
      labelEs: 'Apellidos de la madre',
      officialQuestionEn: "Mother's Surnames",
      officialSectionEn: 'Family Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxMOTHER_SURNAME',
      ceacNameSubstring: 'MOTHER_SURNAME',
      expectedTagName: 'INPUT',
      value: motherSurnameUnk ? '' : toCeacAsciiUppercase(rawMotherSurname),
      naCheckboxId: 'ctl00_SiteContentPlaceHolder_FormView1_cbxMOTHER_SURNAME_UNK_IND',
      isNA: motherSurnameUnk,
      rawSourceValue: rawMotherSurname,
    },
    {
      controlKey: 'motherGivenName',
      logicalGroup: 'FAMILY',
      labelEs: 'Nombres de la madre',
      officialQuestionEn: "Mother's Given Names",
      officialSectionEn: 'Family Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxMOTHER_GIVEN_NAME',
      ceacNameSubstring: 'MOTHER_GIVEN_NAME',
      expectedTagName: 'INPUT',
      value: motherGivenUnk ? '' : toCeacAsciiUppercase(rawMotherGiven),
      naCheckboxId: 'ctl00_SiteContentPlaceHolder_FormView1_cbxMOTHER_GIVEN_NAME_UNK_IND',
      isNA: motherGivenUnk,
      rawSourceValue: rawMotherGiven,
    },
    {
      controlKey: 'motherDobNA',
      logicalGroup: 'FAMILY',
      labelEs: 'Fecha de nacimiento de la madre (No lo sé)',
      officialQuestionEn: "Mother's Date of Birth (Do Not Know)",
      officialSectionEn: 'Family Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxMothersDOBYear',
      ceacNameSubstring: 'MothersDOB',
      expectedTagName: 'INPUT',
      value: '',
      naCheckboxId: 'ctl00_SiteContentPlaceHolder_FormView1_cbxMOTHER_DOB_UNK_IND',
      isNA: true,
      rawSourceValue: 'NO LO SE',
    },
    {
      controlKey: 'motherInUs',
      logicalGroup: 'FAMILY',
      labelEs: '¿Tu madre está en Estados Unidos?',
      officialQuestionEn: 'Is your mother in the U.S.?',
      officialSectionEn: 'Family Information',
      ceacId:
        motherInUsCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblMOTHER_LIVE_IN_US_IND_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblMOTHER_LIVE_IN_US_IND_1',
      ceacNameSubstring: 'MOTHER_LIVE_IN_US_IND',
      expectedTagName: 'RADIO',
      value: motherInUsCeac,
      rawSourceValue: String(answers.motherInUs ?? ''),
    },
    {
      controlKey: 'motherUsStatus',
      logicalGroup: 'FAMILY',
      labelEs: 'Estado de la madre en EE. UU.',
      officialQuestionEn: "Mother's Status",
      officialSectionEn: 'Family Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlMOTHER_US_STATUS',
      ceacNameSubstring: 'MOTHER_US_STATUS',
      expectedTagName: 'SELECT',
      value: String(answers.motherUsStatus ?? '').trim().toUpperCase(),
      rawSourceValue: String(answers.motherUsStatus ?? ''),
    },
    {
      controlKey: 'immediateRelativesInUs',
      logicalGroup: 'FAMILY',
      labelEs: '¿Tienes otros familiares directos en EE. UU.?',
      officialQuestionEn: 'Do you have any immediate relatives in the U.S.?',
      officialSectionEn: 'Family Information',
      ceacId:
        immediateRelCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblUS_IMMED_RELATIVE_IND_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblUS_IMMED_RELATIVE_IND_1',
      ceacNameSubstring: 'US_IMMED_RELATIVE_IND',
      expectedTagName: 'RADIO',
      value: immediateRelCeac,
      rawSourceValue: String(answers.immediateRelativesInUs ?? ''),
    },
    {
      controlKey: 'otherRelativesInUs',
      logicalGroup: 'FAMILY',
      labelEs: '¿Tienes algún otro familiar en EE. UU.?',
      officialQuestionEn: 'Do you have any other relatives in the United States?',
      officialSectionEn: 'Family Information',
      ceacId:
        otherRelCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblUS_OTHER_RELATIVE_IND_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblUS_OTHER_RELATIVE_IND_1',
      ceacNameSubstring: 'US_OTHER_RELATIVE_IND',
      expectedTagName: 'RADIO',
      value: otherRelCeac,
      rawSourceValue: String(answers.otherRelativesInUs ?? ''),
    },
    {
      controlKey: 'immediateRelativeSurname',
      logicalGroup: 'FAMILY',
      labelEs: 'Apellidos del familiar directo en EE. UU.',
      officialQuestionEn: 'Immediate Relative Surnames',
      officialSectionEn: 'Family Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dlUSRelatives_ctl00_tbxUS_REL_SURNAME',
      ceacIdSuffixes: ['tbxUS_REL_SURNAME'],
      ceacNameSubstring: 'US_REL_SURNAME',
      expectedTagName: 'INPUT',
      value: toCeacAsciiUppercase(String(answers.immediateRelativeSurname ?? '')),
      rawSourceValue: String(answers.immediateRelativeSurname ?? ''),
    },
    {
      controlKey: 'immediateRelativeGivenName',
      logicalGroup: 'FAMILY',
      labelEs: 'Nombres del familiar directo en EE. UU.',
      officialQuestionEn: 'Immediate Relative Given Names',
      officialSectionEn: 'Family Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dlUSRelatives_ctl00_tbxUS_REL_GIVEN_NAME',
      ceacIdSuffixes: ['tbxUS_REL_GIVEN_NAME'],
      ceacNameSubstring: 'US_REL_GIVEN_NAME',
      expectedTagName: 'INPUT',
      value: toCeacAsciiUppercase(String(answers.immediateRelativeGivenName ?? '')),
      rawSourceValue: String(answers.immediateRelativeGivenName ?? ''),
    },
    {
      controlKey: 'immediateRelativeRelation',
      logicalGroup: 'FAMILY',
      labelEs: 'Relación del familiar directo contigo',
      officialQuestionEn: 'Relationship to You',
      officialSectionEn: 'Family Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dlUSRelatives_ctl00_ddlUS_REL_TYPE',
      ceacIdSuffixes: ['ddlUS_REL_TYPE'],
      ceacNameSubstring: 'US_REL_TYPE',
      expectedTagName: 'SELECT',
      value: String(answers.immediateRelativeRelation ?? '').trim().toUpperCase(),
      rawSourceValue: String(answers.immediateRelativeRelation ?? ''),
    },
    {
      controlKey: 'immediateRelativeStatus',
      logicalGroup: 'FAMILY',
      labelEs: 'Estado del familiar directo en EE. UU.',
      officialQuestionEn: "Relative's Status",
      officialSectionEn: 'Family Information',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dlUSRelatives_ctl00_ddlUS_REL_STATUS',
      ceacIdSuffixes: ['ddlUS_REL_STATUS'],
      ceacNameSubstring: 'US_REL_STATUS',
      expectedTagName: 'SELECT',
      value: String(answers.immediateRelativeStatus ?? '').trim().toUpperCase(),
      rawSourceValue: String(answers.immediateRelativeStatus ?? ''),
    },
    // --- Work / Education / Training: Present (Trabajo y estudios) ---
    {
      controlKey: 'primaryOccupation',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Ocupación principal',
      officialQuestionEn: 'Primary Occupation',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlPresentOccupation',
      alternateCeacIds: ['ctl00_SiteContentPlaceHolder_FormView1_ddlPRESENT_OCCUPATION'],
      ceacIdSuffixes: ['ddlPresentOccupation', 'ddlPRESENT_OCCUPATION'],
      ceacNameSubstring: 'Occupation',
      expectedTagName: 'SELECT',
      value: occupationInfo?.code || '',
      alternateSelectLabels: occupationInfo?.labels || [],
      rawSourceValue: rawOccupation,
    },
    {
      controlKey: 'employerOrSchoolName',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Nombre de la empresa o escuela actual',
      officialQuestionEn: 'Present Employer or School Name',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxEmpSchName',
      ceacNameSubstring: 'EmpSchName',
      expectedTagName: 'INPUT',
      value: toCeacAsciiUppercase(String(answers.employerOrSchoolName ?? ''))
        .replace(/[^A-Z0-9\-'&\s]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 40),
      rawSourceValue: String(answers.employerOrSchoolName ?? ''),
    },
    {
      controlKey: 'employerAddress',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Dirección de la empresa o escuela (Línea 1)',
      officialQuestionEn: 'Street Address (Line 1)',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxEmpSchAddr1',
      ceacNameSubstring: 'EmpSchAddr1',
      expectedTagName: 'INPUT',
      value: toCeacAsciiUppercase(String(answers.employerAddress ?? '')).slice(0, 40),
      rawSourceValue: String(answers.employerAddress ?? ''),
    },
    {
      controlKey: 'employerCity',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Ciudad del trabajo o escuela',
      officialQuestionEn: 'City (Work/School)',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxEmpSchCity',
      ceacNameSubstring: 'EmpSchCity',
      expectedTagName: 'INPUT',
      value: rawHomeCity,
      rawSourceValue: String(answers.homeCity ?? ''),
    },
    {
      controlKey: 'employerState',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Estado/Provincia del trabajo o escuela',
      officialQuestionEn: 'State/Province (Work/School)',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxWORK_EDUC_ADDR_STATE',
      ceacNameSubstring: 'WORK_EDUC_ADDR_STATE',
      expectedTagName: 'INPUT',
      value: homeStateIsNA ? '' : toCeacAsciiUppercase(rawHomeState),
      naCheckboxId: 'ctl00_SiteContentPlaceHolder_FormView1_cbxWORK_EDUC_ADDR_STATE_NA',
      isNA: homeStateIsNA,
      rawSourceValue: rawHomeState,
    },
    {
      controlKey: 'employerPostalCode',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Código postal del trabajo o escuela',
      officialQuestionEn: 'Postal Zone/ZIP Code (Work/School)',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxWORK_EDUC_ADDR_POSTAL_CD',
      ceacNameSubstring: 'WORK_EDUC_ADDR_POSTAL_CD',
      expectedTagName: 'INPUT',
      value: homePostalIsNA ? '' : toCeacAsciiUppercase(rawHomePostal),
      naCheckboxId: 'ctl00_SiteContentPlaceHolder_FormView1_cbxWORK_EDUC_ADDR_POSTAL_CD_NA',
      isNA: homePostalIsNA,
      rawSourceValue: rawHomePostal,
    },
    {
      controlKey: 'employerCountry',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'País/Región del trabajo o escuela',
      officialQuestionEn: 'Country/Region (Work/School)',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlEmpSchCountry',
      ceacNameSubstring: 'EmpSchCountry',
      expectedTagName: 'SELECT',
      value: homeCountryAlias?.ceacCode || rawHomeCountry,
      alternateSelectValue: rawHomeCountry,
      alternateSelectLabels: homeCountryAlias?.labels || [],
      rawSourceValue: rawHomeCountry,
    },
    {
      controlKey: 'employerPhone',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Teléfono del trabajo o escuela',
      officialQuestionEn: 'Phone Number (Work/School)',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxWORK_EDUC_TEL',
      ceacNameSubstring: 'WORK_EDUC_TEL',
      expectedTagName: 'INPUT',
      value: rawPrimaryPhone,
      rawSourceValue: String(answers.primaryPhone ?? ''),
    },
    {
      controlKey: 'workStartDay',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Fecha de inicio laboral/estudios — Día',
      officialQuestionEn: 'Start Date (Day)',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlEmpDateFromDay',
      ceacNameSubstring: 'EmpDateFromDay',
      expectedTagName: 'SELECT',
      value: workStartParts?.day || '',
      alternateSelectValue: workStartParts?.dayUnpadded || '',
      rawSourceValue: String(answers.workStartDate ?? ''),
    },
    {
      controlKey: 'workStartMonth',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Fecha de inicio laboral/estudios — Mes',
      officialQuestionEn: 'Start Date (Month)',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_ddlEmpDateFromMonth',
      ceacNameSubstring: 'EmpDateFromMonth',
      expectedTagName: 'SELECT',
      value: workStartParts?.monthUnpadded || '',
      alternateSelectValue: workStartParts?.monthAbbr || '',
      alternateSelectLabels: workStartParts
        ? [workStartParts.monthAbbr, workStartParts.monthNumeric, workStartParts.monthUnpadded]
        : [],
      rawSourceValue: String(answers.workStartDate ?? ''),
    },
    {
      controlKey: 'workStartYear',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Fecha de inicio laboral/estudios — Año',
      officialQuestionEn: 'Start Date (Year)',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxEmpDateFromYear',
      ceacNameSubstring: 'EmpDateFromYear',
      expectedTagName: 'INPUT',
      value: workStartParts?.year || '',
      rawSourceValue: String(answers.workStartDate ?? ''),
    },
    {
      controlKey: 'monthlyIncomeLocal',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Ingreso mensual en moneda local',
      officialQuestionEn: 'Monthly Income in Local Currency',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxCURR_MONTHLY_SALARY',
      ceacNameSubstring: 'CURR_MONTHLY_SALARY',
      expectedTagName: 'INPUT',
      value: monthlyIncomeIsNA ? '' : monthlyIncomeDigits,
      naCheckboxId: 'ctl00_SiteContentPlaceHolder_FormView1_cbxCURR_MONTHLY_SALARY_NA',
      isNA: monthlyIncomeIsNA,
      rawSourceValue: rawMonthlyIncome,
    },
    {
      controlKey: 'jobDutiesDescription',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Breve descripción de tus funciones',
      officialQuestionEn: 'Briefly describe your duties',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxDescribeDuties',
      ceacNameSubstring: 'DescribeDuties',
      expectedTagName: 'TEXTAREA',
      value: toCeacAsciiUppercase(String(answers.jobDutiesDescription ?? '')),
      rawSourceValue: String(answers.jobDutiesDescription ?? ''),
    },
    {
      controlKey: 'previouslyEmployed',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: '¿Estaba usted empleado anteriormente?',
      officialQuestionEn: 'Were you previously employed?',
      officialSectionEn: 'Work / Education / Training',
      ceacId:
        prevEmployedCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblPreviouslyEmployed_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblPreviouslyEmployed_1',
      ceacNameSubstring: 'PreviouslyEmployed',
      expectedTagName: 'RADIO',
      value: prevEmployedCeac,
      rawSourceValue: String(answers.previouslyEmployed ?? ''),
    },
    {
      controlKey: 'prevEmployerName',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Nombre del empleador anterior',
      officialQuestionEn: 'Previous Employer Name',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_ctl00_tbEmployerName',
      ceacIdSuffixes: ['tbEmployerName'],
      ceacNameSubstring: 'tbEmployerName',
      expectedTagName: 'INPUT',
      value: cleanCeacOrg(answers.prevEmployerName),
      rawSourceValue: String(answers.prevEmployerName ?? ''),
    },
    {
      controlKey: 'prevEmployerStreet',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Dirección del empleador anterior',
      officialQuestionEn: 'Previous Employer Street Address',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_ctl00_tbEmployerStreetAddress1',
      ceacIdSuffixes: ['tbEmployerStreetAddress1'],
      ceacNameSubstring: 'tbEmployerStreetAddress1',
      expectedTagName: 'INPUT',
      value: toCeacAsciiUppercase(String(answers.prevEmployerStreet ?? '')).slice(0, 40),
      rawSourceValue: String(answers.prevEmployerStreet ?? ''),
    },
    {
      controlKey: 'prevEmployerCity',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Ciudad del empleador anterior',
      officialQuestionEn: 'Previous Employer City',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_ctl00_tbEmployerCity',
      ceacIdSuffixes: ['tbEmployerCity'],
      ceacNameSubstring: 'tbEmployerCity',
      expectedTagName: 'INPUT',
      value: rawHomeCity,
      rawSourceValue: String(answers.homeCity ?? ''),
    },
    {
      controlKey: 'prevEmployerState',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Estado del empleador anterior',
      officialQuestionEn: 'Previous Employer State',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_ctl00_tbxPREV_EMPL_ADDR_STATE',
      ceacIdSuffixes: ['tbxPREV_EMPL_ADDR_STATE'],
      ceacNameSubstring: 'PREV_EMPL_ADDR_STATE',
      expectedTagName: 'INPUT',
      value: homeStateIsNA ? '' : toCeacAsciiUppercase(rawHomeState),
      naCheckboxId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_ctl00_cbxPREV_EMPL_ADDR_STATE_NA',
      isNA: homeStateIsNA,
      rawSourceValue: rawHomeState,
    },
    {
      controlKey: 'prevEmployerPostal',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Código postal del empleador anterior',
      officialQuestionEn: 'Previous Employer Postal Code',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_ctl00_tbxPREV_EMPL_ADDR_POSTAL_CD',
      ceacIdSuffixes: ['tbxPREV_EMPL_ADDR_POSTAL_CD'],
      ceacNameSubstring: 'PREV_EMPL_ADDR_POSTAL_CD',
      expectedTagName: 'INPUT',
      value: homePostalIsNA ? '' : toCeacAsciiUppercase(rawHomePostal),
      naCheckboxId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_ctl00_cbxPREV_EMPL_ADDR_POSTAL_CD_NA',
      isNA: homePostalIsNA,
      rawSourceValue: rawHomePostal,
    },
    {
      controlKey: 'prevEmployerPhone',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Teléfono del empleador anterior',
      officialQuestionEn: 'Previous Employer Phone',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_ctl00_tbEmployerPhone',
      ceacIdSuffixes: ['tbEmployerPhone'],
      ceacNameSubstring: 'tbEmployerPhone',
      expectedTagName: 'INPUT',
      value: rawPrimaryPhone,
      rawSourceValue: String(answers.primaryPhone ?? ''),
    },
    {
      controlKey: 'prevJobTitle',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Título profesional anterior',
      officialQuestionEn: 'Job Title',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_ctl00_tbJobTitle',
      ceacIdSuffixes: ['tbJobTitle'],
      ceacNameSubstring: 'tbJobTitle',
      expectedTagName: 'INPUT',
      value: cleanCeacOrg(answers.prevJobTitle),
      rawSourceValue: String(answers.prevJobTitle ?? ''),
    },
    {
      controlKey: 'prevSupervisorSurnameNA',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Apellido del supervisor (No lo sé)',
      officialQuestionEn: 'Supervisor Surname (Do Not Know)',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_ctl00_tbSupervisorSurname',
      ceacNameSubstring: 'SupervisorSurname',
      expectedTagName: 'INPUT',
      value: '',
      naCheckboxId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_ctl00_cbxSupervisorSurname_NA',
      isNA: true,
      rawSourceValue: 'NO LO SE',
    },
    {
      controlKey: 'prevSupervisorGivenNA',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Nombre del supervisor (No lo sé)',
      officialQuestionEn: 'Supervisor Given Name (Do Not Know)',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_ctl00_tbSupervisorGivenName',
      ceacNameSubstring: 'SupervisorGivenName',
      expectedTagName: 'INPUT',
      value: '',
      naCheckboxId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_ctl00_cbxSupervisorGivenName_NA',
      isNA: true,
      rawSourceValue: 'NO LO SE',
    },
    {
      controlKey: 'prevEmplStartDay',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Empleo anterior inicio — Día',
      officialQuestionEn: 'Employment Date From (Day)',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_ctl00_ddlEmpDateFromDay',
      ceacNameSubstring: 'EmpDateFromDay',
      expectedTagName: 'SELECT',
      value: prevEmplStartParts?.day || '',
      alternateSelectValue: prevEmplStartParts?.dayUnpadded || '',
      rawSourceValue: String(answers.prevEmplStartDate ?? ''),
    },
    {
      controlKey: 'prevEmplStartMonth',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Empleo anterior inicio — Mes',
      officialQuestionEn: 'Employment Date From (Month)',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_ctl00_ddlEmpDateFromMonth',
      ceacNameSubstring: 'EmpDateFromMonth',
      expectedTagName: 'SELECT',
      value: prevEmplStartParts?.monthUnpadded || '',
      alternateSelectValue: prevEmplStartParts?.monthAbbr || '',
      alternateSelectLabels: prevEmplStartParts
        ? [prevEmplStartParts.monthAbbr, prevEmplStartParts.monthNumeric, prevEmplStartParts.monthUnpadded]
        : [],
      rawSourceValue: String(answers.prevEmplStartDate ?? ''),
    },
    {
      controlKey: 'prevEmplStartYear',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Empleo anterior inicio — Año',
      officialQuestionEn: 'Employment Date From (Year)',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_ctl00_tbxEmpDateFromYear',
      ceacNameSubstring: 'EmpDateFromYear',
      expectedTagName: 'INPUT',
      value: prevEmplStartParts?.year || '',
      rawSourceValue: String(answers.prevEmplStartDate ?? ''),
    },
    {
      controlKey: 'prevEmplEndDay',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Empleo anterior fin — Día',
      officialQuestionEn: 'Employment Date To (Day)',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_ctl00_ddlEmpDateToDay',
      ceacNameSubstring: 'EmpDateToDay',
      expectedTagName: 'SELECT',
      value: prevEmplEndParts?.day || '',
      alternateSelectValue: prevEmplEndParts?.dayUnpadded || '',
      rawSourceValue: String(answers.prevEmplEndDate ?? ''),
    },
    {
      controlKey: 'prevEmplEndMonth',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Empleo anterior fin — Mes',
      officialQuestionEn: 'Employment Date To (Month)',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_ctl00_ddlEmpDateToMonth',
      ceacNameSubstring: 'EmpDateToMonth',
      expectedTagName: 'SELECT',
      value: prevEmplEndParts?.monthUnpadded || '',
      alternateSelectValue: prevEmplEndParts?.monthAbbr || '',
      alternateSelectLabels: prevEmplEndParts
        ? [prevEmplEndParts.monthAbbr, prevEmplEndParts.monthNumeric, prevEmplEndParts.monthUnpadded]
        : [],
      rawSourceValue: String(answers.prevEmplEndDate ?? ''),
    },
    {
      controlKey: 'prevEmplEndYear',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Empleo anterior fin — Año',
      officialQuestionEn: 'Employment Date To (Year)',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_ctl00_tbxEmpDateToYear',
      ceacNameSubstring: 'EmpDateToYear',
      expectedTagName: 'INPUT',
      value: prevEmplEndParts?.year || '',
      rawSourceValue: String(answers.prevEmplEndDate ?? ''),
    },
    {
      controlKey: 'prevEmplDuties',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Funciones en empleo anterior',
      officialQuestionEn: 'Previous Employment Duties',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_ctl00_tbDescribeDuties',
      ceacNameSubstring: 'tbDescribeDuties',
      expectedTagName: 'TEXTAREA',
      value: toCeacAsciiUppercase(String(answers.prevEmplDuties ?? '')),
      rawSourceValue: String(answers.prevEmplDuties ?? ''),
    },
    {
      controlKey: 'attendedSecondaryOrHigher',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: '¿Has asistido a nivel secundario o superior?',
      officialQuestionEn: 'Have you attended any educational institutions at a secondary level or above?',
      officialSectionEn: 'Work / Education / Training',
      ceacId:
        otherEducCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblOtherEduc_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblOtherEduc_1',
      ceacNameSubstring: 'OtherEduc',
      expectedTagName: 'RADIO',
      value: otherEducCeac,
      rawSourceValue: String(answers.attendedSecondaryOrHigher ?? ''),
    },
    {
      controlKey: 'educSchoolName',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Nombre de la institución educativa',
      officialQuestionEn: 'Name of Institution',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_tbxSchoolName',
      ceacIdSuffixes: ['tbxSchoolName'],
      ceacNameSubstring: 'SchoolName',
      expectedTagName: 'INPUT',
      value: cleanCeacOrg(answers.educSchoolName),
      rawSourceValue: String(answers.educSchoolName ?? ''),
    },
    {
      controlKey: 'educStreet',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Dirección de la institución educativa',
      officialQuestionEn: 'Institution Street Address',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_tbxSchoolAddr1',
      ceacIdSuffixes: ['tbxSchoolAddr1'],
      ceacNameSubstring: 'SchoolAddr1',
      expectedTagName: 'INPUT',
      value: toCeacAsciiUppercase(String(answers.educStreet ?? '')).slice(0, 40),
      rawSourceValue: String(answers.educStreet ?? ''),
    },
    {
      controlKey: 'educCity',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Ciudad de la institución educativa',
      officialQuestionEn: 'Institution City',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_tbxSchoolCity',
      ceacIdSuffixes: ['tbxSchoolCity'],
      ceacNameSubstring: 'SchoolCity',
      expectedTagName: 'INPUT',
      value: rawHomeCity,
      rawSourceValue: String(answers.homeCity ?? ''),
    },
    {
      controlKey: 'educState',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Estado de la institución educativa',
      officialQuestionEn: 'Institution State',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_tbxEDUC_INST_ADDR_STATE',
      ceacIdSuffixes: ['tbxEDUC_INST_ADDR_STATE'],
      ceacNameSubstring: 'EDUC_INST_ADDR_STATE',
      expectedTagName: 'INPUT',
      value: homeStateIsNA ? '' : toCeacAsciiUppercase(rawHomeState),
      naCheckboxId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_cbxEDUC_INST_ADDR_STATE_NA',
      isNA: homeStateIsNA,
      rawSourceValue: rawHomeState,
    },
    {
      controlKey: 'educPostal',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Código postal de la institución educativa',
      officialQuestionEn: 'Institution Postal Code',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_tbxEDUC_INST_POSTAL_CD',
      alternateCeacIds: [
        'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_tbxEDUC_INST_ADDR_POSTAL_CD',
      ],
      ceacIdSuffixes: ['tbxEDUC_INST_POSTAL_CD', 'tbxEDUC_INST_ADDR_POSTAL_CD'],
      ceacNameSubstring: 'POSTAL_CD',
      expectedTagName: 'INPUT',
      value: homePostalIsNA ? '' : toCeacAsciiUppercase(rawHomePostal),
      naCheckboxId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_cbxEDUC_INST_POSTAL_CD_NA',
      isNA: homePostalIsNA,
      rawSourceValue: rawHomePostal,
    },
    {
      controlKey: 'educCourseOfStudy',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Plan de estudios / Especialidad',
      officialQuestionEn: 'Course of Study',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_tbxSchoolCourseOfStudy',
      ceacIdSuffixes: ['tbxSchoolCourseOfStudy'],
      ceacNameSubstring: 'SchoolCourseOfStudy',
      expectedTagName: 'INPUT',
      value: cleanCeacOrg(answers.educCourseOfStudy),
      rawSourceValue: String(answers.educCourseOfStudy ?? ''),
    },
    {
      controlKey: 'educStartDay',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Estudios inicio — Día',
      officialQuestionEn: 'Date of Attendance From (Day)',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_ddlSchoolFromDTEDay',
      alternateCeacIds: [
        'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_ddlSchoolFromDay',
        'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_ddlEDUC_INST_FROM_DTEDay',
      ],
      ceacIdSuffixes: ['ddlSchoolFromDTEDay', 'ddlSchoolFromDay', 'ddlEDUC_INST_FROM_DTEDay'],
      ceacNameSubstring: 'From',
      expectedTagName: 'SELECT',
      value: educStartParts?.day || '',
      alternateSelectValue: educStartParts?.dayUnpadded || '',
      rawSourceValue: String(answers.educStartDate ?? ''),
    },
    {
      controlKey: 'educStartMonth',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Estudios inicio — Mes',
      officialQuestionEn: 'Date of Attendance From (Month)',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_ddlSchoolFromDTEMonth',
      alternateCeacIds: [
        'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_ddlSchoolFromMonth',
        'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_ddlEDUC_INST_FROM_DTEMonth',
      ],
      ceacIdSuffixes: ['ddlSchoolFromDTEMonth', 'ddlSchoolFromMonth', 'ddlEDUC_INST_FROM_DTEMonth'],
      ceacNameSubstring: 'From',
      expectedTagName: 'SELECT',
      value: educStartParts?.monthUnpadded || '',
      alternateSelectValue: educStartParts?.monthAbbr || '',
      alternateSelectLabels: educStartParts
        ? [educStartParts.monthAbbr, educStartParts.monthNumeric, educStartParts.monthUnpadded]
        : [],
      rawSourceValue: String(answers.educStartDate ?? ''),
    },
    {
      controlKey: 'educStartYear',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Estudios inicio — Año',
      officialQuestionEn: 'Date of Attendance From (Year)',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_tbxSchoolFromDTEYear',
      alternateCeacIds: [
        'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_tbxSchoolFromYear',
        'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_tbxEDUC_INST_FROM_DTEYear',
      ],
      ceacIdSuffixes: ['tbxSchoolFromDTEYear', 'tbxSchoolFromYear', 'tbxEDUC_INST_FROM_DTEYear'],
      ceacNameSubstring: 'From',
      expectedTagName: 'INPUT',
      value: educStartParts?.year || '',
      rawSourceValue: String(answers.educStartDate ?? ''),
    },
    {
      controlKey: 'educEndDay',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Estudios fin — Día',
      officialQuestionEn: 'Date of Attendance To (Day)',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_ddlSchoolToDTEDay',
      alternateCeacIds: [
        'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_ddlSchoolToDay',
        'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_ddlEDUC_INST_TO_DTEDay',
      ],
      ceacIdSuffixes: ['ddlSchoolToDTEDay', 'ddlSchoolToDay', 'ddlEDUC_INST_TO_DTEDay'],
      ceacNameSubstring: 'To',
      expectedTagName: 'SELECT',
      value: educEndParts?.day || '',
      alternateSelectValue: educEndParts?.dayUnpadded || '',
      rawSourceValue: String(answers.educEndDate ?? ''),
    },
    {
      controlKey: 'educEndMonth',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Estudios fin — Mes',
      officialQuestionEn: 'Date of Attendance To (Month)',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_ddlSchoolToDTEMonth',
      alternateCeacIds: [
        'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_ddlSchoolToMonth',
        'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_ddlEDUC_INST_TO_DTEMonth',
      ],
      ceacIdSuffixes: ['ddlSchoolToDTEMonth', 'ddlSchoolToMonth', 'ddlEDUC_INST_TO_DTEMonth'],
      ceacNameSubstring: 'To',
      expectedTagName: 'SELECT',
      value: educEndParts?.monthUnpadded || '',
      alternateSelectValue: educEndParts?.monthAbbr || '',
      alternateSelectLabels: educEndParts
        ? [educEndParts.monthAbbr, educEndParts.monthNumeric, educEndParts.monthUnpadded]
        : [],
      rawSourceValue: String(answers.educEndDate ?? ''),
    },
    {
      controlKey: 'educEndYear',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Estudios fin — Año',
      officialQuestionEn: 'Date of Attendance To (Year)',
      officialSectionEn: 'Work / Education / Training',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_tbxSchoolToDTEYear',
      alternateCeacIds: [
        'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_tbxSchoolToYear',
        'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl00_tbxEDUC_INST_TO_DTEYear',
      ],
      ceacIdSuffixes: ['tbxSchoolToDTEYear', 'tbxSchoolToYear', 'tbxEDUC_INST_TO_DTEYear'],
      ceacNameSubstring: 'To',
      expectedTagName: 'INPUT',
      value: educEndParts?.year || '',
      rawSourceValue: String(answers.educEndDate ?? ''),
    },
    // --- Work / Education / Training: Additional ---
    {
      controlKey: 'belongsToClanOrTribe',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: '¿Pertenece a un clan o a una tribu?',
      officialQuestionEn: 'Do you belong to a clan or tribe?',
      officialSectionEn: 'Work / Education / Training: Additional',
      ceacId:
        clanTribeCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblCLAN_TRIBE_IND_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblCLAN_TRIBE_IND_1',
      ceacNameSubstring: 'rblCLAN_TRIBE_IND',
      expectedTagName: 'RADIO',
      value: clanTribeCeac,
      rawSourceValue: String(answers.belongsToClanOrTribe ?? ''),
    },
    {
      controlKey: 'clanOrTribeName',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Nombre del clan o tribu',
      officialQuestionEn: 'Clan or Tribe Name',
      officialSectionEn: 'Work / Education / Training: Additional',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxCLAN_TRIBE_NAME',
      ceacIdSuffixes: ['tbxCLAN_TRIBE_NAME'],
      ceacNameSubstring: 'CLAN_TRIBE_NAME',
      expectedTagName: 'INPUT',
      value: clanTribeCeac === 'Y' ? cleanCeacOrg(answers.clanOrTribeName) : '',
      rawSourceValue: String(answers.clanOrTribeName ?? ''),
    },
    {
      controlKey: 'primaryLanguageSpoken',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Nombre del idioma',
      officialQuestionEn: 'Language Name',
      officialSectionEn: 'Work / Education / Training: Additional',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlLANGUAGES_ctl00_tbxLANGUAGE_NAME',
      ceacIdSuffixes: ['tbxLANGUAGE_NAME'],
      ceacNameSubstring: 'LANGUAGE_NAME',
      expectedTagName: 'INPUT',
      value: cleanCeacOrg(answers.primaryLanguageSpoken),
      rawSourceValue: String(answers.primaryLanguageSpoken ?? ''),
    },
    {
      controlKey: 'traveledLastFiveYears',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: '¿Has viajado a algún país o región en los últimos cinco años?',
      officialQuestionEn: 'Have you traveled to any countries/regions within the last five years?',
      officialSectionEn: 'Work / Education / Training: Additional',
      ceacId:
        traveledFiveYrsCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblCOUNTRIES_VISITED_IND_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblCOUNTRIES_VISITED_IND_1',
      ceacNameSubstring: 'rblCOUNTRIES_VISITED_IND',
      expectedTagName: 'RADIO',
      value: traveledFiveYrsCeac,
      rawSourceValue: String(answers.traveledLastFiveYears ?? ''),
    },
    {
      controlKey: 'countryVisitedLastFiveYears',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'País visitado en los últimos 5 años',
      officialQuestionEn: 'Country/Region Visited',
      officialSectionEn: 'Work / Education / Training: Additional',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlCountriesVisited_ctl00_ddlCOUNTRIES_VISITED',
      alternateCeacIds: [
        'ctl00_SiteContentPlaceHolder_FormView1_dtlCOUNTRIES_VISITED_ctl00_ddlCOUNTRIES_VISITED',
        'ctl00_SiteContentPlaceHolder_FormView1_dtlCountriesVisited_ctl00_ddlCountriesVisited',
        'ctl00_SiteContentPlaceHolder_FormView1_dtlCountriesVisited_ctl00_ddlCOUNTRY_VISITED',
      ],
      ceacIdSuffixes: [
        'ddlCOUNTRIES_VISITED',
        'ddlCountriesVisited',
        'ddlCOUNTRY_VISITED',
        'ddlCountryVisited',
      ],
      ceacNameSubstring: 'VISITED',
      expectedTagName: 'SELECT',
      value: traveledFiveYrsCeac === 'Y' ? visitedCountryAlias?.ceacCode || '' : '',
      alternateSelectLabels: traveledFiveYrsCeac === 'Y' ? visitedCountryAlias?.labels || [] : [],
      rawSourceValue: String(answers.countryVisitedLastFiveYears ?? ''),
    },
    {
      controlKey: 'belongedToOrganization',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: '¿Has pertenecido a alguna organización profesional, social o benéfica?',
      officialQuestionEn: 'Have you belonged to, contributed to, or worked for any professional, social, or charitable organization?',
      officialSectionEn: 'Work / Education / Training: Additional',
      ceacId:
        organizationCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblORGANIZATION_IND_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblORGANIZATION_IND_1',
      ceacNameSubstring: 'rblORGANIZATION_IND',
      expectedTagName: 'RADIO',
      value: organizationCeac,
      rawSourceValue: String(answers.belongedToOrganization ?? ''),
    },
    {
      controlKey: 'organizationName',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Nombre de la organización',
      officialQuestionEn: 'Organization Name',
      officialSectionEn: 'Work / Education / Training: Additional',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_dtlORGANIZATIONS_ctl00_tbxORGANIZATION_NAME',
      ceacIdSuffixes: ['tbxORGANIZATION_NAME'],
      ceacNameSubstring: 'ORGANIZATION_NAME',
      expectedTagName: 'INPUT',
      value: organizationCeac === 'Y' ? cleanCeacOrg(answers.organizationName) : '',
      rawSourceValue: String(answers.organizationName ?? ''),
    },
    {
      controlKey: 'hasSpecializedSkills',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: '¿Posee alguna habilidad o formación especializada?',
      officialQuestionEn: 'Do you have any specialized skills or training?',
      officialSectionEn: 'Work / Education / Training: Additional',
      ceacId:
        specializedSkillsCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblSPECIALIZED_SKILLS_IND_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblSPECIALIZED_SKILLS_IND_1',
      ceacNameSubstring: 'rblSPECIALIZED_SKILLS_IND',
      expectedTagName: 'RADIO',
      value: specializedSkillsCeac,
      rawSourceValue: String(answers.hasSpecializedSkills ?? ''),
    },
    {
      controlKey: 'specializedSkillsExplain',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Explicación de habilidades especializadas',
      officialQuestionEn: 'Explain Specialized Skills',
      officialSectionEn: 'Work / Education / Training: Additional',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxSPECIALIZED_SKILLS_EXPL',
      ceacIdSuffixes: ['tbxSPECIALIZED_SKILLS_EXPL'],
      ceacNameSubstring: 'SPECIALIZED_SKILLS_EXPL',
      expectedTagName: 'TEXTAREA',
      value: specializedSkillsCeac === 'Y' ? toCeacAsciiUppercase(String(answers.specializedSkillsExplain ?? '')) : '',
      rawSourceValue: String(answers.specializedSkillsExplain ?? ''),
    },
    {
      controlKey: 'servedInMilitary',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: '¿Alguna vez has prestado servicio militar?',
      officialQuestionEn: 'Have you ever served in the military?',
      officialSectionEn: 'Work / Education / Training: Additional',
      ceacId:
        militaryServiceCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblMILITARY_SERVICE_IND_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblMILITARY_SERVICE_IND_1',
      ceacNameSubstring: 'rblMILITARY_SERVICE_IND',
      expectedTagName: 'RADIO',
      value: militaryServiceCeac,
      rawSourceValue: String(answers.servedInMilitary ?? ''),
    },
    {
      controlKey: 'servedInInsurgentOrg',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: '¿Has estado involucrado con una unidad paramilitar o grupo insurgente?',
      officialQuestionEn: 'Have you ever served in, been a member of, or been involved with a paramilitary unit, vigilante unit, rebel group, guerrilla group, or insurgent organization?',
      officialSectionEn: 'Work / Education / Training: Additional',
      ceacId:
        insurgentOrgCeac === 'Y'
          ? 'ctl00_SiteContentPlaceHolder_FormView1_rblINSURGENT_ORG_IND_0'
          : 'ctl00_SiteContentPlaceHolder_FormView1_rblINSURGENT_ORG_IND_1',
      ceacNameSubstring: 'rblINSURGENT_ORG_IND',
      expectedTagName: 'RADIO',
      value: insurgentOrgCeac,
      rawSourceValue: String(answers.servedInInsurgentOrg ?? ''),
    },
    {
      controlKey: 'insurgentOrgExplain',
      logicalGroup: 'WORK_EDUCATION',
      labelEs: 'Explicación de organización insurgente',
      officialQuestionEn: 'Explain Insurgent Organization Involvement',
      officialSectionEn: 'Work / Education / Training: Additional',
      ceacId: 'ctl00_SiteContentPlaceHolder_FormView1_tbxINSURGENT_ORG_EXPL',
      ceacIdSuffixes: ['tbxINSURGENT_ORG_EXPL'],
      ceacNameSubstring: 'INSURGENT_ORG_EXPL',
      expectedTagName: 'TEXTAREA',
      value: insurgentOrgCeac === 'Y' ? toCeacAsciiUppercase(String(answers.insurgentOrgExplain ?? '')) : '',
      rawSourceValue: String(answers.insurgentOrgExplain ?? ''),
    },
    // --- Security and Background: Part 1 ---
    makeSecNoControl('secDisease', 'rblDisease', 'Enfermedad contagiosa de importancia para la salud pública', 'Communicable disease of public health significance', 'Part 1', secPart1Val, answers.securityHealthFlag),
    makeSecNoControl('secDisorder', 'rblDisorder', 'Trastorno mental o físico que represente una amenaza', 'Mental or physical disorder posing a threat', 'Part 1', secPart1Val, answers.securityHealthFlag),
    makeSecNoControl('secDruguser', 'rblDruguser', 'Consumidor o adicto a las drogas', 'Drug abuser or addict', 'Part 1', secPart1Val, answers.securityHealthFlag),
    // --- Security and Background: Part 2 ---
    makeSecNoControl('secArrested', 'rblArrested', 'Arrestado o condenado por algún delito', 'Arrested or convicted for any offense or crime', 'Part 2', secPart2Val, answers.securityArrestFlag),
    makeSecNoControl('secControlledSubstances', 'rblControlledSubstances', 'Violación de leyes de sustancias controladas', 'Violated law relating to controlled substances', 'Part 2', secPart2Val, answers.securityArrestFlag),
    makeSecNoControl('secProstitution', 'rblProstitution', 'Prostitución o vicio comercializado', 'Prostitution or commercialized vice', 'Part 2', secPart2Val, answers.securityArrestFlag),
    makeSecNoControl('secMoneyLaundering', 'rblMoneyLaundering', 'Lavado de dinero', 'Money laundering', 'Part 2', secPart2Val, answers.securityArrestFlag),
    makeSecNoControl('secHumanTrafficking', 'rblHumanTrafficking', 'Trata de personas', 'Human trafficking offense', 'Part 2', secPart2Val, answers.securityArrestFlag),
    makeSecNoControl('secAssistedSevereTrafficking', 'rblAssistedSevereTrafficking', 'Asistencia en trata de personas', 'Assisted severe human trafficking', 'Part 2', secPart2Val, answers.securityArrestFlag),
    makeSecNoControl('secHumanTraffickingRelated', 'rblHumanTraffickingRelated', 'Beneficio de trata de personas (cónyuge/hijo)', 'Spouse/child benefited from trafficking', 'Part 2', secPart2Val, answers.securityArrestFlag),
    // --- Security and Background: Part 3 ---
    makeSecNoControl('secIllegalActivity', 'rblIllegalActivity', 'Espionaje, sabotaje o violación de controles de exportación', 'Espionage, sabotage, or export control violations', 'Part 3', secPart3to5Val, answers.securityViolationFlag),
    makeSecNoControl('secTerroristActivity', 'rblTerroristActivity', 'Actividades terroristas', 'Terrorist activities', 'Part 3', secPart3to5Val, answers.securityViolationFlag),
    makeSecNoControl('secTerroristSupport', 'rblTerroristSupport', 'Apoyo financiero o material a terroristas', 'Financial or material support to terrorists', 'Part 3', secPart3to5Val, answers.securityViolationFlag),
    makeSecNoControl('secTerroristOrg', 'rblTerroristOrg', 'Miembro o representante de organización terrorista', 'Member or representative of terrorist organization', 'Part 3', secPart3to5Val, answers.securityViolationFlag),
    makeSecNoControl('secTerroristRel', 'rblTerroristRel', 'Cónyuge o hijo de persona involucrada en terrorismo', 'Spouse or child of terrorist', 'Part 3', secPart3to5Val, answers.securityViolationFlag),
    makeSecNoControl('secGenocide', 'rblGenocide', 'Genocidio', 'Genocide', 'Part 3', secPart3to5Val, answers.securityViolationFlag),
    makeSecNoControl('secTorture', 'rblTorture', 'Tortura', 'Torture', 'Part 3', secPart3to5Val, answers.securityViolationFlag),
    makeSecNoControl('secExViolence', 'rblExViolence', 'Ejecuciones extrajudiciales o asesinatos políticos', 'Extrajudicial or political killings', 'Part 3', secPart3to5Val, answers.securityViolationFlag),
    makeSecNoControl('secChildSoldier', 'rblChildSoldier', 'Reclutamiento de niños soldados', 'Child soldiers', 'Part 3', secPart3to5Val, answers.securityViolationFlag),
    makeSecNoControl('secReligiousFreedom', 'rblReligiousFreedom', 'Violaciones de la libertad religiosa', 'Religious freedom violations', 'Part 3', secPart3to5Val, answers.securityViolationFlag),
    makeSecNoControl('secPopulationControls', 'rblPopulationControls', 'Controles coercitivos de población', 'Coercive population controls', 'Part 3', secPart3to5Val, answers.securityViolationFlag),
    makeSecNoControl('secTransplant', 'rblTransplant', 'Trasplante coercitivo de órganos o tejidos', 'Coercive organ or tissue transplantation', 'Part 3', secPart3to5Val, answers.securityViolationFlag),
    // --- Security and Background: Part 4 ---
    makeSecNoControl('secRemovalHearing', 'rblRemovalHearing', 'Sujeto a audiencia de deportación o expulsión', 'Subject of removal or deportation hearing', 'Part 4', secPart3to5Val, answers.securityViolationFlag),
    makeSecNoControl('secImmigrationFraud', 'rblImmigrationFraud', 'Fraude o tergiversación para obtener visa', 'Sought visa by fraud or misrepresentation', 'Part 4', secPart3to5Val, answers.securityViolationFlag),
    makeSecNoControl('secFailToAttend', 'rblFailToAttend', 'Inasistencia a audiencia de deportación', 'Failed to attend removal proceedings', 'Part 4', secPart3to5Val, answers.securityViolationFlag),
    makeSecNoControl('secVisaViolation', 'rblVisaViolation', 'Presencia ilegal o violación de términos de visa', 'Unlawfully present or violated visa terms', 'Part 4', secPart3to5Val, answers.securityViolationFlag),
    makeSecNoControl('secDeport', 'rblDeport', 'Deportado o expulsado de cualquier país', 'Removed or deported from any country', 'Part 4', secPart3to5Val, answers.securityViolationFlag),
    // --- Security and Background: Part 5 ---
    makeSecNoControl('secChildCustody', 'rblChildCustody', 'Retención de custodia de menor ciudadano estadounidense', 'Withheld custody of U.S. citizen child', 'Part 5', secPart3to5Val, answers.securityViolationFlag),
    makeSecNoControl('secVotingViolation', 'rblVotingViolation', 'Votó en EE. UU. violando la ley', 'Voted in U.S. in violation of law', 'Part 5', secPart3to5Val, answers.securityViolationFlag),
    makeSecNoControl('secRenounceExp', 'rblRenounceExp', 'Renunció a ciudadanía de EE. UU. para evitar impuestos', 'Renounced U.S. citizenship to avoid taxation', 'Part 5', secPart3to5Val, answers.securityViolationFlag),
    makeSecNoControl('secAttWoReimb', 'rblAttWoReimb', 'Asistió a escuela pública con visa F-1 sin reembolsar', 'Attended public school on F-1 without reimbursing', 'Part 5', secPart3to5Val, answers.securityViolationFlag),
  ];

  // --- Soporte multi-registro (ctl01, ctl02, ...) para secciones repetibles ---
  const ctlIndex = (idx: number) => `ctl${String(idx + 1).padStart(2, '0')}`;

  if (prevEmployedCeac === 'Y') {
    const extraEmployers = parseRepeatableItems(answers.additionalPrevEmployers);
    extraEmployers.forEach((emp, idx) => {
      const ctl = ctlIndex(idx);
      const startParts = parseCeacDateParts(emp.startDate || '');
      const endParts = parseCeacDateParts(emp.endDate || '');
      const num = idx + 2;
      controls.push(
        {
          controlKey: `multi_prevEmpl_${ctl}_name`,
          logicalGroup: 'WORK_EDUCATION',
          labelEs: `Empleador anterior #${num} — Nombre`,
          officialQuestionEn: `Previous Employer Name (#${num})`,
          officialSectionEn: 'Work / Education / Training',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_${ctl}_tbEmployerName`,
          ceacIdSuffixes: [`${ctl}_tbEmployerName`],
          ceacNameSubstring: `${ctl}$tbEmployerName`,
          expectedTagName: 'INPUT',
          value: cleanCeacOrg(emp.employerName),
          rawSourceValue: emp.employerName || '',
        },
        {
          controlKey: `multi_prevEmpl_${ctl}_street`,
          logicalGroup: 'WORK_EDUCATION',
          labelEs: `Empleador anterior #${num} — Calle`,
          officialQuestionEn: `Previous Employer Street (#${num})`,
          officialSectionEn: 'Work / Education / Training',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_${ctl}_tbEmployerStreetAddress1`,
          ceacIdSuffixes: [`${ctl}_tbEmployerStreetAddress1`],
          ceacNameSubstring: `${ctl}$tbEmployerStreetAddress1`,
          expectedTagName: 'INPUT',
          value: toCeacAsciiUppercase(emp.street || '').slice(0, 40),
          rawSourceValue: emp.street || '',
        },
        {
          controlKey: `multi_prevEmpl_${ctl}_city`,
          logicalGroup: 'WORK_EDUCATION',
          labelEs: `Empleador anterior #${num} — Ciudad`,
          officialQuestionEn: `Previous Employer City (#${num})`,
          officialSectionEn: 'Work / Education / Training',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_${ctl}_tbEmployerCity`,
          ceacIdSuffixes: [`${ctl}_tbEmployerCity`],
          ceacNameSubstring: `${ctl}$tbEmployerCity`,
          expectedTagName: 'INPUT',
          value: rawHomeCity,
          rawSourceValue: String(answers.homeCity ?? ''),
        },
        {
          controlKey: `multi_prevEmpl_${ctl}_state`,
          logicalGroup: 'WORK_EDUCATION',
          labelEs: `Empleador anterior #${num} — Estado`,
          officialQuestionEn: `Previous Employer State (#${num})`,
          officialSectionEn: 'Work / Education / Training',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_${ctl}_tbxPREV_EMPL_ADDR_STATE`,
          ceacIdSuffixes: [`${ctl}_tbxPREV_EMPL_ADDR_STATE`],
          ceacNameSubstring: `${ctl}$tbxPREV_EMPL_ADDR_STATE`,
          expectedTagName: 'INPUT',
          value: homeStateIsNA ? '' : toCeacAsciiUppercase(rawHomeState),
          naCheckboxId: `ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_${ctl}_cbxPREV_EMPL_ADDR_STATE_NA`,
          isNA: homeStateIsNA,
          rawSourceValue: rawHomeState,
        },
        {
          controlKey: `multi_prevEmpl_${ctl}_postal`,
          logicalGroup: 'WORK_EDUCATION',
          labelEs: `Empleador anterior #${num} — Código postal`,
          officialQuestionEn: `Previous Employer Postal Code (#${num})`,
          officialSectionEn: 'Work / Education / Training',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_${ctl}_tbxPREV_EMPL_ADDR_POSTAL_CD`,
          ceacIdSuffixes: [`${ctl}_tbxPREV_EMPL_ADDR_POSTAL_CD`],
          ceacNameSubstring: `${ctl}$tbxPREV_EMPL_ADDR_POSTAL_CD`,
          expectedTagName: 'INPUT',
          value: homePostalIsNA ? '' : toCeacAsciiUppercase(rawHomePostal),
          naCheckboxId: `ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_${ctl}_cbxPREV_EMPL_ADDR_POSTAL_CD_NA`,
          isNA: homePostalIsNA,
          rawSourceValue: rawHomePostal,
        },
        {
          controlKey: `multi_prevEmpl_${ctl}_phone`,
          logicalGroup: 'WORK_EDUCATION',
          labelEs: `Empleador anterior #${num} — Teléfono`,
          officialQuestionEn: `Previous Employer Phone (#${num})`,
          officialSectionEn: 'Work / Education / Training',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_${ctl}_tbEmployerPhone`,
          ceacIdSuffixes: [`${ctl}_tbEmployerPhone`],
          ceacNameSubstring: `${ctl}$tbEmployerPhone`,
          expectedTagName: 'INPUT',
          value: rawPrimaryPhone,
          rawSourceValue: String(answers.primaryPhone ?? ''),
        },
        {
          controlKey: `multi_prevEmpl_${ctl}_title`,
          logicalGroup: 'WORK_EDUCATION',
          labelEs: `Empleador anterior #${num} — Puesto`,
          officialQuestionEn: `Previous Job Title (#${num})`,
          officialSectionEn: 'Work / Education / Training',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_${ctl}_tbJobTitle`,
          ceacIdSuffixes: [`${ctl}_tbJobTitle`],
          ceacNameSubstring: `${ctl}$tbJobTitle`,
          expectedTagName: 'INPUT',
          value: cleanCeacOrg(emp.jobTitle),
          rawSourceValue: emp.jobTitle || '',
        },
        {
          controlKey: `multi_prevEmpl_${ctl}_supSurnameNA`,
          logicalGroup: 'WORK_EDUCATION',
          labelEs: `Empleador anterior #${num} — Apellido supervisor (No lo sé)`,
          officialQuestionEn: `Supervisor Surname Do Not Know (#${num})`,
          officialSectionEn: 'Work / Education / Training',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_${ctl}_tbSupervisorSurname`,
          ceacIdSuffixes: [`${ctl}_tbSupervisorSurname`],
          ceacNameSubstring: `${ctl}$tbSupervisorSurname`,
          expectedTagName: 'INPUT',
          value: '',
          naCheckboxId: `ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_${ctl}_cbxSupervisorSurname_NA`,
          isNA: true,
          rawSourceValue: 'NO LO SE',
        },
        {
          controlKey: `multi_prevEmpl_${ctl}_supGivenNA`,
          logicalGroup: 'WORK_EDUCATION',
          labelEs: `Empleador anterior #${num} — Nombre supervisor (No lo sé)`,
          officialQuestionEn: `Supervisor Given Names Do Not Know (#${num})`,
          officialSectionEn: 'Work / Education / Training',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_${ctl}_tbSupervisorGivenName`,
          ceacIdSuffixes: [`${ctl}_tbSupervisorGivenName`],
          ceacNameSubstring: `${ctl}$tbSupervisorGivenName`,
          expectedTagName: 'INPUT',
          value: '',
          naCheckboxId: `ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_${ctl}_cbxSupervisorGivenName_NA`,
          isNA: true,
          rawSourceValue: 'NO LO SE',
        },
        {
          controlKey: `multi_prevEmpl_${ctl}_startDay`,
          logicalGroup: 'WORK_EDUCATION',
          labelEs: `Empleo anterior #${num} inicio — Día`,
          officialQuestionEn: `Employment Date From Day (#${num})`,
          officialSectionEn: 'Work / Education / Training',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_${ctl}_ddlEmpDateFromDay`,
          ceacIdSuffixes: [`${ctl}_ddlEmpDateFromDay`],
          ceacNameSubstring: `${ctl}$ddlEmpDateFromDay`,
          expectedTagName: 'SELECT',
          value: startParts?.day || '',
          alternateSelectValue: startParts?.dayUnpadded || '',
          rawSourceValue: emp.startDate || '',
        },
        {
          controlKey: `multi_prevEmpl_${ctl}_startMonth`,
          logicalGroup: 'WORK_EDUCATION',
          labelEs: `Empleo anterior #${num} inicio — Mes`,
          officialQuestionEn: `Employment Date From Month (#${num})`,
          officialSectionEn: 'Work / Education / Training',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_${ctl}_ddlEmpDateFromMonth`,
          ceacIdSuffixes: [`${ctl}_ddlEmpDateFromMonth`],
          ceacNameSubstring: `${ctl}$ddlEmpDateFromMonth`,
          expectedTagName: 'SELECT',
          value: startParts?.monthUnpadded || '',
          alternateSelectValue: startParts?.monthAbbr || '',
          alternateSelectLabels: startParts
            ? [startParts.monthAbbr, startParts.monthNumeric, startParts.monthUnpadded]
            : [],
          rawSourceValue: emp.startDate || '',
        },
        {
          controlKey: `multi_prevEmpl_${ctl}_startYear`,
          logicalGroup: 'WORK_EDUCATION',
          labelEs: `Empleo anterior #${num} inicio — Año`,
          officialQuestionEn: `Employment Date From Year (#${num})`,
          officialSectionEn: 'Work / Education / Training',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_${ctl}_tbxEmpDateFromYear`,
          ceacIdSuffixes: [`${ctl}_tbxEmpDateFromYear`],
          ceacNameSubstring: `${ctl}$tbxEmpDateFromYear`,
          expectedTagName: 'INPUT',
          value: startParts?.year || '',
          rawSourceValue: emp.startDate || '',
        },
        {
          controlKey: `multi_prevEmpl_${ctl}_endDay`,
          logicalGroup: 'WORK_EDUCATION',
          labelEs: `Empleo anterior #${num} fin — Día`,
          officialQuestionEn: `Employment Date To Day (#${num})`,
          officialSectionEn: 'Work / Education / Training',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_${ctl}_ddlEmpDateToDay`,
          ceacIdSuffixes: [`${ctl}_ddlEmpDateToDay`],
          ceacNameSubstring: `${ctl}$ddlEmpDateToDay`,
          expectedTagName: 'SELECT',
          value: endParts?.day || '',
          alternateSelectValue: endParts?.dayUnpadded || '',
          rawSourceValue: emp.endDate || '',
        },
        {
          controlKey: `multi_prevEmpl_${ctl}_endMonth`,
          logicalGroup: 'WORK_EDUCATION',
          labelEs: `Empleo anterior #${num} fin — Mes`,
          officialQuestionEn: `Employment Date To Month (#${num})`,
          officialSectionEn: 'Work / Education / Training',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_${ctl}_ddlEmpDateToMonth`,
          ceacIdSuffixes: [`${ctl}_ddlEmpDateToMonth`],
          ceacNameSubstring: `${ctl}$ddlEmpDateToMonth`,
          expectedTagName: 'SELECT',
          value: endParts?.monthUnpadded || '',
          alternateSelectValue: endParts?.monthAbbr || '',
          alternateSelectLabels: endParts
            ? [endParts.monthAbbr, endParts.monthNumeric, endParts.monthUnpadded]
            : [],
          rawSourceValue: emp.endDate || '',
        },
        {
          controlKey: `multi_prevEmpl_${ctl}_endYear`,
          logicalGroup: 'WORK_EDUCATION',
          labelEs: `Empleo anterior #${num} fin — Año`,
          officialQuestionEn: `Employment Date To Year (#${num})`,
          officialSectionEn: 'Work / Education / Training',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_${ctl}_tbxEmpDateToYear`,
          ceacIdSuffixes: [`${ctl}_tbxEmpDateToYear`],
          ceacNameSubstring: `${ctl}$tbxEmpDateToYear`,
          expectedTagName: 'INPUT',
          value: endParts?.year || '',
          rawSourceValue: emp.endDate || '',
        },
        {
          controlKey: `multi_prevEmpl_${ctl}_duties`,
          logicalGroup: 'WORK_EDUCATION',
          labelEs: `Empleo anterior #${num} — Funciones`,
          officialQuestionEn: `Previous Employment Duties (#${num})`,
          officialSectionEn: 'Work / Education / Training',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_${ctl}_tbDescribeDuties`,
          ceacIdSuffixes: [`${ctl}_tbDescribeDuties`],
          ceacNameSubstring: `${ctl}$tbDescribeDuties`,
          expectedTagName: 'TEXTAREA',
          value: toCeacAsciiUppercase(emp.duties || '').slice(0, 4000),
          rawSourceValue: emp.duties || '',
        },
      );
    });
  }

  if (otherEducCeac === 'Y') {
    const extraEducs = parseRepeatableItems(answers.additionalEducations);
    extraEducs.forEach((edu, idx) => {
      const ctl = ctlIndex(idx);
      const startParts = parseCeacDateParts(edu.startDate || '');
      const endParts = parseCeacDateParts(edu.endDate || '');
      const num = idx + 2;
      controls.push(
        {
          controlKey: `multi_educ_${ctl}_name`,
          logicalGroup: 'WORK_EDUCATION',
          labelEs: `Institución educativa #${num} — Nombre`,
          officialQuestionEn: `Name of Institution (#${num})`,
          officialSectionEn: 'Work / Education / Training',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_${ctl}_tbxSchoolName`,
          ceacIdSuffixes: [`${ctl}_tbxSchoolName`],
          ceacNameSubstring: `${ctl}$tbxSchoolName`,
          expectedTagName: 'INPUT',
          value: cleanCeacOrg(edu.schoolName),
          rawSourceValue: edu.schoolName || '',
        },
        {
          controlKey: `multi_educ_${ctl}_street`,
          logicalGroup: 'WORK_EDUCATION',
          labelEs: `Institución educativa #${num} — Calle`,
          officialQuestionEn: `Institution Street (#${num})`,
          officialSectionEn: 'Work / Education / Training',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_${ctl}_tbxSchoolAddr1`,
          ceacIdSuffixes: [`${ctl}_tbxSchoolAddr1`],
          ceacNameSubstring: `${ctl}$tbxSchoolAddr1`,
          expectedTagName: 'INPUT',
          value: toCeacAsciiUppercase(edu.street || '').slice(0, 40),
          rawSourceValue: edu.street || '',
        },
        {
          controlKey: `multi_educ_${ctl}_city`,
          logicalGroup: 'WORK_EDUCATION',
          labelEs: `Institución educativa #${num} — Ciudad`,
          officialQuestionEn: `Institution City (#${num})`,
          officialSectionEn: 'Work / Education / Training',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_${ctl}_tbxSchoolCity`,
          ceacIdSuffixes: [`${ctl}_tbxSchoolCity`],
          ceacNameSubstring: `${ctl}$tbxSchoolCity`,
          expectedTagName: 'INPUT',
          value: rawHomeCity,
          rawSourceValue: String(answers.homeCity ?? ''),
        },
        {
          controlKey: `multi_educ_${ctl}_state`,
          logicalGroup: 'WORK_EDUCATION',
          labelEs: `Institución educativa #${num} — Estado`,
          officialQuestionEn: `Institution State (#${num})`,
          officialSectionEn: 'Work / Education / Training',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_${ctl}_tbxEDUC_INST_ADDR_STATE`,
          ceacIdSuffixes: [`${ctl}_tbxEDUC_INST_ADDR_STATE`],
          ceacNameSubstring: `${ctl}$tbxEDUC_INST_ADDR_STATE`,
          expectedTagName: 'INPUT',
          value: homeStateIsNA ? '' : toCeacAsciiUppercase(rawHomeState),
          naCheckboxId: `ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_${ctl}_cbxEDUC_INST_ADDR_STATE_NA`,
          isNA: homeStateIsNA,
          rawSourceValue: rawHomeState,
        },
        {
          controlKey: `multi_educ_${ctl}_postal`,
          logicalGroup: 'WORK_EDUCATION',
          labelEs: `Institución educativa #${num} — Código postal`,
          officialQuestionEn: `Institution Postal Code (#${num})`,
          officialSectionEn: 'Work / Education / Training',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_${ctl}_tbxEDUC_INST_POSTAL_CD`,
          alternateCeacIds: [
            `ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_${ctl}_tbxEDUC_INST_ADDR_POSTAL_CD`,
          ],
          ceacIdSuffixes: [`${ctl}_tbxEDUC_INST_POSTAL_CD`, `${ctl}_tbxEDUC_INST_ADDR_POSTAL_CD`],
          ceacNameSubstring: `${ctl}$tbxEDUC_INST`,
          expectedTagName: 'INPUT',
          value: homePostalIsNA ? '' : toCeacAsciiUppercase(rawHomePostal),
          naCheckboxId: `ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_${ctl}_cbxEDUC_INST_POSTAL_CD_NA`,
          isNA: homePostalIsNA,
          rawSourceValue: rawHomePostal,
        },
        {
          controlKey: `multi_educ_${ctl}_course`,
          logicalGroup: 'WORK_EDUCATION',
          labelEs: `Institución educativa #${num} — Especialidad`,
          officialQuestionEn: `Course of Study (#${num})`,
          officialSectionEn: 'Work / Education / Training',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_${ctl}_tbxSchoolCourseOfStudy`,
          ceacIdSuffixes: [`${ctl}_tbxSchoolCourseOfStudy`],
          ceacNameSubstring: `${ctl}$tbxSchoolCourseOfStudy`,
          expectedTagName: 'INPUT',
          value: cleanCeacOrg(edu.courseOfStudy),
          rawSourceValue: edu.courseOfStudy || '',
        },
        {
          controlKey: `multi_educ_${ctl}_startDay`,
          logicalGroup: 'WORK_EDUCATION',
          labelEs: `Estudios #${num} inicio — Día`,
          officialQuestionEn: `Date of Attendance From Day (#${num})`,
          officialSectionEn: 'Work / Education / Training',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_${ctl}_ddlSchoolFromDTEDay`,
          alternateCeacIds: [`ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_${ctl}_ddlSchoolFromDay`],
          ceacIdSuffixes: [`${ctl}_ddlSchoolFromDTEDay`, `${ctl}_ddlSchoolFromDay`],
          ceacNameSubstring: `${ctl}$ddlSchoolFrom`,
          expectedTagName: 'SELECT',
          value: startParts?.day || '',
          alternateSelectValue: startParts?.dayUnpadded || '',
          rawSourceValue: edu.startDate || '',
        },
        {
          controlKey: `multi_educ_${ctl}_startMonth`,
          logicalGroup: 'WORK_EDUCATION',
          labelEs: `Estudios #${num} inicio — Mes`,
          officialQuestionEn: `Date of Attendance From Month (#${num})`,
          officialSectionEn: 'Work / Education / Training',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_${ctl}_ddlSchoolFromDTEMonth`,
          alternateCeacIds: [`ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_${ctl}_ddlSchoolFromMonth`],
          ceacIdSuffixes: [`${ctl}_ddlSchoolFromDTEMonth`, `${ctl}_ddlSchoolFromMonth`],
          ceacNameSubstring: `${ctl}$ddlSchoolFrom`,
          expectedTagName: 'SELECT',
          value: startParts?.monthUnpadded || '',
          alternateSelectValue: startParts?.monthAbbr || '',
          alternateSelectLabels: startParts
            ? [startParts.monthAbbr, startParts.monthNumeric, startParts.monthUnpadded]
            : [],
          rawSourceValue: edu.startDate || '',
        },
        {
          controlKey: `multi_educ_${ctl}_startYear`,
          logicalGroup: 'WORK_EDUCATION',
          labelEs: `Estudios #${num} inicio — Año`,
          officialQuestionEn: `Date of Attendance From Year (#${num})`,
          officialSectionEn: 'Work / Education / Training',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_${ctl}_tbxSchoolFromDTEYear`,
          alternateCeacIds: [`ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_${ctl}_tbxSchoolFromYear`],
          ceacIdSuffixes: [`${ctl}_tbxSchoolFromDTEYear`, `${ctl}_tbxSchoolFromYear`],
          ceacNameSubstring: `${ctl}$tbxSchoolFrom`,
          expectedTagName: 'INPUT',
          value: startParts?.year || '',
          rawSourceValue: edu.startDate || '',
        },
        {
          controlKey: `multi_educ_${ctl}_endDay`,
          logicalGroup: 'WORK_EDUCATION',
          labelEs: `Estudios #${num} fin — Día`,
          officialQuestionEn: `Date of Attendance To Day (#${num})`,
          officialSectionEn: 'Work / Education / Training',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_${ctl}_ddlSchoolToDTEDay`,
          alternateCeacIds: [`ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_${ctl}_ddlSchoolToDay`],
          ceacIdSuffixes: [`${ctl}_ddlSchoolToDTEDay`, `${ctl}_ddlSchoolToDay`],
          ceacNameSubstring: `${ctl}$ddlSchoolTo`,
          expectedTagName: 'SELECT',
          value: endParts?.day || '',
          alternateSelectValue: endParts?.dayUnpadded || '',
          rawSourceValue: edu.endDate || '',
        },
        {
          controlKey: `multi_educ_${ctl}_endMonth`,
          logicalGroup: 'WORK_EDUCATION',
          labelEs: `Estudios #${num} fin — Mes`,
          officialQuestionEn: `Date of Attendance To Month (#${num})`,
          officialSectionEn: 'Work / Education / Training',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_${ctl}_ddlSchoolToDTEMonth`,
          alternateCeacIds: [`ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_${ctl}_ddlSchoolToMonth`],
          ceacIdSuffixes: [`${ctl}_ddlSchoolToDTEMonth`, `${ctl}_ddlSchoolToMonth`],
          ceacNameSubstring: `${ctl}$ddlSchoolTo`,
          expectedTagName: 'SELECT',
          value: endParts?.monthUnpadded || '',
          alternateSelectValue: endParts?.monthAbbr || '',
          alternateSelectLabels: endParts
            ? [endParts.monthAbbr, endParts.monthNumeric, endParts.monthUnpadded]
            : [],
          rawSourceValue: edu.endDate || '',
        },
        {
          controlKey: `multi_educ_${ctl}_endYear`,
          logicalGroup: 'WORK_EDUCATION',
          labelEs: `Estudios #${num} fin — Año`,
          officialQuestionEn: `Date of Attendance To Year (#${num})`,
          officialSectionEn: 'Work / Education / Training',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_${ctl}_tbxSchoolToDTEYear`,
          alternateCeacIds: [`ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_${ctl}_tbxSchoolToYear`],
          ceacIdSuffixes: [`${ctl}_tbxSchoolToDTEYear`, `${ctl}_tbxSchoolToYear`],
          ceacNameSubstring: `${ctl}$tbxSchoolTo`,
          expectedTagName: 'INPUT',
          value: endParts?.year || '',
          rawSourceValue: edu.endDate || '',
        },
      );
    });
  }

  if (prevUsTravelCeac === 'Y') {
    const extraVisits = parseRepeatableItems(answers.additionalPrevUsVisits);
    extraVisits.forEach((visit, idx) => {
      const ctl = ctlIndex(idx);
      const visitParts = parseCeacDateParts(visit.visitDate || '');
      const stayDigits = (visit.stayDays || '').replace(/[^0-9]/g, '');
      const num = idx + 2;
      controls.push(
        {
          controlKey: `multi_prevVisit_${ctl}_day`,
          logicalGroup: 'PREVIOUS_US_TRAVEL',
          labelEs: `Visita previa a EE. UU. #${num} — Día`,
          officialQuestionEn: `Previous U.S. Visit Date Day (#${num})`,
          officialSectionEn: 'Previous U.S. Travel',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlPREV_US_VISIT_${ctl}_ddlPREV_US_VISIT_DTEDay`,
          ceacIdSuffixes: [`${ctl}_ddlPREV_US_VISIT_DTEDay`],
          ceacNameSubstring: `${ctl}$ddlPREV_US_VISIT_DTEDay`,
          expectedTagName: 'SELECT',
          value: visitParts?.day || '',
          alternateSelectValue: visitParts?.dayUnpadded || '',
          rawSourceValue: visit.visitDate || '',
        },
        {
          controlKey: `multi_prevVisit_${ctl}_month`,
          logicalGroup: 'PREVIOUS_US_TRAVEL',
          labelEs: `Visita previa a EE. UU. #${num} — Mes`,
          officialQuestionEn: `Previous U.S. Visit Date Month (#${num})`,
          officialSectionEn: 'Previous U.S. Travel',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlPREV_US_VISIT_${ctl}_ddlPREV_US_VISIT_DTEMonth`,
          ceacIdSuffixes: [`${ctl}_ddlPREV_US_VISIT_DTEMonth`],
          ceacNameSubstring: `${ctl}$ddlPREV_US_VISIT_DTEMonth`,
          expectedTagName: 'SELECT',
          value: visitParts?.monthUnpadded || '',
          alternateSelectValue: visitParts?.monthAbbr || '',
          alternateSelectLabels: visitParts
            ? [visitParts.monthAbbr, visitParts.monthNumeric, visitParts.monthUnpadded]
            : [],
          rawSourceValue: visit.visitDate || '',
        },
        {
          controlKey: `multi_prevVisit_${ctl}_year`,
          logicalGroup: 'PREVIOUS_US_TRAVEL',
          labelEs: `Visita previa a EE. UU. #${num} — Año`,
          officialQuestionEn: `Previous U.S. Visit Date Year (#${num})`,
          officialSectionEn: 'Previous U.S. Travel',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlPREV_US_VISIT_${ctl}_tbxPREV_US_VISIT_DTEYear`,
          ceacIdSuffixes: [`${ctl}_tbxPREV_US_VISIT_DTEYear`],
          ceacNameSubstring: `${ctl}$tbxPREV_US_VISIT_DTEYear`,
          expectedTagName: 'INPUT',
          value: visitParts?.year || '',
          rawSourceValue: visit.visitDate || '',
        },
        {
          controlKey: `multi_prevVisit_${ctl}_los`,
          logicalGroup: 'PREVIOUS_US_TRAVEL',
          labelEs: `Visita previa a EE. UU. #${num} — Duración`,
          officialQuestionEn: `Previous U.S. Visit Length of Stay (#${num})`,
          officialSectionEn: 'Previous U.S. Travel',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlPREV_US_VISIT_${ctl}_tbxPREV_US_VISIT_LOS`,
          ceacIdSuffixes: [`${ctl}_tbxPREV_US_VISIT_LOS`],
          ceacNameSubstring: `${ctl}$tbxPREV_US_VISIT_LOS`,
          expectedTagName: 'INPUT',
          value: stayDigits,
          rawSourceValue: visit.stayDays || '',
        },
        {
          controlKey: `multi_prevVisit_${ctl}_losUnit`,
          logicalGroup: 'PREVIOUS_US_TRAVEL',
          labelEs: `Visita previa a EE. UU. #${num} — Unidad (Días)`,
          officialQuestionEn: `Previous U.S. Visit Length Unit (#${num})`,
          officialSectionEn: 'Previous U.S. Travel',
          ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlPREV_US_VISIT_${ctl}_ddlPREV_US_VISIT_LOS_CD`,
          ceacIdSuffixes: [`${ctl}_ddlPREV_US_VISIT_LOS_CD`],
          ceacNameSubstring: `${ctl}$ddlPREV_US_VISIT_LOS_CD`,
          expectedTagName: 'SELECT',
          value: stayDigits ? 'D' : '',
          alternateSelectLabels: stayDigits ? ['DAY(S)', 'DAYS', 'DIAS', 'DÍA(S)'] : [],
          rawSourceValue: stayDigits ? 'D' : '',
        },
      );
    });
  }

  const extraLanguages = parseRepeatableItems(answers.additionalLanguages);
  extraLanguages.forEach((lang, idx) => {
    const ctl = ctlIndex(idx);
    const num = idx + 2;
    controls.push({
      controlKey: `multi_lang_${ctl}`,
      logicalGroup: 'WORK_EDUCATION',
      labelEs: `Idioma adicional #${num}`,
      officialQuestionEn: `Language Name (#${num})`,
      officialSectionEn: 'Work / Education / Training: Additional',
      ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlLANGUAGES_${ctl}_tbxLANGUAGE_NAME`,
      ceacIdSuffixes: [`${ctl}_tbxLANGUAGE_NAME`],
      ceacNameSubstring: `${ctl}$tbxLANGUAGE_NAME`,
      expectedTagName: 'INPUT',
      value: cleanCeacOrg(lang.language),
      rawSourceValue: lang.language || '',
    });
  });

  if (traveledFiveYrsCeac === 'Y') {
    const extraCountries = parseRepeatableItems(answers.additionalCountriesVisited);
    extraCountries.forEach((entry, idx) => {
      const ctl = ctlIndex(idx);
      const num = idx + 2;
      const alias = COUNTRY_CEAC_ALIASES[(entry.country || '').trim()];
      controls.push({
        controlKey: `multi_countryVisited_${ctl}`,
        logicalGroup: 'WORK_EDUCATION',
        labelEs: `País visitado en últimos 5 años #${num}`,
        officialQuestionEn: `Country/Region Visited (#${num})`,
        officialSectionEn: 'Work / Education / Training: Additional',
        ceacId: `ctl00_SiteContentPlaceHolder_FormView1_dtlCountriesVisited_${ctl}_ddlCOUNTRIES_VISITED`,
        alternateCeacIds: [
          `ctl00_SiteContentPlaceHolder_FormView1_dtlCOUNTRIES_VISITED_${ctl}_ddlCOUNTRIES_VISITED`,
          `ctl00_SiteContentPlaceHolder_FormView1_dtlCountriesVisited_${ctl}_ddlCountriesVisited`,
        ],
        ceacIdSuffixes: [
          `${ctl}_ddlCOUNTRIES_VISITED`,
          `${ctl}_ddlCountriesVisited`,
          `${ctl}_ddlCOUNTRY_VISITED`,
        ],
        ceacNameSubstring: `${ctl}$ddl`,
        expectedTagName: 'SELECT',
        value: alias?.ceacCode || '',
        alternateSelectLabels: alias?.labels || [],
        rawSourceValue: entry.country || '',
      });
    });
  }

  const birthPlaceSummary = [ceacBirthCity, birthStateIsNA ? '' : ceacBirthState, countryAlias?.labels[0] || rawBirthCountry]
    .filter(Boolean)
    .join(', ');

  return {
    phase: 'PERSONAL_1_COMPLETE',
    schemaVersion: base.schemaVersion,
    applicationCode,
    generatedAt: new Date().toISOString(),
    autoSubmitEnabled: false,
    autoSignEnabled: false,
    captchaBypassEnabled: false,
    requiresUserConfirmation: true,
    summary: {
      ...base.summary,
      fullNameNative: nativeIsNA ? 'NO APLICA' : rawNative,
      otherNamesUsed: rawOtherNames || '',
      hasTelecode: rawTelecode || '',
      sex: rawSex || '',
      maritalStatus: rawMarital || '',
      birthPlace: birthPlaceSummary,
    },
    controls,
  };
}

export function buildCeacTransferBundle(applicationCode: string, answers: AnswerMap): CeacTransferBundle {
  const items: CeacFieldTransferItem[] = [];

  for (const step of DS160_STEPS) {
    for (const q of step.questions) {
      if (!isQuestionVisible(q, answers)) {
        continue;
      }
      const raw = answers[q.id];
      const rawStr = Array.isArray(raw) ? raw.join(', ').trim() : String(raw || '').trim();
      const transformed =
        q.id === 'passportNumber'
          ? sanitizeCeacPassportNumber(rawStr)
          : transformValueForCeac(rawStr, q.ceacMapping.ceacTransform, q.options);

      items.push({
        internalFieldId: q.id,
        sectionTitleEs: step.sectionTitle,
        labelEs: q.label,
        officialSectionEn: q.ceacMapping.officialSection,
        officialQuestionEn: q.ceacMapping.officialQuestionEn,
        ceacSelectorId: q.ceacMapping.ceacSelectorId,
        rawUserValue: rawStr,
        transformedCeacValue: transformed,
        verifiedStatus: q.ceacMapping.verifiedStatus,
        limitationNote: q.ceacMapping.limitationNote,
      });
    }
  }

  return {
    schemaVersion: QUESTIONNAIRE_VERSION,
    applicationCode,
    generatedAt: new Date().toISOString(),
    officialTargetUrl: 'https://ceac.state.gov/genniv/',
    autoSubmitEnabled: false,
    captchaBypassEnabled: false,
    extensionVerificationNotice:
      'Este paquete de correspondencias está diseñado para la guía de transferencia manual verificada y para la extensión de navegador VisaFácil (Fase 1) supervisada por el usuario. No afirma autorrelleno directo en producción hasta su validación en vivo con la sesión oficial CEAC vigente, nunca elude CAPTCHA ni controles de seguridad, y nunca envía ni firma automáticamente la solicitud.',
    items,
  };
}
