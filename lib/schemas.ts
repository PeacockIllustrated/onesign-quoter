/**
 * Zod schemas for kiosk wizard inputs and enquiry form.
 */

import { z } from 'zod';

export const enquiryFormSchema = z.object({
    customer_name: z.string().min(1, 'Name is required'),
    customer_email: z.string().email('Valid email required'),
    customer_phone: z.string().optional(),
    business_name: z.string().optional(),
    customer_notes: z.string().optional(),
});

export type EnquiryFormData = z.infer<typeof enquiryFormSchema>;

export const wizardConfigSchema = z.object({
    use_case: z.enum(['shopfront', 'office', 'vehicle', 'event', 'other']),
    product_type: z.string().optional(),
    width_mm: z.number().positive().optional(),
    height_mm: z.number().positive().optional(),
    panel_material: z.string().optional(),
    panel_finish: z.string().optional(),
    letter_type: z.string().optional(),
    letter_height_mm: z.number().int().min(50).max(1000).optional(),
    letter_qty: z.number().int().min(1).optional(),
    letter_finish: z.string().optional(),
    illuminated: z.boolean().optional(),
    colour_preference: z.string().optional(),
    text_content: z.string().optional(),
    // Future: logo_upload_path for visualisation
});

export type WizardConfig = z.infer<typeof wizardConfigSchema>;
