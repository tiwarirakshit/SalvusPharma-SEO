import { api } from '@/lib/api';
import { breadcrumbLd, buildMetadata, JsonLd } from '@/lib/seo';
import { EmptyState, PageHeader, Section } from '@/components/ui';
import { LeadForm } from '@/components/Inquiry';

export const revalidate = 300;
export const metadata = buildMetadata({ title: 'Careers', description: 'Current job openings at Salvus Pharma and how to send your details for future roles.', path: '/careers' });

export default async function Careers() {
  const jobs = await api.careers();
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Careers', path: '/careers' }];
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <PageHeader crumbs={crumbs} title="*Careers*" lead="Open roles, and a form to send your details." />
      <Section eyebrow="Openings" title="Current *roles*">
        {jobs.length ? (
          <ul className="grid gap-4 lg:grid-cols-2">
            {jobs.map((j) => (
              <li key={j.id} className="card p-5">
                <h3 className="text-lg font-semibold text-ink">{j.title}</h3>
                <p className="text-sm text-muted">{[j.location, j.employmentType].filter(Boolean).join(' · ')}</p>
                <p className="mt-2 whitespace-pre-line text-sm text-ink-2">{j.description}</p>
              </li>
            ))}
          </ul>
        ) : <EmptyState title="No open roles right now">You can still send your details below.</EmptyState>}
      </Section>
      <Section tone="alt" eyebrow="Apply" title="Send your *details*" lead="Write the role you want and your experience in the message box. We never ask for money to apply.">
        <div className="card max-w-2xl p-6"><LeadForm type="CONTACT" productName="a job application" /></div>
      </Section>
    </>
  );
}
