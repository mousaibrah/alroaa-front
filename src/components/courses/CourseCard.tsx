import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import type { Course } from '../../types/courses';
import { formatPrice } from '../../utils/format';
import { paths } from '@/routes/paths';
import { useLocalize } from '../../hooks/useLocalize';
import { coverClass } from './cover';

export default function CourseCard({
	course,
	enrolled = false,
}: {
	course: Course;
	enrolled?: boolean;
}) {
	const { t, i18n } = useTranslation();
	const { l } = useLocalize();
	const to = paths.course(course.id);
	const title = l(course, 'title');
	const description = l(course, 'description');

	return (
		<article className="course-card h-full w-full">
			<Link className="cc-cover" to={to} aria-label={title} tabIndex={-1}>
				<div className={course.thumbnailUrl ? 'pattern cc-img' : `pattern cc-img ${coverClass(course.id)}`}>
					{course.thumbnailUrl && <img src={course.thumbnailUrl} alt="" loading="lazy" decoding="async" />}
				</div>
				{enrolled ? (
					<span className="cc-badge gold">{t('courses.enrolledBadge')}</span>
				) : course.price === 0 ? (
					<span className="cc-badge free">{t('courses.free')}</span>
				) : null}
				{course.status !== 'published' && <span className="cc-lvl">{t(`courses.status.${course.status}`)}</span>}
			</Link>
			<div className="cc-body">
				<span className="cc-track">{t('courses.eyebrow')}</span>
				<h3 className="cc-title">
					<Link to={to}>{title}</Link>
				</h3>
				{description && <p className="cc-meta mb-0 line-clamp-2">{description}</p>}
				<div className="cc-foot">
					<span className="price">
						{course.price === 0 ? t('courses.free') : formatPrice(course.price, course.currency, i18n.language)}
					</span>
					<Link className="link-more small" to={to}>
						{t('courses.viewProgram')} {i18n.dir() === 'rtl' ? '←' : '→'}
					</Link>
				</div>
			</div>
		</article>
	);
}
