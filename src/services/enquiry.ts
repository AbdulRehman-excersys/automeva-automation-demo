import { z } from 'zod'
export const BUSINESS = 'Northstar Home Services'
/** Sample CRM rows used by the simulated duplicate check. */
export const EXISTING_LEADS = ['daniel.price@example.com', 'amira.haddad@example.com']
export interface Enquiry {
  customer: string
  email: string
  service: string
  message: string
  source: string
}

export const enquirySchema = z.object({
  customer: z.string().trim().min(1),
  email: z.email(),
  service: z.string().trim().min(1),
  message: z.string().trim().min(1),
  source: z.string().trim().min(1),
})

const FIELD_LABELS: Record<keyof Enquiry, string> = {
  customer: 'Customer name',
  email: 'Email',
  service: 'Service',
  message: 'Message',
  source: 'Source',
}

export function validateEnquiry(enquiry: Enquiry) {
  const result = enquirySchema.safeParse(enquiry)
  const missing = result.success ? [] : [...new Set(result.error.issues.map((issue) => FIELD_LABELS[issue.path[0] as keyof Enquiry]))]
  return { valid: result.success, missing, duplicate: EXISTING_LEADS.includes(enquiry.email.toLowerCase()) }
}

export const firstName = (enquiry: Enquiry) => enquiry.customer.split(' ')[0] ?? enquiry.customer

export function buildEmail(enquiry: Enquiry) {
  const hello = `Hi ${firstName(enquiry)},`
  const sign = `Thanks,\n${BUSINESS}`
  if (validateEnquiry(enquiry).valid) {
    const service = enquiry.service.toLowerCase()
    return {
      to: enquiry.email,
      subject: `We've received your ${service} enquiry`,
      body: `${hello}\n\nThanks for contacting ${BUSINESS} about your ${service}.\n\nWe've received your enquiry and our team will review your request and get back to you shortly.\n\n${sign}`,
    }
  }
  return {
    to: enquiry.email,
    subject: 'One more detail about your enquiry',
    body: `${hello}\n\nThanks for contacting ${BUSINESS}.\n\nCould you tell us which service you need, for example kitchen or bathroom work? Just reply to this email and our team will take it from there.\n\n${sign}`,
  }
}
