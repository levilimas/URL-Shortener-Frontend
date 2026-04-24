import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts';
import {
  Link2, Copy, Check, Trash2, ExternalLink, TrendingUp, MousePointerClick, Globe,
} from 'lucide-react';
import { urlService } from '@/services/url.service';
import type { Url } from '@/types';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const schema = z.object({
  originalUrl: z.string().url('URL inválida'),
  title: z.string().optional(),
  customCode: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

function StatCard({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-white/5 bg-white/3 p-5">
      <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-purple-500/10">
        <Icon className="h-4 w-4 text-purple-400" />
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="text-sm text-zinc-500">{label}</p>
    </div>
  );
}

function UrlRow({ url, onDelete }: { url: Url; onDelete: (id: string) => void }) {
  const [copied, setCopied] = useState(false);
  const shortUrl = `${window.location.origin}/${url.shortCode}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex items-center justify-between gap-4 rounded-xl border border-white/5 bg-white/3 p-4 transition-colors hover:border-white/10 hover:bg-white/5"
    >
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-white">
          {url.title || url.originalUrl}
        </p>
        <a
          href={shortUrl}
          target="_blank"
          rel="noreferrer"
          className="text-xs text-purple-400 hover:text-purple-300"
        >
          {shortUrl}
        </a>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <span className="hidden text-sm text-zinc-500 sm:block">
          {url.clicks} cliques
        </span>
        <button onClick={handleCopy} className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/8 hover:text-white">
          {copied ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
        </button>
        <a href={url.originalUrl} target="_blank" rel="noreferrer" className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/8 hover:text-white">
          <ExternalLink className="h-4 w-4" />
        </a>
        <button onClick={() => onDelete(url.id)} className="rounded-lg p-2 text-zinc-400 transition hover:bg-red-500/10 hover:text-red-400">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </motion.div>
  );
}

export function Dashboard() {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const [urls, setUrls] = useState<Url[]>([]);
  const [fetching, setFetching] = useState(true);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (!isLoading && !isAuthenticated) navigate('/login');
  }, [isAuthenticated, isLoading, navigate]);

  useEffect(() => {
    if (isAuthenticated) {
      urlService.list().then(setUrls).finally(() => setFetching(false));
    }
  }, [isAuthenticated]);

  const onSubmit = async (data: FormData) => {
    const url = await urlService.create(data);
    setUrls((prev) => [url, ...prev]);
    reset();
  };

  const handleDelete = async (id: string) => {
    await urlService.delete(id);
    setUrls((prev) => prev.filter((u) => u.id !== id));
  };

  const totalClicks = urls.reduce((acc, u) => acc + u.clicks, 0);

  const chartData = urls.slice(0, 8).map((u) => ({
    name: u.shortCode,
    cliques: u.clicks,
  }));

  if (isLoading || fetching) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090b]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-purple-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090b] pt-24">
      <div className="mx-auto max-w-5xl px-4 pb-16 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="mb-8 text-2xl font-bold text-white">Dashboard</h1>

          {/* Stats */}
          <div className="mb-8 grid gap-4 sm:grid-cols-3">
            <StatCard icon={Link2} label="Links criados" value={urls.length} />
            <StatCard icon={MousePointerClick} label="Total de cliques" value={totalClicks} />
            <StatCard icon={TrendingUp} label="Links ativos" value={urls.filter((u) => u.isActive).length} />
          </div>

          {/* Chart */}
          {chartData.length > 0 && (
            <div className="mb-8 rounded-xl border border-white/5 bg-white/3 p-6">
              <h2 className="mb-4 font-semibold text-white flex items-center gap-2">
                <Globe className="h-4 w-4 text-purple-400" /> Cliques por link
              </h2>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                  <XAxis dataKey="name" tick={{ fill: '#71717a', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#71717a', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: '#18181b', border: '1px solid #27272a', borderRadius: 8, color: '#fafafa' }}
                    cursor={{ fill: 'rgba(168,85,247,0.05)' }}
                  />
                  <Bar dataKey="cliques" fill="url(#gradient)" radius={[4, 4, 0, 0]} />
                  <defs>
                    <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#a855f7" />
                      <stop offset="100%" stopColor="#3b82f6" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* New URL form */}
          <div className="mb-6 rounded-xl border border-white/5 bg-white/3 p-6">
            <h2 className="mb-4 font-semibold text-white">Novo link</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3 sm:flex-row">
              <div className="flex-1">
                <input
                  {...register('originalUrl')}
                  placeholder="https://..."
                  className="h-11 w-full rounded-lg border border-white/10 bg-white/5 px-4 text-white placeholder-zinc-500 outline-none transition focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20"
                />
                {errors.originalUrl && <p className="mt-1 text-xs text-red-400">{errors.originalUrl.message}</p>}
              </div>
              <input
                {...register('title')}
                placeholder="Título (opcional)"
                className="h-11 rounded-lg border border-white/10 bg-white/5 px-4 text-white placeholder-zinc-500 outline-none transition focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 sm:w-44"
              />
              <input
                {...register('customCode')}
                placeholder="Código custom"
                className="h-11 rounded-lg border border-white/10 bg-white/5 px-4 text-white placeholder-zinc-500 outline-none transition focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 sm:w-40"
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="h-11 shrink-0 rounded-lg bg-gradient-to-r from-purple-500 to-blue-500 px-6 font-medium text-white transition hover:opacity-90 disabled:opacity-50"
              >
                {isSubmitting ? '...' : 'Criar'}
              </button>
            </form>
          </div>

          {/* URL list */}
          <div className="space-y-3">
            {urls.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/10 py-16 text-center text-zinc-500">
                Nenhum link criado ainda. Comece acima!
              </div>
            ) : (
              urls.map((url) => (
                <UrlRow key={url.id} url={url} onDelete={handleDelete} />
              ))
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
