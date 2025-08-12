import { lazy, Suspense } from 'react'
import styled, { keyframes } from 'styled-components'
import { useLocation } from './hooks/useClient'
import { TranslationProvider } from './contexts/TranslationProvider'
import { DEFAULT_THEME, ThemeProvider } from '@zendeskgarden/react-theming'

const TicketSideBar = lazy(() => import('./locations/TicketSideBar'))
const Modal = lazy(() => import('./locations/Modal'))

const LOCATIONS = {
  ticket_sidebar: TicketSideBar,
  modal: Modal,
  default: () => null
}

function App() {
  const location = useLocation()
  const Location = LOCATIONS[location] || LOCATIONS.default

  return (
    <ThemeProvider theme={{ ...DEFAULT_THEME }}>
      <TranslationProvider>
        <Suspense
          fallback={
            <FallbackWrapper>
              <SkeletonRow />
              <SkeletonRow width="90%" />
              <SkeletonRow width="60%" />
            </FallbackWrapper>
          }
        >
          <Location />
        </Suspense>
      </TranslationProvider>
    </ThemeProvider>
  )
}

export default App

const shimmer = keyframes`
  0% { background-position: -400px 0 }
  100% { background-position: 400px 0 }
`

const FallbackWrapper = styled.div`
  display: grid;
  gap: ${(p) => p.theme.space.sm};
  padding: ${(p) => p.theme.space.md};
`

const SkeletonRow = styled.div`
  height: 14px;
  width: ${(p) => p.width || '100%'};
  border-radius: ${(p) => p.theme.borderRadii.sm};
  background: linear-gradient(
    90deg,
    ${(p) => p.theme.palette.grey[200]} 25%,
    ${(p) => p.theme.palette.grey[100]} 37%,
    ${(p) => p.theme.palette.grey[200]} 63%
  );
  background-size: 800px 104px;
  animation: ${shimmer} 1.2s ease-in-out infinite;
`
