import type { PointerEventHandler, ReactNode, Ref } from "react";
import type { Person } from "@shared/types";
import type { SwipeDirection } from "@frontend/hooks/types/useSwipe.types";

export interface DiscoverViewProps {
  userId: number;
}

export interface PersonCardProps {
  person: Person;
  /** Called when the X button is tapped — optional so card renders fine standalone */
  onReject?: () => void;
  /** Called when the ♥ button is tapped — optional */
  onLike?: () => void;
  /** Optional frosted liquid-glass overlay rendered inside the photo container */
  glassVeil?: ReactNode;
  /** Ref & handlers attached only to the swipeable photo container */
  photoRef?: Ref<HTMLDivElement>;
  photoMediaRef?: Ref<HTMLDivElement>;
  photoPointerHandlers?: {
    onPointerDown: PointerEventHandler<HTMLDivElement>;
  };
  photoClassName?: string;
  /** Ref & initial visibility for the College / Interests section below the photo */
  detailsRef?: Ref<HTMLDivElement>;
  detailsHidden?: boolean;
}

export interface InterestPillProps {
  label: string;
}

export interface SwipeableCardHandle {
  setProgress: (progress: number) => void;
}

export interface SwipeableCardProps
  extends Omit<
    PersonCardProps,
    | "glassVeil"
    | "photoRef"
    | "photoMediaRef"
    | "photoPointerHandlers"
    | "photoClassName"
    | "detailsRef"
    | "detailsHidden"
  > {
  isFront: boolean;
  revealRef?: Ref<SwipeableCardHandle>;
  onProgress?: (progress: number) => void;
  onDismiss: (direction: SwipeDirection) => void;
}

export interface LiquidGlassFilterProps {
  filterId: string;
  redRef: Ref<SVGFEDisplacementMapElement>;
  greenRef: Ref<SVGFEDisplacementMapElement>;
  blueRef: Ref<SVGFEDisplacementMapElement>;
  blurRef: Ref<SVGFEGaussianBlurElement>;
}

export interface SwipeFeedback {
  id: number;
  direction: SwipeDirection;
  isMatch?: boolean;
}

export interface SwipeFeedbackOverlayProps {
  feedback: SwipeFeedback | null;
  onComplete: (id: number) => void;
}
