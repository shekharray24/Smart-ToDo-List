(() => {
  const input = document.querySelector("#taskInput");
  const button = document.querySelector("#voiceBtn");
  const buttonText = document.querySelector("#voiceBtnText");
  const status = document.querySelector("#voiceStatus");
  const language = document.querySelector("#voiceLanguage");

  if (!input || !button || !status || !language) return;

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    button.disabled = true;
    status.textContent = "Built-in voice typing is not supported in this browser. Use Chrome or Edge, or dictate with Wispr Flow.";
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  let listening = false;
  let finalTranscript = "";

  function setListening(active) {
    listening = active;
    button.setAttribute("aria-pressed", String(active));
    buttonText.textContent = active ? "Stop listening" : "Speak task";
    button.title = active ? "Stop voice typing" : "Start voice typing";
  }

  button.addEventListener("click", () => {
    if (listening) {
      recognition.stop();
      return;
    }

    finalTranscript = "";
    recognition.lang = language.value;
    input.focus();

    try {
      recognition.start();
      setListening(true);
      status.textContent = "Listening… Speak your task. Your words will appear in the input.";
    } catch (error) {
      status.textContent = "Could not start voice typing. Please try again.";
      setListening(false);
    }
  });

  recognition.onresult = (event) => {
    let interimTranscript = "";

    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const transcript = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalTranscript += transcript + " ";
      } else {
        interimTranscript += transcript;
      }
    }

    const spokenText = (finalTranscript + interimTranscript).trim();
    input.value = spokenText.slice(0, 200);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  };

  recognition.onerror = (event) => {
    const messages = {
      "not-allowed": "Microphone permission was denied. Allow microphone access in your browser settings.",
      "no-speech": "No speech detected. Tap Speak task and try again.",
      "audio-capture": "No microphone was found. Connect or enable a microphone.",
      "network": "Speech recognition needs a working internet connection in this browser."
    };
    status.textContent = messages[event.error] || `Voice typing error: ${event.error}. Please try again.`;
  };

  recognition.onend = () => {
    setListening(false);
    if (finalTranscript.trim()) {
      status.textContent = "Voice text added to the task field. Review it, then click Add Task.";
    } else if (status.textContent.startsWith("Listening")) {
      status.textContent = "Voice typing stopped. Tap Speak task to try again.";
    }
  };

  language.addEventListener("change", () => {
    if (listening) recognition.stop();
  });

  // Keep the task field available for Wispr Flow's system-level dictation.
  input.addEventListener("focus", () => {
    input.dataset.dictationReady = "true";
  });
})();
