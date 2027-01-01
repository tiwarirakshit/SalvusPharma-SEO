import { Role } from '@prisma/client';

export interface ResourceDef {
  delegate: string;
  search: string[];
  fields: string[];
  required: string[];
  numbers?: string[];
  arrays?: string[]; // String[] columns; accepts array or comma-separated string
  nullable?: string[]; // empty string -> null
  booleans?: string[];
  include?: object;
  orderBy: object;
  roles: Role[];
  readOnlyCreate?: boolean; // no POST/DELETE
  slugFrom?: string;
}

const ALL: Role[] = ['SUPER_ADMIN', 'EDITOR', 'SEO_MANAGER'];
const ED: Role[] = ['SUPER_ADMIN', 'EDITOR'];
const SEO: Role[] = ['SUPER_ADMIN', 'SEO_MANAGER'];

export const RESOURCES: Record<string, ResourceDef> = {
  products: {
    delegate: 'product',
    search: ['name', 'composition', 'slug'],
    fields: ['name', 'slug', 'divisionId', 'dosageFormId', 'therapeuticCategoryId', 'composition', 'strength', 'packing', 'mrp', 'indications', 'whoGmpNotes', 'imageUrl', 'metaTitle', 'metaDescription', 'published', 'featured', 'sortOrder', 'faq'],
    required: ['name', 'divisionId', 'dosageFormId', 'composition'],
    numbers: ['mrp', 'sortOrder'],
    booleans: ['published', 'featured'],
    nullable: ['therapeuticCategoryId'],
    include: { division: { select: { slug: true, name: true } }, dosageForm: { select: { slug: true, name: true } }, therapeuticCategory: { select: { slug: true, name: true } }, molecules: { select: { id: true, slug: true, name: true } } },
    orderBy: { updatedAt: 'desc' },
    roles: ED,
    slugFrom: 'name',
  },
  molecules: {
    delegate: 'molecule',
    search: ['name', 'slug'],
    fields: ['name', 'slug', 'letter', 'description', 'therapeuticClass', 'therapeuticCategoryId', 'aliases', 'metaTitle', 'metaDescription', 'faq', 'monograph'],
        arrays: ['aliases'],
    nullable: ['therapeuticCategoryId'],
    required: ['name'],
    orderBy: { name: 'asc' },
    roles: ED,
    slugFrom: 'name',
  },
  divisions: {
    delegate: 'division',
    search: ['name', 'slug'],
    fields: ['name', 'slug', 'tagline', 'description', 'overview', 'icon', 'color', 'highlights', 'categorySlugs', 'published', 'sortOrder', 'aliases', 'metaTitle', 'metaDescription', 'faq'],
    arrays: ['aliases', 'highlights', 'categorySlugs'],
    required: ['name'],
    numbers: ['sortOrder'],
    booleans: ['published'],
    orderBy: { sortOrder: 'asc' },
    roles: ED,
    slugFrom: 'name',
  },
  gallery: {
    delegate: 'galleryImage',
    search: ['title', 'category'],
    fields: ['title', 'imageUrl', 'alt', 'category', 'sortOrder', 'published'],
    required: ['title', 'imageUrl'],
    numbers: ['sortOrder'],
    booleans: ['published'],
    orderBy: { sortOrder: 'asc' },
    roles: ED,
  },
  careers: {
    delegate: 'jobOpening',
    search: ['title', 'location'],
    fields: ['title', 'location', 'employmentType', 'description', 'published'],
    required: ['title'],
    booleans: ['published'],
    orderBy: { createdAt: 'desc' },
    roles: ED,
  },
  'dosage-forms': {
    delegate: 'dosageForm',
    search: ['name', 'slug'],
    fields: ['name', 'slug', 'description', 'aliases', 'metaTitle', 'metaDescription', 'faq'],
        arrays: ['aliases'],
    required: ['name'],
    orderBy: { name: 'asc' },
    roles: ED,
    slugFrom: 'name',
  },
  states: {
    delegate: 'state',
    search: ['name', 'slug'],
    fields: ['name', 'slug', 'abbr', 'aliases', 'intro', 'metaTitle', 'metaDescription', 'faq'],
        arrays: ['aliases'],
    required: ['name'],
    orderBy: { name: 'asc' },
    roles: ED,
    slugFrom: 'name',
  },
  districts: {
    delegate: 'district',
    search: ['name', 'slug'],
    fields: ['name', 'slug', 'aliases', 'intro', 'availability', 'faq', 'metaTitle', 'metaDescription', 'stateId'],
        arrays: ['aliases'],
    required: ['name', 'stateId'],
    include: { state: { select: { slug: true, name: true } } },
    orderBy: { name: 'asc' },
    roles: ED,
    slugFrom: 'name',
  },
  cities: {
    delegate: 'city',
    search: ['name', 'slug'],
    fields: ['name', 'slug', 'aliases', 'intro', 'districtId'],
        arrays: ['aliases'],
    required: ['name', 'districtId'],
    include: { district: { select: { slug: true, name: true } } },
    orderBy: { name: 'asc' },
    roles: ED,
    slugFrom: 'name',
  },
  'therapeutic-categories': {
    delegate: 'therapeuticCategory',
    search: ['name', 'slug'],
    fields: ['name', 'slug', 'description', 'aliases', 'metaTitle', 'metaDescription', 'faq', 'sortOrder'],
    required: ['name'],
    numbers: ['sortOrder'],
    arrays: ['aliases'],
    orderBy: { sortOrder: 'asc' },
    roles: ED,
    slugFrom: 'name',
  },
  redirects: {
    delegate: 'redirect',
    search: ['from', 'to'],
    fields: ['from', 'to', 'status'],
    required: ['from', 'to'],
    numbers: ['status'],
    orderBy: { createdAt: 'desc' },
    roles: SEO,
  },
  leads: {
    delegate: 'lead',
    search: ['name', 'phone', 'email', 'company', 'state', 'district'],
    fields: ['status'],
    required: [],
    orderBy: { createdAt: 'desc' },
    roles: ALL,
    readOnlyCreate: true,
  },
  posts: {
    delegate: 'post',
    search: ['title', 'slug', 'keyword'],
    fields: ['title', 'slug', 'excerpt', 'type', 'status', 'keyword', 'answerSummary', 'bodyMarkdown', 'faq', 'metaTitle', 'metaDescription', 'canonicalUrl', 'ogImage', 'jsonLd', 'moleculeId', 'publishedAt', 'topic', 'lang', 'translationOf', 'sources'],
    required: ['title'],
    orderBy: { updatedAt: 'desc' },
    roles: [...ED, 'SEO_MANAGER'],
    slugFrom: 'title',
  },
};
