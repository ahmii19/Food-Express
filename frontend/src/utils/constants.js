export const ORDER_STATUS = {
  PENDING: { label: 'Pending', color: 'text-yellow-500', bg: 'bg-yellow-100' },
  CONFIRMED: { label: 'Confirmed', color: 'text-blue-500', bg: 'bg-blue-100' },
  PREPARING: { label: 'Preparing', color: 'text-indigo-500', bg: 'bg-indigo-100' },
  OUT_FOR_DELIVERY: { label: 'Out for Delivery', color: 'text-purple-500', bg: 'bg-purple-100' },
  DELIVERED: { label: 'Delivered', color: 'text-green-500', bg: 'bg-green-100' },
  CANCELLED: { label: 'Cancelled', color: 'text-red-500', bg: 'bg-red-100' },
}

export const ROLES = {
  USER: 'user',
  RESTAURANT_OWNER: 'restaurant_owner',
  RIDER: 'rider',
  ADMIN: 'admin',
}

export const formatPrice = (price) => {
  const num = Number(price) || 0
  return 'Rs. ' + num.toLocaleString('en-PK', { minimumFractionDigits: 0, maximumFractionDigits: 2 })
}

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export const truncateText = (text, maxLength = 100) => {
  if (!text) return ''
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength).trimEnd() + '...'
}