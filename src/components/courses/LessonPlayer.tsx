import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { reportProgress } from '../../api/progress';
import type { Lesson } from '../../types/courses';
import type { ProgressResult } from '../../types/progress';
import { usePlaybackSource } from '../../hooks/usePlaybackSource';
import { useProgressReporter } from '../../hooks/useProgressReporter';
import { LoadingRegion, Skeleton } from '../feedback/Skeleton';
import VideoPlayer from '../video/VideoPlayer';
import { useLocalize } from '../../hooks/useLocalize';

interface Props {
	lesson: Lesson;
	// Only enrolled learners have their progress tracked (not authors/admins or
	// visitors watching a preview).
	trackProgress: boolean;
	onProgress: (result: ProgressResult) => void;
}

interface PlayerProps extends Props {
	// Where the lesson sits: "Lesson 3 of 12", "Section 1: ...".
	number: number;
	total: number;
	sectionNumber: number;
	sectionTitle: string;
	// Neighbouring lessons that can be opened (null: none, or not open yet).
	onPrev: (() => void) | null;
	onNext: (() => void) | null;
}

// How often the position is saved while the learner is watching.
const SAVE_EVERY_MS = 10_000;

// The video of a lesson: asks the server for a short-lived URL, plays it, saves
// the position while watching (and on pause, end and when the page closes) and
// continues from the saved position next time.
function LessonVideo({ lesson, trackProgress, onProgress }: Props) {
	const { t } = useTranslation();
	const playback = usePlaybackSource(lesson.id, lesson.playable);
	const [playing, setPlaying] = useState(false);
	const positionRef = useRef(0);

	useProgressReporter({
		lessonId: lesson.id,
		getPositionSec: () => positionRef.current,
		active: trackProgress && playing && !lesson.completed,
		onResult: onProgress,
		intervalMs: SAVE_EVERY_MS,
	});

	if (!lesson.playable) {
		return (
			<div className="player">
				<p className="small">{t('courses.noContent')}</p>
			</div>
		);
	}
	if (playback.loading) {
		return (
			<LoadingRegion>
				<Skeleton className="aspect-video w-full rounded-none" />
			</LoadingRegion>
		);
	}
	if (!playback.source) {
		return (
			<div className="player">
				<div className="flex flex-col items-center gap-3 p-6 text-center">
					<p role="alert" className="small" style={{ margin: 0 }}>
						{t('player.unavailable')}
					</p>
					<button
						type="button"
						className="btn btn-light btn-sm"
						onClick={() => void playback.refresh().catch(() => undefined)}>
						{t('player.retry')}
					</button>
				</div>
			</div>
		);
	}
	return (
		<div className="overflow-hidden rounded-[14px] bg-[#0c130f]">
			<VideoPlayer
			source={playback.source}
			// Continue where the learner stopped (a finished lesson starts over).
			startAt={lesson.completed ? 0 : lesson.progressSec}
			onPlayingChange={setPlaying}
			onTimeUpdate={(position) => {
				positionRef.current = position;
			}}
			onSourceExpired={playback.refresh}
			/>
		</div>
	);
}

export default function LessonPlayer(props: PlayerProps) {
	const { lesson, trackProgress, onProgress, number, total, sectionNumber, sectionTitle, onPrev, onNext } =
		props;
	const { t, i18n } = useTranslation();
	const { l } = useLocalize();
	const [saving, setSaving] = useState(false);
	const rtl = i18n.dir() === 'rtl';

	const markComplete = async () => {
		setSaving(true);
		try {
			onProgress(await reportProgress(lesson.id, { progressSec: 0, completed: true }));
		} finally {
			setSaving(false);
		}
	};

	return (
		<div className="motion-safe:animate-fade-in">
			{lesson.lessonType === 'video' && <LessonVideo {...props} />}

			<div className={lesson.lessonType === 'video' ? 'panel mt-6' : 'panel'}>
				<div className="flex flex-wrap items-start justify-between gap-3">
					<div>
						<h1 style={{ fontSize: '1.3rem', margin: '0 0 4px' }}>{l(lesson, 'title')}</h1>
						<p className="small muted mb-0">
							{t('courses.sectionLesson', { section: sectionNumber, title: sectionTitle })} ·{' '}
							{t('courses.lessonOf', { n: number, total })}
						</p>
					</div>
					{lesson.completed ? (
						<span className="tag green">{t('courses.completed')}</span>
					) : (
						lesson.lessonType === 'video' && trackProgress && <span className="tag">{t('courses.completeHint')}</span>
					)}
				</div>
				<div className="lessons-nav flex-wrap">
					<button type="button" className="btn btn-ghost btn-sm" disabled={!onPrev} onClick={() => onPrev?.()}>
						{rtl ? '→' : '←'} {t('courses.prevLesson')}
					</button>
					<div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
						{lesson.lessonType === 'text' && trackProgress && !lesson.completed && (
							<button
								type="button"
								className="btn btn-outline btn-sm"
								onClick={() => void markComplete()}
								disabled={saving}>
								✓ {t('courses.markComplete')}
							</button>
						)}
						<button type="button" className="btn btn-primary btn-sm" disabled={!onNext} onClick={() => onNext?.()}>
							{t('courses.nextLesson')} {rtl ? '←' : '→'}
						</button>
					</div>
				</div>
			</div>

			{l(lesson, 'description') && (
				<div className="panel mt-6">
					<div className="tabs" role="tablist">
						<button type="button" className="tab" role="tab" aria-selected="true">
							{t('courses.lessonNotes')}
						</button>
					</div>
					<div className="tab-panel" role="tabpanel">
						<p className="mb-0 whitespace-pre-line">{l(lesson, 'description')}</p>
					</div>
				</div>
			)}
		</div>
	);
}
