"use client"

import Link from 'next/link'
import { SIBLING_TOOLS } from './NullWebNav'

const CURRENT_BRAND = 'Password Generator'

export default function Footer() {
  const siblings = SIBLING_TOOLS.filter((t) => t.name !== CURRENT_BRAND)

  return (
    <footer className="mt-12 border-t border-neutral-200 dark:border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* More Tools grid */}
        <h2 className="text-sm font-semibold text-neutral-900 dark:text-white mb-3">
          More NullWeb.net Tools
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-3">
          {siblings.map((tool) => (
            <a
              key={tool.url}
              href={tool.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group"
            >
              <div className="text-sm font-medium text-neutral-900 dark:text-white group-hover:underline">{tool.name}</div>
              <div className="text-xs text-neutral-500 dark:text-neutral-400">{tool.description}</div>
            </a>
          ))}
        </div>

        {/* Legal links */}
        <div className="mt-8 pt-6 border-t border-neutral-200 dark:border-neutral-700">
          <div className="flex flex-wrap justify-center gap-6 text-sm">
            <Link href="/passphrase-generator" className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white">
              Passphrase Generator
            </Link>
            <Link href="/faq" className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white">
              FAQ
            </Link>
            <Link href="/privacy" className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white">
              Privacy
            </Link>
            <Link href="/terms" className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white">
              Terms
            </Link>
            <Link href="/about" className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white">
              About
            </Link>
            <Link href="/blog" className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white">
              Blog
            </Link>
          </div>

          <div className="mt-6 flex flex-col items-center text-sm text-neutral-600 dark:text-neutral-400">
            <p>
              &copy; {new Date().getFullYear()}{' '}
              The Password Generator
            </p>
            <p className="mt-1">
              Made by{' '}
              <a
                href="https://abevalle.com"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-neutral-900 dark:hover:text-white"
              >
                abevalle
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
