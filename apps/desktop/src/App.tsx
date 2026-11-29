import { useEffect, useState } from "react";
import { hello, type Greeting } from "./ipc";

export function App() {
  const [greeting, setGreeting] = useState<Greeting | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    hello("Cajueiro").then(setGreeting, (e: unknown) => setError(String(e)));
  }, []);

  return (
    <main>
      <h1>Cajueiro</h1>
      {error && <p role="alert">IPC error: {error}</p>}
      {greeting && (
        <>
          <p>{greeting.message}</p>
          <p>Core version: {greeting.coreVersion}</p>
        </>
      )}
    </main>
  );
}
