import { QueryClient } from "@tanstack/react-query";

// Five minutes of staleness is a deliberate trade: course lists and dashboards
// change slowly, and refetching on every window focus interrupts work in the
// studio editor. Mutations still invalidate explicitly, so data isn't stale
// after the user changes something.
const queryClient = new QueryClient({
    defaultOptions: {
        queries:{
            retry:1,
            staleTime:1000*60*5,
            gcTime:1000*60*30,
            refetchOnWindowFocus:false,
            refetchOnReconnect:true,
            refetchOnMount:true,
        },

        mutations:{
            retry:1,
        }
    }
});

export default queryClient;