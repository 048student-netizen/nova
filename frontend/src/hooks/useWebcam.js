import { useRef, useState, useCallback } from 'react';

export function useWebcam() {
  const webcamRef = useRef(null);
  const [imgSrc, setImgSrc]   = useState(null);
  const [mirrored, setMirrored] = useState(true);

  const capture = useCallback(() => {
    if (!webcamRef.current) return;
    const src = webcamRef.current.getScreenshot();
    setImgSrc(src);
    return src;
  }, []);

  const reset = useCallback(() => setImgSrc(null), []);

  /* Convert base64 data URL → File */
  const getImageFile = useCallback(() => {
    if (!imgSrc) return null;
    const arr  = imgSrc.split(',');
    const mime = arr[0].match(/:(.*?);/)[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) u8arr[n] = bstr.charCodeAt(n);
    return new File([u8arr], 'snapshot.jpg', { type: mime });
  }, [imgSrc]);

  return { webcamRef, capture, imgSrc, reset, getImageFile, mirrored, setMirrored };
}
