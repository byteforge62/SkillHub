import AppRouter from "@/app/router";
import SessionExpiryListener from "@/app/providers/SessionExpiryListener";

function App() {
  return (
    <>
      <SessionExpiryListener />
      <AppRouter />
    </>
  );
}

export default App
