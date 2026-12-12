import { clinicalNotes } from './clinicalNotes';
import { conditions } from './conditions';
import { coverageDetails } from './coverageDetails';
import { eobDetailsUnified } from './eobDetailsUnified';
import { labResults } from './labResults';
import { medications } from './medications';
import { patientDetails } from './patientDetails';

export interface ViewDefinitionEntry {
  key: string;
  displayName: string;
  description: string;
  definition: Record<string, unknown>;
}

export const viewDefinitionRegistry: ViewDefinitionEntry[] = [
  {
    key: 'patient-details',
    displayName: 'Patient',
    description: 'Demographics, contact info, and identifiers',
    definition: patientDetails,
  },
  {
    key: 'coverage-details',
    displayName: 'Coverage',
    description: 'Insurance plans, subscribers, and payors',
    definition: coverageDetails,
  },
  {
    key: 'eob-details-unified',
    displayName: 'Explanation of Benefit',
    description: 'Claims, diagnoses, procedures, and costs',
    definition: eobDetailsUnified,
  },
  {
    key: 'lab-results',
    displayName: 'Lab Results',
    description: 'Lab tests, values, units, reference ranges, and flags',
    definition: labResults,
  },
  {
    key: 'medications',
    displayName: 'Medications',
    description: 'Prescriptions, status, and dosage',
    definition: medications,
  },
  {
    key: 'conditions',
    displayName: 'Conditions',
    description: 'Diagnoses and problems with clinical status',
    definition: conditions,
  },
  {
    key: 'clinical-notes',
    displayName: 'Clinical Notes',
    description: 'Visit notes, summaries, and other clinical documents',
    definition: clinicalNotes,
  },
];

export function getViewDefinitionByKey(key: string) {
  return viewDefinitionRegistry.find((entry) => entry.key === key);
}
