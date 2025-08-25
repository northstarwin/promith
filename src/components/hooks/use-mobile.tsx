
import * as React from "react"

const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    }
    
    // Initial check
    checkIsMobile()

    // Set up event listener for window resize
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    
    // Use modern event listener pattern
    if (mql.addEventListener) {
      mql.addEventListener('change', checkIsMobile)
    } else {
      // Fallback for older browsers
      window.addEventListener('resize', checkIsMobile)
    }
    
    return () => {
      if (mql.removeEventListener) {
        mql.removeEventListener('change', checkIsMobile)
      } else {
        window.removeEventListener('resize', checkIsMobile)
      }
    }
  }, [])

  return !!isMobile
}

// Additional hooks for more precise device targeting
export function useIsTablet() {
  const [isTablet, setIsTablet] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    const checkIsTablet = () => {
      const width = window.innerWidth
      const height = window.innerHeight
      // Standard tablet range (768-1024) OR specific 1024x1366 portrait tablet resolution
      setIsTablet(
        (width >= 768 && width < 1024) || 
        (width === 1024 && height === 1366) ||
        (width >= 1024 && width <= 1366 && height >= 1024) // Handle both orientations
      )
    }
    
    checkIsTablet()
    
    window.addEventListener('resize', checkIsTablet)
    return () => window.removeEventListener('resize', checkIsTablet)
  }, [])

  return !!isTablet
}

export function useIsDesktop() {
  const [isDesktop, setIsDesktop] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    const checkIsDesktop = () => {
      const width = window.innerWidth
      const height = window.innerHeight
      // Desktop is >= 1024px width, but exclude 1024x1366 tablet resolution
      setIsDesktop(
        width >= 1024 && 
        !(width === 1024 && height === 1366) &&
        !(width >= 1024 && width <= 1366 && height >= 1024)
      )
    }
    
    checkIsDesktop()
    
    window.addEventListener('resize', checkIsDesktop)
    return () => window.removeEventListener('resize', checkIsDesktop)
  }, [])

  return !!isDesktop
}

// Hook specifically for tablet portrait resolution (1024x1366)
export function useIsTabletPortrait() {
  const [isTabletPortrait, setIsTabletPortrait] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    const checkIsTabletPortrait = () => {
      const width = window.innerWidth
      const height = window.innerHeight
      setIsTabletPortrait(
        (width === 1024 && height === 1366) ||
        (width >= 1024 && width <= 1366 && height >= 1024)
      )
    }
    
    checkIsTabletPortrait()
    
    window.addEventListener('resize', checkIsTabletPortrait)
    return () => window.removeEventListener('resize', checkIsTabletPortrait)
  }, [])

  return !!isTabletPortrait
}
