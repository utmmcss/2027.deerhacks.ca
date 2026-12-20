import { useAPI } from '@/contexts/API'

type Props = {
  enabled?: boolean
}

export const useLeaderboard = (props?: Props) => {
  return useAPI().useQuery(['leaderboardGet', null], {
    enabled: props?.enabled,
    refetchInterval: 5_000,
    staleTime: 0,
    retry: false,
  })
}
