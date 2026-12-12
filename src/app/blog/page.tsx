import Link from 'next/link';
import Footer from '../footer';
import { getPosts } from '../lib/strapi';

export const metadata = {
  title: 'Blog — The Password Generator',
  description:
    'Security tips, password best practices, and cybersecurity insights. Long-form guides on passphrases, 2FA, breach response, and more.',
  alternates: { canonical: '/blog' },
  openGraph: {
    title: 'Blog — The Password Generator',
    description:
      'Long-form guides on password security, passphrases, 2FA, and breach response.',
    url: 'https://thepasswordgenerator.com/blog',
    type: 'website',
  },
};

export default async function BlogPage() {
  const blogPosts = await getPosts();
  return (
    <main className="min-h-screen">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-16 pb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl text-neutral-900 dark:text-neutral-50">
          Security Blog
        </h1>
        <p className="mt-4 text-neutral-600 dark:text-neutral-300 text-lg max-w-2xl mx-auto">
          Tips, guides, and insights for better password security.
        </p>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogPosts.map((post) => (
            <Link href={`/blog/${post.slug}`} key={post.slug}>
              <article className="h-full flex flex-col panel overflow-hidden hover:border-neutral-400 dark:hover:border-neutral-600">
                <div className="aspect-video w-full bg-neutral-100 dark:bg-neutral-800">
                  {post.image && (
                    // eslint-disable-next-line @next/next/no-img-element -- remote host not in next.config images
                    <img
                      src={post.image.medium}
                      srcSet={`${post.image.small} 500w, ${post.image.medium} 750w, ${post.image.large} 1000w`}
                      sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                      alt={post.image.alt}
                      width={post.image.width}
                      height={post.image.height}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div className="flex-grow p-6 pb-0">
                  <h2 className="text-xl font-semibold text-neutral-900 dark:text-white mb-3 line-clamp-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                    {post.title}
                  </h2>
                  <p className="text-neutral-600 dark:text-neutral-300 text-sm mb-4 line-clamp-3">{post.excerpt}</p>
                </div>
                <div className="mt-auto p-6 pt-4">
                  <div className="flex justify-between items-center">
                    <time className="text-xs text-neutral-500 dark:text-neutral-400">
                      {new Date(post.date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </time>
                    <span className="text-xs text-emerald-600 dark:text-emerald-400">{post.readTime}</span>
                  </div>
                </div>
              </article>
            </Link>
          ))}
        </div>
      </section>

      <Footer />
    </main>
  );
}