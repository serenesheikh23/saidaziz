"use client";

import * as React from "react";

import { useEffect, useRef, useState } from "react";

const prefersReducedMotion =
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export interface RevealProps {
  variant: "fade-up" | "mask-left" | "lines";
  delay?: number;
  children: React.ReactNode;
}

export function Reveal({ variant, delay = 0, children }: RevealProps) {
  const [visible, setVisible] = useState(prefersReducedMotion);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion) return;

    if (!ref.current) return;

    const ro = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
        }
      },
      {
        threshold: 0.15,
        rootMargin: "-40px 0px -20px 0px",
      }
    );

    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);

  // Fade-up: initial state is opacity 0, translateY 24px; revealed is opacity 1, translateY 0
  if (variant === "fade-up") {
    if (!visible) {
      return (
        <div
          style={{
            opacity: 0,
            transform: "translateY(24px)",
            transition:
              "opacity 700ms cubic-bezier(0.22, 1, 0.36, 1) ease-out," +
              "transform 700ms cubic-bezier(0.22, 1, 0.36, 1) ease-out",
          }}
        >
          {children}
        </div>
      );
    }
    return (
      <div
        style={{
          opacity: 1,
          transform: "translateY(0)",
        }}
      >
        {children}
      </div>
    );
  }

  // Mask-left: clip-path curtain from left, image scales from 1.08 to 1
  if (variant === "mask-left") {
    if (!visible) {
      return (
        <div
          style={{
            overflow: "hidden",
            clipPath: "inset(0 100% 0 0)",
            transition:
              "clip-path 900ms cubic-bezier(0.2, 0.7, 0.2, 1) ease-out",
          }}
        >
          {React.Children.toArray(children).map((child) => {
            if (React.isValidElement(child) && child.type === "img") {
              return (
                <img
                  key={child.key}
                  style={{
                    transition:
                      "transform 900ms cubic-bezier(0.2, 0.7, 0.2, 1) ease-out",
                    transform: "scale(1.08)",
                  }}
                  alt=""
                />
              );
            }
            return child;
          })}
        </div>
      );
    }
    return (
      <div
        style={{
          overflow: "hidden",
          clipPath: "inset(0 0 0 0)",
          transition:
            "clip-path 900ms cubic-bezier(0.2, 0.7, 0.2, 1) ease-out," +
            "transform 900ms cubic-bezier(0.2, 0.7, 0.2, 1) ease-out",
        }}
      >
        {React.Children.toArray(children).map((child) => {
          if (React.isValidElement(child) && child.type === "img") {
            return (
              <img
                key={child.key}
                style={{
                  transition:
                    "transform 900ms cubic-bezier(0.2, 0.7, 0.2, 1) ease-out",
                  transform: "scale(1)",
                }}
                alt=""
              />
            );
          }
          return child;
        })}
      </div>
    );
  }

  // Lines: each line rises from masked wrapper, staggered 80ms
  if (variant === "lines") {
    if (!visible) {
      return (
        <div
          style={{
            display: "inline-flex",
            overflow: "hidden",
            alignItems: "flex-start",
          }}
        >
          {React.Children.toArray(children).map((child, i) => {
            return (
              <div
                key={i}
                style={{
                  marginRight: "1em",
                  whiteSpace: "nowrap",
                  transform: "translateY(24px)",
                  opacity: 0,
                  transition:
                    "transform 700ms cubic-bezier(0.22, 1, 0.36, 1) ease-out," +
                    "opacity 700ms cubic-bezier(0.22, 1, 0.36, 1) ease-out",
                  transitionDelay: `${i * 80}ms`,
                }}
              >
                {child}
              </div>
            );
          })}
        </div>
      );
    }
    return (
      <div
        style={{
          display: "inline-flex",
          overflow: "hidden",
          alignItems: "flex-start",
        }}
      >
        {React.Children.toArray(children).map((child, i) => {
          return (
            <div
              key={i}
              style={{
                marginRight: "1em",
                whiteSpace: "nowrap",
                transform: "translateY(0)",
                opacity: 1,
              }}
            >
              {child}
            </div>
          );
        })}
      </div>
    );
  }

  return <>{children}</>;
}