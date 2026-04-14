"use client";

import * as React from "react";

export type ToolUploadPhase = "idle" | "uploading" | "processing" | "done" | "error";

export interface ToolUploadState {
  phase: ToolUploadPhase;
  fileName: string | null;
  progress: number;
  error: string | null;
}

const initial: ToolUploadState = {
  phase: "idle",
  fileName: null,
  progress: 0,
  error: null,
};

export function useToolUploadState() {
  const [state, setState] = React.useState<ToolUploadState>(initial);

  const reset = React.useCallback(() => setState(initial), []);

  const startUpload = React.useCallback((fileName: string) => {
    setState({
      phase: "uploading",
      fileName,
      progress: 5,
      error: null,
    });
  }, []);

  const setProcessing = React.useCallback((progress: number) => {
    setState((s) => ({
      ...s,
      phase: "processing",
      progress,
    }));
  }, []);

  const complete = React.useCallback(() => {
    setState((s) => ({
      ...s,
      phase: "done",
      progress: 100,
    }));
  }, []);

  const fail = React.useCallback((message: string) => {
    setState({
      phase: "error",
      fileName: null,
      progress: 0,
      error: message,
    });
  }, []);

  return { state, reset, startUpload, setProcessing, complete, fail };
}
