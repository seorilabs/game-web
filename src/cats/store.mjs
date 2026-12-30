// Where Cat Atelier keeps its families, looks and stamps.
import {vault} from '../closet/vault.mjs'
import {freshShow,cleanShow,cleanLook} from './look.mjs'
import {CONCEPTS} from './sets.mjs'
export {LOOK_MAX} from '../closet/vault.mjs'

export const PREFIX='seori:cats:'
export const open=box=>vault(box,{prefix:PREFIX,concepts:CONCEPTS,freshShow,cleanShow,cleanLook})
