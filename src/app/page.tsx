"use client";

import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "../lib/supabase";

type Comment = {
    id: number;
    name: string;
    comment: string;
    created_at: string;
};

export default function Home() {
    const [comments, setComments] = useState<Comment[]>([]);
    const [name, setName] = useState("");
    const [comment, setComment] = useState("");
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    async function getComments() {
        return supabase
            .from("video_comments")
            .select("*")
            .order("created_at", { ascending: false });
    }

    useEffect(() => {
        let isMounted = true;

        void getComments().then(({ data, error }) => {
            if (!isMounted) {
                return;
            }

            if (error) {
                setError(`Couldn't load the guestbook: ${error.message}`);
                console.error("getComments error:", error);
            } else {
                setError("");
                setComments(data ?? []);
            }

            setLoading(false);
        });

        const channel = supabase
            .channel("public:video_comments")
            .on(
                "postgres_changes",
                {
                    event: "INSERT",
                    schema: "public",
                    table: "video_comments",
                },
                (payload) => {
                    const newComment = payload.new as Comment;

                    setComments((prev) => {
                        if (prev.some((item) => item.id === newComment.id)) {
                            return prev;
                        }
                        return [newComment, ...prev];
                    });
                }
            )
            .subscribe();

        return () => {
            isMounted = false;
            supabase.removeChannel(channel);
        };
    }, []);

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (!comment.trim()) {
            setError("Please write something before submitting!");
            return;
        }

        setSubmitting(true);
        setError("");

        const { data, error } = await supabase
            .from("video_comments")
            .insert([
                {
                    name: name.trim() || "Anonymous",
                    comment: comment.trim(),
                },
            ])
            .select()
            .single();

        setSubmitting(false);

        if (error) {
            setError(`Couldn't post note: ${error.message}`);
            console.error("handleSubmit error:", error);
            return;
        }

        if (data) {
            setComments((prev) =>
                prev.some((item) => item.id === data.id) ? prev : [data, ...prev]
            );
        }

        setName("");
        setComment("");
    }

    // Parallax scrolling effect
    useEffect(() => {
        const hero = document.querySelector<HTMLElement>(".parallax");
        const layers = document.querySelectorAll<HTMLElement>(".parallax .layer");

        if (!hero) return;

        function handleScroll() {
            const distance = Math.max(
                0,
                Math.min(-hero!.getBoundingClientRect().top, hero!.offsetHeight)
            );

            layers.forEach((layer) => {
                const speed = Number(layer.dataset.speed);
                layer.style.transform = `translate3d(0, ${-distance * speed}px, 0)`;
            });
        }

        window.addEventListener("scroll", handleScroll, { passive: true });
        handleScroll();

        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);

    return (
        <>
            {/* FULL-WIDTH PARALLAX LANDING PAGE */}
            <section className="parallax">
                <div className="layer" data-speed="0.05" />
                <div className="layer" data-speed="0.12" />
                <div className="layer" data-speed="0.30" />
                <div className="layer" data-speed="0.40" />
                <div className="layer" data-speed="0.50" />

                <div className="landing-content">
                    <p className="eyebrow">
                        A LITTLE HOLIDAY SURPRISE · 2026
                    </p>

                    <h1>
                        I wanted to spread a little
                        <br />
                        holiday magic.
                    </h1>

                </div>

                <a href="#summary" className="scroll-prompt">
                    <span>SCROLL TO LEARN MORE!</span>
                    <span className="scroll-arrow">↓</span>
                </a>
            </section>

            {/* MAIN CONTENT COLUMN */}
            <main className="page">
                {/* INTRODUCTION */}
                <section className="summary-section" id="summary">
                    <p className="eyebrow">A NOTE BEFORE YOU WATCH  ✳</p>

                    <h2>hello, hello!</h2>

                    <p className="summary">
                        I decided to make holiday cookies for all my friends.
                        The video below is the process. Expect the cookies
                        and a card in the next day or so!
                    </p>
                    <h2>lmk when you are free tmro so i can drop it off!</h2>

                    <p className="dedication">
                        Made with a lot of love and even more procrastination lol... ⋆｡°✩
                    </p>
                </section>

                {/* VIDEO */}
                <section className="video-section" id="video">
                    <p className="eyebrow">01 — A recap to see my process </p>

                    <h2>it&apos;s like 2 minutes i swear im funny</h2>

                    <div className="video-container">
                        <iframe
                            src="https://www.youtube.com/embed/4RfMSHC7_as"
                            title="Holiday cookie box vlog (2026)"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                        />
                    </div>

                </section>

                {/* GUESTBOOK */}
                <section className="guestbook-section" id="guestbook">
                    <p className="eyebrow">02 — THE GUESTBOOK</p>

                    <h2>leave a little something hehe</h2>

                    <p className="guestbook-intro">
                        A thought, a memory, or absolutely anything. (tell me u liked my video)
                        I&apos;d love to hear from you!! YOU CAN&apos;T DELETE SO PLEASE BE MINDFUL!!!
                    </p>

                    <form className="guestbook-form" onSubmit={handleSubmit}>
                        <input
                            type="text"
                            placeholder="Your name (or stay anonymous)"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            maxLength={50}
                        />

                        <textarea
                            placeholder="Write something..."
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            rows={4}
                            maxLength={1000}
                            required
                        />

                        <button type="submit" disabled={submitting}>
                            {submitting ? "sending..." : "leave a note ♡"}
                        </button>

                        {error && <p className="error-message">{error}</p>}
                    </form>

                    <div className="comments-section">
                        <h3>little things people have said</h3>

                        {loading ? (
                            <p>Loading notes...</p>
                        ) : comments.length === 0 ? (
                            <p>Be the first to leave a little note! ♡</p>
                        ) : (
                            <div className="comments-list">
                                {comments.map((item) => (
                                    <div className="comment-card" key={item.id}>
                                        <p className="comment-text">{item.comment}</p>
                                        <p className="comment-author">— {item.name}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </section>

                {/* FOOTER */}
                <footer className="footer">
                    <p>Made with love, always. ♡</p>
                    <p>2026 · THE END (FOR NOW)</p>
                </footer>
            </main>
        </>
    );
}