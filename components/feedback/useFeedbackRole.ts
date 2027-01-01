import { useGetPermissionOnPublisher } from '@/src/api/generated'
import {
  PRIVATE_REGISTRY_KEY,
  privateQueryOptions,
} from '@/src/api/privateRegistry'
import { useFirebaseUser } from '@/src/hooks/useFirebaseUser'
import {
  privateFeedbackEnabled,
  type FeedbackTarget,
} from './useVersionFeedback'

export function usePublisherOwnership(
  publisherId: string | undefined,
  enabled: boolean
) {
  const [user] = useFirebaseUser()
  return useGetPermissionOnPublisher(publisherId ?? '', {
    query: {
      ...privateQueryOptions,
      queryKey: [
        PRIVATE_REGISTRY_KEY,
        user?.uid,
        'feedback-ownership',
        publisherId,
      ],
      enabled: privateFeedbackEnabled && !!user && !!publisherId && enabled,
    },
  })
}

export function feedbackRoleFor(
  isAdmin: boolean | undefined,
  isOwner: boolean | undefined
): FeedbackTarget['role'] | undefined {
  if (isOwner) return 'author'
  return isOwner === false && isAdmin ? 'admin' : undefined
}
