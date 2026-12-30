// Where Debut Closet keeps its groups, looks and stamps.
import {vault} from './vault.mjs'
import {freshShow,cleanShow,cleanLook} from './look.mjs'
import {CONCEPTS} from './sets.mjs'
export {LOOK_MAX} from './vault.mjs'

export const PREFIX='seori:closet:'
export const open=box=>vault(box,{prefix:PREFIX,concepts:CONCEPTS,freshShow,cleanShow,cleanLook})
