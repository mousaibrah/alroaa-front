import { useTranslation } from 'react-i18next';
import ClientLogo from '../components/site/ClientLogo';
import Cta from '../components/site/Cta';
import PageHead from '../components/site/PageHead';
import { CLIENTS } from '../data/site';
import { usePageTitle } from '../hooks/usePageTitle';

export default function ClientsPage() {
	const { t } = useTranslation();
	usePageTitle(t('site.clients.title'));

	return (
		<>
			<PageHead
				title={t('site.clients.title')}
				sub={t('site.clients.sub')}
				crumbs={[{ label: t('site.clients.title') }]}
			/>

			<section className="section">
				<div className="container">
					<div className="grid grid-4">
						{CLIENTS.map((c) => (
							<div key={c.id} className="panel lift text-center">
								<div className="grid h-28 place-items-center">
									<ClientLogo id={c.id} logo={c.logo} className="max-h-24 w-auto object-contain" />
								</div>
								<h3 className="mt-4 mb-0 text-[0.95rem] leading-7">{t(`site.clients.items.${c.id}`)}</h3>
							</div>
						))}
					</div>
				</div>
			</section>

			<Cta />
		</>
	);
}
