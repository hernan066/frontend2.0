/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "sonner";
import { hideFeedback } from "@/reduxToolkit/uiSlice";

export const GlobalFeedback = () => {
  const dispatch = useDispatch();
  const feedback = useSelector((state) => state.ui.feedback);

  useEffect(() => {
    if (feedback.open) {
      const toastFn = feedback.color === "error" ? toast.error : toast.success;

      toastFn(feedback.title, {
        description: feedback.content,
      });

      // Reset the state in Redux immediately so it doesn't persist
      dispatch(hideFeedback());
    }
  }, [feedback.open, feedback.dateTime]);

  return null;
};
