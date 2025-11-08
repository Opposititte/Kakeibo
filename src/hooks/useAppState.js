import { useAppActionsContext, useAppStateContext } from '../providers';
export const useAppState = () => {
    const state = useAppStateContext();
    const actions = useAppActionsContext();
    return { state, actions };
};
