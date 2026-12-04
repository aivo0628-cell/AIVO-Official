const button = document.querySelector("#microphone-toggle");
const status = document.querySelector("#microphone-status");
const coreStatus = document.querySelector("#core-status");
let microphoneStream = null;

button.addEventListener("click", async () => {
  if (microphoneStream) {
    microphoneStream.getTracks().forEach((track) => track.stop());
    microphoneStream = null;
    button.setAttribute("aria-pressed", "false");
    button.textContent = "Enable microphone";
    status.textContent = "Microphone off";
    return;
  }

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    status.textContent = "Microphone unavailable";
    return;
  }

  try {
    microphoneStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    button.setAttribute("aria-pressed", "true");
    button.textContent = "Disable microphone";
    status.textContent = "Microphone on";
  } catch (error) {
    status.textContent = error.name === "NotAllowedError"
      ? "Microphone permission denied"
      : "Microphone activation failed";
  }
});

coreStatus.textContent = "Responsive web shell ready";
