import { useDispatch, useSelector, useStore } from "react-redux";

/**
 * Pre-typed hooks. In a TypeScript project these would be
 * `useDispatch.withTypes<AppDispatch>()` and
 * `useSelector.withTypes<RootState>()`; here they are thin aliases so feature
 * code imports from one place and the store stays swappable.
 *
 * Import these instead of the raw react-redux hooks anywhere in the app.
 */
export const useAppDispatch = () => useDispatch();
export const useAppSelector = useSelector;
export const useAppStore = useStore;
