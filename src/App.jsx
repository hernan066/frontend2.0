import { AppRouter } from "@/router/AppRouter";
import { Toaster } from "@/components/ui/sonner";
import { GlobalFeedback } from "@/components/GlobalFeedback";

function App() {
  return (
    <>
      <GlobalFeedback />
      <AppRouter />
      <Toaster />
    </>
  );
}

export default App;
