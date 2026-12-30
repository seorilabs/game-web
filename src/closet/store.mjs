import {store} from '../studio/store.mjs'
import {freshShow,cleanShow,cleanLook} from './look.mjs'
import {CONCEPTS} from './sets.mjs'

export {LOOK_MAX} from '../studio/looks.mjs'
export const open = store({prefix:'seori:closet:',CONCEPTS,freshShow,cleanShow,cleanLook})
