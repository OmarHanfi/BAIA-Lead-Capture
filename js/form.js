/*
  Handles form behavior.
  Starts with the custom vertical resize handle on the message box.
*/

// Connect the pointer drag on the message resize handle.
export function initForm() {
  const handle = document.querySelector(".field__resize");
  const textarea = handle ? document.getElementById(handle.dataset.resizeTarget) : null;
  if (!handle || !textarea) return;

  handle.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    event.preventDefault();

    const startY = event.clientY;
    const startHeight = textarea.getBoundingClientRect().height;
    const minHeight = parseFloat(getComputedStyle(textarea).minHeight) || 0;

    handle.setPointerCapture(event.pointerId);
    handle.classList.add("is-resizing");

    function onPointerMove(moveEvent) {
      const nextHeight = Math.max(minHeight, startHeight + moveEvent.clientY - startY);
      textarea.style.height = `${nextHeight}px`;
    }

    function onPointerEnd(endEvent) {
      if (handle.hasPointerCapture(endEvent.pointerId)) {
        handle.releasePointerCapture(endEvent.pointerId);
      }
      handle.classList.remove("is-resizing");
      handle.removeEventListener("pointermove", onPointerMove);
      handle.removeEventListener("pointerup", onPointerEnd);
      handle.removeEventListener("pointercancel", onPointerEnd);
    }

    handle.addEventListener("pointermove", onPointerMove);
    handle.addEventListener("pointerup", onPointerEnd);
    handle.addEventListener("pointercancel", onPointerEnd);
  });
}
