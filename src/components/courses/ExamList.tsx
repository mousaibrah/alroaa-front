import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { startExam } from '../../api/attempts';
import type { CourseExam } from '../../types/courses';
import { Permission } from '../../auth/permissions';
import { useAuth } from '../../auth/useAuth';
import { CheckIcon, LockIcon } from './Icons';
import { paths } from '@/routes/paths';
import { toast } from 'sonner';
import { useLocalize } from '../../hooks/useLocalize';

function ExamRow({ exam, canTake }: { exam: CourseExam; canTake: boolean }) {
	const { t } = useTranslation();
	const { l } = useLocalize();
	const navigate = useNavigate();
	const [busy, setBusy] = useState(false);

	const start = async () => {
		setBusy(true);
		try {
			const attempt = await startExam(exam.id);
			void navigate(paths.attempt(attempt.id));
		} catch {
			toast.error(t('exam.startError'));
			setBusy(false);
		}
	};

	const label = exam.inProgress
		? t('exam.resumeExam')
		: exam.attempts > 0
			? t('exam.retakeExam')
			: t('exam.startExam');

	return (
		<li className="lesson-row items-start">
			<span className="lr-ic" aria-hidden>
				{exam.locked ? <LockIcon /> : <CheckIcon />}
			</span>
			<div className="lr-t space-y-1">
				<div className="flex flex-wrap items-center gap-2">
					<b className={exam.locked ? 'muted' : undefined}>{l(exam, 'title')}</b>
					{exam.passed ? (
						<span className="tag green">{t('exam.passedBadge')}</span>
					) : (
						exam.attempts > 0 && <span className="tag gold">{t('exam.notPassedBadge')}</span>
					)}
				</div>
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
				{exam.locked && <p className="small muted mb-0">{t('courses.examLocked')}</p>}
				{!exam.locked && canTake && (
					<div className="flex flex-wrap items-center gap-3 pt-1">
						<button
							type="button"
							className="btn btn-primary btn-sm"
							onClick={() => void start()}
							disabled={busy || exam.questionCount === 0}>
							{busy ? t('exam.starting') : label}
						</button>
						{exam.lastAttemptId !== null && (
							<Link className="small" to={paths.attempt(exam.lastAttemptId)}>
								{t('exam.reviewResult')}
							</Link>
						)}
					</div>
				)}
				{!exam.locked && canTake && exam.durationSec ? (
					<p className="small muted mb-0">{t('exam.timeNotice')}</p>
				) : null}
			</div>
		</li>
	);
}

export default function ExamList({ exams }: { exams: CourseExam[] }) {
	const { t } = useTranslation();
	const { hasPermission } = useAuth();
	const canTake = hasPermission(Permission.EXAMS_TAKE);

	return (
		<div className="panel">
			<h3 style={{ marginTop: 0 }}>{t('courses.exams')}</h3>
			<ul className="m-0 list-none p-0">
				{exams.map((exam) => (
					<ExamRow key={exam.id} exam={exam} canTake={canTake} />
				))}
			</ul>
		</div>
	);
}
