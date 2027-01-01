"use client";

import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

/** Screen pixels per canvas pixel. */
const CELL = 4;
/** Block size of each pass in canvas pixels. The last pass, 0, uncovers the image. */
const PASSES = [4, 0];
const PASS_MS = 300;

/** Paints the image over itself in passes, and returns a function that stops it. */
function paint(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  onDone: () => void,
): () => void {
  const context = canvas.getContext("2d");
  const small = document.createElement("canvas");
  const smallContext = small.getContext("2d");
  if (!context || !smallContext) {
    onDone();
    return () => {};
  }

  const width = (canvas.width = Math.max(
    1,
    Math.ceil(image.clientWidth / CELL),
  ));
  const height = (canvas.height = Math.max(
    1,
    Math.ceil(image.clientHeight / CELL),
  ));
  context.imageSmoothingEnabled = false;

  // Move the blank screen from CSS into the canvas, so the last pass can wipe it away.
  canvas.style.backgroundColor = "";
  context.fillStyle = getComputedStyle(canvas).backgroundColor;
  context.fillRect(0, 0, width, height);
  canvas.style.backgroundColor = "transparent";

  let pass = -1;
  let painted = 0;
  let start: number | undefined;
  let frame = requestAnimationFrame(tick);

  function paintRows(block: number, from: number, to: number) {
    if (block === 0) context!.clearRect(0, from, width, to - from);
    else
      context!.drawImage(
        small,
        0,
        from,
        small.width,
        to - from,
        0,
        from * block,
        small.width * block,
        (to - from) * block,
      );
  }

  function tick(now: number) {
    start ??= now;
    const elapsed = (now - start) / PASS_MS;
    // Catch up on every pass due by now, so a slow frame never leaves rows unpainted.
    while (pass < PASSES.length) {
      const block = PASSES[pass];
      if (block !== undefined) {
        const rows = Math.ceil(height / (block || 1));
        const due = Math.min(rows, Math.floor((elapsed - pass) * rows));
        if (due > painted) {
          paintRows(block, painted, due);
          painted = due;
        }
        if (painted < rows) break;
      }
      pass += 1;
      painted = 0;
      const next = PASSES[pass];
      if (next) {
        small.width = Math.ceil(width / next);
        small.height = Math.ceil(height / next);
        smallContext!.imageSmoothingQuality = "high";
        smallContext!.drawImage(image, 0, 0, small.width, small.height);
      }
    }
    if (pass < PASSES.length) frame = requestAnimationFrame(tick);
    else onDone();
  }

  return () => cancelAnimationFrame(frame);
}

/**
 * An image that arrives the way it did over a slow modem: coarse blocks first,
 * then the real image, each drawn row by row. It plays once, when scrolled into view. The real
 * image is always underneath, for readers without scripts or with reduced motion.
 */
export function PixelImage({
  src,
  width,
  height,
  alt,
  paused = false,
  className,
}: {
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Holds the reveal back while something covers the page. */
  paused?: boolean;
  className?: string;
}) {
  const imageRef = React.useRef<HTMLImageElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = React.useState(false);
  const [revealed, setRevealed] = React.useState(false);

  React.useEffect(() => {
    const image = imageRef.current;
    const canvas = canvasRef.current;
    if (!image || !canvas || !loaded || paused) return;

    let stop: (() => void) | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        stop = paint(canvas, image, () => setRevealed(true));
      },
      { threshold: 0.25 },
    );
    observer.observe(image);
    return () => {
      observer.disconnect();
      stop?.();
    };
  }, [loaded, paused]);

  return (
    <span className={cn("relative block overflow-hidden", className)}>
      {/* Already sized and compressed WebP, so there is nothing for the optimizer to do. */}
      <Image
        ref={imageRef}
        src={src}
        width={width}
        height={height}
        alt={alt}
        unoptimized
        onLoad={() => setLoaded(true)}
        onError={() => setRevealed(true)}
        className="h-auto w-full"
      />
      {!revealed && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pixel-cover absolute inset-0 size-full bg-well [image-rendering:pixelated] motion-reduce:hidden"
        />
      )}
    </span>
  );
}
