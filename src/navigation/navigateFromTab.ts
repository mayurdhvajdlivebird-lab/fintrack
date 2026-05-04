/**
 * FinTrack Pro — Escape hatch from tab screens to routes on the wrapping root stack.
 */

/**
 * Function: navigateFromTabToRootStack
 * Purpose: Navigates to a screen registered on an ancestor stack (or other navigator) from inside a bottom-tab child screen.
 *
 * Code Flow:
 * 1. Start from the immediate parent of the current screen's navigation object (via getParent).
 * 2. Walk ancestors: for each navigator, read getState().routeNames and check whether the target routeName is registered there.
 * 3. When a matching ancestor is found, call its navigate(routeName) and return.
 * 4. If no ancestor registers the route, stop without navigating (nothing to call after the loop).
 *
 * Note: In React Navigation 6, a tab screen's first getParent() is often already the root stack, not the tab navigator. A fixed "two hop" (tab then stack) skips the real stack and breaks navigation; walking by routeNames avoids that.
 */
type NavLike = {
  getParent?: (id?: string) => NavLike | undefined;
  navigate?: (name: string, params?: object) => void;
  getState?: () => { routeNames?: string[] };
};

export function navigateFromTabToRootStack(
  navigation: { getParent: (id?: string) => unknown },
  routeName: string,
): void {
  let current: NavLike | undefined = navigation.getParent() as NavLike | undefined;

  while (current) {
    const routeNames = current.getState?.()?.routeNames;
    if (routeNames?.includes(routeName) && current.navigate) {
      current.navigate(routeName);
      return;
    }
    current = current.getParent?.();
  }
}
