import type { FieldHook } from 'payload'

import { checkRole } from '@/access/utilities'
import type { User } from '@/payload-types'

/**
 * Public registration must never grant elevated roles.
 *
 * Only two trusted callers may create a user with an explicitly supplied role:
 * - an authenticated admin, via the existing collection and field access rules
 * - server-side Local API code that passes `context: { adminProvisioning: true }`
 *
 * `context` comes from trusted server code and cannot be set by public request data.
 */
export const enforceCustomerRoleOnRegistration: FieldHook<User, User['roles']> = ({
  context,
  operation,
  req,
  value,
}) => {
  if (operation !== 'create') {
    return value
  }

  const isTrustedAdminProvisioning =
    checkRole(['admin'], req.user) || context?.adminProvisioning === true

  if (!isTrustedAdminProvisioning) {
    return ['customer']
  }

  return value
}
