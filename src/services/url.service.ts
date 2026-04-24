import api from './api';
import type { CreateUrlDto, Url, UrlAnalytics } from '@/types';

export const urlService = {
  async shortenPublic(originalUrl: string): Promise<Url> {
    const { data } = await api.post<Url>('/shorten', { originalUrl });
    return data;
  },

  async create(dto: CreateUrlDto): Promise<Url> {
    const { data } = await api.post<Url>('/urls', dto);
    return data;
  },

  async list(): Promise<Url[]> {
    const { data } = await api.get<Url[]>('/urls');
    return data;
  },

  async update(id: string, dto: Partial<CreateUrlDto>): Promise<Url> {
    const { data } = await api.put<Url>(`/urls/${id}`, dto);
    return data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/urls/${id}`);
  },

  async getAnalytics(id: string): Promise<UrlAnalytics> {
    const { data } = await api.get<UrlAnalytics>(`/urls/${id}/analytics`);
    return data;
  },
};
