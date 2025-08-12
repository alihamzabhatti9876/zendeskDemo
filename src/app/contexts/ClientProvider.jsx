import { useMemo, useState, useEffect, createContext } from 'react'
import styled, { keyframes } from 'styled-components'
export const ClientContext = createContext({})

export function ClientProvider({ children }) {
  const client = useMemo(() => window.ZAFClient.init(), [])
  const [appRegistered, setAppRegistered] = useState(false)

  useEffect(() => {
    client.on('app.registered', function () {
      setAppRegistered(true)
    })
  }, [client])

  if (!appRegistered)
    return (
      <FallbackWrapper>
        <SkeletonRow />
        <SkeletonRow width="85%" />
        <SkeletonRow width="60%" />
      </FallbackWrapper>
    )

  return <ClientContext.Provider value={client}>{children}</ClientContext.Provider>
}

const shimmer = keyframes`
  0% { background-position: -400px 0 }
  100% { background-position: 400px 0 }
`

const FallbackWrapper = styled.div`
  width: 100%;
  padding: 16px;
  display: grid;
  gap: 8px;
`

const SkeletonRow = styled.div`
  height: 12px;
  width: ${(p) => p.width || '100%'};
  border-radius: 6px;
  background: linear-gradient(
    90deg,
    #e9ecef 25%,
    #f8f9fa 37%,
    #e9ecef 63%
  );
  background-size: 800px 104px;
  animation: ${shimmer} 1.2s ease-in-out infinite;
`
