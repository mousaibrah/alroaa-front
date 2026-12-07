import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import PageHead from '../components/site/PageHead';
import { CONTACT } from '../data/site';
import { usePageTitle } from '../hooks/usePageTitle';
import { paths } from '../routes/paths';

// Change this whenever the policy text changes.
const UPDATED = '2026-10-26';

interface PolicySection {
	id: string;
	title: string;
	intro?: string;
	items?: string[];
	outro?: string;
}

export default function PrivacyPage() {
	const { t, i18n } = useTranslation();
	usePageTitle(t('site.privacy.title'));

	const sections = t('site.privacy.sections', { returnObjects: true }) as PolicySection[];
	const updated = new Intl.DateTimeFormat(i18n.resolvedLanguage, { dateStyle: 'long' }).format(
		new Date(`${UPDATED}T00:00:00`)
	);

	return (
		<>
			<PageHead
				title={t('site.privacy.title')}
				sub={t('site.privacy.sub')}
				crumbs={[{ label: t('site.privacy.title') }]}
			/>

			<section className="section tight">
				<div className="container grid items-start gap-9 lg:grid-cols-[15rem_1fr]">
					{/* Table of contents: sticks beside the text on large screens */}
					<nav aria-label={t('site.privacy.toc')} className="hidden lg:block">
						<div className="side-nav">
							<b className="block px-3 pb-2 text-[0.9rem]">{t('site.privacy.toc')}</b>
							{sections.map((s) => (
								<a key={s.id} href={`#${s.id}`}>
									{s.title}
								</a>
							))}
						</div>
					</nav>

					<article className="prose min-w-0">
						<span className="updated">{t('site.privacy.updated', { date: updated })}</span>
						<p>{t('site.privacy.intro')}</p>

						{sections.map((s) => (
							<section key={s.id} id={s.id} className="scroll-mt-28">
								<h3>{s.title}</h3>
								{s.intro && <p>{s.intro}</p>}
								{s.items && (
									<ul>
										{s.items.map((item) => (
											<li key={item}>{item}</li>
										))}
									</ul>
								)}
								{s.outro && <p>{s.outro}</p>}
							</section>
						))}

						<section id="contact" className="panel mt-8 scroll-mt-28">
							<h3 style={{ marginTop: 0 }}>{t('site.privacy.contactTitle')}</h3>
							<p>{t('site.privacy.contactText')}</p>
							<p className="mb-2">
								<a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
								{CONTACT.phones.map((phone) => (
									<span key={phone}>
										{' · '}
										<a dir="ltr" href={`tel:+${phone}`}>
											+{phone}
										</a>
									</span>
								))}
							</p>
							<Link to={paths.contact}>{t('site.privacy.contactLink')}</Link>
						</section>
					</article>
				</div>
			</section>
		</>
	);
}
