import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { evaluateFullApplication, QUESTIONNAIRE_VERSION } from '../src/shared/ds160Schema';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('VisaFacil2026!', 10);

  // 1. Usuario particular de demostración
  const personalUser = await prisma.user.upsert({
    where: { email: 'solicitante@ejemplo.com' },
    update: {},
    create: {
      email: 'solicitante@ejemplo.com',
      passwordHash,
      fullName: 'María Fernanda García López',
      accountType: 'PERSONAL',
      emailVerified: true,
    },
  });

  const sampleAnswers = {
    embassyLocation: 'MEX_CDMX',
    surname: 'GARCIA LOPEZ',
    givenNames: 'MARIA FERNANDA',
    fullNameNative: 'María Fernanda García López',
    sex: 'F',
    birthDate: '1992-05-14',
    otherNamesUsed: 'NO',
    hasTelecode: 'NO',
    birthCity: 'Guadalajara',
    birthState: 'Jalisco',
    birthCountry: 'MEX',
    nationality: 'MEX',
    nationalIdNumber: 'GALM920514MJCRRL09',
    otherNationality: 'NO',
    otherPermanentResident: 'NO',
    usSsn: 'NO APLICA',
    usTaxId: 'NO APLICA',
    passportType: 'REGULAR',
    passportNumber: 'G84920134',
    passportBookNumber: 'NO APLICA',
    passportCountry: 'MEX',
    passportIssueCity: 'Guadalajara',
    passportIssueDate: '2023-03-10',
    passportExpiryDate: '2033-03-10',
    lostPassportEver: 'NO',
    visaClass: 'B1/B2',
    hasSpecificPlans: 'SI',
    arrivalDate: '2027-04-15',
    arrivalCity: 'New York',
    departureDate: '2027-04-27',
    departureCity: 'New York',
    travelLocations: 'New York, NY',
    stayLengthValue: '12 días',
    usStayStreet: '1500 Broadway, Hotel Marriott Marquis',
    usStayCity: 'New York',
    usStayState: 'NY',
    usStayZip: '10036',
    tripPayer: 'YO_MISMO',
    travelWithOthers: 'NO',
    usContactName: 'New York Marriott Marquis',
    usContactRelation: 'HOTEL_TURISMO',
    usContactPhone: '12123981900',
    homeStreet: 'Av. Chapultepec Sur 480, Depto 12, Col. Americana',
    homeCity: 'Guadalajara',
    homeState: 'Jalisco',
    homePostalCode: '44160',
    homeCountry: 'MEX',
    primaryPhone: '523312345678',
    emailAddress: 'solicitante@ejemplo.com',
    socialMediaPlatform: 'LINKEDIN',
    socialMediaHandle: 'maria-fernanda-garcia',
    mailingSameAsHome: 'SI',
    otherPhones5Years: 'NO',
    otherEmails5Years: 'NO',
    otherSocialMedia: 'NO',
    maritalStatus: 'SOLTERO',
    fatherSurname: 'GARCIA RUIZ',
    fatherGivenName: 'ROBERTO',
    fatherInUs: 'NO',
    motherSurname: 'LOPEZ SANCHEZ',
    motherGivenName: 'ELENA',
    motherInUs: 'NO',
    immediateRelativesInUs: 'NO',
    otherRelativesInUs: 'NO',
    primaryOccupation: 'INGENIERIA_TECH',
    employerOrSchoolName: 'Soluciones Digitales de Occidente S.A.',
    employerAddress: 'Av. Vallarta 3200, Guadalajara, Jalisco',
    workStartDate: '2020-02-01',
    monthlyIncomeLocal: '42000 MXN',
    jobDutiesDescription: 'Coordinación de proyectos de desarrollo de software y arquitectura empresarial.',
    previouslyEmployed: 'NO',
    attendedSecondaryOrHigher: 'NO',
    prevUsTravel: 'SI',
    prevUsTravelDetails: 'Octubre 2022 - 8 días en Orlando, Florida',
    prevUsVisitDate: '2022-10-10',
    prevUsVisitStayDays: '8',
    prevUsDriverLicense: 'NO',
    prevUsVisaIssued: 'SI',
    prevUsVisaIssueDate: '2014-06-20',
    prevUsVisaNumber: 'K9482716',
    prevVisaSameType: 'SI',
    prevVisaSameCountry: 'SI',
    prevVisaTenPrinted: 'SI',
    prevVisaLostOrStolen: 'NO',
    prevVisaCancelled: 'NO',
    immigrantPetitionEver: 'NO',
    prevVisaRefused: 'NO',
    securityHealthFlag: 'NO',
    securityArrestFlag: 'NO',
    securityViolationFlag: 'NO',
  };

  const evalPersonal = evaluateFullApplication(sampleAnswers);

  await prisma.visaApplication.upsert({
    where: { code: 'VF-2026-DEMO01' },
    update: {},
    create: {
      code: 'VF-2026-DEMO01',
      title: 'Renovación Visa B1/B2 — María Fernanda García',
      visaCategory: 'B1/B2',
      questionnaireVersion: QUESTIONNAIRE_VERSION,
      status: 'EN_PREPARACION',
      ownerId: personalUser.id,
      clientFullName: 'María Fernanda García López',
      clientEmail: 'solicitante@ejemplo.com',
      currentStepIndex: 0,
      completionPercent: evalPersonal.completionPercent,
      revision: 1,
      answersJson: JSON.stringify(sampleAnswers),
    },
  });

  // 2. Usuario de Agencia y Agencia con expedientes
  const agencyOwner = await prisma.user.upsert({
    where: { email: 'agencia@visafacil.demo' },
    update: {},
    create: {
      email: 'agencia@visafacil.demo',
      passwordHash,
      fullName: 'Alejandro Mendoza (Director de Agencia)',
      accountType: 'AGENCY',
      emailVerified: true,
    },
  });

  let agency = await prisma.agency.findFirst({
    where: { contactEmail: 'agencia@visafacil.demo' },
  });

  if (!agency) {
    agency = await prisma.agency.create({
      data: {
        name: 'Viajes & Gestión Consular Horizonte',
        taxId: 'VGC-910420-AB1',
        contactEmail: 'agencia@visafacil.demo',
        contactPhone: '+52 55 8000 9000',
        retentionDays: 365,
        members: {
          create: {
            userId: agencyOwner.id,
            role: 'OWNER',
            active: true,
          },
        },
      },
    });

    await prisma.visaApplication.create({
      data: {
        code: 'VF-2026-AG101',
        title: 'Familia Ramírez — Turismo Orlando B1/B2',
        visaCategory: 'B1/B2',
        questionnaireVersion: QUESTIONNAIRE_VERSION,
        status: 'EN_REVISION',
        agencyId: agency.id,
        clientFullName: 'Javier Ramírez Ortiz',
        clientEmail: 'j.ramirez@cliente.com',
        clientPhone: '+52 55 4433 2211',
        clientAuthorized: true,
        assignedAgentId: agencyOwner.id,
        currentStepIndex: 4,
        completionPercent: evalPersonal.completionPercent,
        answersJson: JSON.stringify({
          ...sampleAnswers,
          surname: 'RAMIREZ ORTIZ',
          givenNames: 'JAVIER',
          fullNameNative: 'Javier Ramírez Ortiz',
          sex: 'M',
          passportNumber: 'N99887766',
        }),
      },
    });

    await prisma.visaApplication.create({
      data: {
        code: 'VF-2026-AG102',
        title: 'Sofía Castillo — Viaje de Negocios NY',
        visaCategory: 'B1/B2',
        questionnaireVersion: QUESTIONNAIRE_VERSION,
        status: 'PENDIENTE_DE_INFORMACION',
        agencyId: agency.id,
        clientFullName: 'Sofía Castillo Herrera',
        clientEmail: 'sofia.castillo@empresa.co',
        clientPhone: '+57 310 555 9876',
        clientAuthorized: true,
        assignedAgentId: agencyOwner.id,
        currentStepIndex: 1,
        completionPercent: 25,
        answersJson: JSON.stringify({
          embassyLocation: 'COL_BOG',
          surname: 'CASTILLO HERRERA',
          givenNames: 'SOFIA',
          fullNameNative: 'Sofía Castillo Herrera',
          sex: 'F',
          birthDate: '1988-11-03',
          otherNamesUsed: 'NO',
        }),
      },
    });

    await prisma.auditLog.create({
      data: {
        agencyId: agency.id,
        actorId: agencyOwner.id,
        action: 'SEED_INITIALIZED',
        details: 'Agencia y expedientes iniciales de demostración configurados.',
      },
    });
  }

  console.log('Datos iniciales (seed) creados correctamente.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
