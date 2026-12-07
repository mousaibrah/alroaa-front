// Photos from the design (styles/design.css, `.ph-*` classes) used as a
// program's cover until it has its own thumbnail. Picked by id, so a program
// keeps the same photo everywhere.
const COVERS = [
	'ph-compliance',
	'ph-inspection',
	'ph-waste',
	'ph-audit',
	'ph-esia',
	'ph-emergency',
	'ph-monitoring',
	'ph-biodiversity',
	'ph-hse',
	'ph-water',
	'ph-interview',
] as const;

export const coverClass = (courseId: number): string => COVERS[courseId % COVERS.length];
