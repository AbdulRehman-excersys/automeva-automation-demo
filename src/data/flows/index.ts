import type { Flow } from '@/types/workflow'
import { agency } from './agency'
import { home } from './home'
import { realty } from './realty'
import { supply } from './supply'

export const FLOWS: Flow[] = [home, realty, agency, supply]
export const flowById = (id: string) => FLOWS.find((flow) => flow.id === id) ?? home
export const variantById = (flow: Flow, id: string) => flow.variants.find((v) => v.id === id) ?? flow.variants[0]!
