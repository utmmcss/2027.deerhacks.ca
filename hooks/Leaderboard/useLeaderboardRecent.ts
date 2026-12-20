import { useAPI } from '@/contexts/API'

type Props = {
  enabled?: boolean
}

export const useLeaderboardRecent = (props?: Props) => {
  return useAPI().useQuery(['leaderboardRecentGet', null], {
    enabled: props?.enabled,
    refetchInterval: 5_000,
    staleTime: 0,
    retry: false,
  })
}
