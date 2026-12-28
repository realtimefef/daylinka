import { SERIES } from '@/components/charts/Charts'

/**
 * The fictional Northwind team from the demo workspace, as the mockups show them.
 * Colors follow each member's SERIES index in the team store, so avatars match the app.
 */
export const PEOPLE = {
  alex: { name: 'Alex Morgan', title: 'Head of product', color: SERIES[0] },
  dana: { name: 'Dana Whitfield', title: 'Engineering manager', color: SERIES[1] },
  ryan: { name: 'Ryan Mitchell', title: 'Backend engineer', color: SERIES[2] },
  megan: { name: 'Megan Taylor', title: 'Product designer', color: SERIES[4] },
  jordan: { name: 'Jordan Ellis', title: 'Data contractor', color: SERIES[6] },
  paige: { name: 'Paige Sullivan', title: 'Frontend engineer', color: SERIES[3] },
  sam: { name: 'Sam Oliver', title: 'QA engineer', color: SERIES[5] },
  lena: { name: 'Lena Fischer', title: 'Account executive', color: SERIES[7] },
  tomas: { name: 'Tomás Rivera', title: 'Support lead', color: SERIES[0] },
  abigail: { name: 'Abigail Brooks', title: 'Data analyst', color: SERIES[2] },
} as const

export type PersonId = keyof typeof PEOPLE
