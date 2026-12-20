"use client";

import React, { useState, useEffect } from "react";
import { Star, Quote, ChevronLeft, ChevronRight } from "lucide-react";
import { reviewsApi, ReviewItem } from "@/services/api";
import ScrollReveal from "@/components/common/ScrollReveal";

interface FormattedReview {
  id: string;
  name: string;
  role: string;
  image: string | null;
  text: string;
  rating: number;
}

interface ReviewStudentShape {
  name?: string;
  profileImage?: string;
  image?: string;
}

interface ReviewBatchShape {
  name?: string;
  course?: {
    title?: string;
  };
}

export default function TestimonialsSection() {
  const [apiReviews, setApiReviews] = useState<FormattedReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    let isMounted = true;
    const fetchReviews = async () => {
      try {
        const res = await reviewsApi.getAllReviews();
        if (
          isMounted &&
          (res.statusCode === 200 || res.statusCode === 201) &&
          Array.isArray(res.data)
        ) {
          const formattedReviews: FormattedReview[] = res.data
            .filter((r: ReviewItem) => Boolean(r?.comment))
            .map((r: ReviewItem) => {
              const student = r.student as ReviewStudentShape | undefined;
              const batch = r.batch as ReviewBatchShape | undefined;
              return {
                id: r.id,
                name: student?.name || "Student",
                role: batch?.name || batch?.course?.title || "BIM Student",
                image: student?.profileImage || student?.image || null,
                text: r.comment,
                rating: Number(r.rating) || 5,
              };
            });
          setApiReviews(formattedReviews);
        }
      } catch (e) {
        console.error(e);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchReviews();
    return () => {
      isMounted = false;
    };
  }, []);

  const showCarouselControls = apiReviews.length > 3;

  const visibleReviews = showCarouselControls
    ? [0, 1, 2].map((offset) => apiReviews[(currentIndex + offset) % apiReviews.length])
    : apiReviews;

  const handlePrev = () => {
    if (apiReviews.length === 0) return;
    setCurrentIndex((prev) => (prev === 0 ? apiReviews.length - 1 : prev - 1));
  };

  const handleNext = () => {
    if (apiReviews.length === 0) return;
    setCurrentIndex((prev) => (prev === apiReviews.length - 1 ? 0 : prev + 1));
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#06182c] via-[#082343] to-[#0a2c53] py-20 lg:py-28 text-white font-sans border-b border-[#143d6b]">
      {/* Subtle Geometric Pattern Overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <svg
          className="w-full h-full object-cover"
          viewBox="0 0 1440 650"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern id="testPattern" width="60" height="60" patternUnits="userSpaceOnUse">
              <polygon points="30,0 60,15 60,45 30,60 0,45 0,15" stroke="#38BDF8" strokeWidth="0.5" fill="none" opacity="0.3" />
            </pattern>
          </defs>
          <rect width="1440" height="650" fill="url(#testPattern)" />
        </svg>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 relative z-10 space-y-12">
        {/* Section Header */}
        <ScrollReveal direction="up" duration={500} className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 backdrop-blur-md text-sky-200 text-xs font-semibold tracking-wider uppercase">
            <span className="w-2 h-2 rounded-full bg-sky-400" />
            <span>Client & Student Feedback</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-[40px] font-black text-white tracking-tight">
            Our Testimonials
          </h2>
          <p className="text-sm sm:text-base text-slate-300 font-normal">
            Real feedback from practicing architects, civil engineers, and BIM modelers who trained with our mentors.
          </p>
        </ScrollReveal>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-4 sm:px-6">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="bg-white/10 border border-white/10 rounded-2xl p-6 sm:p-7 h-56 animate-pulse"
              />
            ))}
          </div>
        ) : visibleReviews.length === 0 ? (
          <div className="text-center py-10 px-4 rounded-2xl bg-white/5 border border-white/10 max-w-xl mx-auto">
            <p className="text-sm sm:text-base text-slate-300">
              No student feedback available yet.
            </p>
          </div>
        ) : (
          <div className="relative">
            {showCarouselControls && (
              <>
                <button
                  onClick={handlePrev}
                  className="absolute -left-2 sm:-left-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white text-slate-800 shadow-xl flex items-center justify-center hover:bg-slate-100 hover:scale-105 transition-all cursor-pointer border border-slate-200"
                  aria-label="Previous testimonial"
                >
                  <ChevronLeft className="w-5 h-5 text-[#0B2B56]" />
                </button>

                <button
                  onClick={handleNext}
                  className="absolute -right-2 sm:-right-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white text-slate-800 shadow-xl flex items-center justify-center hover:bg-slate-100 hover:scale-105 transition-all cursor-pointer border border-slate-200"
                  aria-label="Next testimonial"
                >
                  <ChevronRight className="w-5 h-5 text-[#0B2B56]" />
                </button>
              </>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-4 sm:px-6">
              {visibleReviews.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl p-6 sm:p-7 text-slate-800 shadow-2xl border border-slate-100 flex flex-col justify-between space-y-6 hover:-translate-y-1 transition-transform duration-300 relative group"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < item.rating
                                ? "fill-amber-400 text-amber-400"
                                : "fill-slate-200 text-slate-200"
                            }`}
                          />
                        ))}
                      </div>
                      <Quote className="w-6 h-6 text-sky-200 group-hover:text-sky-400 transition-colors" />
                    </div>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                      &ldquo;{item.text}&rdquo;
                    </p>
                  </div>

                  <div className="flex items-center gap-3.5 pt-5 border-t border-slate-100">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-11 h-11 rounded-full object-cover ring-2 ring-sky-100"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-[#0B2B56] text-white font-black text-sm flex items-center justify-center ring-2 ring-sky-100 shrink-0">
                        {item.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h4 className="text-sm font-black text-[#0B2B56] truncate">
                        {item.name}
                      </h4>
                      <p className="text-xs font-semibold text-slate-500 truncate">
                        {item.role}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
