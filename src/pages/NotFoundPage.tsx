import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import { paths } from '@/routes/paths';

export default function NotFoundPage() {
	const { t } = useTranslation();
	const { pathname } = useLocation();

	return (
		<section className="section tight">
			<div className="container">
				<div className="empty">
					<h1 className="mb-2">{t('notFound.title')}</h1>
					<p className="mb-6">
						{t('notFound.message')} <code dir="ltr">{pathname}</code>
					</p>
					<Link to={paths.home} className="btn btn-primary btn-sm">
						{t('notFound.back')}
					</Link>
				</div>
			</div>
		</section>
	);
}
