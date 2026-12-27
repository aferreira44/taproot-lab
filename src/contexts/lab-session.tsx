import { createContext, useContext, useState, type ReactNode } from "react";

import { useEntropyPipeline } from "@/hooks/use-entropy-pipeline";

type LabSessionValue = ReturnType<typeof useEntropyPipeline> & {
  passphrase: string;
  setPassphrase: (value: string) => void;
};

const LabSessionContext = createContext<LabSessionValue | null>(null);

export function LabSessionProvider({ children }: { children: ReactNode }) {
  const pipeline = useEntropyPipeline(128);
  const [passphrase, setPassphrase] = useState("");

  return (
    <LabSessionContext.Provider
      value={{ ...pipeline, passphrase, setPassphrase }}
    >
      {children}
    </LabSessionContext.Provider>
  );
}

export function useLabSession(): LabSessionValue {
  const value = useContext(LabSessionContext);
  if (!value) {
    throw new Error("useLabSession must be used within LabSessionProvider");
  }
  return value;
}
