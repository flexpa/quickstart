export const conditions = {
  resourceType: 'ViewDefinition',
  resource: 'Condition',
  name: 'conditions',
  status: 'active',
  select: [
    {
      column: [
        { name: 'id', path: 'id' },
        { name: 'condition', path: 'code.text' },
        { name: 'condition_display', path: "code.coding.display.join(',')" },
        { name: 'code', path: "code.coding.code.join(',')" },
        { name: 'code_system', path: "code.coding.system.join(',')" },
        {
          name: 'clinical_status',
          path: "clinicalStatus.coding.code.join(',')",
        },
        {
          name: 'verification_status',
          path: "verificationStatus.coding.code.join(',')",
        },
        { name: 'category', path: "category.coding.code.join(',')" },
        { name: 'onset', path: 'onset.ofType(dateTime)' },
        { name: 'abatement', path: 'abatement.ofType(dateTime)' },
        { name: 'recorded_date', path: 'recordedDate' },
      ],
    },
  ],
};
