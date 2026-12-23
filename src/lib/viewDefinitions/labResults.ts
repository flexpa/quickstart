export const labResults = {
  resourceType: 'ViewDefinition',
  resource: 'Observation',
  name: 'lab-results',
  status: 'active',
  select: [
    {
      column: [
        { name: 'id', path: 'id' },
        { name: 'status', path: 'status' },
        { name: 'test', path: 'code.text' },
        { name: 'test_display', path: "code.coding.display.join(',')" },
        {
          name: 'loinc_code',
          path: "code.coding.where(system='http://loinc.org').code.join(',')",
        },
        { name: 'effective', path: 'effective.ofType(dateTime)' },
        { name: 'issued', path: 'issued' },
        { name: 'value_quantity', path: 'value.ofType(Quantity).value' },
        { name: 'value_unit', path: 'value.ofType(Quantity).unit' },
        { name: 'value_string', path: 'value.ofType(string)' },
        {
          name: 'value_coded',
          path: "value.ofType(CodeableConcept).coding.display.join(',')",
        },
        {
          name: 'reference_range_low',
          path: 'referenceRange.first().low.value',
        },
        {
          name: 'reference_range_high',
          path: 'referenceRange.first().high.value',
        },
        { name: 'reference_range_text', path: 'referenceRange.first().text' },
        {
          name: 'interpretation',
          path: "interpretation.coding.display.join(',')",
        },
        {
          name: 'interpretation_code',
          path: "interpretation.coding.code.join(',')",
        },
        { name: 'performer', path: "performer.display.join(',')" },
      ],
    },
  ],
  where: [{ path: "category.coding.where(code='laboratory').exists()" }],
};
