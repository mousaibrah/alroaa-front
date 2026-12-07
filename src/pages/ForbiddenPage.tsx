import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { paths } from '@/routes/paths';

export default function ForbiddenPage() {
	const { t } = useTranslation();

	return (
		<section className="section tight">
			<div className="container">
				<div className="empty">
					<h1 className="mb-2">{t('forbidden.title')}</h1>
					<p className="mb-6">{t('forbidden.message')}</p>
					<Link to={paths.home} className="btn btn-primary btn-sm">
						{t('notFound.back')}
					</Link>
				</div>
			</div>
		</section>
	);
}
