export type FieldType = 'text' | 'textarea' | 'number' | 'select' | 'multiselect' | 'checkbox' | 'json';
export interface Field {
  name: string; label?: string; type?: FieldType; required?: boolean;
  options?: string[];                       // static select
  optionsFrom?: string;                     // admin resource to load options from
  optionLabel?: string;                     // property for option label (default name)
  list?: boolean;                           // show as table column
  readOnly?: boolean;
  hideInForm?: boolean;
}
export interface ResourceConfig { title: string; path: string; fields: Field[]; readOnly?: boolean; noCreate?: boolean; noDelete?: boolean }

const t = (name: string, extra: Partial<Field> = {}): Field => ({ name, type: 'text', ...extra });

export const RESOURCES: Record<string, ResourceConfig> = {
  products: { title: 'Products', path: 'admin/products', fields: [
    t('name', { required: true, list: true }), t('slug', { list: true }),
    t('divisionId', { type: 'select', optionsFrom: 'admin/divisions', label: 'Division', required: true }),
    t('dosageFormId', { type: 'select', optionsFrom: 'admin/dosage-forms', label: 'Dosage form', required: true }),
    t('composition', { type: 'textarea', required: true, list: true }), t('packing', { list: true }), t('mrp', { type: 'number', list: true }),
    t('indications', { type: 'textarea' }), t('whoGmpNotes', { type: 'textarea', label: 'WHO-GMP notes' }), t('imageUrl', { label: 'Image URL' }),
    t('moleculeIds', { type: 'multiselect', optionsFrom: 'admin/molecules', label: 'Molecules' }),
    t('therapeuticCategoryId', { type: 'select', optionsFrom: 'admin/therapeutic-categories', label: 'Therapeutic category (usage)' }),
    t('strength', { list: true }), t('featured', { type: 'checkbox', list: true }), t('published', { type: 'checkbox', list: true }), t('sortOrder', { type: 'number' }),
    t('metaTitle'), t('metaDescription', { type: 'textarea' }), t('faq', { type: 'json', label: 'FAQ (JSON [{q,a}])' }),
  ] },
  'therapeutic-categories': { title: 'Therapeutic categories', path: 'admin/therapeutic-categories', fields: [
    t('name', { required: true, list: true }), t('slug', { list: true }), t('description', { type: 'textarea' }), t('aliases', { label: 'Aliases / synonyms (comma separated)' }), t('metaTitle'), t('metaDescription', { type: 'textarea' }), t('faq', { type: 'json', label: 'FAQ (JSON [{q,a}])' }), t('sortOrder', { type: 'number' }),
  ] },
  molecules: { title: 'Molecules', path: 'admin/molecules', fields: [
    t('name', { required: true, list: true }), t('slug', { list: true }), t('letter', { list: true }), t('therapeuticClass', { list: true }),
    t('description', { type: 'textarea' }), t('therapeuticCategoryId', { type: 'select', optionsFrom: 'admin/therapeutic-categories', label: 'Therapeutic category' }), t('aliases', { label: 'Aliases / synonyms (comma separated)' }), t('metaTitle'), t('metaDescription', { type: 'textarea' }), t('faq', { type: 'json', label: 'FAQ (JSON [{q,a}])' }), t('monograph', { type: 'json', label: 'Monograph (JSON, see prisma/content/README.md)' }),
  ] },
  divisions: { title: 'Divisions', path: 'admin/divisions', fields: [t('name', { required: true, list: true }), t('slug', { list: true }), t('tagline'), t('color', { label: 'Accent colour (hex)' }), t('published', { type: 'checkbox', list: true }), t('sortOrder', { type: 'number', list: true }), t('overview', { type: 'textarea', label: 'Overview (blank line between paragraphs)' }), t('highlights', { label: 'Highlights (comma separated)' }), t('categorySlugs', { label: 'Therapeutic category slugs (comma separated)' }), t('icon'), t('description', { type: 'textarea' }), t('aliases', { label: 'Aliases / synonyms (comma separated)' }), t('metaTitle'), t('metaDescription', { type: 'textarea' }), t('faq', { type: 'json', label: 'FAQ (JSON [{q,a}])' })] },
  gallery: { title: 'Gallery', path: 'admin/gallery', fields: [t('title', { required: true, list: true }), t('imageUrl', { label: 'Image URL', required: true }), t('alt', { label: 'Alt text' }), t('category', { list: true }), t('sortOrder', { type: 'number', list: true }), t('published', { type: 'checkbox', list: true })] },
  careers: { title: 'Careers', path: 'admin/careers', fields: [t('title', { required: true, list: true }), t('location', { list: true }), t('employmentType', { list: true }), t('description', { type: 'textarea' }), t('published', { type: 'checkbox', list: true })] },
  'dosage-forms': { title: 'Dosage forms', path: 'admin/dosage-forms', fields: [t('name', { required: true, list: true }), t('slug', { list: true }), t('description', { type: 'textarea' }), t('aliases', { label: 'Aliases / synonyms (comma separated)' }), t('metaTitle'), t('metaDescription', { type: 'textarea' }), t('faq', { type: 'json', label: 'FAQ (JSON [{q,a}])' })] },
  states: { title: 'States', path: 'admin/states', fields: [t('name', { required: true, list: true }), t('slug', { list: true }), t('abbr', { label: 'Abbreviation (e.g. MP)', list: true }), t('aliases', { label: 'Aliases / synonyms (comma separated)' }), t('intro', { type: 'textarea' }), t('metaTitle'), t('metaDescription', { type: 'textarea' }), t('faq', { type: 'json', label: 'FAQ (JSON [{q,a}])' })] },
  districts: { title: 'Districts', path: 'admin/districts', fields: [
    t('name', { required: true, list: true }), t('slug', { list: true }), t('stateId', { type: 'select', optionsFrom: 'admin/states', label: 'State', required: true }),
    t('availability', { type: 'select', options: ['AVAILABLE', 'LIMITED', 'TAKEN'], list: true }), t('aliases', { label: 'Aliases / synonyms (comma separated)' }), t('intro', { type: 'textarea' }), t('metaTitle'), t('metaDescription', { type: 'textarea' }), t('faq', { type: 'json', label: 'FAQ (JSON [{q,a}])' }),
  ] },
  cities: { title: 'Cities', path: 'admin/cities', fields: [t('name', { required: true, list: true }), t('slug', { list: true }), t('aliases', { label: 'Aliases / synonyms (comma separated)' }), t('intro', { type: 'textarea' }), t('districtId', { type: 'select', optionsFrom: 'admin/districts', label: 'District', required: true })] },
  redirects: { title: 'Redirects', path: 'admin/redirects', fields: [t('from', { required: true, list: true }), t('to', { required: true, list: true }), t('status', { type: 'select', options: ['301', '302'], list: true })] },
  leads: { title: 'Leads', path: 'admin/leads', noCreate: true, noDelete: true, fields: [
    t('name', { list: true, readOnly: true }), t('phone', { list: true, readOnly: true }), t('type', { list: true, readOnly: true }), t('state', { list: true, readOnly: true }),
    t('district', { readOnly: true }), t('email', { readOnly: true }), t('company', { readOnly: true }), t('message', { type: 'textarea', readOnly: true }), t('productSlug', { readOnly: true }),
    t('sourcePath', { readOnly: true }), t('status', { type: 'select', options: ['NEW', 'CONTACTED', 'QUALIFIED', 'CLOSED'], list: true }),
  ] },
  posts: { title: 'Posts', path: 'admin/posts', fields: [
    t('title', { required: true, list: true }), t('slug', { list: true }), t('type', { type: 'select', options: ['ARTICLE', 'MOLECULE_GUIDE', 'REGULATORY_FAQ'], list: true }),
    t('status', { type: 'select', options: ['DRAFT', 'PUBLISHED'], list: true }), t('excerpt', { type: 'textarea' }), t('answerSummary', { type: 'textarea' }),
    t('bodyMarkdown', { type: 'textarea', label: 'Body (Markdown)' }), t('metaTitle'), t('metaDescription', { type: 'textarea' }), t('faq', { type: 'json', label: 'FAQ (JSON [{q,a}])' }),
    t('topic', { type: 'select', options: ['', 'pcd-franchise', 'licences-compliance', 'pricing-tax', 'manufacturing', 'export'], label: 'Guide hub' }), t('lang', { type: 'select', options: ['en', 'hi'], label: 'Language' }),
    t('translationOf', { label: 'Translation of (slug)' }), t('sources', { type: 'json', label: 'Sources (JSON [{title,url}])' }),
  ] },
};
