import { say } from "@/lib/content";
import type { VoiceAnswer } from "@/lib/reveal/build";

// Class names are written out in full so the styles are included in the build.
const VOICE = [
  { name: "text-voice-1", tint: "bg-voice-1-tint", dot: "bg-voice-1" },
  { name: "text-voice-2", tint: "bg-voice-2-tint", dot: "bg-voice-2" },
  { name: "text-voice-3", tint: "bg-voice-3-tint", dot: "bg-voice-3" },
  { name: "text-voice-4", tint: "bg-voice-4-tint", dot: "bg-voice-4" },
];

export const voiceStyle = (index: number) => VOICE[index % VOICE.length];

/**
 * One question's answers. Different answers sit side by side, each in its person's colour.
 * The same answer from everyone merges into one quiet line.
 */
export function Voices({ answers, same }: { answers: VoiceAnswer[]; same: boolean }) {
  if (same) {
    return (
      <p className="rounded-xl bg-mist-deep px-4 py-3 font-semibold">
        {say("reveal.everyone", { answer: answers[0].answer ?? "" })}
      </p>
    );
  }
  const columns = answers.length === 2 ? "grid-cols-2" : answers.length === 3 ? "grid-cols-3" : "grid-cols-2";
  return (
    <dl className={`grid ${columns} gap-1.5`}>
      {answers.map((voice, index) => (
        <div key={voice.name} className={`rounded-xl px-3 py-2.5 ${voiceStyle(index).tint}`}>
          <dt className={`text-sm font-semibold ${voiceStyle(index).name}`}>{voice.name}</dt>
          <dd className={voice.answer === null ? "text-ink-soft" : "font-semibold"}>
            {voice.answer ?? say("reveal.not_asked")}
          </dd>
        </div>
      ))}
    </dl>
  );
}
