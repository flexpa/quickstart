export const clinicalNotes = {
  resourceType: 'ViewDefinition',
  resource: 'DocumentReference',
  name: 'clinical-notes',
  status: 'active',
  select: [
    {
      column: [
        { name: 'id', path: 'id' },
        { name: 'status', path: 'status' },
        { name: 'type', path: 'type.text' },
        { name: 'type_display', path: "type.coding.display.join(',')" },
        { name: 'category', path: "category.coding.display.join(',')" },
        { name: 'date', path: 'date' },
        { name: 'description', path: 'description' },
        { name: 'author', path: "author.display.join(',')" },
        { name: 'facility', path: 'context.facilityType.text' },
        { name: 'period_start', path: 'context.period.start' },
        { name: 'title', path: "content.attachment.title.join(' | ')" },
        {
          name: 'content_type',
          path: "content.attachment.contentType.join(',')",
        },
        { name: 'url', path: "content.attachment.url.join(',')" },
      ],
    },
  ],
};
