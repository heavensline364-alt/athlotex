import React, { useCallback, useEffect, useState } from 'react';
import { Copy, Trash2, Upload } from 'lucide-react';
import { Pagination } from '../../components/Pagination';
import { apiRequest } from '../../lib/api';
import type { HomepageContent, MediaAsset, PaginationMeta, WebsiteSettings } from '../../types';

export const AdminCmsTab: React.FC<{
  homepage: HomepageContent;
  onSave: (next: HomepageContent) => Promise<void>;
  showToast: (msg: string, type?: 'info' | 'error') => void;
}> = ({ homepage, onSave, showToast }) => {
  const [draft, setDraft] = useState<HomepageContent>(() => ({
    ...homepage,
    apparelCampaign: homepage.apparelCampaign || {
      kickerEn: '01 · APPAREL CAMPAIGN FILM',
      kickerAr: '01 · حملة الملابس الرياضية',
      headlineEn: 'ENGINEERED FOR YOUR EVERY MOVE.',
      headlineAr: 'مصممة لكل حركة في يومك.',
      descriptionEn: '',
      descriptionAr: '',
      ctaEn: 'EXPLORE APPAREL',
      ctaAr: 'استكشف الملابس',
      ctaLink: '/apparel',
      videoUrl: '/assets/aistudio/clear_video_32c9c1bd.mp4',
      posterImageUrl: '',
    },
    supplementCampaign: homepage.supplementCampaign || {
      kickerEn: '02 · SPORTS NUTRITION DIVISION',
      kickerAr: '02 · قسم التغذية الرياضية',
      headlineEn: 'FUEL YOUR PERFORMANCE.',
      headlineAr: 'زوّد أداءك بالطاقة النقية.',
      descriptionEn: '',
      descriptionAr: '',
      ctaEn: 'EXPLORE SUPPLEMENTS',
      ctaAr: 'استكشف المكملات',
      ctaLink: '/supplements',
      videoUrl: '/assets/aistudio/clean_cropped_1080p_e94bbb72.mp4',
      posterImageUrl: '',
    },
  }));
  const [uploading, setUploading] = useState(false);

  const uploadMediaField = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'heroImage' | 'apparelVideo' | 'supplementVideo' | 'storyImage'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', `CMS ${field}`);
      const res = await apiRequest<{ asset: { url: string } }>('/api/admin/media/upload', {
        method: 'POST',
        body: fd,
      });
      if (field === 'heroImage') {
        setDraft({
          ...draft,
          hero: { ...draft.hero, heroImageUrl: res.asset.url, posterImageUrl: res.asset.url },
        });
      } else if (field === 'apparelVideo') {
        setDraft({
          ...draft,
          apparelCampaign: { ...draft.apparelCampaign!, videoUrl: res.asset.url },
        });
      } else if (field === 'supplementVideo') {
        setDraft({
          ...draft,
          supplementCampaign: { ...draft.supplementCampaign!, videoUrl: res.asset.url },
        });
      } else {
        setDraft({ ...draft, story: { ...draft.story, imageUrl: res.asset.url } });
      }
      showToast('Media uploaded to homepage draft. Click Save Homepage Content to publish.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-8 text-xs">
      {/* Hero Campaign Image & Text */}
      <div className="bg-white border border-zinc-200 p-6 space-y-5">
        <h3 className="text-sm font-bold uppercase tracking-wider text-[#111113]">
          Hero Campaign Image & Editorial Headline
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold mb-1">Hero Headline (EN)</label>
            <input
              type="text"
              value={draft.hero.headlineEn}
              onChange={(e) =>
                setDraft({ ...draft, hero: { ...draft.hero, headlineEn: e.target.value } })
              }
              className="w-full px-3 py-2 border border-zinc-300"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Hero Headline (AR)</label>
            <input
              type="text"
              dir="rtl"
              value={draft.hero.headlineAr}
              onChange={(e) =>
                setDraft({ ...draft, hero: { ...draft.hero, headlineAr: e.target.value } })
              }
              className="w-full px-3 py-2 border border-zinc-300"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Hero Subtitle (EN)</label>
            <textarea
              rows={2}
              value={draft.hero.subtitleEn}
              onChange={(e) =>
                setDraft({ ...draft, hero: { ...draft.hero, subtitleEn: e.target.value } })
              }
              className="w-full px-3 py-2 border border-zinc-300"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Hero Subtitle (AR)</label>
            <textarea
              rows={2}
              dir="rtl"
              value={draft.hero.subtitleAr}
              onChange={(e) =>
                setDraft({ ...draft, hero: { ...draft.hero, subtitleAr: e.target.value } })
              }
              className="w-full px-3 py-2 border border-zinc-300"
            />
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-zinc-200">
          <label className="block font-semibold">Hero Campaign Image URL</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={draft.hero.heroImageUrl || draft.hero.posterImageUrl || ''}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  hero: {
                    ...draft.hero,
                    heroImageUrl: e.target.value,
                    posterImageUrl: e.target.value,
                  },
                })
              }
              className="flex-1 px-3 py-2 border border-zinc-300 font-mono"
            />
            <label className="px-3 py-2 border border-zinc-300 bg-zinc-50 cursor-pointer inline-flex items-center gap-1 hover:border-[#111113]">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? '...' : 'Replace Hero Image'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => uploadMediaField(e, 'heroImage')}
              />
            </label>
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-2">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={draft.promoBanner.enabled}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  promoBanner: { ...draft.promoBanner, enabled: e.target.checked },
                })
              }
            />
            <span>Enable Top Announcement Bar</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Promo Banner (EN)"
            value={draft.promoBanner.textEn}
            onChange={(e) =>
              setDraft({
                ...draft,
                promoBanner: { ...draft.promoBanner, textEn: e.target.value },
              })
            }
            className="px-3 py-2 border border-zinc-300"
          />
          <input
            type="text"
            dir="rtl"
            placeholder="Promo Banner (AR)"
            value={draft.promoBanner.textAr}
            onChange={(e) =>
              setDraft({
                ...draft,
                promoBanner: { ...draft.promoBanner, textAr: e.target.value },
              })
            }
            className="px-3 py-2 border border-zinc-300"
          />
        </div>
      </div>

      {/* Apparel & Supplement Video Campaign Sections */}
      <div className="bg-white border border-zinc-200 p-6 space-y-5">
        <h3 className="text-sm font-bold uppercase tracking-wider text-[#111113]">
          Homepage Promotional Video Sections
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Apparel Campaign Video */}
          <div className="p-4 border border-zinc-200 bg-[#FAFAFA] space-y-3">
            <p className="font-bold uppercase tracking-wider text-[#111113]">
              01 · Apparel Campaign Section
            </p>
            <div>
              <label className="block font-semibold mb-1">Headline (EN)</label>
              <input
                type="text"
                value={draft.apparelCampaign?.headlineEn || ''}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    apparelCampaign: { ...draft.apparelCampaign!, headlineEn: e.target.value },
                  })
                }
                className="w-full px-3 py-2 border border-zinc-300 bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Apparel Video URL</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={draft.apparelCampaign?.videoUrl || ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      apparelCampaign: { ...draft.apparelCampaign!, videoUrl: e.target.value },
                    })
                  }
                  className="flex-1 px-3 py-2 border border-zinc-300 bg-white font-mono"
                />
                <label className="px-3 py-2 border border-zinc-300 bg-white cursor-pointer inline-flex items-center gap-1">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Replace</span>
                  <input
                    type="file"
                    accept="video/mp4,video/webm"
                    className="hidden"
                    onChange={(e) => uploadMediaField(e, 'apparelVideo')}
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Supplement Campaign Video */}
          <div className="p-4 border border-zinc-200 bg-[#FAFAFA] space-y-3">
            <p className="font-bold uppercase tracking-wider text-[#111113]">
              02 · Supplements Campaign Section
            </p>
            <div>
              <label className="block font-semibold mb-1">Headline (EN)</label>
              <input
                type="text"
                value={draft.supplementCampaign?.headlineEn || ''}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    supplementCampaign: {
                      ...draft.supplementCampaign!,
                      headlineEn: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 border border-zinc-300 bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Supplements Video URL</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={draft.supplementCampaign?.videoUrl || ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      supplementCampaign: {
                        ...draft.supplementCampaign!,
                        videoUrl: e.target.value,
                      },
                    })
                  }
                  className="flex-1 px-3 py-2 border border-zinc-300 bg-white font-mono"
                />
                <label className="px-3 py-2 border border-zinc-300 bg-white cursor-pointer inline-flex items-center gap-1">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Replace</span>
                  <input
                    type="file"
                    accept="video/mp4,video/webm"
                    className="hidden"
                    onChange={(e) => uploadMediaField(e, 'supplementVideo')}
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Brand Story */}
      <div className="bg-white border border-zinc-200 p-6 space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-[#111113]">
          Brand Story & Footer Copy
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Story Title (EN)"
            value={draft.story.titleEn}
            onChange={(e) =>
              setDraft({ ...draft, story: { ...draft.story, titleEn: e.target.value } })
            }
            className="px-3 py-2 border border-zinc-300"
          />
          <input
            type="text"
            dir="rtl"
            placeholder="Story Title (AR)"
            value={draft.story.titleAr}
            onChange={(e) =>
              setDraft({ ...draft, story: { ...draft.story, titleAr: e.target.value } })
            }
            className="px-3 py-2 border border-zinc-300"
          />
          <textarea
            rows={3}
            placeholder="Story Body (EN)"
            value={draft.story.bodyEn}
            onChange={(e) =>
              setDraft({ ...draft, story: { ...draft.story, bodyEn: e.target.value } })
            }
            className="px-3 py-2 border border-zinc-300"
          />
          <textarea
            rows={3}
            dir="rtl"
            placeholder="Story Body (AR)"
            value={draft.story.bodyAr}
            onChange={(e) =>
              setDraft({ ...draft, story: { ...draft.story, bodyAr: e.target.value } })
            }
            className="px-3 py-2 border border-zinc-300"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => onSave(draft)}
          className="px-6 py-3 bg-[#111113] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#9B1C31]"
        >
          Save Homepage Content
        </button>
      </div>
    </div>
  );
};

export const AdminMediaLibraryTab: React.FC<{
  media: { assets: MediaAsset[]; cloudinaryConfigured: boolean };
  onRefresh: () => Promise<void>;
  showToast: (msg: string, type?: 'info' | 'error') => void;
}> = ({ media, onRefresh, showToast }) => {
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', file.name);
      await apiRequest('/api/admin/media/upload', { method: 'POST', body: fd });
      showToast('File uploaded to Media Library.');
      await onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6 text-xs">
      <div className="bg-white border border-zinc-200 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#111113]">
            ATHLOTEX Media Library
          </h3>
          <p className="text-zinc-500 mt-1">
            Storage provider:{' '}
            <strong>
              {media.cloudinaryConfigured
                ? 'Cloudinary Connected'
                : 'Local Server Storage (/uploads) — Set CLOUDINARY_* env vars for cloud CDN'}
            </strong>
          </p>
        </div>

        <label className="px-5 py-2.5 bg-[#111113] text-white font-bold uppercase tracking-wider cursor-pointer inline-flex items-center gap-2 hover:bg-[#9B1C31]">
          <Upload className="w-4 h-4" />
          <span>{uploading ? 'Uploading...' : 'Upload Image or Video'}</span>
          <input
            type="file"
            accept="image/*,video/mp4,video/webm"
            className="hidden"
            onChange={handleUpload}
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {media.assets.map((asset) => (
          <div key={asset.id} className="bg-white border border-zinc-200 overflow-hidden">
            <div className="aspect-square bg-zinc-100">
              {asset.media_type === 'video' ? (
                <video src={asset.url} controls className="w-full h-full object-cover" />
              ) : (
                <img src={asset.url} alt={asset.title} className="w-full h-full object-cover" />
              )}
            </div>
            <div className="p-3 space-y-2">
              <p className="font-semibold text-[#111113] truncate">{asset.title}</p>
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(asset.url);
                    showToast('URL copied to clipboard.');
                  }}
                  className="px-2.5 py-1 border border-zinc-300 inline-flex items-center gap-1 hover:border-[#111113]"
                >
                  <Copy className="w-3 h-3" /> Copy URL
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await apiRequest(`/api/admin/media/${asset.id}`, { method: 'DELETE' });
                    await onRefresh();
                  }}
                  className="p-1.5 text-zinc-400 hover:text-[#9B1C31]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AdminSettingsTab: React.FC<{
  settings: WebsiteSettings;
  onSave: (next: WebsiteSettings) => Promise<void>;
}> = ({ settings, onSave }) => {
  const [draft, setDraft] = useState<WebsiteSettings>(settings);
  const [messages, setMessages] = useState<
    Array<{
      id: number;
      name: string;
      email: string;
      phone: string;
      subject: string;
      message: string;
      created_at: string;
    }>
  >([]);
  const [msgPage, setMsgPage] = useState(1);
  const [msgPagination, setMsgPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const loadMessages = useCallback(async () => {
    try {
      const res = await apiRequest<{
        messages: typeof messages;
        pagination: PaginationMeta;
      }>(`/api/admin/messages?page=${msgPage}&limit=10`);
      setMessages(res.messages);
      if (res.pagination) setMsgPagination(res.pagination);
    } catch {
      // ignore
    }
  }, [msgPage]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  return (
    <div className="space-y-8 text-xs">
      <div className="bg-white border border-zinc-200 p-6 space-y-5">
        <h3 className="text-sm font-bold uppercase tracking-wider text-[#111113]">
          Website, Doha Contact & Payment Settings
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold mb-1">WhatsApp Number</label>
            <input
              type="text"
              value={draft.whatsappNumber}
              onChange={(e) => setDraft({ ...draft, whatsappNumber: e.target.value })}
              className="w-full px-3 py-2 border border-zinc-300"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">WhatsApp URL</label>
            <input
              type="text"
              value={draft.whatsappLink}
              onChange={(e) => setDraft({ ...draft, whatsappLink: e.target.value })}
              className="w-full px-3 py-2 border border-zinc-300"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Instagram URL</label>
            <input
              type="text"
              value={draft.instagramUrl}
              onChange={(e) => setDraft({ ...draft, instagramUrl: e.target.value })}
              className="w-full px-3 py-2 border border-zinc-300"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Facebook URL</label>
            <input
              type="text"
              value={draft.facebookUrl}
              onChange={(e) => setDraft({ ...draft, facebookUrl: e.target.value })}
              className="w-full px-3 py-2 border border-zinc-300"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Shipping Fee (QAR)</label>
            <input
              type="number"
              value={draft.shippingFeeQar}
              onChange={(e) => setDraft({ ...draft, shippingFeeQar: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-zinc-300 tabular-nums"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Free Shipping Threshold (QAR)</label>
            <input
              type="number"
              value={draft.freeShippingThresholdQar}
              onChange={(e) =>
                setDraft({ ...draft, freeShippingThresholdQar: Number(e.target.value) })
              }
              className="w-full px-3 py-2 border border-zinc-300 tabular-nums"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-semibold mb-1">Gym Partnership Hero Image URL</label>
            <input
              type="text"
              value={draft.gymHeroImageUrl || ''}
              onChange={(e) => setDraft({ ...draft, gymHeroImageUrl: e.target.value })}
              className="w-full px-3 py-2 border border-zinc-300 font-mono"
            />
          </div>
        </div>

        <div className="pt-3 border-t border-zinc-200 space-y-3">
          <p className="font-bold uppercase tracking-wider">Enabled Payment Methods</p>
          <div className="flex flex-wrap gap-6">
            {(['apple_pay', 'visa', 'mastercard', 'cod'] as const).map((pm) => (
              <label key={pm} className="flex items-center gap-2 uppercase font-mono">
                <input
                  type="checkbox"
                  checked={draft.paymentMethods[pm]}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      paymentMethods: { ...draft.paymentMethods, [pm]: e.target.checked },
                    })
                  }
                />
                <span>{pm.replace('_', ' ')}</span>
              </label>
            ))}
          </div>

          <label className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              checked={draft.storeAvailable}
              onChange={(e) => setDraft({ ...draft, storeAvailable: e.target.checked })}
            />
            <span>Storefront Checkout Active (uncheck to pause orders temporarily)</span>
          </label>
        </div>

        <button
          type="button"
          onClick={() => onSave(draft)}
          className="px-6 py-3 bg-[#111113] text-white font-bold uppercase tracking-widest hover:bg-[#9B1C31]"
        >
          Save Website Settings
        </button>
      </div>

      <div className="bg-white border border-zinc-200 p-6">
        <h3 className="text-sm font-bold uppercase tracking-wider text-[#111113] mb-4">
          Contact Form Inquiries ({msgPagination.total})
        </h3>
        {messages.length === 0 ? (
          <p className="text-zinc-500">No contact inquiries yet.</p>
        ) : (
          <>
            <div className="divide-y divide-zinc-100">
              {messages.map((m) => (
                <div key={m.id} className="py-3 space-y-1">
                  <div className="flex justify-between">
                    <strong>
                      {m.name} ({m.email})
                    </strong>
                    <span className="text-zinc-400">{m.created_at}</span>
                  </div>
                  <p className="font-semibold text-zinc-700">{m.subject}</p>
                  <p className="text-zinc-600">{m.message}</p>
                </div>
              ))}
            </div>
            <Pagination pagination={msgPagination} onPageChange={(p) => setMsgPage(p)} />
          </>
        )}
      </div>
    </div>
  );
};
