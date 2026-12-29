import { useState, useEffect, useRef, useLayoutEffect } from "react";
import { restore } from "../utils/experiment";
import { useLocal } from "./useLocal";

export function useExperiment(a, value, initial, raw, focus, setting) {
  const [mode, setMode] = useLocal("atlas-lab-mode", "pro");
  const [initialData] = useState(() => restore(a, initial, raw));
  const [sessions, save] = useState(
    () =>
      history.state?.sessions ||
      (initialData ? { [initial]: initialData } : {}),
  );
  const session = Object.hasOwn(sessions, value) ? sessions[value] : {};
  const journal = useRef(new Map());
  if (!journal.current.has(value))
    journal.current.set(value, { past: [], future: [] });
  const { past, future } = journal.current.get(value);
  function write(next) {
    save({ ...sessions, [value]: next });
  }
  function commit(patch) {
    const key = Object.keys(patch).join() + ":" + (patch.chosen || "");
    const h = journal.current.get(value);
    if (h.key !== key || Date.now() - h.time > 300 || !past.length)
      past.push(session);
    h.key = key;
    h.time = Date.now();
    if (past.length > 60) past.shift();
    future.length = 0;
    write({ ...session, ...patch });
  }
  function step(redo = false) {
    const from = redo ? future : past;
    if (!from.length) return;
    journal.current.get(value).time = 0;
    (redo ? past : future).push(session);
    write(from.pop());
  }
  useEffect(() => {
    function keys(e) {
      if (
        e.target.closest("input,textarea,select,[contenteditable],dialog") ||
        document.querySelector("dialog[open]")
      )
        return;
      if ((e.ctrlKey || e.metaKey) && e.code === "KeyZ") {
        e.preventDefault();
        step(e.shiftKey);
      }
    }
    document.addEventListener("keydown", keys);
    return () => document.removeEventListener("keydown", keys);
  });

  const params = new URLSearchParams();
  if (focus) params.set("focus", focus);
  if (setting) params.set("setting", setting);

  useLayoutEffect(() => {
    if (!value) return;
    const path = location.hash.split("?")[0];
    const query = new URLSearchParams(params);
    query.set("preview", value);
    if (Object.hasOwn(sessions, value))
      query.set(
        "lab",
        JSON.stringify({ ...session, version: 1, last: undefined }),
      );
    else if (raw && initial === value) query.set("lab", raw);
    try {
      history.replaceState(
        { ...history.state, sessions },
        "",
        path + "?" + query,
      );
    } catch {}
  }, [value, sessions]);
  return {
    session,
    commit,
    step,
    undo: !!past.length,
    redo: !!future.length,
    invalid: raw && !initialData,
    mode: session.mode || mode,
    setMode: (m) => {
      setMode(m);
      commit({ mode: m });
    },
  };
}
