import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { SoundManager } from "@/components/SoundManager";
import DiaryBook, { DiarySpread } from "@/components/DiaryBook";

const SPREADS: DiarySpread[] = [
  {
    date: "13 May 2018",
    photoGradient: "linear-gradient(135deg, #ff6b35 0%, #f7931e 30%, #ff4e7e 70%, #845ec2 100%)",
    leftText:
      "I don't know when you became so important to me. Maybe it was in the little moments. Your stupid jokes that make me laugh every time, the way you listen to me like I actually matter, the way you look at me like I'm the only person in the world. I don't know when I started waiting for your good morning. Or when your texts became the highlight of my day. But somewhere along the way, you became my person.",
    rightParagraphs: [
      "You make everything feel lighter, easier, better. When I'm with you, I feel at home. Like no matter what happens, I'll be okay because you're here. You've seen me at my best and at my worst, and you still choose me. I'll never take that for granted.",
      "Thank you for being so patient, so kind, so loving. Thank you for choosing me, too.",
    ],
  },
  {
    date: "Summer 2018",
    photoGradient: "linear-gradient(135deg, #ffecd2 0%, #fcb69f 40%, #ff9a9e 80%, #fad0c4 100%)",
    leftText:
      "Your smile is the kind that stays with you long after you've left the room. Warm. Unhurried. Like sunlight filtering through curtains on a lazy Sunday morning. I have tried to describe it in a hundred different ways and I always fall short. Some things are felt, not written. But I keep trying, because every word brings me a little closer to you.",
    rightParagraphs: [
      "I love how you always know what to say when I'm overthinking. I love how you celebrate my wins like they're your own. I love how you hold my hand in public like you're proud to have me.",
      "I love the late night talks, the deep conversations, the random road trips, the comfortable silences. I love the way we can be completely ourselves around each other.",
    ],
  },
  {
    date: "Autumn 2018",
    photoGradient: "linear-gradient(135deg, #a18cd1 0%, #fbc2eb 50%, #a1c4fd 100%)",
    leftText:
      "We argued about something so silly I can't even remember what it was now. But I remember making up. I remember realising that even our friction was worth it — that we were worth the effort of coming back to each other. We fight, we argue, we get moody, but we never give up on each other.",
    rightParagraphs: [
      "You're not perfect. Neither am I. But we're perfect for each other. And that's what true love is, right? Choosing each other, every single day, no matter what.",
      "I came back to you then. I will always come back to you.",
    ],
  },
  {
    date: "2019",
    photoGradient: "linear-gradient(135deg, #d4fc79 0%, #96e6a1 50%, #43e97b 100%)",
    leftText:
      "We have grown so much — not just as a couple but as people. You challenge me to be better without ever making me feel less. Quietly, steadily, you have shaped me into someone I'm genuinely proud to be. I watch you grow too, and I feel this quiet, overwhelming pride that I get to be next to you for all of it.",
    rightParagraphs: [
      "Side by side, we have built something real. Not perfect, but honest. And honest is so much better than perfect.",
      "I can't wait to keep growing with you. I can't wait to see who we become.",
    ],
  },
  {
    date: "2020",
    photoGradient: "linear-gradient(135deg, #667eea 0%, #764ba2 50%, #6b8cff 100%)",
    leftText:
      "There were days the distance felt impossible. Days I didn't have words. Days I wondered if I was asking too much just by needing you. But you stayed. You always stayed. You showed up in every way that mattered — not with grand gestures, but with presence. With patience. With the kind of love that doesn't flinch.",
    rightParagraphs: [
      "Sometimes the silence between us was its own kind of love. The deepest kind. The kind that doesn't need to explain itself.",
      "Thank you for staying. Thank you for not leaving when it would have been easier to.",
    ],
  },
  {
    date: "2021",
    photoGradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 50%, #4facfe 100%)",
    leftText:
      "You have held me up more times than you know. Quietly. Steadily. Like a lighthouse I didn't realise I was sailing toward. You never made it feel like a burden. You never sighed or pulled away. You just stayed beside me and made it feel like the most natural thing in the world — being there for someone you love.",
    rightParagraphs: [
      "I hope I have done the same for you. I hope you feel how much I want to be your lighthouse too — always on, always pointing home.",
      "You are the safest person I have ever known.",
    ],
  },
  {
    date: "Every Year",
    photoGradient: "linear-gradient(135deg, #ffeaa7 0%, #fdcb6e 40%, #e17055 80%, #d63031 100%)",
    leftText:
      "The late-night calls. The inside jokes nobody else would get. The voice notes I replay when I miss you. The tiny, perfect moments I collect like stones — smooth and warm and entirely ours. We have built a whole world between us, small and bright and secret. Nobody else could find it on a map.",
    rightParagraphs: [
      "I replay these moments on hard days. I hold them like something precious. Like proof that this is real, that you are real, that what we have is real.",
      "I wouldn't trade a single one. Not even the hard ones.",
    ],
  },
  {
    date: "Always",
    photoGradient: "linear-gradient(135deg, #ff9a9e 0%, #fecfef 50%, #fecfef 80%, #ff9a9e 100%)",
    leftText:
      "I love you because you're entirely, unapologetically you. No performance, no filter. Just real — and real is everything. I love the way you exist in this world. The way you laugh too loud and mean it. The way you care so deeply about the things you care about. The way you make ordinary moments feel worth remembering.",
    rightParagraphs: [
      "I love that you let me exist beside you. That you chose me, with all my mess and all my magic, and kept choosing me.",
      "I love you. Not because you're perfect. Because you're you — and that is the most beautiful thing I have ever seen.",
    ],
  },
  {
    date: "Every Day",
    photoGradient: "linear-gradient(135deg, #ffd89b 0%, #19547b 100%)",
    leftText:
      "You are home. Not a place, not a feeling — home. The kind that travels with you and never leaves. No matter how far I go or how lost I get, you are the direction I always find my way back to. I didn't know I was looking for you until you were already there, already mine, already everything.",
    rightParagraphs: [
      "There is nowhere I would rather be than wherever you are. There is no version of my life I want that doesn't have you in it.",
      "You are home. You have always been home.",
    ],
  },
  {
    date: "Forever",
    photoGradient: "linear-gradient(135deg, #a8edea 0%, #fed6e3 50%, #a8edea 100%)",
    leftText:
      "I see us growing old and still choosing each other. Still laughing at nothing. Still making the ordinary feel extraordinary. I see us with all the years behind us like a long, warm road — and I want every mile. I want the quiet mornings and the loud celebrations and every ordinary Tuesday in between.",
    rightParagraphs: [
      "I can't wait for all the memories we'll create. All the places we'll go. All the dreams we'll chase. I just know that wherever life takes us, I want you by my side.",
      "Today, tomorrow, and always. I love you. More than words can ever say.",
    ],
  },
];

export default function DiaryPage() {
  const [, setLocation] = useLocation();
  const [isLeaving, setIsLeaving] = useState(false);

  const handleComplete = () => {
    SoundManager.playPulse();
    setIsLeaving(true);
    setTimeout(() => {
      localStorage.setItem("anniversary_progress", "/private");
      setLocation("/private");
    }, 1200);
  };

  return (
    <AnimatedBackground showHearts={false}>
      <AnimatePresence>
        {!isLeaving && (
          <motion.div
            className="min-h-[100dvh] flex flex-col items-center justify-center px-4 py-10 gap-3"
            style={{ perspective: "2400px" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.96, filter: "blur(8px)" }}
            transition={{ duration: 0.9 }}
          >
            <motion.div
              className="text-center mb-1"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <p className="font-serif text-[10px] tracking-[0.3em] uppercase text-white/30">
                Our Story
              </p>
              <h1 className="font-serif text-xl text-primary/60 mt-0.5">Secret Diary</h1>
            </motion.div>

            <DiaryBook
              spreads={SPREADS}
              onComplete={handleComplete}
              completeLabel="Close Diary 🔒"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </AnimatedBackground>
  );
}
