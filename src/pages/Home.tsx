import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link2, Copy, Check, Zap, Shield, BarChart3, Globe } from 'lucide-react';
import { urlService } from '@/services/url.service';
import type { Url } from '@/types';

const schema = z.object({
  url: z.string().url({ message: 'Digite uma URL válida (ex: https://exemplo.com)' }),
});

type FormData = z.infer<typeof schema>;

const features = [
  { icon: Zap, title: 'Instantâneo', desc: 'Links prontos em menos de 1 segundo' },
  { icon: BarChart3, title: 'Analytics', desc: 'Acompanhe cliques, países e dispositivos' },
  { icon: Shield, title: 'Seguro', desc: 'Senha e limite de cliques opcionais' },
  { icon: Globe, title: 'Custom links', desc: 'Escolha seu próprio código curto' },
];

export function Home() {
  const [result, setResult] = useState<Url | null>(null);
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async ({ url }: FormData) => {
    setIsLoading(true);
    try {
      const shortened = await urlService.shortenPublic(url);
      setResult(shortened);
    } catch {
      // silently fail for now
    } finally {
      setIsLoading(false);
    }
  };

  const shortUrl = result
    ? `${window.location.origin}/${result.shortCode}`
    : '';

  const handleCopy = () => {
    navigator.clipboard.writeText(shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#09090b]">
      {/* Glow background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-purple-500/10 blur-[120px]" />
        <div className="absolute top-1/3 -left-20 h-[400px] w-[400px] rounded-full bg-blue-500/8 blur-[100px]" />
      </div>

      <div className="relative mx-auto max-w-4xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-purple-500/20 bg-purple-500/10 px-4 py-1.5 text-sm text-purple-300"
          >
            <Zap className="h-3.5 w-3.5" />
            Links mais curtos. Resultados maiores.
          </motion.div>

          <h1 className="mb-4 text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
            <span className="text-white">Encurte. </span>
            <span className="bg-gradient-to-r from-purple-400 via-fuchsia-400 to-blue-400 bg-clip-text text-transparent">
              Compartilhe.
            </span>
            <br />
            <span className="text-white">Acompanhe.</span>
          </h1>

          <p className="mx-auto mb-12 max-w-xl text-lg text-zinc-400">
            Transforme URLs longas em links poderosos com analytics em tempo real,
            proteção por senha e domínios personalizados.
          </p>
        </motion.div>

        {/* Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Link2 className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-500" />
                <input
                  {...register('url')}
                  type="text"
                  placeholder="Cole sua URL longa aqui..."
                  className="h-14 w-full rounded-xl border border-white/10 bg-white/5 pl-12 pr-4 text-white placeholder-zinc-500 outline-none backdrop-blur transition-all focus:border-purple-500/50 focus:bg-white/8 focus:ring-2 focus:ring-purple-500/20"
                />
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="h-14 shrink-0 rounded-xl bg-gradient-to-r from-purple-500 to-blue-500 px-8 font-semibold text-white transition-all hover:opacity-90 hover:shadow-lg hover:shadow-purple-500/25 disabled:opacity-50 active:scale-95"
              >
                {isLoading ? 'Encurtando...' : 'Encurtar'}
              </button>
            </div>
            {errors.url && (
              <p className="mt-2 text-sm text-red-400">{errors.url.message}</p>
            )}
          </form>

          {/* Result */}
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3 }}
                className="mt-4 flex items-center justify-between gap-4 rounded-xl border border-purple-500/20 bg-purple-500/5 px-5 py-4"
              >
                <div>
                  <p className="text-xs text-zinc-500">Seu link curto</p>
                  <a
                    href={shortUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-lg font-semibold text-purple-400 hover:text-purple-300 hover:underline"
                  >
                    {shortUrl}
                  </a>
                </div>
                <button
                  onClick={handleCopy}
                  className="flex shrink-0 items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-zinc-300 transition-all hover:bg-white/10"
                >
                  {copied ? (
                    <><Check className="h-4 w-4 text-green-400" /> Copiado!</>
                  ) : (
                    <><Copy className="h-4 w-4" /> Copiar</>
                  )}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-24 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {features.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="group rounded-xl border border-white/5 bg-white/3 p-5 transition-all hover:border-purple-500/20 hover:bg-white/5"
            >
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500/20 to-blue-500/20">
                <Icon className="h-5 w-5 text-purple-400" />
              </div>
              <h3 className="mb-1 font-semibold text-white">{title}</h3>
              <p className="text-sm text-zinc-500">{desc}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
