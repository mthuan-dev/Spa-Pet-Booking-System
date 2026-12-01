export function isServiceAvailableForPet(service, pet) {
  if (!service || !pet) return false
  if (!Array.isArray(service.prices)) return true
  const type = pet.type || (pet.species === 'Mèo' ? 'CAT' : pet.species === 'Chó' ? 'DOG' : 'OTHER')
  return service.prices.some((price) => price.loaithucung === type
    && Number(pet.weightKg) > Number(price.cannangtu)
    && Number(pet.weightKg) <= Number(price.cannangden))
}
