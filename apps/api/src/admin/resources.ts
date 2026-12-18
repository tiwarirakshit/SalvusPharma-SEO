import { Role } from '@prisma/client';

export interface ResourceDef {
  delegate: string;
  search: string[];
  fields: string[];
  required: string[];
  numbers?: string[];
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
    fields: ['name', 'slug', 'divisionId', 'dosageFormId', 'composition', 'packing', 'mrp', 'indications', 'whoGmpNotes', 'imageUrl', 'metaTitle', 'metaDescription', 'published'],
    required: ['name', 'divisionId', 'dosageFormId', 'composition'],
    numbers: ['mrp'],
    booleans: ['published'],
    include: { division: { select: { slug: true, name: true } }, dosageForm: { select: { slug: true, name: true } }, molecules: { select: { id: true, slug: true, name: true } } },
    orderBy: { updatedAt: 'desc' },
    roles: ED,
    slugFrom: 'name',
  },
  molecules: {
    delegate: 'molecule',
    search: ['name', 'slug'],
    fields: ['name', 'slug', 'letter', 'description', 'therapeuticClass', 'faq'],
    required: ['name'],
    orderBy: { name: 'asc' },
    roles: ED,
    slugFrom: 'name',
  },
  divisions: {
    delegate: 'division',
    search: ['name', 'slug'],
    fields: ['name', 'slug', 'description', 'icon', 'sortOrder'],
    required: ['name'],
    numbers: ['sortOrder'],
    orderBy: { sortOrder: 'asc' },
    roles: ED,
    slugFrom: 'name',
  },
  'dosage-forms': {
    delegate: 'dosageForm',
    search: ['name', 'slug'],
    fields: ['name', 'slug'],
    required: ['name'],
    orderBy: { name: 'asc' },
    roles: ED,
    slugFrom: 'name',
  },
  states: {
    delegate: 'state',
    search: ['name', 'slug'],
    fields: ['name', 'slug', 'intro'],
    required: ['name'],
    orderBy: { name: 'asc' },
    roles: ED,
    slugFrom: 'name',
  },
  districts: {
    delegate: 'district',
    search: ['name', 'slug'],
    fields: ['name', 'slug', 'intro', 'availability', 'faq', 'stateId'],
    required: ['name', 'stateId'],
    include: { state: { select: { slug: true, name: true } } },
    orderBy: { name: 'asc' },
    roles: ED,
    slugFrom: 'name',
  },
  cities: {
    delegate: 'city',
    search: ['name', 'slug'],
    fields: ['name', 'slug', 'districtId'],
    required: ['name', 'districtId'],
    include: { district: { select: { slug: true, name: true } } },
    orderBy: { name: 'asc' },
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
    fields: ['title', 'slug', 'excerpt', 'type', 'status', 'keyword', 'answerSummary', 'bodyMarkdown', 'faq', 'metaTitle', 'metaDescription', 'canonicalUrl', 'ogImage', 'jsonLd', 'moleculeId', 'publishedAt'],
    required: ['title'],
    orderBy: { updatedAt: 'desc' },
    roles: [...ED, 'SEO_MANAGER'],
    slugFrom: 'title',
  },
};
