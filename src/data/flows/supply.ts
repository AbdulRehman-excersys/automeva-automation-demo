import { BadgeCheck, Boxes, ChartColumn, CreditCard, FileSpreadsheet, PackageCheck, ReceiptText, Route, ScanLine, ShieldCheck, ShoppingCart, Smartphone, Timer, Truck, ClipboardList } from 'lucide-react'
import type { Flow, Step, Variant } from '@/types/workflow'
import { checks, fields, message, score, step } from './helpers'

function variant(id: string, label: string, low: boolean): Variant {
  const supplierSteps: Record<string, Step> = low
    ? {
        supplier: step('Order drafted: 60 units', 'Supplier purchase order drafted for 60 units', [['Item', 'Chair, oak'], ['Short by', '8 units']], fields([['Supplier', 'Nordwood (sample)'], ['Quantity', '60'], ['Value', '€4,140'], ['State', 'Waiting for approval']])),
        approval: step('Spend approved', 'Waiting for operations manager approval', [['Value', '€4,140'], ['Limit for auto-send', '€1,000']], fields([['Approved by', 'Elena Rossi'], ['Purchase order', 'Sent (simulated)']]), {
          approval: { role: 'Operations manager', question: 'Approve the €4,140 supplier order?', approved: 'Approved by Elena Rossi' },
        }),
      }
    : {}
  return {
    id,
    label,
    outcome: 'completed',
    summary: low
      ? 'A short-stock order with a failed card payment was recovered, restocked after approval and shipped.'
      : 'The order was checked, paid, picked, shipped and recorded with no manual steps.',
    highlights: low
      ? ['Risk and stock checked together', 'Card retry succeeded', 'Supplier order approved', 'Picked and courier booked', 'Invoice and stock updated', 'Customer sent tracking (simulated)']
      : ['Risk and stock checked together', 'Payment captured', 'Picked and courier booked', 'Invoice created', 'Stock sheet updated', 'Customer sent tracking (simulated)'],
    steps: {
      order: step('Order MS-5821', 'Online order MS-5821 received', [['Source', 'Web shop (simulated)']], fields([['Customer', 'Café Aurora'], ['Items', '24 oak chairs'], ['Total', '€2,880'], ['Deliver to', 'Lisbon']])),
      validate: step('Order is complete', 'Address, items and prices verified', [['Order', 'MS-5821']], checks([['Address', 'Valid format', true], ['Prices', 'Match catalogue', true], ['Account', 'Returning customer', true]])),
      fraud: step('Low risk', 'Payment risk check passed', [['Order value', '€2,880']], score(12, 'Low risk', ['Known customer', 'Usual delivery address', 'Normal order size'])),
      stock: step(low ? 'Short by 8 units' : 'All in stock', low ? 'Stock check: 16 of 24 available' : 'Stock check: all 24 available', [['Needed', '24']], checks([['On shelf', low ? '16' : '52', !low], ['Reorder level', low ? 'Breached' : 'Above', !low]]), low ? { status: 'warning' } : {}),
      route: step(low ? 'Ship 16, reorder' : 'Ship all now', low ? 'Route chosen: part-ship and restock' : 'Route chosen: ship in full', [['Risk', 'Low'], ['Stock', low ? 'Short' : 'Available']], fields([['Ship now', low ? '16 chairs' : '24 chairs'], ['Back-order', low ? '8 chairs' : 'None'], ['Restock', low ? 'Raise supplier order' : 'Not needed']])),
      payment: step(
        low ? 'Paid on 2nd attempt' : 'Paid',
        'Payment captured (simulated)',
        [['Amount', '€2,880'], ['Method', 'Saved card']],
        fields([['State', 'Paid (simulated)'], ['Attempts', low ? '2' : '1']]),
        low ? { retry: 'Payment gateway timed out, retrying automatically' } : {},
      ),
      ...supplierSteps,
      pick: step('Pick list sent', 'Pick list sent to the warehouse', [['Units', low ? '16' : '24']], fields([['Picker', 'Bay 3'], ['Units', low ? '16' : '24'], ['Priority', 'Today']])),
      courier: step('Courier booked', 'Courier collection booked and label made', [['Destination', 'Lisbon']], fields([['Courier', 'SwiftLine (sample)'], ['Collection', 'Today 16:00'], ['Tracking', 'SL-90812']])),
      invoice: step('Invoice raised', 'Invoice sent to accounting', [['Order', 'MS-5821']], fields([['Invoice', 'MS-INV-5821'], ['Amount', '€2,880'], ['Accounting', 'Synced (simulated)']])),
      inventory: step('Stock updated', 'Inventory sheet updated', [['Units out', low ? '16' : '24']], fields([['Oak chair', low ? '0 on shelf, 60 on order' : '28 on shelf'], ['Sheet', 'Updated (simulated)']])),
      tracking: step('Customer updated', 'Tracking message sent (simulated)', [['Customer', 'Café Aurora']], message('WhatsApp', 'Café Aurora', `Your order MS-5821 ships today. Tracking: SL-90812.${low ? ' The last 8 chairs follow when our restock arrives; we will confirm the date.' : ''}`)),
      report: step('Ops summary posted', 'Operations summary posted', [['Order', 'MS-5821']], message('Team chat', '#operations', `MS-5821 dispatched\nValue €2,880\n${low ? 'Back-order: 8 chairs\nPayment needed one retry' : 'No exceptions'}`)),
      delivery: step('Delivery check set', low ? 'Delivery and restock checks scheduled' : 'Delivery check scheduled', [['Tracking', 'SL-90812']], fields([['Check', 'In 2 days'], ['If late', 'Alert operations'], ...(low ? [['Restock check', 'In 5 days'] as [string, string]] : [])])),
    },
  }
}

export const supply: Flow = {
  id: 'supply',
  level: 4,
  levelLabel: 'Full operation',
  industry: 'Retail and wholesale',
  business: 'Meridian Supply Co.',
  title: 'Order to Delivery',
  intro: 'Checks, retries, approvals and parallel dispatch in one flow.',
  accent: '#f472b6',
  pace: 0.8,
  nodes: [
    { id: 'order', kind: 'Trigger', title: 'Online order', icon: ShoppingCart, col: 0, row: 1, description: 'A customer places an order.', config: [['Source', 'Web shop']] },
    { id: 'validate', kind: 'Process', title: 'Verify order', icon: ScanLine, col: 1, row: 1, description: 'Checks address, items and prices.', config: [['Prices', 'Must match catalogue']] },
    { id: 'fraud', kind: 'Process', title: 'Risk check', icon: ShieldCheck, col: 2, row: 0, description: 'Scores payment risk with fixed rules.', config: [['Hold at', 'Score over 60']] },
    { id: 'stock', kind: 'Process', title: 'Stock check', icon: Boxes, col: 2, row: 2, description: 'Compares the order with stock on hand.', config: [['Source', 'Inventory sheet']] },
    { id: 'route', kind: 'Decision', title: 'Choose route', icon: Route, col: 3, row: 1, description: 'Waits for both checks, then decides how to fulfil.', config: [['If short', 'Part-ship and restock']] },
    { id: 'payment', kind: 'Action', title: 'Take payment', icon: CreditCard, col: 4, row: 0, description: 'Captures payment and retries if the gateway fails.', config: [['Retries', 'Up to 3']] },
    { id: 'supplier', kind: 'Action', title: 'Draft supplier order', icon: ClipboardList, col: 4, row: 2, description: 'Prepares a restock order.', config: [['Quantity rule', 'Restore safe level']] },
    { id: 'approval', kind: 'Approval', title: 'Spend approval', icon: BadgeCheck, col: 5, row: 2, description: 'A manager approves large supplier orders.', config: [['Needed over', '€1,000']] },
    { id: 'pick', kind: 'Action', title: 'Warehouse picking', icon: PackageCheck, col: 6, row: 1, description: 'Sends the pick list.', config: [['Waits for', 'Payment and restock path']] },
    { id: 'courier', kind: 'Action', title: 'Book courier', icon: Truck, col: 7, row: 0, description: 'Books collection and makes the label.', config: [['Courier', 'Sample carrier']] },
    { id: 'invoice', kind: 'Action', title: 'Raise invoice', icon: ReceiptText, col: 7, row: 1, description: 'Creates and syncs the invoice.', config: [['System', 'Simulated accounting']] },
    { id: 'inventory', kind: 'Action', title: 'Update stock sheet', icon: FileSpreadsheet, col: 7, row: 2, description: 'Keeps stock numbers current.', config: [['Sheet', 'Simulated']] },
    { id: 'tracking', kind: 'Action', title: 'Send tracking', icon: Smartphone, col: 8, row: 1, description: 'Tells the customer what happens next.', config: [['Channel', 'WhatsApp or email']] },
    { id: 'report', kind: 'Action', title: 'Post ops summary', icon: ChartColumn, col: 9, row: 1, description: 'Tells the team what happened, exceptions first.', config: [['Channel', '#operations']] },
    { id: 'delivery', kind: 'Schedule', title: 'Check delivery', icon: Timer, col: 10, row: 1, description: 'Follows up until the parcel arrives.', config: [['Wait', '2 days']] },
  ],
  edges: [
    ['order', 'validate'], ['validate', 'fraud'], ['validate', 'stock'], ['fraud', 'route'], ['stock', 'route'], ['route', 'payment'], ['route', 'supplier'], ['supplier', 'approval'],
    ['payment', 'pick'], ['approval', 'pick'], ['pick', 'courier'], ['pick', 'invoice'], ['pick', 'inventory'], ['courier', 'tracking'], ['invoice', 'tracking'], ['inventory', 'tracking'], ['tracking', 'report'], ['report', 'delivery'],
  ].map(([from, to]) => ({ from: from!, to: to! })),
  variants: [variant('exceptions', 'Low stock and payment retry', true), variant('smooth', 'Everything in stock', false)],
  problem: 'One order touches the shop, stock, payments, suppliers, warehouse, courier and accounts. Any gap means a late or wrong delivery.',
  solution: 'One flow runs the whole chain, recovers from failures and asks a person only when money needs sign-off.',
  manual: ['Check the order and the stock', 'Chase a failed payment', 'Email the supplier and get sign-off', 'Print the pick list and book a courier', 'Raise the invoice and edit the stock sheet', 'Message the customer'],
  automated: ['Order arrives', 'Risk and stock checked together', 'Payment retries by itself', 'Manager approves restock', 'Courier, invoice and stock run together', 'Customer gets tracking'],
}
