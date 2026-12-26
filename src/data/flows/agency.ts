import { BadgeCheck, CalendarCheck, FileSignature, FolderOpen, Hash, LayoutDashboard, ListChecks, Mail, ReceiptText, Timer, UserPlus } from 'lucide-react'
import type { Flow, Variant } from '@/types/workflow'
import { checks, fields, message, step } from './helpers'

function variant(id: string, label: string, billingOk: boolean): Variant {
  const client = 'Lumen Skincare'
  return {
    id,
    label,
    outcome: billingOk ? 'completed' : 'review',
    summary: billingOk
      ? 'A signed proposal became a fully set-up client, with one human approval before anything was sent.'
      : 'Setup finished, but the invoice is held for a missing billing detail and flagged to finance.',
    highlights: ['Client record created', billingOk ? 'Deposit invoice prepared' : 'Invoice held for billing detail', 'Workspace, chat channel and folders ready', 'Approved by account manager', 'Welcome pack sent (simulated)', 'Kickoff call booked'],
    steps: {
      signed: step('Proposal signed', 'Signed proposal received from Lumen Skincare', [['Source', 'E-signature tool (simulated)']], fields([['Client', client], ['Package', 'Growth retainer'], ['Monthly fee', '£3,200'], ['Contact', 'Hannah Cole']])),
      client: step('Client created', 'Client record created', [['Client', client]], fields([['Account manager', 'Leo Martins'], ['Status', 'Onboarding'], ['Start date', 'Next Monday']])),
      invoice: step(
        billingOk ? 'Deposit invoice ready' : 'Held: no billing address',
        billingOk ? 'Deposit invoice and payment link prepared' : 'Invoice held because the billing address is missing',
        [['Fee', '£3,200'], ['Billing address', billingOk ? '22 Wharf Lane, Leeds' : '(empty)']],
        fields([['Invoice', 'INV-2041'], ['Amount', '£3,200'], ['State', billingOk ? 'Ready to send' : 'Draft, held']]),
        billingOk ? {} : { status: 'warning' },
      ),
      workspace: step('Project board ready', 'Project board created from retainer template', [['Template', 'Growth retainer']], fields([['Board', 'Lumen: Growth'], ['Tasks', '18 from template'], ['First due', 'Brand questionnaire']])),
      channel: step('Channel opened', 'Client chat channel created', [['Team', 'Account and creative']], message('Team chat', '#client-lumen', 'New client onboarding started.\nAccount manager: Leo Martins\nBoard and folders are linked in this channel.')),
      folders: step('Folders shared', 'Shared folders created and contract filed', [['Client', client]], fields([['Folders', 'Brand, Content, Reports'], ['Contract', 'Filed'], ['Access', 'Team and client contact']])),
      ready: step(
        billingOk ? 'All 4 ready' : '3 of 4 ready',
        billingOk ? 'All four setup jobs confirmed' : 'Setup check found the invoice on hold',
        [['Waits for', 'Invoice, board, channel, folders']],
        checks([['Invoice', billingOk ? 'Ready' : 'Held', billingOk], ['Project board', 'Created', true], ['Chat channel', 'Open', true], ['Folders', 'Shared', true]]),
        billingOk ? {} : { status: 'warning' },
      ),
      approve: step('Approved', 'Waiting for account manager approval', [['Approver', 'Leo Martins']], fields([['Approved by', 'Leo Martins'], ['Covers', billingOk ? 'Welcome pack and invoice' : 'Welcome pack; invoice stays held']]), {
        approval: { role: 'Account manager', question: billingOk ? 'Send the welcome pack to Lumen Skincare?' : 'Invoice is held. Send the welcome pack anyway?', approved: 'Approved by Leo Martins' },
      }),
      welcome: step('Welcome pack sent', 'Welcome pack sent (simulated)', [['To', 'Hannah Cole']], message('Email', 'hannah@lumen.example', `Hi Hannah,\n\nWelcome aboard. Your shared folders are ready and Leo will lead your account.${billingOk ? '' : ' Could you send us your billing address?'}\n\nBrightpath Studio`, 'Welcome to Brightpath Studio')),
      kickoff: step('Kickoff booked', 'Kickoff call booked in both calendars (simulated)', [['Attendees', 'Hannah, Leo, creative lead']], fields([['When', 'Monday 10:00'], ['Length', '45 minutes'], ['Agenda', 'Goals, brand, first month']])),
      watch: step(
        billingOk ? 'Watching payment' : 'Finance flagged',
        billingOk ? 'Payment reminder scheduled for day 7' : 'Finance asked to complete the invoice',
        [['Invoice', 'INV-2041']],
        fields(billingOk ? [['Check', 'In 7 days'], ['If unpaid', 'Polite reminder to client']] : [['Owner', 'Finance'], ['Needed', 'Billing address']]),
        billingOk ? {} : { status: 'warning' },
      ),
    },
  }
}

export const agency: Flow = {
  id: 'agency',
  level: 3,
  levelLabel: 'Parallel + approval',
  industry: 'Marketing agency',
  business: 'Brightpath Studio',
  title: 'Client Onboarding',
  intro: 'Four setup jobs run at once, then a person signs off.',
  accent: '#fb923c',
  pace: 0.95,
  nodes: [
    { id: 'signed', kind: 'Trigger', title: 'Proposal signed', icon: FileSignature, col: 0, row: 1.5, description: 'A client signs the proposal.', config: [['Event', 'Signature completed']] },
    { id: 'client', kind: 'Process', title: 'Create client record', icon: UserPlus, col: 1, row: 1.5, description: 'Sets up the client and names an account manager.', config: [['CRM', 'Simulated']] },
    { id: 'invoice', kind: 'Action', title: 'Prepare invoice', icon: ReceiptText, col: 2, row: 0, description: 'Creates the deposit invoice and payment link.', config: [['Needs', 'Billing address']] },
    { id: 'workspace', kind: 'Action', title: 'Create project board', icon: LayoutDashboard, col: 2, row: 1, description: 'Builds the board from a template.', config: [['Template', 'By package']] },
    { id: 'channel', kind: 'Action', title: 'Open chat channel', icon: Hash, col: 2, row: 2, description: 'Creates the client channel for the team.', config: [['Naming', '#client-name']] },
    { id: 'folders', kind: 'Action', title: 'Share folders', icon: FolderOpen, col: 2, row: 3, description: 'Creates folders and files the contract.', config: [['Access', 'Team and client']] },
    { id: 'ready', kind: 'Decision', title: 'Is everything ready?', icon: ListChecks, col: 3, row: 1.5, description: 'Waits for all four jobs and checks them.', config: [['Rule', 'Wait for all']] },
    { id: 'approve', kind: 'Approval', title: 'Manager approval', icon: BadgeCheck, col: 4, row: 1.5, description: 'A person approves before the client is contacted.', config: [['Approver', 'Account manager']] },
    { id: 'welcome', kind: 'Action', title: 'Send welcome pack', icon: Mail, col: 5, row: 1.5, description: 'Sends the welcome email.', config: [['Template', 'Welcome']] },
    { id: 'kickoff', kind: 'Action', title: 'Book kickoff call', icon: CalendarCheck, col: 6, row: 1.5, description: 'Books a time for both sides.', config: [['Length', '45 minutes']] },
    { id: 'watch', kind: 'Schedule', title: 'Track the payment', icon: Timer, col: 7, row: 1.5, description: 'Follows up on the invoice.', config: [['Wait', '7 days']] },
  ],
  edges: [
    { from: 'signed', to: 'client' },
    ...['invoice', 'workspace', 'channel', 'folders'].flatMap((id) => [{ from: 'client', to: id }, { from: id, to: 'ready' }]),
    { from: 'ready', to: 'approve' }, { from: 'approve', to: 'welcome' }, { from: 'welcome', to: 'kickoff' }, { from: 'kickoff', to: 'watch' },
  ],
  variants: [variant('standard', 'Standard new client', true), variant('billing', 'Billing detail missing', false)],
  problem: 'A new client means a dozen small setup jobs across different tools. Some are late, some are missed.',
  solution: 'Setup runs at once across your tools, and nothing reaches the client until a person approves it.',
  manual: ['Add the client to the CRM', 'Raise an invoice', 'Build the project board', 'Make a chat channel and folders', 'Check nothing is missing', 'Write the welcome email and book a call'],
  automated: ['Proposal is signed', 'Four setup jobs run together', 'Readiness is checked', 'Manager approves', 'Welcome pack and kickoff go out', 'Payment is tracked'],
}
