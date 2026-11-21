import { Link, useNavigate } from "@tanstack/react-router";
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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shell } from "./shell";
import { useBusiness } from "./business-provider";
import { money, sampleSale } from "@/lib/business";
type SpeechResult = {
  results: { length: number; [key: number]: { [key: number]: { transcript: string } } };
};
type Recognition = {
  lang: string;
  interimResults: boolean;
  onresult: ((event: SpeechResult) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
export function speak(text: string) {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  }
}
export function Voice() {
  const { language, setLanguage } = useBusiness();
  const navigate = useNavigate();
  const [state, setState] = useState<"ready" | "listening" | "processing" | "response">("ready");
  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState("");
  const [input, setInput] = useState("");
  const [notice, setNotice] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recognition = useRef<Recognition | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      recognition.current?.stop();
    },
    [],
  );
  function process(command: string) {
    recognition.current?.stop();
    setTranscript(command);
    setState("processing");
    timer.current = setTimeout(() => {
      if (/profit|performance|kitna/i.test(command)) {
        setResponse(
          "Your estimated profit today is ₹1,070. Biryani is your best seller — keep it on the menu!",
        );
        setState("response");
        speak("Your estimated profit today is 1070 rupees. Biryani is your best seller.");
      } else if (/paid|payment/i.test(command)) {
        navigate({ to: "/payments" });
      } else {
        navigate({ to: "/confirm" });
      }
    }, 1400);
  }
  function startListening() {
    setState("listening");
    setTranscript("");
    setNotice("");
    const constructor =
      (
        window as unknown as {
          SpeechRecognition?: new () => Recognition;
          webkitSpeechRecognition?: new () => Recognition;
        }
      ).SpeechRecognition ??
      (window as unknown as { webkitSpeechRecognition?: new () => Recognition })
        .webkitSpeechRecognition;
    if (!constructor) {
      setNotice("Microphone isn’t available here. Choose a sample command or type below.");
      return;
    }
    const r = new constructor();
    recognition.current = r;
    r.lang = language === "Hindi" ? "hi-IN" : language === "Telugu" ? "te-IN" : "en-IN";
    r.interimResults = true;
    r.onresult = (event) => {
      let text = "";
      for (let i = 0; i < event.results.length; i++)
        text += event.results[i]?.[0]?.transcript ?? "";
      setTranscript(text);
      setInput(text);
    };
    r.onerror = () => {
      setNotice("Choose a sample command or type below to continue.");
      setState("ready");
    };
    r.onend = () => setState((current) => (current === "listening" ? "ready" : current));
    try {
      r.start();
    } catch {
      setNotice("Choose a sample command below to continue.");
      setState("ready");
    }
  }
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
        <span className="demo-badge">DEMO</span>
      </div>
      <div className="voice-experience">
        <div className="language-tabs">
          {["Hindi", "Telugu", "English"].map((l) => (
            <Button
              key={l}
              variant="ghost"
              className={l === language ? "selected" : ""}
              onClick={() => setLanguage(l)}
            >
              {l === "Hindi" ? "हिन्दी" : l === "Telugu" ? "తెలుగు" : "English"}
            </Button>
          ))}
        </div>
        <p className="eyebrow">YOUR BUSINESS, IN YOUR WORDS</p>
        <h1>
          {state === "listening"
            ? "I'm listening..."
            : state === "processing"
              ? "Making sense of it..."
              : state === "response"
                ? "Here’s your answer"
                : "What’s happening today?"}
        </h1>
        <p className="page-subtitle">Speak naturally in Hindi, Telugu, or English.</p>
        <div
          className={`voice-orbit ${state === "listening" || state === "processing" ? "is-listening" : ""}`}
        >
          <div className="orbit-ring ring-one" />
          <div className="orbit-ring ring-two" />
          <div className="waveform">
            {Array.from({ length: 17 }, (_, i) => (
              <span key={i} />
            ))}
          </div>
          <Button
            className="main-microphone voice-mic"
            onClick={startListening}
            disabled={state === "processing"}
            aria-label="Start listening"
          >
            {state === "processing" ? <LoaderCircle className="spin" /> : <Mic />}
          </Button>
        </div>
        <div className="voice-state">
          {state === "listening" ? (
            <>
              <span className="live-dot" />
              Listening to you
            </>
          ) : state === "processing" ? (
            "Just a moment…"
          ) : (
            "Tap the microphone to start"
          )}
        </div>
        {notice && (
          <p className="voice-notice" role="status">
            {notice}
          </p>
        )}
        {transcript && (
          <div className="transcript">
            <span>YOU SAID</span>
            <p>“{transcript}”</p>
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
            if (input.trim()) process(input);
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
            disabled={!input.trim() || state === "processing"}
            aria-label="Submit command"
          >
            <ArrowRight />
          </Button>
        </form>
        <div className="voice-examples">
          <p>TRY SAYING</p>
          {[
            "Aaj 5 biryani orders mile, total 750 rupees.",
            "Ramesh paid 200 rupees.",
            "Aaj kitna profit hua?",
          ].map((c, i) => (
            <Button
              variant="ghost"
              key={c}
              disabled={state === "processing"}
              onClick={() => process(c)}
            >
              <span className="example-icon">
                {i === 0 ? (
                  <Mic size={17} />
                ) : i === 1 ? (
                  <Volume2 size={17} />
                ) : (
                  <Sparkles size={17} />
                )}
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
