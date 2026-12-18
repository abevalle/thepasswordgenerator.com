"use client"

import NullWebNav from './NullWebNav'

export default function Nav() {
  return (
    <NullWebNav
      theme={{
        brand: 'Password Generator',
        brandUrl: '/',
        primaryColor: 'currentColor',
        bgClass: 'bg-neutral-50 dark:bg-neutral-950',
        textClass: 'text-neutral-600 dark:text-neutral-300',
        activeClass: 'text-neutral-900 dark:text-white underline underline-offset-8 decoration-2 decoration-emerald-600',
      }}
      navLinks={[
        { label: 'Home', href: '/' },
        { label: 'Passphrase', href: '/passphrase-generator' },
        { label: 'Blog', href: '/blog' },
        { label: 'FAQ', href: '/faq' },
        { label: 'About', href: '/about' },
      ]}
    />
  )
}
