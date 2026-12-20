import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { library } from '../lib/library';
import { SITE } from '../config/site';

export async function GET(context: APIContext) {
  const {posts} = await library();

  return rss({
    title: SITE.fullTitle,
    description: SITE.description,
    site: context.site ?? SITE.url,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.pubDate,
      description: post.data.description,
      link: `/posts/${post.id}/`,
    })),
    customData: '<language>zh-cn</language>',
  });
}
