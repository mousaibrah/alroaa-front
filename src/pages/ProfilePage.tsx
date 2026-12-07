import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { paths } from '@/routes/paths';
import { listMyCertificates } from '../api/certificates';
import { listMyEnrollments } from '../api/enrollments';
import { Permission } from '../auth/permissions';
import { useAuth } from '../auth/useAuth';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { coverClass } from '../components/courses/cover';
import PasswordForm from '../components/profile/PasswordForm';
import ProfileDetailsForm from '../components/profile/ProfileDetailsForm';
import { Skeleton } from '../components/feedback/Skeleton';
import { useApiQuery } from '../hooks/useApiQuery';
import { usePageTitle } from '../hooks/usePageTitle';
import { useLocalize } from '../hooks/useLocalize';
import { firstName, fullName } from '../utils/localized';
import { formatPhone } from '../utils/phone';

// How many programs the "continue learning" panel lists.
const CONTINUE_COUNT = 3;

// Learner dashboard: who you are, how many programs are running or done,
// where to continue, your programs and certificates, and the account settings.
export default function ProfilePage() {
	const { t, i18n } = useTranslation();
	const { l } = useLocalize();
	usePageTitle(t('profile.title'));
	const { user, role, permissions, hasPermission } = useAuth();
	const canEnroll = hasPermission(Permission.ENROLLMENTS_CREATE);

	// Shared with the programs page, so opening the dashboard costs no extra request.
	const enrollments = useApiQuery((signal) => listMyEnrollments(signal), 'enrollments:me', {
		staleMs: 60_000,
		enabled: canEnroll,
	});

	const certificates = useApiQuery((signal) => listMyCertificates(signal), 'certificates:me', {
		staleMs: 60_000,
		enabled: canEnroll,
	});

	const name = user ? fullName(user) : '';
	const initial = (name || '?').charAt(0).toUpperCase();
	const list = enrollments.data ?? [];
	const active = list.filter((e) => e.status === 'active');
	const completed = list.filter((e) => e.status === 'completed');
	const roleLabel = role ? t(`roles.${role}` as never, { defaultValue: role }) : t('profile.learner');

	// dob is a plain YYYY-MM-DD date: format it at UTC so it never shifts a day.
	const formatDate = (value: string, utc = false) =>
		new Intl.DateTimeFormat(i18n.language, {
			dateStyle: 'long',
			timeZone: utc ? 'UTC' : undefined,
		}).format(new Date(value));
	const notSet = <span className="muted">{t('profile.notSet')}</span>;

	const formatPermission = (str: string) =>
		str
			.split('.')
			.reverse()
			.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
			.join(' ');

	const account: { label: string; value: React.ReactNode; ltr?: boolean }[] = [
		{ label: t('profile.name'), value: name },
		{ label: t('auth.email'), value: user?.email, ltr: true },
		{
			label: t('profile.phone'),
			value: user?.phoneNumber ? <bdi dir="ltr">{formatPhone(user.countryCode, user.phoneNumber)}</bdi> : notSet,
		},
		{
			label: t('profile.gender'),
			value: user?.gender === 0 ? t('gender.male') : user?.gender === 1 ? t('gender.female') : notSet,
		},
		{ label: t('profile.dob'), value: user?.dob ? formatDate(user.dob, true) : notSet },
		{ label: t('profile.role'), value: role ? roleLabel : notSet },
		{ label: t('profile.memberSince'), value: user?.createdAt ? formatDate(user.createdAt) : notSet },
	];

	return (
		<>
			<section className="page-head" style={{ paddingBottom: 22 }}>
				<div className="container flex flex-wrap items-end justify-between gap-4">
					<div>
						<h1>{t('profile.greeting', { name: user ? firstName(user) : '' })}</h1>
						<p dir="ltr" className="small mb-0 text-start">
							{user?.email}
						</p>
					</div>
					<div className="flex flex-wrap gap-2">
						<Link className="btn btn-outline btn-sm" to={paths.courses}>
							{t('profile.addProgram')}
						</Link>
						{canEnroll && (
							<a className="btn btn-primary btn-sm" href="#certificates">
								{t('profile.nav.certificates')}
							</a>
						)}
					</div>
				</div>
			</section>

			<section className="section tight">
				<div className="container">
					<div className="dash-layout">
						<aside className="side-nav" aria-label={t('profile.menu')}>
							<div className="user-mini">
								{user?.image ? (
									<img src={user.image} alt={t('profile.image')} className="avatar object-cover" />
								) : (
									<span className="avatar" aria-hidden>
										{initial}
									</span>
								)}
								<span className="min-w-0">
									<b className="truncate">{name}</b>
									<span>{roleLabel}</span>
								</span>
							</div>
							<a href="#overview" className="on" aria-current="page">
								{t('profile.nav.overview')}
							</a>
							{canEnroll && <a href="#programs">{t('profile.nav.programs')}</a>}
							{canEnroll && <a href="#certificates">{t('profile.nav.certificates')}</a>}
							<a href="#account">{t('profile.nav.account')}</a>
							{role === 'admin' && <Link to={paths.admin}>{t('nav.admin')}</Link>}
							<Link to={paths.verify}>{t('profile.nav.verify')}</Link>
							<Link to={paths.home}>{t('profile.nav.home')}</Link>
						</aside>

						<div id="overview" className="min-w-0 scroll-mt-28">
							{canEnroll && (
								<>
									<div className="stat-cards">
										<div className="stat-card">
											<b>{active.length}</b>
											<span>{t('profile.stats.active')}</span>
											<span className="delta block">{t('profile.stats.activeHint')}</span>
										</div>
										<div className="stat-card">
											<b>{completed.length}</b>
											<span>{t('profile.stats.completed')}</span>
											<span className="delta block">{t('profile.stats.completedHint')}</span>
										</div>
										<div className="stat-card">
											<b>{certificates.data?.length ?? 0}</b>
											<span>{t('profile.stats.certificates')}</span>
											<span className="delta block">{t('profile.stats.certificatesHint')}</span>
										</div>
										<div className="stat-card">
											<b>{list.length}</b>
											<span>{t('profile.stats.all')}</span>
											<span className="delta block">{t('profile.stats.allHint')}</span>
										</div>
									</div>

									<div className="panel">
										<div className="mb-1.5 flex items-center justify-between">
											<h2 style={{ margin: 0 }}>{t('profile.continueTitle')}</h2>
											<a className="small" href="#programs">
												{t('profile.nav.programs')}
											</a>
										</div>
										{enrollments.loading && !enrollments.data && <Skeleton className="mt-4 h-24 w-full" />}
										{enrollments.data && active.length === 0 && (
											<div className="mt-4">
												<p className="small muted">{t('profile.noCourses')}</p>
												<Link className="btn btn-primary btn-sm" to={paths.courses}>
													{t('profile.browse')}
												</Link>
											</div>
										)}
										{active.length > 0 && (
											<div className="mt-4">
												{active.slice(0, CONTINUE_COUNT).map((e) => (
													<div key={e.id} className="continue-card">
														<div className={`cc-thumb pattern cc-img ${coverClass(e.courseId)}`} style={{ position: 'relative' }} />
														<div style={{ flex: 1, minWidth: 0 }}>
															<b style={{ display: 'block', fontSize: '0.94rem', color: '#1a4330' }}>
																{l(e, 'courseTitle')}
															</b>
															<span className="small muted">
																{e.paymentRequired ? t('profile.paymentRequired') : t('profile.active')}
															</span>
														</div>
														<Link className="btn btn-primary btn-sm" to={paths.learn(e.courseId)}>
															{t('profile.continue')}
														</Link>
													</div>
												))}
											</div>
										)}
									</div>

									<div id="programs" className="panel mt-6 scroll-mt-28">
										<h2>{t('profile.myCourses')}</h2>
										{enrollments.error != null && !enrollments.data && <ErrorBanner message={t('courses.loadError')} />}
										{enrollments.data && list.length === 0 && <p className="small muted mb-0">{t('profile.noCourses')}</p>}
										{list.length > 0 && (
											<div className="table-wrap">
												<table className="data-table">
													<thead>
														<tr>
															<th>{t('profile.table.program')}</th>
															<th>{t('profile.table.status')}</th>
															<th>
																<span className="sr-only">{t('profile.open')}</span>
															</th>
														</tr>
													</thead>
													<tbody>
														{list.map((e) => (
															<tr key={e.id}>
																<td>
																	<Link to={paths.course(e.courseId)}>{l(e, 'courseTitle')}</Link>
																</td>
																<td>
																	<span className={e.status === 'completed' ? 'tag gold' : 'tag green'}>
																		{e.status === 'completed' ? t('profile.completed') : t('profile.active')}
																	</span>{' '}
																	{e.paymentRequired && <span className="tag red">{t('profile.paymentRequired')}</span>}
																</td>
																<td>
																	<Link to={e.paymentRequired ? paths.course(e.courseId) : paths.learn(e.courseId)}>
																		{e.paymentRequired ? t('profile.pay') : t('profile.open')}
																	</Link>
																</td>
															</tr>
														))}
													</tbody>
												</table>
											</div>
										)}
									</div>

									<div id="certificates" className="panel mt-6 scroll-mt-28">
										<h2>{t('certificate.mine')}</h2>
										{certificates.loading && !certificates.data && (
											<div role="status" aria-label={t('certificate.checking')} className="space-y-3">
												<Skeleton className="h-12 w-full" />
												<Skeleton className="h-12 w-full" />
											</div>
										)}
										{certificates.error != null && !certificates.data && (
											<ErrorBanner message={t('certificate.listError')} />
										)}
										{certificates.data && certificates.data.length === 0 && (
											<p className="small muted mb-0">{t('certificate.none')}</p>
										)}
										{certificates.data && certificates.data.length > 0 && (
											<div>
												{certificates.data.map((c) => (
													<div key={c.code} className="summary-row items-center">
														<span className="min-w-0">
															<b className="block">{l(c, 'courseTitle')}</b>
															<span className="small muted">
																{new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium' }).format(
																	new Date(c.issuedAt)
																)}
																{' · '}
																<bdi dir="ltr">{c.code}</bdi>
															</span>
														</span>
														<Link className="btn btn-outline btn-sm" to={paths.verifyCode(c.code)}>
															{t('certificate.view')}
														</Link>
													</div>
												))}
											</div>
										)}
									</div>
								</>
							)}

							<div id="account" className={canEnroll ? 'panel mt-6 scroll-mt-28' : 'panel scroll-mt-28'}>
								<h2>{t('profile.account')}</h2>
								<dl className="grid gap-4 sm:grid-cols-2" style={{ margin: 0 }}>
									{account.map((row) => (
										<div key={row.label}>
											<dt className="small muted">{row.label}</dt>
											<dd className={row.ltr ? 'm-0 text-start' : 'm-0'} dir={row.ltr ? 'ltr' : undefined}>
												{row.value}
											</dd>
										</div>
									))}
									<div className="sm:col-span-2">
										<dt className="small muted">{t('profile.permissions')}</dt>
										<dd className="m-0 mt-1 flex flex-wrap gap-2">
											{permissions.map((p) => (
												<span key={p} className="tag" dir="ltr">
													{formatPermission(p)}
												</span>
											))}
										</dd>
									</div>
								</dl>
							</div>

							{/* Settings: details and picture, then the password (asks for the
							    current one). The email can't be changed. */}
							{user && (
								<section aria-labelledby="account-settings" className="mt-6 space-y-6">
									<h2 id="account-settings">{t('account.settingsTitle')}</h2>
									<ProfileDetailsForm user={user} />
									<PasswordForm />
								</section>
							)}
						</div>
					</div>
				</div>
			</section>
		</>
	);
}
