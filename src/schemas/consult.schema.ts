import { z } from 'zod';
import { contactSchema } from './contact.schema';

// The consultation request on the consulting page: the contact message plus a
// few optional details that are folded into the message text.
export const consultSchema = contactSchema.extend({
	org: z.string().trim().max(200),
	sector: z.string(),
	service: z.string(),
});

export type ConsultFormValues = z.infer<typeof consultSchema>;
