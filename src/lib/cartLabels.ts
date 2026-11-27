import type { TFunction } from 'i18next'
import type { OrderLine } from '@/data/types'

/**
 * Build a short, localized "Médio · borda · bacon" description for a cart line
 * or order line. Option choices map to menu.choices.<choiceId>, add-ons to
 * menu.addons.<id>.
 */
export function describeConfig(
  t: TFunction,
  options: Record<string, string>,
  addOns: string[]
): string {
  const parts: string[] = []
  for (const choiceId of Object.values(options)) {
    parts.push(t(`menu.choices.${choiceId}`, choiceId))
  }
  for (const id of addOns) {
    parts.push(t(`menu.addons.${id}`, id))
  }
  return parts.join(' · ')
}

export function describeLine(t: TFunction, line: Pick<OrderLine, 'options' | 'addOns'>): string {
  return describeConfig(t, line.options, line.addOns)
}
