import { useCallback, useState, useRef } from 'react';
import { useReactMediaRecorder } from 'react-media-recorder';

export function useAudioRecorder() {
  const [duration, setDuration] = useState(0);
  const timerRef = useRef(null);

  const onStart = useCallback(() => {
    setDuration(0);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => setDuration(d => d + 1), 1000);
  }, []);

  const onStop = useCallback(() => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
  }, []);

  const {
    status,
    startRecording,
    stopRecording,
    mediaBlobUrl,
    clearBlobUrl,
  } = useReactMediaRecorder({
    audio: true,
    onStart,
    onStop,
    blobPropertyBag: { type: 'audio/webm' },
  });

  const isRecording = status === 'recording';
  const hasRecording = status === 'stopped' && !!mediaBlobUrl;

  const reset = useCallback(() => {
    clearBlobUrl();
    setDuration(0);
  }, [clearBlobUrl]);

  /* Convert blob URL → File for FormData upload */
  const getAudioFile = useCallback(async () => {
    if (!mediaBlobUrl) return null;
    const res = await fetch(mediaBlobUrl);
    const blob = await res.blob();
    return new File([blob], 'recording.webm', { type: 'audio/webm' });
  }, [mediaBlobUrl]);

  const formatTime = (s) => {
    const m = Math.floor(s / 60).toString().padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
  };

  return {
    status, isRecording, hasRecording,
    startRecording, stopRecording,
    mediaBlobUrl, reset, getAudioFile,
    duration, formattedDuration: formatTime(duration),
  };
}
