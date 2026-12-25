"use client";
import { useEffect, useRef } from "react";
import { api } from "./api";

/**
 * Subscribes to a Space realtime channel over WebSocket.
 * The backend validates inbound frames against its realtime event
 * envelope (Backend/src/realtime/events.ts): id, type, channel,
 * payload and occurredAt. A subscribe is therefore sent as a valid
 * envelope on channel "space:{slug}" with payload action "subscribe".
 * Inbound events are passed to onEvent. Socket failures are silent:
 * the hook never throws and reconnects with backoff while mounted.
 */
export function useSpaceRealtime(slug: string | null, onEvent: (event: unknown) => void): void {
  const handlerRef = useRef(onEvent);
  useEffect(() => {
    handlerRef.current = onEvent;
  }, [onEvent]);

  useEffect(() => {
    if (!slug || typeof WebSocket === "undefined") return;
    let closed = false;
    let socket: WebSocket | null = null;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    let delay = 1000;

    const url = `${api.baseUrl.replace(/^http/, "ws")}/api/v1/realtime`;

    let onOpen: (() => void) | null = null;
    let onMessage: ((event: MessageEvent) => void) | null = null;
    let onClose: (() => void) | null = null;
    let onError: (() => void) | null = null;

    const schedule = () => {
      if (closed || retryTimer) return;
      const wait = delay;
      delay = Math.min(delay * 2, 15000);
      retryTimer = setTimeout(() => {
        retryTimer = null;
        connect();
      }, wait);
    };

    const connect = () => {
      if (closed) return;
      let ws: WebSocket;
      try {
        ws = new WebSocket(url);
      } catch {
        schedule();
        return;
      }
      socket = ws;
      let scheduled = false;
      const fail = () => {
        if (scheduled) return;
        scheduled = true;
        schedule();
      };
      onOpen = () => {
        delay = 1000;
        try {
          ws.send(
            JSON.stringify({
              id:
                typeof crypto !== "undefined" && "randomUUID" in crypto
                  ? crypto.randomUUID()
                  : `${Date.now()}-${Math.random()}`,
              type: "presence.changed",
              channel: `space:${slug}`,
              payload: { action: "subscribe" },
              occurredAt: new Date().toISOString(),
            }),
          );
        } catch {
          fail();
        }
      };
      onMessage = (event: MessageEvent) => {
        try {
          const parsed: unknown = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
          handlerRef.current(parsed);
        } catch {
          try {
            handlerRef.current(event.data);
          } catch {
            // Listener failures must not break the socket.
          }
        }
      };
      onClose = fail;
      onError = () => {
        try {
          ws.close();
        } catch {
          fail();
        }
      };
      ws.addEventListener("open", onOpen);
      ws.addEventListener("message", onMessage);
      ws.addEventListener("close", onClose);
      ws.addEventListener("error", onError);
    };

    connect();

    return () => {
      closed = true;
      if (retryTimer) {
        clearTimeout(retryTimer);
        retryTimer = null;
      }
      if (socket) {
        if (onOpen) socket.removeEventListener("open", onOpen);
        if (onMessage) socket.removeEventListener("message", onMessage);
        if (onClose) socket.removeEventListener("close", onClose);
        if (onError) socket.removeEventListener("error", onError);
        try {
          socket.close();
        } catch {
          // Socket already gone.
        }
        socket = null;
      }
    };
  }, [slug]);
}
