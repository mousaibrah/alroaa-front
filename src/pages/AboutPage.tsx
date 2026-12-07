import { useTranslation } from 'react-i18next';
import { fetchAllCourses } from '../api/courses';
import Cta from '../components/site/Cta';
import PageHead from '../components/site/PageHead';
import { CONTACT } from '../data/site';
import { useApiQuery } from '../hooks/useApiQuery';
import { usePageTitle } from '../hooks/usePageTitle';

export default function AboutPage() {
	const { t } = useTranslation();
	usePageTitle(t('site.about.title'));
	// Shared with the programs page; gives the real program counts below.
	const courses = useApiQuery((signal) => fetchAllCourses({}, signal), 'courses:published', {
		staleMs: 60_000,
	});

	const how = t('site.about.how', { returnObjects: true }) as { title: string; text: string }[];
	const ach = t('site.consulting.ach.items', { returnObjects: true }) as { value: string; label: string }[];
	const numbers = [
		...(courses.data
			? [
					{ value: String(courses.data.length), label: t('site.about.numbers.programs') },
					{
						value: String(courses.data.filter((c) => c.price === 0).length),
						label: t('site.about.numbers.free'),
					},
				]
			: []),
		ach[9],
		ach[0],
	];

	return (
		<>
			<PageHead
				title={t('site.about.heading')}
				sub={t('site.about.sub')}
				crumbs={[{ label: t('site.about.title') }]}
			/>

			<section className="section">
				<div className="container grid items-start gap-9 lg:grid-cols-[1.1fr_0.9fr]">
					<div className="prose">
						<h2>{t('site.about.whatTitle')}</h2>
						<p>{t('site.about.what')}</p>
						<h2>{t('site.about.edgeTitle')}</h2>
						<p>{t('site.about.edge')}</p>
						<h2>{t('site.about.missionTitle')}</h2>
						<p>{t('site.about.mission')}</p>
						<h2>{t('site.about.visionTitle')}</h2>
						<p>{t('site.about.vision')}</p>
						<h2>{t('site.about.howTitle')}</h2>
						<ul>
							{how.map((item) => (
								<li key={item.title}>
									<b>{item.title}</b> {item.text}
								</li>
							))}
						</ul>
						<h2>{t('site.about.govTitle')}</h2>
						<p>{t('site.about.gov')}</p>
					</div>
					<aside>
						<div className="panel">
							<h3>{t('site.about.numbersTitle')}</h3>
							<div className="grid grid-2" style={{ gap: 10 }}>
								{numbers.map((n) => (
									<div key={n.label} className="stat-card">
										<b>{n.value}</b>
										<span>{n.label}</span>
									</div>
								))}
							</div>
						</div>
						<div className="panel mt-6">
							<h3>{t('site.about.contactTitle')}</h3>
							<p className="small mb-0">
								{t('site.contact.addressValue')}
								<br />
								<a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
								<br />
								<span className="muted">{t('site.about.company')}</span>
							</p>
						</div>
					</aside>
				</div>
			</section>

			<Cta />
		</>
	);
}
