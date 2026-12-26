import { BellRing, CalendarClock, Database, Inbox, ListChecks, Mail, UserCheck } from 'lucide-react'
import { BUSINESS, buildEmail, validateEnquiry, type Enquiry } from '@/services/enquiry'
import type { Flow, Variant } from '@/types/workflow'
import { checks, fields, message, step } from './helpers'

const COMPLETE: Enquiry = {
  customer: 'Olivia Bennett',
  email: 'olivia.bennett@example.com',
  service: 'Kitchen Renovation',
  message: "I'd like to get a quote for renovating my kitchen.",
  source: 'Website Contact Form',
}
const INCOMPLETE: Enquiry = {
  customer: 'Marcus Reed',
  email: 'marcus.reed@example.com',
  service: '',
  message: 'Can someone give me a price for some work at home?',
  source: 'Website Contact Form',
}

function variant(id: string, label: string, q: Enquiry): Variant {
  const { valid, missing, duplicate } = validateEnquiry(q)
  const mail = buildEmail(q)
  const form: [string, string][] = [['Customer', q.customer], ['Email', q.email], ['Service', q.service || '(empty)'], ['Message', q.message], ['Source', q.source]]
  const flag = valid ? {} : ({ status: 'warning' } as const)
  return {
    id,
    label,
    outcome: valid ? 'completed' : 'review',
    summary: valid
      ? 'One new enquiry processed automatically. Your team is notified and ready to follow up.'
      : 'The enquiry is saved and flagged, the team is alerted and the customer is asked for the missing detail.',
    highlights: valid
      ? ['Enquiry received', 'CRM record created', 'Customer acknowledgement sent (simulated)', 'Team notified', 'Lead assigned', 'Follow-up reminder scheduled']
      : ['Missing service detected', 'Saved as Incomplete', 'Customer asked for details (simulated)', 'Exception alert raised', 'Sent for human review', 'Reminder held'],
    steps: {
      trigger: step('Enquiry received', 'New website enquiry received', [['Form', 'Contact us']], fields(form)),
      validate: step(
        valid ? 'All fields valid' : `Missing: ${missing.join(', ').toLowerCase()}`,
        valid ? ['Required fields validated', duplicate ? 'Existing contact matched' : 'No duplicate record found'] : 'Missing required field: service',
        form,
        checks([['Name', q.customer, true], ['Email', q.email, true], ['Service', q.service || 'Missing', !!q.service], ['Duplicate', duplicate ? 'Existing contact' : 'None found', true]]),
        flag,
      ),
      crm: step(
        valid ? 'New Lead created' : 'Saved as Incomplete',
        valid ? 'Lead record created' : 'Lead saved with Incomplete status',
        [['Customer', q.customer], ['Service', q.service || '(empty)']],
        fields([['Customer', q.customer], ['Email', q.email], ['Service', q.service || 'Missing'], ['Source', q.source], ['Lead status', valid ? 'New Lead' : 'Incomplete'], ['Owner', 'Not yet assigned']]),
        flag,
      ),
      email: step(
        valid ? 'Delivered (simulated)' : 'Details requested',
        [valid ? 'Customer acknowledgement prepared' : 'Request for missing details prepared', 'Simulated email delivery completed'],
        [['Recipient', q.email]],
        message('Email', mail.to, mail.body, mail.subject),
      ),
      notify: step(
        valid ? 'Team notified' : 'Exception alert raised',
        valid ? 'Sales team notification created' : 'Exception alert created for the sales team',
        [['Lead', q.customer]],
        message('Team chat', '#sales-enquiries', `${valid ? 'New enquiry received' : 'Enquiry needs attention'}\nCustomer: ${q.customer}\nService: ${q.service || 'Missing'}\nSource: Website\nAction: ${valid ? 'Review enquiry' : 'Collect the missing details'}`),
        flag,
      ),
      assign: step(
        valid ? 'Owner: James Wilson' : 'Needs Human Review',
        valid ? 'Lead assigned to James Wilson' : 'Sent to James Wilson for human review',
        [['Lead', q.customer], ['Team', 'Sales']],
        fields([['Owner', 'James Wilson'], ['Department', 'Sales'], ['Priority', 'Normal'], ['Status', valid ? 'Awaiting Human Response' : 'Needs Human Review']]),
        flag,
      ),
      followup: step(
        valid ? 'Due in 2 business hours' : 'On hold for details',
        valid ? 'Follow-up reminder scheduled for 2 business hours' : 'Follow-up reminder held until details arrive',
        [['Lead owner', 'James Wilson']],
        fields(valid ? [['Reminder', 'Scheduled (simulated)'], ['Due', 'After 2 business hours'], ['Sent only if', 'Lead not marked contacted']] : [['Reminder', 'On hold'], ['Waiting for', 'Service type']]),
        valid ? {} : { status: 'skipped' },
      ),
    },
  }
}

export const home: Flow = {
  id: 'home',
  level: 1,
  levelLabel: 'Straight line',
  industry: 'Home services',
  business: BUSINESS,
  title: 'New Enquiry Automation',
  intro: 'A website enquiry is captured, recorded, answered and assigned.',
  accent: '#2dd4bf',
  pace: 1,
  nodes: [
    { id: 'trigger', kind: 'Trigger', title: 'New website enquiry', icon: Inbox, col: 0, row: 0, description: 'An enquiry arrives through the business website.', config: [['Event', 'Form submitted'], ['Runs', 'Every new enquiry']] },
    { id: 'validate', kind: 'Process', title: 'Validate and organise', icon: ListChecks, col: 1, row: 0.7, description: 'Checks required fields and looks for a duplicate record.', config: [['Required', 'Name, email, service, message'], ['Duplicate match', 'Email']] },
    { id: 'crm', kind: 'Action', title: 'Create lead record', icon: Database, col: 2, row: 0, description: 'Stores the enquiry in a simulated CRM.', config: [['CRM', 'Simulated'], ['Pipeline', 'Website enquiries']] },
    { id: 'email', kind: 'Action', title: 'Email the customer', icon: Mail, col: 3, row: 0.7, description: 'Prepares an acknowledgement. Delivery is simulated.', config: [['From', 'hello@northstar.example']] },
    { id: 'notify', kind: 'Action', title: 'Alert sales team', icon: BellRing, col: 4, row: 0, description: 'Shows a team chat alert with the details that matter.', config: [['Channel', '#sales-enquiries']] },
    { id: 'assign', kind: 'Action', title: 'Assign team member', icon: UserCheck, col: 5, row: 0.7, description: 'Gives the lead a clear owner.', config: [['Rule', 'Service requests go to Sales']] },
    { id: 'followup', kind: 'Schedule', title: 'Schedule follow-up', icon: CalendarClock, col: 6, row: 0, description: 'Reminds the owner if nobody has made contact.', config: [['Wait', '2 business hours'], ['Condition', 'Not marked contacted']] },
  ],
  edges: [['trigger', 'validate'], ['validate', 'crm'], ['crm', 'email'], ['email', 'notify'], ['notify', 'assign'], ['assign', 'followup']].map(([from, to]) => ({ from: from!, to: to! })),
  variants: [variant('complete', 'Complete enquiry', COMPLETE), variant('incomplete', 'Incomplete enquiry', INCOMPLETE)],
  problem: 'New enquiries arrive while your team is busy. Replies get delayed, details get copied by hand, and follow-ups get forgotten.',
  solution: 'The repetitive steps are connected, so every enquiry is captured, acknowledged and assigned to the right person.',
  manual: ['Check the inbox', 'Copy details to the CRM', 'Send an acknowledgement', 'Tell the team', 'Assign someone', 'Remember to follow up'],
  automated: ['Enquiry arrives', 'Details are checked', 'CRM updates', 'Customer gets an acknowledgement', 'Team is notified', 'Follow-up is scheduled'],
}
