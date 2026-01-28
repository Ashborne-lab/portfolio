'use client';

import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState, useRef } from 'react';
import { Linkedin, Github, Mail, Send, CheckCircle, AlertCircle, Loader2, ArrowUp } from 'lucide-react';
import emailjs from '@emailjs/browser';

// ⚠️ IMPORTANT: Replace these with your EmailJS credentials from https://www.emailjs.com/
// 1. Sign up at emailjs.com (free: 200 emails/month)
// 2. Create an email service (e.g., connect your Gmail)
// 3. Create an email template with variables: {{from_name}}, {{from_email}}, {{message}}
// 4. Get your Service ID, Template ID, and Public Key from the dashboard
const EMAILJS_SERVICE_ID = 'service_e3fwzew';  // Replace with your service ID
const EMAILJS_TEMPLATE_ID = 'template_nwrcqvg'; // Replace with your template ID
const EMAILJS_PUBLIC_KEY = '0Su9nSX9GpX6bxDuy';   // Replace with your public key

const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

type ContactFormData = z.infer<typeof contactSchema>;

const socialLinks = [
  {
    name: 'LinkedIn',
    icon: Linkedin,
    href: 'https://www.linkedin.com/in/shivam-kumar4213',
    color: 'hover:bg-blue-600/20 hover:border-blue-500 hover:text-blue-400',
    glowColor: 'hover:shadow-[0_0_20px_rgba(59,130,246,0.5)]',
  },
  {
    name: 'GitHub',
    icon: Github,
    href: 'https://github.com/Ashborne-lab',
    color: 'hover:bg-white/10 hover:border-white/50 hover:text-white',
    glowColor: 'hover:shadow-[0_0_20px_rgba(255,255,255,0.3)]',
  },
  {
    name: 'Email',
    icon: Mail,
    href: 'mailto:kumarshivam42712@gmail.com',
    color: 'hover:bg-cyber-cyan/20 hover:border-cyber-cyan hover:text-cyber-cyan',
    glowColor: 'hover:shadow-[0_0_20px_rgba(0,255,209,0.5)]',
  },
];

interface ConnectStationProps {
  onScrollToTop?: () => void;
}

export default function ConnectStation({ onScrollToTop }: ConnectStationProps) {
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const formRef = useRef<HTMLFormElement>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactFormData) => {
    setSubmitStatus('loading');

    try {
      // Send email using EmailJS
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          from_name: data.name,
          from_email: data.email,
          message: data.message,
          to_name: 'Shivam Kumar',
        },
        EMAILJS_PUBLIC_KEY
      );

      setSubmitStatus('success');
      reset();

      // Reset success status after 3 seconds
      setTimeout(() => setSubmitStatus('idle'), 3000);
    } catch (error) {
      console.error('EmailJS Error:', error);
      setSubmitStatus('error');
      setErrorMessage('Failed to send message. Please try again or email directly.');
      setTimeout(() => setSubmitStatus('idle'), 3000);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      viewport={{ once: true }}
      className="w-full max-w-4xl mx-auto"
    >
      {/* Header */}
      <div className="text-center mb-12">
        <motion.div
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          transition={{ type: 'spring', delay: 0.2 }}
          viewport={{ once: true }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full 
            bg-cyber-cyan/10 border border-cyber-cyan/30 mb-6"
        >
          <span className="w-2 h-2 rounded-full bg-cyber-cyan animate-pulse" />
          <span className="text-cyber-cyan font-mono text-sm">CONNECT STATION ONLINE</span>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          viewport={{ once: true }}
          className="text-4xl font-bold text-white mb-4"
        >
          Let's <span className="text-gradient">Connect</span>
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          viewport={{ once: true }}
          className="text-white/60 max-w-md mx-auto"
        >
          Ready to collaborate on something amazing? Send a transmission and I'll get back to you soon.
        </motion.p>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5 }}
        viewport={{ once: true }}
        className="glass-strong rounded-2xl p-8 gradient-border"
      >
        <div className="grid md:grid-cols-2 gap-8">
          {/* Left Side - Social Links */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-cyber-purple" />
              Quick Links
            </h3>

            <div className="space-y-4">
              {socialLinks.map((link, index) => (
                <motion.a
                  key={link.name}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + index * 0.1 }}
                  viewport={{ once: true }}
                  whileHover={{ scale: 1.02, x: 5 }}
                  className={`
                    flex items-center gap-4 p-4 rounded-xl
                    bg-cyber-dark/50 border border-white/10
                    transition-all duration-300 group
                    ${link.color} ${link.glowColor}
                  `}
                >
                  <div className="w-12 h-12 rounded-lg bg-white/5 flex items-center justify-center
                    group-hover:bg-transparent transition-colors">
                    <link.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-medium text-white">{link.name}</p>
                    <p className="text-sm text-white/40">Connect with me</p>
                  </div>
                </motion.a>
              ))}
            </div>

            {/* Decorative element */}
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ delay: 1 }}
              viewport={{ once: true }}
              className="mt-8 p-4 rounded-lg bg-cyber-dark/30 border border-cyber-cyan/10"
            >
              <p className="text-xs font-mono text-white/40">
                <span className="text-cyber-cyan">$</span> whoami
                <br />
                <span className="text-cyber-purple">→</span> Shivam Kumar | AI Engineer
                <br />
                <span className="text-cyber-cyan">$</span> location
                <br />
                <span className="text-cyber-purple">→</span> Jaipur, India 🇮🇳
              </p>
            </motion.div>
          </div>

          {/* Right Side - Contact Form */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-cyber-cyan" />
              Send Message
            </h3>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Name Input */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                viewport={{ once: true }}
              >
                <label className="block text-sm text-white/60 mb-2 font-mono">
                  &gt; NAME
                </label>
                <input
                  {...register('name')}
                  type="text"
                  placeholder="Enter your name"
                  className={`
                    w-full px-4 py-3 rounded-lg bg-cyber-dark/50 
                    border transition-all duration-300 outline-none
                    text-white placeholder-white/30 font-mono
                    ${errors.name
                      ? 'border-red-500/50 focus:border-red-500'
                      : 'border-white/10 focus:border-cyber-cyan/50'
                    }
                    focus:shadow-[0_0_15px_rgba(0,255,209,0.2)]
                  `}
                />
                {errors.name && (
                  <p className="text-red-400 text-xs mt-1 font-mono">{errors.name.message}</p>
                )}
              </motion.div>

              {/* Email Input */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                viewport={{ once: true }}
              >
                <label className="block text-sm text-white/60 mb-2 font-mono">
                  &gt; EMAIL
                </label>
                <input
                  {...register('email')}
                  type="email"
                  placeholder="your@email.com"
                  className={`
                    w-full px-4 py-3 rounded-lg bg-cyber-dark/50 
                    border transition-all duration-300 outline-none
                    text-white placeholder-white/30 font-mono
                    ${errors.email
                      ? 'border-red-500/50 focus:border-red-500'
                      : 'border-white/10 focus:border-cyber-cyan/50'
                    }
                    focus:shadow-[0_0_15px_rgba(0,255,209,0.2)]
                  `}
                />
                {errors.email && (
                  <p className="text-red-400 text-xs mt-1 font-mono">{errors.email.message}</p>
                )}
              </motion.div>

              {/* Message Input */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 }}
                viewport={{ once: true }}
              >
                <label className="block text-sm text-white/60 mb-2 font-mono">
                  &gt; MESSAGE
                </label>
                <textarea
                  {...register('message')}
                  rows={4}
                  placeholder="Your message..."
                  className={`
                    w-full px-4 py-3 rounded-lg bg-cyber-dark/50 
                    border transition-all duration-300 outline-none resize-none
                    text-white placeholder-white/30 font-mono
                    ${errors.message
                      ? 'border-red-500/50 focus:border-red-500'
                      : 'border-white/10 focus:border-cyber-cyan/50'
                    }
                    focus:shadow-[0_0_15px_rgba(0,255,209,0.2)]
                  `}
                />
                {errors.message && (
                  <p className="text-red-400 text-xs mt-1 font-mono">{errors.message.message}</p>
                )}
              </motion.div>

              {/* Submit Button */}
              <motion.button
                type="submit"
                disabled={submitStatus === 'loading'}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 1 }}
                viewport={{ once: true }}
                whileHover={{ scale: submitStatus === 'loading' ? 1 : 1.02 }}
                whileTap={{ scale: submitStatus === 'loading' ? 1 : 0.98 }}
                className={`
                  w-full py-4 rounded-lg font-mono font-semibold
                  flex items-center justify-center gap-2
                  transition-all duration-300 relative overflow-hidden
                  ${submitStatus === 'success'
                    ? 'bg-green-500/20 border-green-500 text-green-400'
                    : submitStatus === 'error'
                      ? 'bg-red-500/20 border-red-500 text-red-400'
                      : 'bg-cyber-cyan/10 border-cyber-cyan text-cyber-cyan hover:bg-cyber-cyan/20'
                  }
                  border
                  ${submitStatus === 'loading' ? 'cursor-not-allowed' : 'cursor-pointer'}
                `}
              >
                {/* Scanning line effect */}
                {submitStatus !== 'loading' && submitStatus !== 'success' && (
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-cyber-cyan/20 to-transparent"
                    initial={{ x: '-100%' }}
                    whileHover={{ x: '100%' }}
                    transition={{ duration: 0.6 }}
                  />
                )}

                {submitStatus === 'loading' && (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    TRANSMITTING...
                  </>
                )}
                {submitStatus === 'success' && (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    MESSAGE SENT
                  </>
                )}
                {submitStatus === 'error' && (
                  <>
                    <AlertCircle className="w-5 h-5" />
                    TRANSMISSION FAILED
                  </>
                )}
                {submitStatus === 'idle' && (
                  <>
                    <Send className="w-5 h-5" />
                    TRANSMIT MESSAGE
                  </>
                )}
              </motion.button>
            </form>
          </div>
        </div>
      </motion.div>

      {/* Footer */}
      <motion.footer
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        viewport={{ once: true }}
        className="mt-12 text-center"
      >
        <div className="flex items-center justify-center gap-4 text-xs font-mono text-white/40 mb-6">
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            System Online
          </span>
          <span className="text-white/20">|</span>
          <span>Jaipur, IN</span>
          <span className="text-white/20">|</span>
          <span>Shivam Kumar © 2026</span>
        </div>

        {/* Back to top button */}
        {onScrollToTop && (
          <motion.button
            onClick={onScrollToTop}
            whileHover={{ scale: 1.1, y: -2 }}
            whileTap={{ scale: 0.95 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full
              bg-white/5 border border-white/10 text-white/50
              hover:border-cyber-cyan/30 hover:text-cyber-cyan
              transition-all duration-300"
          >
            <ArrowUp className="w-4 h-4" />
            <span className="text-xs font-mono">Back to Desktop</span>
          </motion.button>
        )}
      </motion.footer>
    </motion.div>
  );
}
