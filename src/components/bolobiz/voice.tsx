import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Mic,
  Sparkles,
  ArrowRight,
  Volume2,
  Check,
  X,
  Pencil,
  LoaderCircle,
  Square,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shell } from "./shell";
import { useBusiness } from "./business-context";
import { money, parseCommand, sampleSale, type ParsedCommand } from "@/lib/business";
type SpeechResult = {
  resultIndex: number;
  results: {
    length: number;
    [key: number]: { isFinal: boolean; [key: number]: { transcript: string } };
  };
};
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechResult) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type VoiceState = "idle" | "listening" | "processing" | "success" | "error";
const speechLang: Record<string, string> = { Hindi: "hi-IN", Telugu: "te-IN", English: "en-IN" };
const errorMessages: Record<string, string> = {
  "not-allowed": "Microphone permission was blocked. Allow microphone access in your browser settings, then try again.",
  "service-not-allowed": "Speech recognition isn’t allowed in this browser. Try Chrome or Edge, or type below.",
  "no-speech": "I didn’t hear anything. Tap the microphone and speak a little closer.",
  "audio-capture": "No microphone was found. Connect one, or type your command below.",
  network: "Speech recognition needs an internet connection. Check your network and try again.",
  aborted: "Listening was stopped. Tap the microphone to try again.",
  "language-not-supported": "This language isn’t supported by your browser’s speech service. Try English or type below.",
  timeout: "Listening timed out. Tap the microphone and try again.",
};
export function speak(text: string, lang = "en-IN") {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    window.speechSynthesis.speak(u);
  }
}
function getRecognition() {
  const w = window as unknown as {
    SpeechRecognition?: new () => Recognition;
    webkitSpeechRecognition?: new () => Recognition;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}
export function Voice() {
  const { language, setLanguage, confirmSale, recordPayment, addCredit } = useBusiness();
  const [state, setState] = useState<VoiceState>("idle");
  const [transcript, setTranscript] = useState("");
  const [interim, setInterim] = useState("");
  const [response, setResponse] = useState("");
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [draft, setDraft] = useState<ParsedCommand | null>(null);
  const recognition = useRef<Recognition | null>(null);
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const finalText = useRef("");
  const heardText = useRef("");
  const stopped = useRef(false);
  const failed = useRef(false);
  useEffect(
    () => () => {
      if (timeout.current) clearTimeout(timeout.current);
      if (retryTimer.current) clearTimeout(retryTimer.current);
      const r = recognition.current;
      if (r) {
        r.onend = null;
        r.onresult = null;
        r.onerror = null;
        r.onstart = null;
        r.abort();
      }
    },
    [],
  );
  function clearTimer() {
    if (timeout.current) clearTimeout(timeout.current);
    timeout.current = null;
    if (retryTimer.current) clearTimeout(retryTimer.current);
    retryTimer.current = null;
  }
  function fail(code: string) {
    failed.current = true;
    clearTimer();
    setError(errorMessages[code] ?? "Something went wrong while listening. Please try again or type below.");
    setState("error");
  }
  function process(command: string) {
    const text = command.trim();
    if (!text) return;
    setTranscript(text);
    setInput(text);
    setError("");
    setResponse("");
    setState("processing");
    const parsed = parseCommand(text);
    if (parsed.kind === "profit") {
      setDraft(null);
      setResponse("Your estimated profit today is ₹1,070. Biryani is your best seller — keep it on the menu!");
      setState("success");
      speak("Your estimated profit today is 1070 rupees. Biryani is your best seller.");
    } else if (parsed.kind === "unknown") {
      setDraft(null);
      setError("I heard you, but couldn’t find a sale, payment, or credit with an amount. Try: “Aaj 5 biryani orders mile, total 750 rupees.”");
      setState("error");
    } else {
      setDraft(parsed);
      setState("idle");
    }
  }
  function saveDraft() {
    if (!draft) return;
    let message = "";
    if (draft.kind === "sale") {
      confirmSale(draft.item, draft.quantity, draft.total);
      message = `Recorded ${draft.quantity} ${draft.item} for ${money(draft.total)}.`;
    } else if (draft.kind === "credit") {
      addCredit(draft.customer, draft.amount);
      message = `Added ${money(draft.amount)} credit for ${draft.customer}.`;
    } else if (draft.kind === "payment") {
      if (!recordPayment(draft.customer, draft.amount)) {
        setError(`I couldn’t find pending credit of ${money(draft.amount)} for ${draft.customer}. Edit the name or amount and try again.`);
        setState("error");
        return;
      }
      message = `Recorded ${money(draft.amount)} payment from ${draft.customer}.`;
    }
    setDraft(null);
    setResponse(message);
    setState("success");
    speak(message);
  }
  function stopListening() {
    stopped.current = true;
    if (retryTimer.current) {
      clearTimer();
      recognition.current = null;
      fail("no-speech");
      return;
    }
    recognition.current?.stop();
  }
  function startListening() {
    if (recognition.current) return;
    clearTimer();
    window.speechSynthesis?.cancel();
    setTranscript("");
    setInterim("");
    setResponse("");
    setError("");
    setDraft(null);
    finalText.current = "";
    heardText.current = "";
    stopped.current = false;
    failed.current = false;
    const Ctor = getRecognition();
    if (!Ctor) {
      setError("Voice input isn’t supported in this browser. Use Chrome or Edge, or type your command below.");
      setState("error");
      return;
    }
    const nav = navigator as Navigator & { brave?: unknown };
    if (/\bOPR\/|Opera|OPX\//.test(navigator.userAgent) || nav.brave) {
      setError(
        "Opera and Brave don’t include a speech service, so voice can’t work here. Open BoloBiz in Chrome or Edge, or type your command below.",
      );
      setState("error");
      return;
    }
    if (!window.isSecureContext) {
      setError("The microphone needs a secure (https) page. Type your command below instead.");
      setState("error");
      return;
    }
    // Let recognition request permission and own the microphone. Opening and
    // immediately closing a separate stream can interrupt capture on mobile.
    const r = new Ctor();
    recognition.current = r;
    r.lang = speechLang[language] ?? "en-IN";
    r.continuous = true;
    r.interimResults = true;
    r.maxAlternatives = 1;
    let emptyEnds = 0;
    setState("listening");
    timeout.current = setTimeout(() => {
      if (heardText.current.trim()) {
        stopped.current = true;
        r.stop();
      } else {
        fail("timeout");
        r.abort();
      }
    }, 12000);
    r.onstart = () => {
      setState("listening");
    };
    r.onresult = (event) => {
      let fin = "";
      let temp = "";
      for (let i = 0; i < event.results.length; i++) {
        const res = event.results[i];
        const t = res?.[0]?.transcript ?? "";
        if (res?.isFinal) fin += t;
        else temp += t;
      }
      finalText.current = fin;
      heardText.current = (fin + " " + temp).trim();
      setInterim(temp);
      setTranscript(heardText.current);
      setInput(heardText.current);
      if (fin.trim()) {
        stopped.current = true;
        r.stop();
      }
    };
    r.onerror = (event) => {
      // Some services end an empty session immediately; onend retries those
      // within the original deadline instead of reporting premature silence.
      if (event.error === "no-speech" && !stopped.current) return;
      fail(event.error);
    };
    r.onend = () => {
      if (failed.current) {
        recognition.current = null;
        setInterim("");
        return;
      }
      const heard = (finalText.current || heardText.current).trim();
      if (!heard && !stopped.current && emptyEnds < 2) {
        emptyEnds += 1;
        retryTimer.current = setTimeout(() => {
          retryTimer.current = null;
          if (failed.current || stopped.current) return;
          try {
            r.start();
          } catch {
            recognition.current = null;
            fail("aborted");
          }
        }, 250);
        return;
      }
      clearTimer();
      recognition.current = null;
      setInterim("");
      if (heard) process(heard);
      else fail("no-speech");
    };
    try {
      r.start();
    } catch {
      recognition.current = null;
      fail("aborted");
    }
  }
  const listening = state === "listening";
  return (
    <Shell>
      <div className="voice-top">
        <Button variant="ghost" size="icon" asChild aria-label="Back to home">
          <Link to="/">
            <ArrowLeft />
          </Link>
        </Button>
        <span>
          <Sparkles size={16} />
          BoloBiz Assistant
        </span>
      </div>
      <div className="voice-experience">
        <div className="language-tabs">
          {["Hindi", "Telugu", "English"].map((l) => (
            <Button
              key={l}
              variant="ghost"
              className={l === language ? "selected" : ""}
              disabled={listening}
              onClick={() => setLanguage(l)}
            >
              {l === "Hindi" ? "हिन्दी" : l === "Telugu" ? "తెలుగు" : "English"}
            </Button>
          ))}
        </div>
        <p className="eyebrow">YOUR BUSINESS, IN YOUR WORDS</p>
        <h1>
          {listening
            ? "I'm listening..."
            : state === "processing"
              ? "Making sense of it..."
              : state === "success"
                ? "All done!"
                : state === "error"
                  ? "Let’s try that again"
                  : draft
                    ? "Did I get that right?"
                    : "What’s happening today?"}
        </h1>
        <p className="page-subtitle">Speak naturally in Hindi, Telugu, or English.</p>
        <div className={`voice-orbit ${listening || state === "processing" ? "is-listening" : ""}`}>
          <div className="orbit-ring ring-one" />
          <div className="orbit-ring ring-two" />
          <div className="waveform">
            {Array.from({ length: 17 }, (_, i) => (
              <span key={i} />
            ))}
          </div>
          <Button
            className="main-microphone voice-mic"
            onClick={listening ? stopListening : startListening}
            disabled={state === "processing"}
            aria-label={listening ? "Stop listening" : "Start listening"}
            aria-pressed={listening}
          >
            {state === "processing" ? <LoaderCircle className="spin" /> : listening ? <Square /> : <Mic />}
          </Button>
        </div>
        <div className="voice-state" role="status">
          {listening ? (
            <>
              <span className="live-dot" />
              Listening — tap to stop
            </>
          ) : state === "processing" ? (
            "Just a moment…"
          ) : state === "error" ? (
            "Tap the microphone to retry"
          ) : (
            "Tap the microphone to start"
          )}
        </div>
        {error && (
          <p className="voice-notice" role="alert">
            {error}
          </p>
        )}
        {transcript && (
          <div className="transcript">
            <span>{listening ? "HEARING" : "YOU SAID"}</span>
            <p>
              “{transcript}”{interim && listening ? "…" : ""}
            </p>
          </div>
        )}
        {draft && draft.kind !== "profit" && draft.kind !== "unknown" && (
          <div className="confirmation-card">
            <div className="confirm-card-title">
              <span className="stat-icon">
                <Mic size={18} />
              </span>
              <strong>
                {draft.kind === "sale" ? "New sale" : draft.kind === "credit" ? "New credit" : "Payment received"}
              </strong>
              <span>Ready to record</span>
            </div>
            <dl>
              {draft.kind === "sale" ? (
                <>
                  <div>
                    <dt>Item</dt>
                    <dd>{draft.item}</dd>
                  </div>
                  <div>
                    <dt>Quantity</dt>
                    <dd>{draft.quantity}</dd>
                  </div>
                </>
              ) : (
                <div>
                  <dt>Customer</dt>
                  <dd>{draft.customer}</dd>
                </div>
              )}
            </dl>
            <div className="confirmation-total">
              <span>Amount</span>
              <strong>{money(draft.kind === "sale" ? draft.total : draft.amount)}</strong>
            </div>
            <Button className="full-button" onClick={saveDraft}>
              <Check size={19} />
              Confirm & save
            </Button>
            <div className="confirm-secondary">
              <Button variant="outline" onClick={() => setDraft(null)}>
                <Pencil size={16} />
                Edit text
              </Button>
              <Button variant="ghost" onClick={() => { setDraft(null); setTranscript(""); setInput(""); }}>
                <X size={17} />
                Discard
              </Button>
            </div>
          </div>
        )}
        {response && (
          <div className="assistant-response">
            <Sparkles size={20} />
            <div>
              <strong>BoloBiz says</strong>
              <p>{response}</p>
              <Button variant="link" onClick={() => speak(response)}>
                <Volume2 size={16} />
                Listen again
              </Button>
            </div>
          </div>
        )}
        <form
          className="voice-input"
          onSubmit={(e) => {
            e.preventDefault();
            const r = recognition.current;
            if (r) {
              failed.current = true;
              r.onend = null;
              r.onresult = null;
              r.onerror = null;
              r.abort();
              recognition.current = null;
              clearTimer();
              setInterim("");
            }
            process(input || heardText.current);
            setTimeout(() => document.querySelector(".confirmation-card, .voice-notice, .assistant-response")?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
          }}
        >
          <input
            aria-label="Your voice command"
            placeholder="Or type your command…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <Button
            size="icon"
            disabled={!(input.trim() || (listening && transcript.trim())) || state === "processing"}
            aria-label="Submit command"
          >
            <ArrowRight />
          </Button>
        </form>
        <div className="voice-examples">
          <p>TRY SAYING</p>
          {[
            "Aaj 5 biryani orders mile, total 750 rupees.",
            "Ramesh ne 200 rupaye udhaar liye.",
            "Aaj kitna profit hua?",
          ].map((c, i) => (
            <Button
              variant="ghost"
              key={c}
              disabled={state === "processing" || listening}
              onClick={() => setInput(c)}
            >
              <span className="example-icon">
                {i === 0 ? <Mic size={17} /> : i === 1 ? <Volume2 size={17} /> : <Sparkles size={17} />}
              </span>
              <span>“{c}”</span>
              <ArrowUpRightIcon />
            </Button>
          ))}
        </div>
        <p className="private-caption">Your words stay yours. Always.</p>
      </div>
    </Shell>
  );
}
function ArrowUpRightIcon() {
  return <ArrowRight size={15} />;
}
export function Confirmation() {
  const { confirmSale } = useBusiness();
  const [editing, setEditing] = useState(false);
  const [done, setDone] = useState(false);
  const [item, setItem] = useState(sampleSale.item);
  const [quantity, setQuantity] = useState(sampleSale.quantity);
  const [total, setTotal] = useState(sampleSale.total);
  const valid = item.trim().length > 0 && quantity > 0 && Number.isInteger(quantity) && total > 0;
  function confirm() {
    if (!valid || done) return;
    confirmSale(item, quantity, total);
    setDone(true);
    speak("Your sales have been recorded successfully!");
  }
  return (
    <Shell>
      <div className="voice-top">
        <Button variant="ghost" size="icon" asChild aria-label="Back">
          <Link to="/voice">
            <ArrowLeft />
          </Link>
        </Button>
        <span>Transaction review</span>
      </div>
      <div className="confirmation-screen">
        <div className="confirmation-symbol">
          {done ? <Check size={34} /> : <Sparkles size={34} />}
        </div>
        <p className="eyebrow">{done ? "ALL TAKEN CARE OF" : "HERE’S WHAT I HEARD"}</p>
        <h1>{done ? "Sales recorded!" : "Did I get that right?"}</h1>
        <p className="page-subtitle">
          {done ? "One less thing on your mind." : "A quick check before we add it to your books."}
        </p>
        <div className="transcript">
          <span>YOU SAID</span>
          <p>“Aaj 5 biryani orders mile, total 750 rupees.”</p>
        </div>
        <div className="confirmation-card">
          <div className="confirm-card-title">
            <ShoppingBagIcon />
            <strong>New sale</strong>
            <span>{done ? "Recorded" : "Ready to record"}</span>
          </div>
          {editing ? (
            <div className="edit-fields">
              <label>
                Item
                <input value={item} onChange={(e) => setItem(e.target.value)} />
              </label>
              <label>
                Quantity
                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                />
              </label>
              <label>
                Total (₹)
                <input
                  type="number"
                  min="1"
                  value={total}
                  onChange={(e) => setTotal(Number(e.target.value))}
                />
              </label>
              <Button onClick={() => setEditing(false)} disabled={!valid}>
                Save changes
              </Button>
            </div>
          ) : (
            <>
              <dl>
                <div>
                  <dt>Transaction type</dt>
                  <dd>Sales</dd>
                </div>
                <div>
                  <dt>Item</dt>
                  <dd>{item}</dd>
                </div>
                <div>
                  <dt>Quantity</dt>
                  <dd>{quantity} orders</dd>
                </div>
              </dl>
              <div className="confirmation-total">
                <span>Total amount</span>
                <strong>{money(total)}</strong>
              </div>
            </>
          )}
        </div>
        {done ? (
          <>
            <div className="assistant-response">
              <Check size={20} />
              <p>Your sales have been recorded successfully!</p>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Play confirmation"
                onClick={() => speak("Your sales have been recorded successfully!")}
              >
                <Volume2 />
              </Button>
            </div>
            <Button asChild className="full-button">
              <Link to="/">
                Back to home <ArrowRight size={18} />
              </Link>
            </Button>
          </>
        ) : (
          <>
            <Button className="full-button" onClick={confirm} disabled={!valid || editing}>
              <Check size={19} />
              Confirm sale
            </Button>
            <div className="confirm-secondary">
              <Button variant="outline" onClick={() => setEditing(!editing)}>
                <Pencil size={16} />
                Edit
              </Button>
              <Button variant="ghost" asChild>
                <Link to="/">
                  <X size={17} />
                  Cancel
                </Link>
              </Button>
            </div>
          </>
        )}
      </div>
    </Shell>
  );
}
function ShoppingBagIcon() {
  return (
    <span className="stat-icon">
      <Mic size={18} />
    </span>
  );
}
