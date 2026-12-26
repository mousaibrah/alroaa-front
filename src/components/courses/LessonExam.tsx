import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import type { CourseExam, LessonType } from '../../types/courses';
import { Permission } from '../../auth/permissions';
import { useAuth } from '../../auth/useAuth';
import { CheckIcon, LockIcon } from './Icons';
import { useStartExam } from '../../hooks/useStartExam';
import { paths } from '@/routes/paths';
import { useLocalize } from '../../hooks/useLocalize';

interface Props {
	exam: CourseExam;
	lessonType: LessonType;
	// The learner is tracked (enrolled, not the author/admin).
	isLearner: boolean;
	// Whether there is a lesson after this one (that passing opens).
	hasNext: boolean;
}

// The exam of the lesson on screen, under the player. The learner must pass
// it to open the next lesson; after a fail the lesson resets and has to be
// watched again before the next try.
export default function LessonExam({ exam, lessonType, isLearner, hasNext }: Props) {
	const { t } = useTranslation();
	const { l } = useLocalize();
	const { hasPermission } = useAuth();
	const { start, busy } = useStartExam(exam.id);
	const canTake = hasPermission(Permission.EXAMS_TAKE);

	const failed = exam.attempts > 0 && !exam.passed;
	// What the learner has to do now.
	const status = !isLearner
		? null
		: exam.passed
			? t(hasNext ? 'lessonExam.passedNext' : 'lessonExam.passed')
			: exam.inProgress
				? t('lessonExam.inProgress')
				: exam.locked
					? failed
						? t(lessonType === 'video' ? 'lessonExam.rewatchVideo' : 'lessonExam.rewatchText')
						: t(lessonType === 'video' ? 'lessonExam.watchFirst' : 'lessonExam.readFirst')
					: failed
						? t('lessonExam.readyRetake')
						: t('lessonExam.ready');
	const tone = exam.passed
		? 'var(--brand-primary-dark)'
		: failed
			? 'var(--brand-gold-ink)'
			: 'var(--ink-soft)';
	// A passed lesson exam is not taken again; a locked one waits for the lesson.
	const showStart = canTake && !exam.passed && (!exam.locked || exam.inProgress);

	return (
		<section className="panel mt-6" aria-labelledby={`lesson-exam-${exam.id}`}>
			<div className="flex items-start gap-3">
				<span className="lr-ic mt-0.5" aria-hidden>
					{exam.locked && !exam.passed && !exam.inProgress ? <LockIcon /> : <CheckIcon />}
				</span>
				<div className="min-w-0 flex-1 space-y-1">
					<div className="flex flex-wrap items-center gap-2">
						<p className="small muted mb-0">{t('lessonExam.label')}</p>
						{exam.passed ? (
							<span className="tag green">{t('exam.passedBadge')}</span>
						) : (
							failed && <span className="tag gold">{t('exam.notPassedBadge')}</span>
						)}
					</div>
					<h2 id={`lesson-exam-${exam.id}`} style={{ fontSize: '1.1rem', margin: 0 }}>
						{l(exam, 'title')}
					</h2>
					{l(exam, 'description') && <p className="small muted mb-0">{l(exam, 'description')}</p>}
					<p className="small muted mb-0">
						{t('courses.examMeta', { count: exam.questionCount, passing: exam.passingScore })}
						{exam.durationSec
							? ` · ${t('courses.examMinutes', { minutes: Math.round(exam.durationSec / 60) })}`
							: ''}
					</p>
					{exam.bestScore !== null && exam.maxScore !== null && (
						<p className="small mb-0">
							<b>{t('exam.bestScore', { score: exam.bestScore, max: exam.maxScore })}</b>
						</p>
					)}
					{status && (
						<p role="status" className="small mb-0 font-bold" style={{ color: tone }}>
							{status}
						</p>
					)}
					{(showStart || exam.lastAttemptId !== null) && (
						<div className="flex flex-wrap items-center gap-3 pt-1">
							{showStart && (
								<button
									type="button"
									className="btn btn-primary btn-sm"
									onClick={() => void start()}
									disabled={busy || exam.questionCount === 0}>
									{busy
										? t('exam.starting')
										: exam.inProgress
											? t('exam.resumeExam')
											: failed
												? t('lessonExam.retake')
												: t('lessonExam.start')}
								</button>
							)}
							{exam.lastAttemptId !== null && (
								<Link className="small" to={paths.attempt(exam.lastAttemptId)}>
									{t('exam.reviewResult')}
								</Link>
							)}
						</div>
					)}
					{showStart && !exam.inProgress && exam.durationSec ? (
						<p className="small muted mb-0">{t('exam.timeNotice')}</p>
					) : null}
				</div>
			</div>
		</section>
	);
}
