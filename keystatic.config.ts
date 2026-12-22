import { collection, config, fields } from '@keystatic/core';

const seoFields = {
  title: fields.slug({ name: { label: 'Title' } }),
  heading: fields.text({
    label: 'On-page heading',
    description: 'Used as the H1 when it differs from the SEO title.',
  }),
  description: fields.text({
    label: 'Meta description',
    multiline: true,
    validation: { isRequired: true },
  }),
  draft: fields.checkbox({ label: 'Draft', defaultValue: false }),
  noindex: fields.checkbox({
    label: 'Hide from search engines',
    defaultValue: false,
  }),
};

const useCloud = import.meta.env.PUBLIC_KEYSTATIC_STORAGE === 'cloud';

export default config({
  storage: useCloud ? { kind: 'cloud' } : { kind: 'local' },
  cloud: {
    project:
      import.meta.env.PUBLIC_KEYSTATIC_CLOUD_PROJECT ??
      'digital-mavens/digitalmavens-astro',
  },
  collections: {
    pages: collection({
      label: 'Pages',
      slugField: 'title',
      path: 'src/content/pages/*',
      format: { contentField: 'content' },
      schema: {
        ...seoFields,
        updatedDate: fields.date({ label: 'Updated date' }),
        content: fields.markdoc({ label: 'Content' }),
      },
    }),
    posts: collection({
      label: 'Posts',
      slugField: 'title',
      path: 'src/content/posts/*',
      format: { contentField: 'content' },
      schema: {
        ...seoFields,
        pubDate: fields.date({
          label: 'Publish date',
          validation: { isRequired: true },
        }),
        updatedDate: fields.date({ label: 'Updated date' }),
        author: fields.text({
          label: 'Author',
          defaultValue: 'Digital Mavens',
        }),
        categories: fields.array(fields.text({ label: 'Category' }), {
          label: 'Categories',
          itemLabel: (props) => props.value,
        }),
        tags: fields.array(fields.text({ label: 'Tag' }), {
          label: 'Tags',
          itemLabel: (props) => props.value,
        }),
        content: fields.markdoc({ label: 'Content' }),
      },
    }),
    services: collection({
      label: 'Services',
      slugField: 'title',
      path: 'src/content/services/*',
      format: { contentField: 'content' },
      schema: {
        ...seoFields,
        updatedDate: fields.date({ label: 'Updated date' }),
        content: fields.markdoc({ label: 'Content' }),
      },
    }),
    caseStudies: collection({
      label: 'Case studies',
      slugField: 'title',
      path: 'src/content/caseStudies/*',
      format: { contentField: 'content' },
      schema: {
        ...seoFields,
        client: fields.text({
          label: 'Client',
          validation: { isRequired: true },
        }),
        pubDate: fields.date({ label: 'Publish date' }),
        updatedDate: fields.date({ label: 'Updated date' }),
        content: fields.markdoc({ label: 'Content' }),
      },
    }),
    reviews: collection({
      label: 'Reviews',
      slugField: 'title',
      path: 'src/content/reviews/*',
      format: { contentField: 'content' },
      schema: {
        ...seoFields,
        client: fields.text({
          label: 'Client',
          validation: { isRequired: true },
        }),
        rating: fields.integer({
          label: 'Rating',
          validation: { min: 1, max: 5 },
        }),
        content: fields.markdoc({ label: 'Content' }),
      },
    }),
    team: collection({
      label: 'Team',
      slugField: 'name',
      path: 'src/content/team/*',
      format: { contentField: 'content' },
      schema: {
        name: fields.slug({ name: { label: 'Name' } }),
        role: fields.text({
          label: 'Role',
          validation: { isRequired: true },
        }),
        description: fields.text({
          label: 'Short bio',
          multiline: true,
          validation: { isRequired: true },
        }),
        draft: fields.checkbox({ label: 'Draft', defaultValue: false }),
        content: fields.markdoc({ label: 'Full bio' }),
      },
    }),
  },
});
