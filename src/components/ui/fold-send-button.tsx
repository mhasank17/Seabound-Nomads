"use client";

import { forwardRef } from "react";
import FoldSend, {
  type FoldSendHandle,
  type FoldSendProps,
} from "@/components/reactbits/FoldSend/FoldSend";

export type { FoldSendHandle };

export type FoldSendButtonProps = Omit<FoldSendProps, "ref">;

export const FoldSendButton = forwardRef<FoldSendHandle, FoldSendButtonProps>(
  function FoldSendButton(
    {
      label = "Submit Booking Enquiry",
      pendingLabel = "Sending...",
      successLabel = "Enquiry Sent",
      retryLabel = "Try Again",
      background = "#173F46",
      color = "#FAF8F0",
      successColor = "#91BFA9",
      errorColor = "#F29B91",
      width = "full",
      height = 58,
      radius = 30,
      foldDuration = 480,
      flightDuration = 570,
      resetDelay = 1700,
      type = "submit",
      ...props
    },
    ref
  ) {
    return (
      <FoldSend
        ref={ref}
        label={label}
        pendingLabel={pendingLabel}
        successLabel={successLabel}
        retryLabel={retryLabel}
        background={background}
        color={color}
        successColor={successColor}
        errorColor={errorColor}
        width={width}
        height={height}
        radius={radius}
        foldDuration={foldDuration}
        flightDuration={flightDuration}
        resetDelay={resetDelay}
        type={type}
        {...props}
      />
    );
  }
);
