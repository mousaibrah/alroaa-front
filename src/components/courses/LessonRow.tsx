import { useTranslation } from 'react-i18next';
import type { Lesson } from '../../types/courses';
import { formatDuration } from '../../utils/format';
import { useLocalize } from '../../hooks/useLocalize';

interface Props {
	lesson: Lesson;
	// Position of the lesson in the whole program, from 1.
	number: number;
	// locked: previous lesson not done (can't be selected). enroll/payment: can
	// be selected, but the player area asks to enroll or pay first.
	state: 'open' | 'locked' | 'enroll' | 'payment';
	// Marks free lessons and paid content in a course that charges.
	tag: 'free' | 'paid' | null;
	active: boolean;
	onSelect: () => void;
}

// One lesson in the side list of the player.
export default function LessonRow({ lesson, number, state, tag, active, onSelect }: Props) {
	const { t } = useTranslation();
	const { l } = useLocalize();

	const gated = state !== 'open';
	// Done once watched and, when it has an exam, the exam is passed.
	const done = lesson.completed && (!lesson.exam || lesson.exam.passed);
	const classes = ['ls-item', 'w-full', 'text-start'];
	if (done && !gated) classes.push('done');
	if (active) classes.push('on');

	return (
		<li>
			<button
				type="button"
				disabled={state === 'locked'}
				onClick={onSelect}
				aria-current={active ? 'true' : undefined}
				className={classes.join(' ')}
				style={state === 'locked' ? { cursor: 'not-allowed', color: 'var(--ink-soft)' } : undefined}>
				<span className="num" aria-hidden>
					{gated ? '🔒' : done ? '✓' : number}
				</span>
				<span style={{ flex: 1 }}>
					{l(lesson, 'title')}
					{gated && <span className="sr-only"> ({t('courses.locked')})</span>}
				</span>
				{lesson.exam && (
					<span className={lesson.exam.passed ? 'tag green' : 'tag'} title={t('lessonExam.label')}>
						{t('lessonExam.tag')}
					</span>
				)}
				{tag === 'free' && <span className="tag green">{t('courses.preview')}</span>}
				{tag === 'paid' && gated && <span className="tag gold">{t('courses.paidTag')}</span>}
				<span className="dur">{formatDuration(lesson.durationSec)}</span>
			</button>
		</li>
	);
}
