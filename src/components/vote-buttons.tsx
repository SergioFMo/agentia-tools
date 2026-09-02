'use client';

import { useState } from 'react';
import { ThumbsUp } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

interface VoteButtonsProps {
  slug: string;
  initialCount: number;
}

export default function VoteButtons({ slug, initialCount }: VoteButtonsProps) {
  const [count, setCount] = useState(initialCount);
  const [voted, setVoted] = useState(false);
  const [loading, setLoading] = useState(false);
  const { locale } = useLanguage();

  const votedLabel = locale === 'es' ? '¡Votado!' : 'Voted!';
  const helpLabel = locale === 'es' ? 'Votar por esta herramienta' : 'Vote for this tool';

  async function handleVote() {
    if (voted || loading) return;
    setLoading(true);
    try {
      const res = await fetch('/api/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug }),
      });
      if (res.ok) {
        const data = await res.json();
        // Use the server's exact value — avoids race-condition double counting
        setCount(data.upvotes);
        setVoted(true);
      } else if (res.status === 409) {
        // Already voted (cookie prevented duplicate) — treat as voted
        setVoted(true);
      }
    } catch {
      // Network error — silently ignore
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleVote}
      disabled={voted || loading}
      title={helpLabel}
      aria-label={voted ? votedLabel : `${count} votes`}
      className={`
        flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium
        transition-all duration-200 select-none
        ${voted
          ? 'bg-purple-600/20 text-purple-400 cursor-default'
          : 'bg-gray-800/60 text-gray-300 hover:bg-purple-600/30 hover:text-purple-300 active:scale-95 cursor-pointer'
        }
      `}
    >
      <ThumbsUp
        className={`h-4 w-4 transition-colors ${voted ? 'fill-purple-400 text-purple-400' : ''}`}
      />
      <span>{count}</span>
      {voted && (
        <span className="ml-0.5 text-xs opacity-80">
          ✓
        </span>
      )}
    </button>
  );
}
