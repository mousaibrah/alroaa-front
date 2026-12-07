import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router-dom';
import { paths } from '@/routes/paths';
import { fetchAllCourses } from '../api/courses';
import { listMyEnrollments } from '../api/enrollments';
import { Permission } from '../auth/permissions';
import { useAuth } from '../auth/useAuth';
import { ErrorBanner } from '../components/common/ErrorBanner';
import CourseCard from '../components/courses/CourseCard';
import { CourseGridSkeleton } from '../components/feedback/skeletons';
import PageHead from '../components/site/PageHead';
import { Stagger, StaggerItem } from '../components/motion/motion';
import { useApiQuery } from '../hooks/useApiQuery';
import { usePageTitle } from '../hooks/usePageTitle';

const PAGE_SIZE = 12;
// The catalogue is loaded once and reused for a minute; switching filters and
// pages below never calls the server.
const FRESH_MS = 60_000;

type Scope = 'all' | 'enrolled' | 'authored';
type Price = 'free' | 'paid';
type Sort = 'newest' | 'priceAsc' | 'priceDesc';

export default function CoursesPage() {
	const { t } = useTranslation();
	usePageTitle(t('courses.title'));
	const { hasPermission } = useAuth();
	const canEnroll = hasPermission(Permission.ENROLLMENTS_CREATE);
	const canCreate = hasPermission(Permission.COURSES_CREATE);

	const [scope, setScope] = useState<Scope>('all');
	const [sort, setSort] = useState<Sort>('newest');
	const [page, setPage] = useState(1);
	// The search text and price filter live in the URL (?q=, ?price=) so a
	// result list can be shared, and the menu can link to the free programs.
	const [params, setParams] = useSearchParams();
	const q = params.get('q') ?? '';
	const priceParam = params.get('price');
	const price: Price | null = priceParam === 'free' || priceParam === 'paid' ? priceParam : null;
	const updateParams = (next: { q?: string; price?: Price | null }) => {
		setPage(1);
		const merged = { q, price, ...next };
		const entries: Record<string, string> = {};
		if (merged.q) entries.q = merged.q;
		if (merged.price) entries.price = merged.price;
		setParams(entries, { replace: true });
	};
	const resetFilters = () => {
		setScope('all');
		setSort('newest');
		setPage(1);
		setParams({}, { replace: true });
	};

	// One call for the whole published catalogue; "All" and "Enrolled" are
	// filters over it.
	const published = useApiQuery((signal) => fetchAllCourses({}, signal), 'courses:published', {
		staleMs: FRESH_MS,
	});
	// The learner's enrollments (marks cards, powers the "Enrolled" filter).
	const enrollments = useApiQuery((signal) => listMyEnrollments(signal), 'enrollments:me', {
		staleMs: FRESH_MS,
		enabled: canEnroll,
	});
	// Courses the user wrote (drafts included): only fetched when that filter is on.
	const authored = useApiQuery(
		(signal) => fetchAllCourses({ mine: true }, signal),
		'courses:authored',
		{ staleMs: FRESH_MS, enabled: canCreate && scope === 'authored' }
	);

	const enrolledIds = new Set(enrollments.data?.map((e) => e.courseId));
	const source = scope === 'authored' ? authored : published;
	const waitingForEnrollments = scope === 'enrolled' && canEnroll && enrollments.loading;
	const loading = source.loading || waitingForEnrollments;

	const needle = q.trim().toLowerCase();
	const inScope =
		scope === 'enrolled'
			? (published.data ?? []).filter((c) => enrolledIds.has(c.id))
			: (source.data ?? []);
	const byPrice = price ? inScope.filter((c) => (price === 'free' ? c.price === 0 : c.price > 0)) : inScope;
	const matching = needle
		? byPrice.filter((c) =>
				`${c.titleEn} ${c.titleAr} ${c.descriptionEn ?? ''} ${c.descriptionAr ?? ''}`
					.toLowerCase()
					.includes(needle)
			)
		: byPrice;
	const items =
		sort === 'newest'
			? matching
			: [...matching].sort((a, b) => (sort === 'priceAsc' ? a.price - b.price : b.price - a.price));
	const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
	const current = Math.min(page, totalPages);
	const visible = items.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

	const scopes: Scope[] = [
		'all',
		...(canEnroll ? (['enrolled'] as const) : []),
		...(canCreate ? (['authored'] as const) : []),
	];
	const label: Record<Scope, string> = {
		all: t('courses.all'),
		enrolled: t('courses.enrolled'),
		authored: t('courses.mine'),
	};
	const filtered = needle !== '' || price !== null;
	const emptyText =
		scope === 'enrolled'
			? t('courses.emptyEnrolled')
			: scope === 'authored'
				? t('courses.emptyAuthored')
				: t('courses.empty');
	const countIn = (p: Price) =>
		inScope.filter((c) => (p === 'free' ? c.price === 0 : c.price > 0)).length;

	return (
		<>
			<PageHead title={t('courses.title')} sub={t('courses.subtitle')} crumbs={[{ label: t('courses.title') }]} />

			<section className="section tight">
				<div className="container">
					<div className="catalog-layout">
						<aside className="filters" aria-label={t('courses.filters.title')}>
							<h3>{t('courses.filters.title')}</h3>
							{scopes.length > 1 && (
								<div className="filter-group">
									<b>{t('courses.filters.show')}</b>
									{scopes.map((s) => (
										<label key={s} className="check">
											<input
												type="radio"
												name="scope"
												checked={scope === s}
												onChange={() => {
													setScope(s);
													setPage(1);
												}}
											/>
											<span>{label[s]}</span>
										</label>
									))}
								</div>
							)}
							<div className="filter-group">
								<b>{t('courses.filters.price')}</b>
								{(['free', 'paid'] as const).map((p) => (
									<label key={p} className="check">
										<input
											type="checkbox"
											checked={price === p}
											onChange={(e) => updateParams({ price: e.target.checked ? p : null })}
										/>
										<span>{t(`courses.filters.${p}`)}</span>
										{source.data && <span className="cnt">{countIn(p)}</span>}
									</label>
								))}
							</div>
							<button type="button" className="btn btn-ghost btn-block btn-sm" onClick={resetFilters}>
								{t('courses.filters.reset')}
							</button>
							<p className="small muted mt-4 mb-0">
								{t('courses.filters.help')} <Link to={paths.contact}>{t('courses.filters.helpLink')}</Link>.
							</p>
						</aside>

						<div className="min-w-0">
							<div className="toolbar">
								<div className="search-box">
									<span className="si" aria-hidden="true">
										⌕
									</span>
									<input
										type="search"
										value={q}
										onChange={(e) => updateParams({ q: e.target.value })}
										placeholder={t('courses.searchPlaceholder')}
										aria-label={t('courses.searchPlaceholder')}
									/>
								</div>
								<div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
									{!loading && source.data !== undefined && (
										<span className="result-count" aria-live="polite">
											{t('courses.resultCount', { count: items.length })}
										</span>
									)}
									<select
										className="sort"
										value={sort}
										onChange={(e) => setSort(e.target.value as Sort)}
										aria-label={t('courses.sort.label')}>
										<option value="newest">{t('courses.sort.newest')}</option>
										<option value="priceAsc">{t('courses.sort.priceAsc')}</option>
										<option value="priceDesc">{t('courses.sort.priceDesc')}</option>
									</select>
								</div>
							</div>

							{scopes.length > 1 && (
								<div className="chips">
									{scopes.map((s) => (
										<button
											key={s}
											type="button"
											className="chip"
											aria-pressed={scope === s}
											onClick={() => {
												setScope(s);
												setPage(1);
											}}>
											{label[s]}
										</button>
									))}
								</div>
							)}

							{loading && <CourseGridSkeleton />}
							{source.error != null && source.data === undefined && (
								<ErrorBanner message={t('courses.loadError')} />
							)}
							{!loading && source.data !== undefined && items.length === 0 && (
								<div className="empty">
									<h3>{filtered ? t('courses.noResultsTitle') : emptyText}</h3>
									{filtered && (
										<>
											<p className="muted">{t('courses.noResultsHint')}</p>
											<button type="button" className="btn btn-outline btn-sm" onClick={resetFilters}>
												{t('courses.reset')}
											</button>
										</>
									)}
								</div>
							)}

							{!loading && visible.length > 0 && (
								<>
									<Stagger key={`${scope}:${price}:${sort}:${current}`} className="grid grid-3">
										{visible.map((course) => (
											<StaggerItem key={course.id} className="flex">
												<CourseCard course={course} enrolled={enrolledIds.has(course.id)} />
											</StaggerItem>
										))}
									</Stagger>

									{totalPages > 1 && (
										<nav
											className="mt-6 flex items-center justify-center gap-3"
											aria-label={t('courses.pagination')}>
											<button
												type="button"
												className="btn btn-ghost btn-sm"
												disabled={current <= 1}
												onClick={() => setPage(current - 1)}>
												{t('courses.prev')}
											</button>
											<span className="small muted">
												{current} / {totalPages}
											</span>
											<button
												type="button"
												className="btn btn-ghost btn-sm"
												disabled={current >= totalPages}
												onClick={() => setPage(current + 1)}>
												{t('courses.next')}
											</button>
										</nav>
									)}
								</>
							)}
						</div>
					</div>
				</div>
			</section>
		</>
	);
}
