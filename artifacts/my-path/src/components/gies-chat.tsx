import { useState, type FormEvent } from "react";
import { useLocation } from "wouter";
import { Bot, MessageCircle, Send, X } from "lucide-react";
import { cn } from "@/lib/utils";

type Reply = {
  text: string;
  action?: string;
  href?: string;
};

const QUICK_QUESTIONS = [
  "What should I do next?",
  "I’m exploring majors",
  "I want to meet people",
  "Who can see my information?",
];

function getReply(question: string): Reply {
  const q = question.toLowerCase();
  if (q.includes("major") || q.includes("class") || q.includes("course")) {
    return {
      text: "Start with what you’re curious about. Compare two majors in your Journey Navigator, then talk with students who are studying them. My Path can point you to Degree Audit and Course Explorer; an advisor can confirm official requirements.",
      action: "Explore my next steps",
      href: "/journey",
    };
  }
  if (q.includes("people") || q.includes("community") || q.includes("alumni") || q.includes("friend")) {
    return {
      text: "Browse the Illini Pathway Communities by interest. You can find verified students, alumni, and advisors, then send a structured request when you’re ready.",
      action: "Browse communities",
      href: "/communities",
    };
  }
  if (q.includes("privacy") || q.includes("information") || q.includes("share") || q.includes("data")) {
    return {
      text: "You choose what to share. Open Profile & Privacy to control advisor progress sharing, whether your profile appears in communities, and whether peers can message you.",
      action: "Review privacy settings",
      href: "/profile",
    };
  }
  if (q.includes("advisor") || q.includes("advising") || q.includes("help")) {
    return {
      text: "My Path can help you prepare, but it is not an advisor. Add a question to your advising brief, then bring it to your UIUC advisor for guidance on your situation.",
      action: "Prepare for advising",
      href: "/connections",
    };
  }
  return {
    text: "You don’t have to know the whole plan yet. Start with the Journey Navigator to see a few useful next steps, or explore communities to hear from people who have been there.",
    action: "Show me my next step",
    href: "/journey",
  };
}

export function GiesChat() {
  const [, setLocation] = useLocation();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [lastQuestion, setLastQuestion] = useState("");
  const [reply, setReply] = useState<Reply | null>(null);

  const ask = (question: string) => {
    setLastQuestion(question);
    setDraft("");
    setReply(getReply(question));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const question = draft.trim();
    if (question) ask(question);
  };

  return (
    <div className="fixed bottom-[5.25rem] right-4 z-50 flex flex-col items-end gap-3 md:bottom-6 md:right-6">
      {open && (
        <section
          aria-label="GiesChat campus guide"
          className="flex max-h-[min(32rem,calc(100dvh-8rem))] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden border border-[#D2D2D2] bg-white shadow-xl"
        >
          <header className="flex items-center justify-between bg-[#13294B] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center bg-[#FF552E]">
                <Bot className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-sm font-extrabold">GiesChat</h2>
                <p className="text-xs text-[#AFC7DB]">My Path campus guide</p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close GiesChat"
              onClick={() => setOpen(false)}
              className="p-1 text-white/80 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            <div className="max-w-[95%] border-l-2 border-[#FF552E] bg-[#E8E9EB]/50 px-3 py-2.5 text-sm leading-relaxed text-[#13294B]">
              Hi. What are you figuring out? I can point you to a next step, a community, or your privacy settings.
            </div>
            {reply && (
              <>
                <div className="ml-auto mt-3 max-w-[90%] bg-[#1E3877] px-3 py-2 text-sm text-white">
                  {lastQuestion}
                </div>
                <div className="mt-3 max-w-[95%] border-l-2 border-[#FF552E] bg-[#E8E9EB]/50 px-3 py-2.5 text-sm leading-relaxed text-[#13294B]">
                  {reply.text}
                  {reply.action && reply.href && (
                    <button
                      type="button"
                      onClick={() => {
                        setLocation(reply.href!);
                        setOpen(false);
                      }}
                      className="mt-2 block font-bold text-[#1E3877] underline underline-offset-2 hover:text-[#FF552E]"
                    >
                      {reply.action} →
                    </button>
                  )}
                </div>
              </>
            )}

            {!reply && (
              <div className="mt-4 flex flex-wrap gap-2">
                {QUICK_QUESTIONS.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => ask(question)}
                    className="border border-[#849BC1] bg-white px-2.5 py-1.5 text-left text-xs font-semibold text-[#1E3877] hover:bg-[#AFC7DB]/25"
                  >
                    {question}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={submit} className="flex gap-2 border-t border-[#D2D2D2] p-3">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              aria-label="Ask GiesChat"
              placeholder="Ask a simple question"
              className="min-w-0 flex-1 border border-[#D2D2D2] px-3 py-2 text-sm text-[#13294B] placeholder:text-[#4B6AA2] focus:border-[#1E3877] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send question"
              disabled={!draft.trim()}
              className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#FF552E] text-white hover:bg-[#e04722] disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
          <p className="px-3 pb-2 text-[10px] leading-snug text-[#4B6AA2]">
            This simple guide points you to resources. It is not an advisor and does not make decisions for you.
          </p>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close GiesChat" : "Open GiesChat"}
        aria-expanded={open}
        data-testid="button-gieschat"
        className={cn(
          "flex h-14 w-14 items-center justify-center gap-2 rounded-full border-2 border-white bg-[#FF552E] px-0 text-white shadow-lg transition-transform hover:scale-[1.03] hover:bg-[#e04722] sm:w-auto sm:px-4",
          open && "bg-[#13294B] hover:bg-[#1E3877]",
        )}
      >
        {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
        <span className="hidden font-display text-sm font-extrabold sm:inline">{open ? "Close" : "GiesChat"}</span>
      </button>
    </div>
  );
}
