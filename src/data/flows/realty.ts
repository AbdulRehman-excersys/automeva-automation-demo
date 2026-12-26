import { BellRing, CalendarCheck, CalendarClock, Database, Gauge, House, Inbox, Repeat, Search } from 'lucide-react'
import type { Flow, Step, Variant } from '@/types/workflow'
import { fields, message, score, step } from './helpers'

interface Buyer { name: string; first: string; budget: string; timing: string; finance: string; property: string; note: string }

function variant(id: string, label: string, b: Buyer, hot: boolean): Variant {
  const points = hot ? 86 : 38
  const shared: Record<string, Step> = {
    lead: step('Lead received', 'Property portal enquiry received', [['Source', 'Property portal (simulated)']], fields([['Buyer', b.name], ['Property', b.property], ['Message', b.note]])),
    enrich: step('Profile built', 'Budget, timing and finance details organised', [['Buyer', b.name]], fields([['Budget', b.budget], ['Wants to move', b.timing], ['Finance', b.finance], ['Past enquiries', 'None found']])),
    score: step(
      hot ? `${points}/100: ready to view` : `${points}/100: early stage`,
      `Lead scored ${points} of 100 and routed to ${hot ? 'viewing' : 'nurture'}`,
      [['Budget', b.budget], ['Timing', b.timing], ['Finance', b.finance]],
      score(points, hot ? 'Ready to view' : 'Early stage', hot ? ['Finance agreed in principle', 'Moving within 2 months', 'Asked about one property'] : ['No finance arranged yet', 'Moving in a year or more', 'Browsing several areas']),
    ),
  }
  const branch: Record<string, Step> = hot
    ? {
        slots: step('3 viewing times offered', ['Agent calendar checked (simulated)', 'Viewing times sent to buyer (simulated)'], [['Calendar', 'Priya Shah']], message('SMS', b.name, `Hi ${b.first}, we can show you ${b.property} on Tuesday at 10:00, Wednesday at 16:00 or Saturday at 11:00. Reply 1, 2 or 3.`)),
        brief: step('Agent briefed', 'Priority briefing sent to Priya Shah', [['Agent', 'Priya Shah']], message('Team chat', '#hot-leads', `Priority viewing request\n${b.name}, score ${points}\n${b.property}\nBudget ${b.budget}\nAction: confirm the viewing`)),
      }
    : {
        listings: step('4 homes matched', ['Listings matched to budget', 'Listing digest sent (simulated)'], [['Budget', b.budget]], message('Email', b.name, `Hi ${b.first},\n\nHere are four homes close to your budget of ${b.budget}. Tell us which areas matter most and we will narrow the list.`, 'Homes you may like')),
        nurture: step('Monthly updates on', 'Added to monthly market update sequence', [['Sequence', 'First-time browser']], fields([['Email', 'Monthly market update'], ['Check-in', 'In 30 days'], ['Stops when', 'Buyer replies or books']])),
      }
  return {
    id,
    label,
    outcome: 'completed',
    summary: hot ? 'A ready buyer was spotted, offered viewing times and handed to an agent with the full picture.' : 'An early-stage buyer stays in touch automatically, without taking up agent time today.',
    highlights: hot
      ? ['Lead scored as ready to view', 'Viewing times offered (simulated)', 'Agent briefed', 'CRM pipeline updated', 'Reply check scheduled']
      : ['Lead scored as early stage', 'Matching homes sent (simulated)', 'Nurture sequence started', 'CRM pipeline updated', 'Check-in scheduled'],
    steps: {
      ...shared,
      ...branch,
      crm: step(hot ? 'Stage: Viewing' : 'Stage: Nurture', 'CRM pipeline updated', [['Buyer', b.name]], fields([['Buyer', b.name], ['Score', `${points}/100`], ['Stage', hot ? 'Viewing offered' : 'Nurture'], ['Owner', hot ? 'Priya Shah' : 'Lettings and sales pool']])),
      check: step(hot ? 'Reply check in 4 hours' : 'Check-in in 30 days', hot ? 'Reminder set if the buyer does not reply' : '30-day check-in scheduled', [['Stage', hot ? 'Viewing offered' : 'Nurture']], fields([['Scheduled', hot ? 'In 4 hours' : 'In 30 days'], ['Then', hot ? 'Agent is asked to call' : 'Re-score the lead']])),
    },
  }
}

export const realty: Flow = {
  id: 'realty',
  level: 2,
  levelLabel: 'Smart routing',
  industry: 'Real estate',
  business: 'Harbor & Key Realty',
  title: 'Buyer Lead Qualification',
  intro: 'Every lead is scored, then sent down the right path.',
  accent: '#60a5fa',
  pace: 1,
  nodes: [
    { id: 'lead', kind: 'Trigger', title: 'Portal enquiry', icon: Inbox, col: 0, row: 1, description: 'A buyer asks about a property on a listing portal.', config: [['Sources', 'Portals and website']] },
    { id: 'enrich', kind: 'Process', title: 'Build buyer profile', icon: Search, col: 1, row: 1, description: 'Organises budget, timing and finance details.', config: [['History', 'Match by email and phone']] },
    { id: 'score', kind: 'Decision', title: 'Score and route', icon: Gauge, col: 2, row: 1, description: 'Scores the lead with fixed rules and picks a path.', config: [['Ready to view', 'Score 70 or more'], ['Early stage', 'Under 70']] },
    { id: 'slots', kind: 'Action', title: 'Offer viewing times', icon: CalendarCheck, col: 3, row: 0, description: 'Checks the agent calendar and offers times.', config: [['Slots offered', '3']] },
    { id: 'brief', kind: 'Action', title: 'Brief the agent', icon: BellRing, col: 4, row: 0, description: 'Gives the agent what they need before calling.', config: [['Channel', '#hot-leads']] },
    { id: 'listings', kind: 'Action', title: 'Send matching homes', icon: House, col: 3, row: 2, description: 'Sends listings that fit the budget.', config: [['Listings', 'Up to 4']] },
    { id: 'nurture', kind: 'Schedule', title: 'Start nurture series', icon: Repeat, col: 4, row: 2, description: 'Keeps in touch until the buyer is ready.', config: [['Frequency', 'Monthly']] },
    { id: 'crm', kind: 'Action', title: 'Update CRM pipeline', icon: Database, col: 5, row: 1, description: 'Records the score, stage and owner.', config: [['CRM', 'Simulated']] },
    { id: 'check', kind: 'Schedule', title: 'Schedule next check', icon: CalendarClock, col: 6, row: 1, description: 'Makes sure the lead is not left waiting.', config: [['Rule', 'Depends on stage']] },
  ],
  edges: [
    { from: 'lead', to: 'enrich' }, { from: 'enrich', to: 'score' },
    { from: 'score', to: 'slots', label: 'Ready' }, { from: 'score', to: 'listings', label: 'Browsing' },
    { from: 'slots', to: 'brief' }, { from: 'listings', to: 'nurture' },
    { from: 'brief', to: 'crm' }, { from: 'nurture', to: 'crm' }, { from: 'crm', to: 'check' },
  ],
  variants: [
    variant('hot', 'Ready buyer', { name: 'Daniel Okafor', first: 'Daniel', budget: '$620,000', timing: 'Within 2 months', finance: 'Agreed in principle', property: '14 Marina View', note: 'Can I see this flat this week?' }, true),
    variant('early', 'Early-stage browser', { name: 'Sofia Lindqvist', first: 'Sofia', budget: '$380,000', timing: 'Next year', finance: 'Not arranged', property: '7 Cedar Court', note: 'Just starting to look around.' }, false),
  ],
  problem: 'Agents treat every lead the same. Ready buyers wait, while time goes on people who are only browsing.',
  solution: 'Each lead is scored on the spot. Ready buyers reach an agent; the rest are looked after automatically.',
  manual: ['Read each portal email', 'Ask about budget and timing', 'Judge who is serious', 'Find viewing times or listings', 'Update the CRM', 'Remember to check back'],
  automated: ['Lead arrives', 'Profile is built', 'Score picks the path', 'Viewing times or listings go out', 'CRM updates', 'Next check is scheduled'],
}
