import { Layout } from "@/components/Layout";
import SimulatorPage from "@/pages/SimulatorPage";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 1000 * 60 * 5, retry: 1 },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Layout>
        <SimulatorPage />
      </Layout>
    </QueryClientProvider>
  );
}
