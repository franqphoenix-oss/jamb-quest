import { useContext } from "react";

import { ProgressContext } from "@/context/ProgressProvider";

export function useProgress() {
  const value = useContext(ProgressContext);

  if (!value) {
    throw new Error("useProgress must be used within a ProgressProvider.");
  }

  return value;
}
