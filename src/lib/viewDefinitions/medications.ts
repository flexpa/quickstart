export const medications = {
  resourceType: 'ViewDefinition',
  resource: 'MedicationRequest',
  name: 'medications',
  status: 'active',
  select: [
    {
      column: [
        { name: 'id', path: 'id' },
        { name: 'status', path: 'status' },
        { name: 'intent', path: 'intent' },
        { name: 'medication', path: 'medication.ofType(CodeableConcept).text' },
        {
          name: 'medication_display',
          path: "medication.ofType(CodeableConcept).coding.display.join(',')",
        },
        {
          name: 'rxnorm_code',
          path: "medication.ofType(CodeableConcept).coding.where(system='http://www.nlm.nih.gov/research/umls/rxnorm').code.join(',')",
        },
        {
          name: 'medication_reference',
          path: 'medication.ofType(Reference).display',
        },
        { name: 'authored_on', path: 'authoredOn' },
        { name: 'dosage', path: "dosageInstruction.text.join(' | ')" },
        { name: 'requester', path: 'requester.display' },
        { name: 'reason', path: "reasonCode.coding.display.join(',')" },
      ],
    },
  ],
};
