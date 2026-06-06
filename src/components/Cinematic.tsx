import { motion } from 'motion/react';

export default function Cinematic() {
  return (
    <section className="relative h-[70vh] md:h-screen w-full flex items-center justify-center overflow-hidden bg-black">
      {/* Background Video */}
      <div className="absolute inset-0 z-0">
        <video
          src="https://res.cloudinary.com/dpxoxrnrd/video/upload/v1779475077/d_f_a_c_c_mp__qnbe8j.mp4"
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover brightness-50"
        />
        {/* Animated Overlay for smoke effect */}
        <motion.div 
          className="absolute inset-0 bg-black/45"
          animate={{ opacity: [0.4, 0.6, 0.4] }}
          transition={{ duration: 4, repeat: Infinity }}
        />
      </div>
    </section>
  );
}
