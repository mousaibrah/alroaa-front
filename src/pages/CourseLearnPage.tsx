import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { ApiError } from '../api/client';
import { getCourse } from '../api/courses';
import type { Lesson } from '../types/courses';
import { Permission } from '../auth/permissions';
import { useAuth } from '../auth/useAuth';
import EnrollButton from '../components/courses/EnrollButton';
import ExamList from '../components/courses/ExamList';
import { formatPrice } from '../utils/format';
import LessonExam from '../components/courses/LessonExam';
import LessonGate from '../components/courses/LessonGate';
import LessonPlayer from '../components/courses/LessonPlayer';
import LessonRow from '../components/courses/LessonRow';
import UnlockButton from '../components/courses/UnlockButton';
import { CourseDetailSkeleton } from '../components/feedback/skeletons';
import { Breadcrumb } from '../components/site/PageHead';
import { useApiQuery } from '../hooks/useApiQuery';
import { usePageTitle } from '../hooks/usePageTitle';
import { paths } from '@/routes/paths';
import { useLocalize } from '../hooks/useLocalize';

export default function CourseLearnPage() {
	const { t, i18n } = useTranslation();
	const { l } = useLocalize();
	const { id } = useParams();
	const courseId = Number(id);
	const { user, role, hasPermission } = useAuth();
	// ?lesson= opens that lesson (e.g. "watch the lesson again" after a failed
	// lesson exam).
	const [searchParams] = useSearchParams();
	const [selectedId, setSelectedId] = useState<number | null>(() => Number(searchParams.get('lesson')) || null);

	const {
		data: course,
		error,
		loading,
		reload,
	} = useApiQuery((signal) => getCourse(courseId, signal), `course:${courseId}`);
	usePageTitle(course ? l(course, 'title') : t('courses.lessons'));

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
	// Authors/admins and enrolled learners get the content; only enrolled
	// learners are tracked and gated by the lock.
	const isLearner = course.hasAccess && !canManage;
	const canEnroll = hasPermission(Permission.ENROLLMENTS_CREATE);
	const lessons = course.sections.flatMap((s) => s.lessons);
	const isFree = course.price === 0;
	const price = formatPrice(course.price, course.currency, i18n.language);

	// What happens when the learner picks a lesson. Nothing opens without an
	// enrollment (free lessons included); paid content also needs a payment.
	const stateOf = (l: Lesson) =>
		l.locked ? 'locked' : !course.hasAccess ? 'enroll' : l.paymentRequired ? 'payment' : 'open';
	const tagOf = (l: Lesson) => (isFree ? null : l.isPreview ? 'free' : 'paid');

	// Done = watched, and its exam (if any) passed: what opens the next lesson.
	const cleared = (l: Lesson) => l.completed && (!l.exam || l.exam.passed);
	const completedCount = lessons.filter(cleared).length;
	const percent = lessons.length ? Math.round((completedCount / lessons.length) * 100) : 0;
	const defaultLesson =
		lessons.find((l) => stateOf(l) === 'open' && !cleared(l)) ??
		lessons.find((l) => stateOf(l) === 'payment') ??
		lessons.find((l) => stateOf(l) === 'open') ??
		lessons.find((l) => stateOf(l) !== 'locked');
	const active =
		lessons.find((l) => l.id === selectedId && stateOf(l) !== 'locked') ?? defaultLesson;
	const activeState = active ? stateOf(active) : null;
	const activeIndex = active ? lessons.indexOf(active) : -1;
	const activeSectionIndex = active ? course.sections.findIndex((s) => s.lessons.includes(active)) : -1;
	// The neighbouring lesson, when it can be selected.
	const neighbour = (step: -1 | 1) => {
		const lesson = lessons[activeIndex + step];
		return lesson && stateOf(lesson) !== 'locked' ? () => setSelectedId(lesson.id) : null;
	};

	return (
		<section className="section tight">
			<div className="container">
				<Breadcrumb
					crumbs={[
						{ label: t('nav.profile'), to: paths.profile },
						{ label: l(course, 'title'), to: paths.course(course.id) },
						{ label: active ? l(active, 'title') : t('courses.lessons') },
					]}
				/>

				{isLearner && course.paymentRequired && (
					<div
						role="status"
						className="panel mt-4 flex flex-wrap items-center justify-between gap-3 motion-safe:animate-fade-in"
						style={{ background: '#fdf9ef', borderColor: '#e6dcc2' }}>
						<p className="small mb-0">{t('courses.unlockBanner', { price })}</p>
						<UnlockButton courseId={course.id} price={price} className="btn btn-gold btn-sm" />
					</div>
				)}

				<div className="lesson-layout mt-4">
					<div className="min-w-0">
						{active && activeState === 'enroll' ? (
							<LessonGate
								lessonTitle={l(active, 'title')}
								title={t('courses.enrollTitle')}
								body={t(isFree ? 'courses.enrollBodyFree' : 'courses.enrollBodyPaid', { price })}>
								{canEnroll ? (
									<EnrollButton courseId={course.id} free={isFree} onEnrolled={reload} className="btn btn-gold" />
								) : (
									<p className="small" style={{ color: '#cfe0d4' }}>
										{t('courses.cannotEnroll')}
									</p>
								)}
							</LessonGate>
						) : active && activeState === 'payment' ? (
							<LessonGate
								lessonTitle={l(active, 'title')}
								title={t('courses.payTitle')}
								body={t('courses.payBody', { price })}>
								<UnlockButton courseId={course.id} price={price} />
							</LessonGate>
						) : active ? (
							<LessonPlayer
								key={active.id}
								lesson={active}
								trackProgress={isLearner}
								number={activeIndex + 1}
								total={lessons.length}
								sectionNumber={activeSectionIndex + 1}
								sectionTitle={l(course.sections[activeSectionIndex], 'title')}
								onPrev={neighbour(-1)}
								onNext={neighbour(1)}
								onProgress={(result) => {
									// Completing a lesson unlocks the next one: refetch to get its
									// content, then move on to it. A lesson with an exam stays on
									// screen: its exam opens the next lesson.
									if (result.newlyCompleted) {
										reload();
										if (result.examRequired) toast.info(t('lessonExam.nowOpen'));
										else if (result.unlockedLessonId) setSelectedId(result.unlockedLessonId);
									}
								}}
							/>
						) : (
							<div className="empty">
								<p className="muted mb-0">{t('courses.nothingToPlay')}</p>
							</div>
						)}

						{active?.exam && activeState === 'open' && (
							<LessonExam
								key={active.exam.id}
								exam={active.exam}
								lessonType={active.lessonType}
								isLearner={isLearner}
								hasNext={activeIndex < lessons.length - 1}
							/>
						)}

						{course.exams.length > 0 && (
							<div className="mt-6">
								<ExamList exams={course.exams} />
							</div>
						)}
					</div>

					<aside className="lesson-side" aria-label={t('courses.curriculum')}>
						<h3>{t('courses.contentCount', { count: lessons.length })}</h3>
						{course.sections.length === 0 && <p className="small muted p-4">{t('courses.noSections')}</p>}
						{course.sections.map((section, index) => (
							<div key={section.id}>
								<div className="small border-b px-3.5 py-2 font-bold" style={{ color: 'var(--brand-primary-dark)', borderColor: '#eef3ef' }}>
									{index + 1}. {l(section, 'title')}
								</div>
								<ul className="m-0 list-none p-0">
									{section.lessons.map((lesson) => (
										<LessonRow
											key={lesson.id}
											lesson={lesson}
											number={lessons.indexOf(lesson) + 1}
											state={stateOf(lesson)}
											tag={tagOf(lesson)}
											active={lesson.id === active?.id}
											onSelect={() => setSelectedId(lesson.id)}
										/>
									))}
								</ul>
							</div>
						))}
						<div style={{ padding: 14 }}>
							{isLearner && lessons.length > 0 && (
								<>
									<div className="progress-bar">
										<i style={{ width: `${percent}%` }} />
									</div>
									<p className="small muted mt-1 mb-0">
										{t('courses.doneOf', { done: completedCount, total: lessons.length, percent })}
									</p>
								</>
							)}
							<Link className="btn btn-ghost btn-block btn-sm mt-2" to={paths.course(course.id)}>
								{t('courses.allDetails')}
							</Link>
						</div>
					</aside>
				</div>
			</div>
		</section>
	);
}
