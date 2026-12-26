import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { paths } from '@/routes/paths';
import { ApiError } from '../api/client';
import { fetchAllCourses, getCourse } from '../api/courses';
import { Permission } from '../auth/permissions';
import { useAuth } from '../auth/useAuth';
import CourseCard from '../components/courses/CourseCard';
import EnrollButton from '../components/courses/EnrollButton';
import ExamList from '../components/courses/ExamList';
import UnlockButton from '../components/courses/UnlockButton';
import VideoPlayer from '../components/video/VideoPlayer';
import { CourseDetailSkeleton } from '../components/feedback/skeletons';
import { CtaConsult } from '../components/site/Cta';
import { Breadcrumb } from '../components/site/PageHead';
import { useApiQuery } from '../hooks/useApiQuery';
import { usePageTitle } from '../hooks/usePageTitle';
import { formatPrice } from '../utils/format';
import { useLocalize } from '../hooks/useLocalize';

type Tab = 'overview' | 'content' | 'exams';

// The page a learner sees before opening the lessons: what the program is,
// what is inside it, and the one action that fits their situation (enroll,
// pay, or continue). The lessons player lives at paths.learn(id).
export default function CourseOverviewPage() {
	const { t, i18n } = useTranslation();
	const { l } = useLocalize();
	const { id } = useParams();
	const courseId = Number(id);
	const navigate = useNavigate();
	const { user, role, hasPermission, isAuthenticated } = useAuth();
	const [tab, setTab] = useState<Tab>('overview');
	// Curriculum sections that are open; the first one starts open.
	const [openSections, setOpenSections] = useState<Set<number> | null>(null);

	const {
		data: course,
		error,
		loading,
		reload,
	} = useApiQuery((signal) => getCourse(courseId, signal), `course:${courseId}`);
	// Shared with the programs page; used for the "related programs" row.
	const catalogue = useApiQuery((signal) => fetchAllCourses({}, signal), 'courses:published', {
		staleMs: 60_000,
	});
	usePageTitle(course ? l(course, 'title') : t('courses.title'));

	if (loading) return <CourseDetailSkeleton />;
	if (error != null || !course) {
		const notFound = error instanceof ApiError && error.status === 404;
		return (
			<section className="section">
				<div className="container">
					<div className="empty">
						<h3>{t(notFound ? 'courses.notFound' : 'courses.loadError')}</h3>
						<Link className="btn btn-outline btn-sm" to={paths.courses}>
							{t('courses.back')}
						</Link>
					</div>
				</div>
			</section>
		);
	}

	const canManage = role === 'admin' || course.authorId === user?.id;
	const isLearner = course.hasAccess && !canManage;
	const canEnroll = hasPermission(Permission.ENROLLMENTS_CREATE);
	const isFree = course.price === 0;
	const price = formatPrice(course.price, course.currency, i18n.language);

	const lessons = course.sections.flatMap((s) => s.lessons);
	const completed = lessons.filter((l) => l.completed).length;
	const percent = lessons.length ? Math.round((completed / lessons.length) * 100) : 0;
	const minutesOf = (sec: number) => Math.round(sec / 60);
	const totalMinutes = minutesOf(lessons.reduce((sum, l) => sum + (l.durationSec ?? 0), 0));
	const duration =
		totalMinutes === 0
			? null
			: totalMinutes < 60
				? t('courses.durationMinutes', { value: totalMinutes })
				: t('courses.durationHours', { value: Math.round(totalMinutes / 6) / 10 });

	const learn = paths.learn(course.id);
	const started = completed > 0;
	const title = l(course, 'title');
	const description = l(course, 'description');
	const opened = openSections ?? new Set(course.sections.slice(0, 1).map((s) => s.id));
	const toggleSection = (sectionId: number) => {
		const next = new Set(opened);
		if (next.has(sectionId)) next.delete(sectionId);
		else next.add(sectionId);
		setOpenSections(next);
	};
	const related = (catalogue.data ?? []).filter((c) => c.id !== course.id).slice(0, 3);
	const lessonCount = (n: number) => t('courses.lessonCount', { count: n });

	const copyLink = async () => {
		try {
			await navigator.clipboard.writeText(window.location.href);
			toast.success(t('courses.share.copied'));
		} catch {
			toast.error(window.location.href);
		}
	};

	// The one action of the purchase card.
	const action = !isAuthenticated ? (
		// Guests can read the programme; opening the lessons needs an account.
		<>
			<p className="small muted">{t('courses.signInToLearn')}</p>
			<Link className="btn btn-primary btn-lg btn-block" to={paths.register} state={{ from: { pathname: learn } }}>
				{t('nav.register')}
			</Link>
			<Link className="btn btn-ghost btn-block mt-2" to={paths.login} state={{ from: { pathname: learn } }}>
				{t('nav.login')}
			</Link>
		</>
	) : canManage ? (
		<>
			<Link className="btn btn-primary btn-lg btn-block" to={learn}>
				{t('courses.previewLessons')}
			</Link>
			<Link className="btn btn-ghost btn-block mt-2" to={paths.adminCourse(course.id)}>
				{t('admin.manage')}
			</Link>
		</>
	) : course.hasAccess ? (
		course.paymentRequired ? (
			<>
				<UnlockButton courseId={course.id} price={price} className="btn btn-gold btn-lg btn-block" />
				<Link className="btn btn-ghost btn-block mt-2" to={learn}>
					{t('courses.freeLessonsOpen')}
				</Link>
			</>
		) : (
			<Link className="btn btn-primary btn-lg btn-block" to={learn}>
				{started ? t('courses.continueLearning') : t('courses.startLearning')}
			</Link>
		)
	) : canEnroll ? (
		<EnrollButton
			courseId={course.id}
			free={isFree}
			onEnrolled={() => {
				reload();
				void navigate(learn);
			}}
			className="btn btn-primary btn-lg btn-block"
		/>
	) : (
		<p className="small muted">{t('courses.cannotEnroll')}</p>
	);

	const tabKeys: Tab[] = ['overview', 'content', ...(course.exams.length > 0 ? (['exams'] as const) : [])];
	// Lessons with their own exam (passing it opens the next lesson).
	const lessonExamCount = lessons.filter((l) => l.exam).length;
	const hasExams = course.exams.length > 0 || lessonExamCount > 0;
	const before = t('courses.before.items', { returnObjects: true }) as string[];

	return (
		<>
			<section className="course-hero">
				<div className="container">
					<div>
						<Breadcrumb
							light
							crumbs={[
								{ label: t('nav.home'), to: paths.home },
								{ label: t('courses.title'), to: paths.courses },
								{ label: title },
							]}
						/>
						<div className="ch-badges">
							<span>{isFree ? t('courses.free') : t('courses.paidTag')}</span>
							{isLearner && <span>{t('courses.enrolledBadge')}</span>}
							{course.status !== 'published' && <span>{t(`courses.status.${course.status}`)}</span>}
							{hasExams && <span>{t('courses.includes.certificate')}</span>}
						</div>
						<h1>{title}</h1>
						{description && <p className="ch-sub">{description}</p>}
						<div className="ch-meta">
							{lessons.length > 0 && (
								<span>
									<b>{lessons.length}</b> {t('courses.facts.lessons')}
								</span>
							)}
							{course.sections.length > 0 && (
								<span>
									<b>{course.sections.length}</b> {t('courses.sections')}
								</span>
							)}
							{duration && (
								<span>
									{t('courses.facts.duration')}: <b>{duration}</b>
								</span>
							)}
							{course.exams.length > 0 && (
								<span>{t('courses.examCount', { count: course.exams.length })}</span>
							)}
						</div>
					</div>

					<div className="purchase-card">
						<div className="pc-price">
							<b>{isFree ? t('courses.free') : price}</b>
						</div>
						{isFree && <span className="pc-off">{t('courses.freeAccess')}</span>}
						{isLearner && lessons.length > 0 && (
							<div className="mb-3.5">
								<div className="progress-bar" aria-label={t('courses.progress', { done: completed, total: lessons.length })}>
									<i style={{ width: `${percent}%` }} />
								</div>
								<span className="small muted">{t('courses.progress', { done: completed, total: lessons.length })}</span>
							</div>
						)}
						{action}
						<ul className="pc-list">
							{lessons.length > 0 && (
								<li>{t('courses.includes.lessons', { count: lessons.length, sections: course.sections.length })}</li>
							)}
							{lessonExamCount > 0 && <li>{t('lessonExam.includes', { count: lessonExamCount })}</li>}
							{course.exams.length > 0 && <li>{t('courses.includes.exam')}</li>}
							{hasExams && <li>{t('courses.includes.certificate')}</li>}
							<li>{t('courses.includes.anywhere')}</li>
						</ul>
					</div>
				</div>
			</section>

			<section className="section tight">
				<div className="container grid items-start gap-8 lg:grid-cols-[1fr_340px]">
					<div className="min-w-0">
						<div className="tabs" role="tablist" aria-label={t('courses.curriculum')}>
							{tabKeys.map((key) => (
								<button
									key={key}
									type="button"
									className="tab"
									role="tab"
									aria-selected={tab === key}
									onClick={() => setTab(key)}>
									{t(`courses.tabs.${key}`)}
								</button>
							))}
						</div>

						{tab === 'overview' && (
							<div className="tab-panel" role="tabpanel">
								<h2>{t('courses.about')}</h2>
								{description && <p>{description}</p>}
								{/* Public intro video: plays for everyone, no enrollment needed. */}
								{course.introVideoUrl && (
									<section aria-label={t('courses.introVideo')} className="mt-4 overflow-hidden rounded-xl">
										<VideoPlayer
											source={{ url: course.introVideoUrl, kind: 'file', expiresAt: null }}
											poster={course.thumbnailUrl ?? undefined}
										/>
									</section>
								)}
								<h3 className="mt-6">{t('courses.curriculum')}</h3>
								{course.sections.length === 0 ? (
									<p className="small muted">{t('courses.noSections')}</p>
								) : (
									<ul className="outcomes">
										{course.sections.map((section) => (
											<li key={section.id}>
												<button
													type="button"
													className="cursor-pointer border-0 bg-transparent p-0 text-start text-inherit"
													onClick={() => {
														setTab('content');
														setOpenSections(new Set([section.id]));
													}}>
													{l(section, 'title')} · <span className="muted">{lessonCount(section.lessons.length)}</span>
												</button>
											</li>
										))}
									</ul>
								)}
							</div>
						)}

						{tab === 'content' && (
							<div className="tab-panel" role="tabpanel">
								<h2>{t('courses.tabs.content')}</h2>
								{course.sections.length === 0 ? (
									<p className="small muted">{t('courses.noSections')}</p>
								) : (
									<>
										<p className="small muted">
											{t('courses.curriculumSummary', {
												sections: course.sections.length,
												lessons: lessons.length,
												duration: duration ? ` · ${duration}` : '',
											})}
										</p>
										<div className="accordion mt-4">
											{course.sections.map((section, i) => {
												const expanded = opened.has(section.id);
												const sectionMinutes = minutesOf(
													section.lessons.reduce((sum, l) => sum + (l.durationSec ?? 0), 0)
												);
												return (
													<div key={section.id} className="acc-item">
														<button
															type="button"
															className="acc-head"
															aria-expanded={expanded}
															onClick={() => toggleSection(section.id)}>
															<span className="an">{i + 1}</span>
															{l(section, 'title')}
															<span className="am">
																{lessonCount(section.lessons.length)}
																{sectionMinutes > 0 && ` · ${t('courses.lessonsShort', { count: sectionMinutes })}`}
															</span>
															<span className="car" aria-hidden>
																▾
															</span>
														</button>
														<div className={expanded ? 'acc-body open' : 'acc-body'}>
															{section.lessons.map((lesson) => {
																// Enrolled: locked until the previous lesson is done, or paid
																// content. Visitors: everything but the free lessons.
																const showLock = course.hasAccess
																	? lesson.locked || lesson.paymentRequired
																	: !isFree && !lesson.isPreview;
																return (
																	<div key={lesson.id} className="lesson-row">
																		<span className="lr-ic" aria-hidden>
																			{lesson.completed ? '✓' : lesson.lessonType === 'video' ? '▶' : '≡'}
																		</span>
																		<span className="lr-t">{l(lesson, 'title')}</span>
																		{lesson.exam && (
																			<span className={lesson.exam.passed ? 'tag green' : 'tag'}>
																				{t('lessonExam.tag')}
																			</span>
																		)}
																		{!isFree && lesson.isPreview && (
																			<span className="lr-free">{t('courses.preview')}</span>
																		)}
																		{showLock && (
																			<span className="lr-lock" aria-label={t('courses.locked')}>
																				🔒
																			</span>
																		)}
																		{lesson.durationSec ? (
																			<span className="lr-d">
																				{t('courses.lessonsShort', { count: Math.max(1, minutesOf(lesson.durationSec)) })}
																			</span>
																		) : null}
																	</div>
																);
															})}
														</div>
													</div>
												);
											})}
										</div>
									</>
								)}
							</div>
						)}

						{tab === 'exams' && course.exams.length > 0 && (
							<div className="tab-panel" role="tabpanel">
								<ExamList exams={course.exams} />
							</div>
						)}
					</div>

					<aside>
						<div className="panel">
							<h3 style={{ marginTop: 0 }}>{t('courses.before.title')}</h3>
							<ul className="pc-list" style={{ margin: 0 }}>
								{before.map((item) => (
									<li key={item}>{item}</li>
								))}
							</ul>
						</div>
						<div className="panel mt-6">
							<h3 style={{ marginTop: 0 }}>{t('courses.share.title')}</h3>
							<div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
								<button type="button" className="btn btn-ghost btn-sm" onClick={() => void copyLink()}>
									{t('courses.share.copy')}
								</button>
								<Link className="btn btn-ghost btn-sm" to={paths.contact}>
									{t('courses.share.ask')}
								</Link>
							</div>
						</div>
						<div className="panel mt-6" style={{ background: '#fdf9ef', borderColor: '#e6dcc2' }}>
							<h3 style={{ marginTop: 0, color: '#7d6a38' }}>{t('courses.business.title')}</h3>
							<p className="small">{t('courses.business.text')}</p>
							<Link className="btn btn-outline btn-sm" to={paths.services}>
								{t('courses.business.more')}
							</Link>
						</div>
					</aside>
				</div>
			</section>

			{related.length > 0 && (
				<section className="section alt">
					<div className="container">
						<div className="sec-head">
							<div className="sh-l">
								<span className="eyebrow">{t('courses.related.eyebrow')}</span>
								<h2>{t('courses.related.title')}</h2>
							</div>
						</div>
						<div className="grid grid-3">
							{related.map((c) => (
								<CourseCard key={c.id} course={c} />
							))}
						</div>
					</div>
				</section>
			)}

			<CtaConsult />
		</>
	);
}
