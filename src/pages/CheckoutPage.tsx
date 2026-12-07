import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { getCourse } from '../api/courses';
import { confirmMockPayment, getPayment } from '../api/payments';
import type { Payment } from '../types/enrollment';
import { formatPrice } from '../utils/format';
import { fetchQuery } from '@/lib/queryCache';
import { useApiQuery } from '../hooks/useApiQuery';
import { CheckoutSkeleton } from '../components/feedback/skeletons';
import { coverClass } from '../components/courses/cover';
import PageHead from '../components/site/PageHead';
import { paths } from '@/routes/paths';
import { toast } from 'sonner';
import { useLocalize } from '../hooks/useLocalize';

// Stand-in for the payment gateway's hosted page (mock provider only). A real
// gateway redirects away from the app, and returns to the course page.
export default function CheckoutPage() {
	const { t, i18n } = useTranslation();
	const { l } = useLocalize();
	const { paymentId } = useParams();
	const id = Number(paymentId);
	const [result, setResult] = useState<Payment | null>(null);
	const [busy, setBusy] = useState(false);

	const { data, error, loading } = useApiQuery(async (signal) => {
		const payment = await getPayment(id, signal);
		// The course page already loaded this course: reuse it if cached.
		const course = await fetchQuery(
			`course:${payment.courseId}`,
			() => getCourse(payment.courseId),
			60_000
		);
		return { payment, course };
	}, `checkout:${id}`);

	if (loading) return <CheckoutSkeleton />;
	if (error != null || !data) {
		return (
			<section className="section">
				<div className="container">
					<div className="empty">
						<h3>{t('checkout.loadError')}</h3>
						<Link className="btn btn-outline btn-sm" to={paths.courses}>
							{t('courses.back')}
						</Link>
					</div>
				</div>
			</section>
		);
	}

	const payment = result ?? data.payment;
	const price = formatPrice(payment.amount, payment.currency, i18n.language);
	const coursePath = paths.course(payment.courseId);

	const pay = async () => {
		setBusy(true);
		try {
			setResult(await confirmMockPayment(id));
			toast.success(t('toast.paid'));
		} catch {
			toast.error(t('checkout.payError'));
		} finally {
			setBusy(false);
		}
	};

	return (
		<>
			<PageHead
				title={t('checkout.title')}
				crumbs={[
					{ label: t('courses.title'), to: paths.courses },
					{ label: l(data.course, 'title'), to: coursePath },
					{ label: t('checkout.title') },
				]}
			/>
			<section className="section tight">
				<div className="container">
					{payment.status === 'paid' && (
						<div
							role="status"
							className="panel mb-6 motion-safe:animate-fade-up"
							style={{ borderColor: '#bfe0cb', background: '#f0f8f3' }}>
							<h2 style={{ marginTop: 0, color: '#2f7a4f' }}>✓ {t('checkout.success')}</h2>
							<p className="mb-0">{t('checkout.successBody')}</p>
							<div className="mt-3.5 flex flex-wrap gap-2.5">
								<Link className="btn btn-primary" to={paths.learn(payment.courseId)}>
									{t('courses.startLearning')}
								</Link>
								<Link className="btn btn-ghost" to={coursePath}>
									{t('checkout.toCourse')}
								</Link>
							</div>
						</div>
					)}
					<div className="cart-layout">
						<div className="panel">
							<h2>{t('checkout.course')}</h2>
							<div className="cart-item">
								<div className={`ci-thumb pattern cc-img ${coverClass(payment.courseId)}`} style={{ position: 'relative' }}>
									{data.course.thumbnailUrl && <img src={data.course.thumbnailUrl} alt="" />}
								</div>
								<div className="ci-t">
									<b>{l(data.course, 'title')}</b>
									<span>{t('courses.lessonCount', { count: data.course.sections.flatMap((s) => s.lessons).length })}</span>
								</div>
								<span className="ci-price">{price}</span>
							</div>
						</div>

						<div className="panel">
							<h2>{t('checkout.amount')}</h2>
							<div className="summary-row">
								<span>{l(data.course, 'title')}</span>
								<span>{price}</span>
							</div>
							<div className="summary-row total">
								<span>{t('checkout.amount')}</span>
								<span>{price}</span>
							</div>

							{payment.status === 'pending' ? (
								<div className="mt-4">
									<p
										className="small rounded-[11px] border px-3.5 py-3"
										style={{ background: '#fdf9ef', borderColor: '#e6dcc2', color: '#7d6a38' }}>
										{t('checkout.testNotice')}
									</p>
									<button
										type="button"
										className="btn btn-gold btn-lg btn-block"
										onClick={() => void pay()}
										disabled={busy}>
										{busy ? t('checkout.paying') : t('checkout.pay', { price })}
									</button>
									<Link className="btn btn-ghost btn-block mt-2" to={coursePath}>
										{t('checkout.cancel')}
									</Link>
								</div>
							) : payment.status !== 'paid' ? (
								<div className="mt-4">
									<p role="alert" className="err show">
										{t('checkout.failed')}
									</p>
									<Link className="btn btn-outline btn-block mt-2" to={coursePath}>
										{t('checkout.toCourse')}
									</Link>
								</div>
							) : null}
						</div>
					</div>
				</div>
			</section>
		</>
	);
}
