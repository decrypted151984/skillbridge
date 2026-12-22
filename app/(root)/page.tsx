import Link from 'next/link'
import InterviewCard from '@/components/InterviewCard';
import { getInterviewsByUserId, getLatestInterviews } from '@/lib/actions/general.action';
import { getCurrentUser } from "@/lib/actions/auth.action"
import HeroRobot from '@/components/HeroRobot'


const boxes = [
  { left: "6%",  top: "75%", size: 26, delay: 0, duration: 9 },
  { left: "22%", top: "85%", size: 16, delay: 2, duration: 11 },
  { left: "45%", top: "80%", size: 34, delay: 4, duration: 10 },
  { left: "62%", top: "88%", size: 20, delay: 1, duration: 8 },
  { left: "78%", top: "78%", size: 28, delay: 3, duration: 12 },
  { left: "90%", top: "86%", size: 14, delay: 5, duration: 9 },
  { left: "35%", top: "65%", size: 12, delay: 6, duration: 13 },
];

const Page = async () => {
  const user = await getCurrentUser();

  const [userInterviews, latestInterviews] = await Promise.all([
    getInterviewsByUserId(user?.id ?? ''),
    getLatestInterviews({ userId: user?.id ?? '' })
  ]);

  const hasPastInterviews = userInterviews && userInterviews.length > 0;
  const hasUpcomingInterviews = latestInterviews && latestInterviews.length > 0;

  return (
    <>
      

      <section className="card-cta liquid-home">
        {boxes.map((b, i) => (
          <span
            key={i}
            aria-hidden
            className="hero-box"
            style={{
              left: b.left,
              top: b.top,
              width: b.size,
              height: b.size,
              animationDelay: `${b.delay}s`,
              animationDuration: `${b.duration}s`,
            }}
          />
        ))}

        <div className="liquid-home__copy">
          <p className="liquid-home__eyebrow">Welcome back{user?.name ? `, ${user.name}` : ''}</p>
          <h2>Your next interview starts here.</h2>
          <p className="liquid-home__sub">
            Practice on real interview questions with your AI interviewer and get instant, honest feedback.
          </p>

          <div className="liquid-home__actions">
            <Link href="/interview" className="liquid-home__cta">
              Start an Interview
            </Link>
            <Link href="#your-interviews" className="liquid-home__ghost">
              Your interviews
            </Link>
          </div>

          <div className="liquid-home__stats">
            <span><strong>{userInterviews?.length ?? 0}</strong> your interviews</span>
            <span><strong>{latestInterviews?.length ?? 0}</strong> ready to take</span>
            <span><strong>AI</strong> instant feedback</span>
          </div>
        </div>

        <svg className="liquid-home__wave" viewBox="0 0 120 640" preserveAspectRatio="none" aria-hidden="true">
          <path d="M120,0 C48,90 102,190 62,285 C24,375 92,470 48,640 L120,640 Z" />
        </svg>
        <div className="liquid-home__orb" aria-hidden="true" />

        <HeroRobot />
      </section>

      <section id="your-interviews" className="liquid-section">
        <div className="liquid-section__head"><p>Keep practising</p><h2>Your Interviews</h2></div>
        <div className="interviews-section">
          {hasPastInterviews ? (
            userInterviews.map((interview) => (
              <InterviewCard {...interview} key={interview.id} />
            ))
          ) : (
            <p className="liquid-empty">You haven&apos;t taken any interviews yet. Start one above and your feedback will appear here.</p>
          )}
        </div>
      </section>

      <section className="liquid-section">
        <div className="liquid-section__head"><p>Ready when you are</p><h2>Take an Interview</h2></div>
        <div className="interviews-section">
          {hasUpcomingInterviews ? (
            latestInterviews.map((interview) => (
              <InterviewCard {...interview} key={interview.id} />
            ))
          ) : (
            <p className="liquid-empty">There are no new interviews available right now.</p>
          )}
        </div>
      </section>
    </>
  )
}

export default Page