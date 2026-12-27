import {useEffect, useRef, useState} from 'react';
import {Link} from 'react-router';

import {ProductsRail} from '~/components/ProductsRail';
import {useLocalizedHref} from '~/lib/localizedLink';
import {useTranslate} from '~/lib/useTranslate';

/**
 * "Watch & shop" on the product page: short vertical clips from the shop's
 * socials, each one a link to the collection it shows. Sits between the
 * product rails and the "Loved by our customers" band, and reuses the
 * product rails' scroller (ProductsRail) so it swipes and pages the same way.
 *
 * The clips are free stock footage from Pexels (free for commercial use, no
 * attribution needed), uploaded to Shopify Files and served from Shopify's
 * video CDN in 720p; the poster is Shopify's preview frame. They are mood
 * clips only — never presented as our team or our customers.
 *
 * Nothing is downloaded until the section is ~300px from the viewport — not
 * even the posters — and a clip only plays while at least half of it is on
 * screen. With reduced motion the posters stay still.
 */
const MEDIA: Record<string, {src: string; poster: string}> = {
  'travis-staff-pick': {
    src: 'https://cdn.shopify.com/videos/c/vp/3d1604b6faba46478404f2271beb91e6/3d1604b6faba46478404f2271beb91e6.HD-720p-1.6Mbps-103127326.mp4',
    poster: 'https://cdn.shopify.com/s/files/1/1081/4613/1276/files/preview_images/3d1604b6faba46478404f2271beb91e6.thumbnail.0000000000.jpg?width=404',
  },
  'essentials-cream': {
    src: 'https://cdn.shopify.com/videos/c/vp/8cd940693e0047dc86aed622e0f727d8/8cd940693e0047dc86aed622e0f727d8.HD-720p-1.6Mbps-103127323.mp4',
    poster: 'https://cdn.shopify.com/s/files/1/1081/4613/1276/files/preview_images/8cd940693e0047dc86aed622e0f727d8.thumbnail.0000000000.jpg?width=404',
  },
  'sneaker-rotation': {
    src: 'https://cdn.shopify.com/videos/c/vp/80d45c0ad657447bb84f506fbed5b423/80d45c0ad657447bb84f506fbed5b423.HD-720p-1.6Mbps-103127461.mp4',
    poster: 'https://cdn.shopify.com/s/files/1/1081/4613/1276/files/preview_images/80d45c0ad657447bb84f506fbed5b423.thumbnail.0000000000.jpg?width=404',
  },
  'essentials-duo': {
    src: 'https://cdn.shopify.com/videos/c/vp/8aaa8f3afb754fae969b671aa0614593/8aaa8f3afb754fae969b671aa0614593.HD-720p-1.6Mbps-103127324.mp4',
    poster: 'https://cdn.shopify.com/s/files/1/1081/4613/1276/files/preview_images/8aaa8f3afb754fae969b671aa0614593.thumbnail.0000000000.jpg?width=404',
  },
  'orders-on-the-way': {
    src: 'https://cdn.shopify.com/videos/c/vp/9a0b7799fc754aa2bad1ea34d2acc31a/9a0b7799fc754aa2bad1ea34d2acc31a.HD-720p-1.6Mbps-103127327.mp4',
    poster: 'https://cdn.shopify.com/s/files/1/1081/4613/1276/files/preview_images/9a0b7799fc754aa2bad1ea34d2acc31a.thumbnail.0000000000.jpg?width=404',
  },
};

const VIDEOS: Array<{id: string; label: string; to: string}> = [
  {
    id: 'travis-staff-pick',
    label: 'Travis Scott',
    to: '/collections/travis-scott',
  },
  {id: 'essentials-cream', label: 'Essentials', to: '/collections/essentials'},
  {id: 'sneaker-rotation', label: 'Sneakers', to: '/collections/sneakers'},
  {id: 'essentials-duo', label: 'Essentials', to: '/collections/essentials'},
  {id: 'orders-on-the-way', label: 'Sneakers', to: '/collections/sneakers'},
];

/**
 * OFF (owner, 27 Dec 2026): Google flagged Outfit Rush for misrepresentation,
 * so the TikTok / social clips are off on every store. Set to `true` to bring
 * the clips back on the product page.
 */
export const SHOP_VIDEOS_ENABLED: boolean = false;

export function ShopVideos() {
  const t = useTranslate();
  const sectionRef = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || near) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      {rootMargin: '300px 0px'},
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [near]);

  return (
    <section
      ref={sectionRef}
      className="pdp-rail shop-videos"
      aria-label={t('Watch & shop')}
    >
      <div className="pdp-rail-head">
        <div>
          <h2>{t('Watch & shop')}</h2>
          <p>{t('Straight from our feed')}</p>
        </div>
      </div>
      <ProductsRail>
        {VIDEOS.map((video) => (
          <div className="products-carousel-item shop-video-item" key={video.id}>
            <ShopVideoCard
              id={video.id}
              label={t(video.label)}
              to={video.to}
              armed={near}
            />
          </div>
        ))}
      </ProductsRail>
    </section>
  );
}

function ShopVideoCard({
  id,
  label,
  to,
  armed,
}: {
  id: string;
  label: string;
  to: string;
  armed: boolean;
}) {
  const t = useTranslate();
  const localize = useLocalizedHref();
  const ref = useRef<HTMLVideoElement>(null);

  // Play only while at least half the clip is on screen.
  useEffect(() => {
    const video = ref.current;
    if (!video || !armed) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void video.play().catch(() => {});
        else video.pause();
      },
      {threshold: 0.5},
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [armed]);

  return (
    <Link className="shop-video" to={localize(to)} prefetch="intent">
      <video
        ref={ref}
        className="shop-video-media"
        src={armed ? MEDIA[id]?.src : undefined}
        poster={armed ? MEDIA[id]?.poster : undefined}
        muted
        loop
        playsInline
        preload={armed ? 'metadata' : 'none'}
        aria-hidden="true"
        tabIndex={-1}
      />
      <span className="shop-video-scrim" aria-hidden="true" />
      <span className="shop-video-copy">
        <strong>{label}</strong>
        <span>
          {t('Shop the collection')} <span aria-hidden="true">→</span>
        </span>
      </span>
    </Link>
  );
}
