import type { OrderRecord } from '@/lib/server-records'

export interface RentalConflict {
  productId: string
  productName: string
  startDate: string
  endDate: string
}

export function datesOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string
): boolean {
  if (!startA || !endA || !startB || !endB) return false
  return startA <= endB && startB <= endA
}

export function getBookedRangesForProduct(
  orders: OrderRecord[],
  productId: string
): { startDate: string; endDate: string }[] {
  const today = new Date().toISOString().slice(0, 10)
  const ranges: { startDate: string; endDate: string }[] = []

  for (const ord of orders) {
    if (ord.status === 'huy' || ord.status === 'hoan_tat') continue
    if (!ord.rentalStartDate || !ord.rentalEndDate) continue
    if (ord.rentalEndDate < today) continue

    const hasProduct = ord.items.some(
      (i) => i.mode === 'rent' && i.id === productId
    )
    if (hasProduct) {
      ranges.push({
        startDate: ord.rentalStartDate,
        endDate: ord.rentalEndDate,
      })
    }
  }

  return ranges.sort((a, b) => a.startDate.localeCompare(b.startDate))
}

export function findRentalConflicts(
  orders: OrderRecord[],
  requestedItems: { id: string; name: string; mode: string }[],
  rentalStartDate: string,
  rentalEndDate: string
): RentalConflict[] {
  const conflicts: RentalConflict[] = []
  const rentItems = requestedItems.filter((i) => i.mode === 'rent')
  if (rentItems.length === 0 || !rentalStartDate || !rentalEndDate) {
    return conflicts
  }

  for (const reqItem of rentItems) {
    for (const ord of orders) {
      if (ord.status === 'huy' || ord.status === 'hoan_tat') continue
      if (!ord.rentalStartDate || !ord.rentalEndDate) continue

      const sameProduct = ord.items.some(
        (i) => i.mode === 'rent' && i.id === reqItem.id
      )
      if (
        sameProduct &&
        datesOverlap(
          rentalStartDate,
          rentalEndDate,
          ord.rentalStartDate,
          ord.rentalEndDate
        )
      ) {
        const alreadyAdded = conflicts.some(
          (c) =>
            c.productId === reqItem.id &&
            c.startDate === ord.rentalStartDate &&
            c.endDate === ord.rentalEndDate
        )
        if (!alreadyAdded) {
          conflicts.push({
            productId: reqItem.id,
            productName: reqItem.name,
            startDate: ord.rentalStartDate,
            endDate: ord.rentalEndDate,
          })
        }
      }
    }
  }

  return conflicts
}
