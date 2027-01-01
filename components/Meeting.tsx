"use client";
import { useEffect, useState, useRef } from "react";
import {
  Room,
  RoomEvent,
  Track,
  ConnectionState,
  type Participant,
  type Track as Media,
} from "livekit-client";
import { Mic, Video, Monitor, PhoneOff } from "lucide-react";

function Stream({ track, local }: { track: Media; local: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = track.attach();
    node.muted = local;
    ref.current?.append(node);
    return () => {
      track.detach(node);
      node.remove();
    };
  }, [track, local]);
  return <div ref={ref} />;
}
function Tile({ person }: { person: Participant }) {
  const tracks = person
    .getTrackPublications()
    .flatMap((publication) =>
      publication.track &&
      !publication.isMuted &&
      (!person.isLocal || publication.kind !== Track.Kind.Audio)
        ? [publication.track]
        : [],
    );
  const name = person.isLocal ? "You" : person.name || person.identity;
  return (
    <article className="participant">
      {!tracks.some((t) => t.kind === Track.Kind.Video) && (
        <span className="avatar">{name.slice(0, 2).toUpperCase()}</span>
      )}
      {tracks.map((t) => (
        <Stream key={t.sid ?? t.source} track={t} local={person.isLocal} />
      ))}
      <strong>
        {name}
        {!person.isMicrophoneEnabled && " · Muted"}
      </strong>
    </article>
  );
}
export default function Meeting({
  session,
  leave,
}: {
  session: { title: string; serverUrl: string; token: string };
  leave: () => void;
}) {
  const [room, setRoom] = useState<Room | null>(null);
  const [, refresh] = useState(0);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    const client = new Room();
    let closed = false;
    function sync() {
      if (!closed) refresh((n) => n + 1);
    }
    client
      .on(RoomEvent.AudioPlaybackStatusChanged, sync)
      .on(RoomEvent.ParticipantConnected, sync)
      .on(RoomEvent.ParticipantDisconnected, sync)
      .on(RoomEvent.TrackSubscribed, sync)
      .on(RoomEvent.TrackUnsubscribed, sync)
      .on(RoomEvent.LocalTrackPublished, sync)
      .on(RoomEvent.LocalTrackUnpublished, sync)
      .on(RoomEvent.TrackMuted, sync)
      .on(RoomEvent.TrackUnmuted, sync)
      .on(RoomEvent.ConnectionStateChanged, sync)
      .on(RoomEvent.Disconnected, () => {
        if (!closed) setError("Disconnected. Leave and rejoin the call.");
      });
    // Defer until the dialog is mounted, including development effect replays.
    const start = setTimeout(() => {
      client
        .connect(session.serverUrl, session.token)
        .then(() => {
          if (closed) void client.disconnect();
          else setRoom(client);
        })
        .catch(() => {
          if (!closed) setError("Unable to connect. Leave and try again.");
        });
    }, 0);
    return () => {
      closed = true;
      clearTimeout(start);
      el.close();
      void client.disconnect();
    };
  }, [session]);
  async function toggle(action: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch {
      setError("Could not update media. Check your browser permissions.");
    } finally {
      setBusy(false);
    }
  }
  const me = room?.localParticipant;
  return (
    <dialog
      className="meeting"
      ref={dialog}
      aria-label={session.title}
      onCancel={leave}
    >
      <div className="row between">
        <h2>{session.title}</h2>
        <span className="tag">
          {room?.state ?? (error ? "Offline" : "Connecting…")}
        </span>
      </div>
      {error && <p role="alert">{error}</p>}
      {room && me && (
        <div className="participants">
          {[me, ...room.remoteParticipants.values()].map((p) => (
            <Tile person={p} key={p.identity} />
          ))}
        </div>
      )}
      <div className="row wrap">
        {me && room?.state === ConnectionState.Connected && (
          <>
            <button
              disabled={busy}
              className="btn"
              aria-pressed={me.isMicrophoneEnabled}
              onClick={() =>
                toggle(() => me.setMicrophoneEnabled(!me.isMicrophoneEnabled))
              }
            >
              <Mic size={16} />
              {me.isMicrophoneEnabled ? "Mute" : "Unmute"}
            </button>
            <button
              disabled={busy}
              className="btn"
              aria-pressed={me.isCameraEnabled}
              onClick={() =>
                toggle(() => me.setCameraEnabled(!me.isCameraEnabled))
              }
            >
              <Video size={16} />
              Camera {me.isCameraEnabled ? "on" : "off"}
            </button>
            <button
              disabled={busy}
              className="btn"
              aria-pressed={me.isScreenShareEnabled}
              onClick={() =>
                toggle(() => me.setScreenShareEnabled(!me.isScreenShareEnabled))
              }
            >
              <Monitor size={16} />
              {me.isScreenShareEnabled ? "Stop sharing" : "Share screen"}
            </button>
            {!room.canPlaybackAudio && (
              <button className="btn" onClick={() => void room.startAudio()}>
                Enable audio
              </button>
            )}
          </>
        )}
        <button className="btn primary" onClick={leave}>
          <PhoneOff size={16} />
          Leave
        </button>
      </div>
    </dialog>
  );
}
