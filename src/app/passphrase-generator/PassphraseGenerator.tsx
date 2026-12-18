"use client"

import React, { useCallback, useEffect, useState } from 'react'
import ReactGA from 'react-ga4'
import Toast from '../Toast'
import { EFF_LARGE_WORDLIST } from '../lib/effWordlist'

if (!ReactGA.isInitialized) {
    ReactGA.initialize('G-4HNF0DRJMG')
}

// Uniform random integer in [0, max) from the browser's cryptographically
// secure source. Rejection sampling avoids modulo bias.
const secureRandomInt = (max: number): number => {
    if (max <= 0) return 0
    const limit = Math.floor(0x100000000 / max) * max
    const buf = new Uint32Array(1)
    let x: number
    do {
        crypto.getRandomValues(buf)
        x = buf[0]
    } while (x >= limit)
    return x % max
}

const LIST_SIZE = EFF_LARGE_WORDLIST.length
const BITS_PER_WORD = Math.log2(LIST_SIZE)
const SYMBOLS = '!@#$%&*?'
const MIN_WORDS = 3
const MAX_WORDS = 12

type Caps = 'lower' | 'title' | 'random'

type Opts = {
    wordCount: number
    separator: string
    caps: Caps
    addNumber: boolean
    addSymbol: boolean
}

const SEPARATORS = [
    { value: '-', label: '-' },
    { value: ' ', label: 'space' },
    { value: '.', label: '.' },
    { value: '_', label: '_' },
    { value: '', label: 'none' },
]

const CAPS: { value: Caps; label: string }[] = [
    { value: 'lower', label: 'lower' },
    { value: 'title', label: 'Title' },
    { value: 'random', label: 'Random' },
]

const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1)

function generate(opts: Opts): string {
    const words: string[] = []
    for (let i = 0; i < opts.wordCount; i++) {
        let w = EFF_LARGE_WORDLIST[secureRandomInt(LIST_SIZE)]
        if (opts.caps === 'title') w = cap(w)
        if (opts.caps === 'random' && secureRandomInt(2) === 1) w = w.toUpperCase()
        words.push(w)
    }
    // Extras go on the end of a randomly chosen word, so their position is
    // part of the randomness too.
    if (opts.addNumber) {
        const i = secureRandomInt(words.length)
        words[i] = words[i] + secureRandomInt(10).toString()
    }
    if (opts.addSymbol) {
        const i = secureRandomInt(words.length)
        words[i] = words[i] + SYMBOLS[secureRandomInt(SYMBOLS.length)]
    }
    return words.join(opts.separator)
}

// Entropy of the generation process (not of the string), so it holds even
// if an attacker knows every setting on this page.
function entropyBits(opts: Opts): number {
    let bits = opts.wordCount * BITS_PER_WORD
    if (opts.caps === 'random') bits += opts.wordCount
    if (opts.addNumber) bits += Math.log2(10) + Math.log2(opts.wordCount)
    if (opts.addSymbol) bits += Math.log2(SYMBOLS.length) + Math.log2(opts.wordCount)
    return bits
}

// Average time to guess at 100 billion guesses per second.
function crackTime(bits: number): string {
    const seconds = Math.pow(2, bits - 1) / 1e11
    const minute = 60, hour = 3600, day = 86400, year = 31557600
    if (seconds < 1) return 'under a second'
    if (seconds < minute) return `about ${Math.round(seconds)} seconds`
    if (seconds < hour) return `about ${Math.round(seconds / minute)} minutes`
    if (seconds < day) return `about ${Math.round(seconds / hour)} hours`
    if (seconds < year) return `about ${Math.round(seconds / day)} days`
    const years = seconds / year
    if (years < 1e3) return `about ${Math.round(years).toLocaleString('en-US')} years`
    if (years < 1e6) return `about ${Math.round(years / 1e3).toLocaleString('en-US')} thousand years`
    if (years < 1e9) return `about ${Math.round(years / 1e6).toLocaleString('en-US')} million years`
    if (years < 1e12) return `about ${Math.round(years / 1e9).toLocaleString('en-US')} billion years`
    return 'more than a trillion years'
}

function rating(bits: number): { label: string; className: string } {
    if (bits < 50) return { label: 'Weak for anything important', className: 'text-red-700 dark:text-red-400' }
    if (bits < 64) return { label: 'Fine for rate-limited online logins', className: 'text-amber-700 dark:text-amber-400' }
    if (bits < 77) return { label: 'Strong', className: 'text-emerald-700 dark:text-emerald-400' }
    return { label: 'Very strong', className: 'text-emerald-700 dark:text-emerald-400' }
}

export default function PassphraseGenerator() {
    const [opts, setOpts] = useState<Opts>({
        wordCount: 5,
        separator: '-',
        caps: 'title',
        addNumber: false,
        addSymbol: false,
    })
    const [passphrase, setPassphrase] = useState('')
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

    const regenerate = useCallback(() => {
        setPassphrase(generate(opts))
        ReactGA.event({
            category: 'User',
            action: 'Generated Passphrase',
            label: `Words: ${opts.wordCount}`,
        })
    }, [opts])

    useEffect(() => {
        regenerate()
    }, [regenerate])

    const copy = () => {
        navigator.clipboard.writeText(passphrase)
        setToast({ message: 'Passphrase copied to clipboard!', type: 'success' })
        ReactGA.event({ category: 'User', action: 'Copied Passphrase' })
    }

    const setWords = (n: number) =>
        setOpts({ ...opts, wordCount: Math.min(MAX_WORDS, Math.max(MIN_WORDS, n || MIN_WORDS)) })

    const bits = entropyBits(opts)
    const r = rating(bits)

    return (
        <div className="flex justify-center relative">
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
            <div className="panel w-full max-w-xl p-5 sm:p-6">
                <div className="flex flex-col sm:flex-row gap-2 mb-3">
                    <input
                        type="text"
                        value={passphrase}
                        readOnly
                        aria-label="Generated passphrase"
                        className="font-mono py-3 px-3 block w-full text-lg text-neutral-900 dark:text-neutral-50 bg-neutral-50 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-700 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <button type="button" onClick={copy} className="btn-secondary whitespace-nowrap px-5">
                        Copy
                    </button>
                </div>

                <p className="text-sm mb-6" aria-live="polite">
                    <span className={`font-medium ${r.className}`}>{r.label}</span>
                    <span className="text-neutral-600 dark:text-neutral-400">
                        {' '}· about {Math.floor(bits)} bits · {passphrase.length} characters · {crackTime(bits)} to guess on average at 100 billion guesses a second
                    </span>
                </p>

                <div className="space-y-5">
                    <div>
                        <label htmlFor="wordCount" className="w-full block text-neutral-700 dark:text-neutral-200 mb-2">
                            Number of words: <span className="text-emerald-700 dark:text-emerald-400 font-mono">{opts.wordCount}</span>
                        </label>
                        <div className="flex items-center">
                            <input
                                id="wordCount"
                                type="number"
                                min={MIN_WORDS}
                                max={MAX_WORDS}
                                value={opts.wordCount}
                                onChange={(e) => setWords(parseInt(e.target.value))}
                                className="w-1/4 text-neutral-900 dark:text-white bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded mr-2 px-2 py-1"
                            />
                            <input
                                type="range"
                                min={MIN_WORDS}
                                max={MAX_WORDS}
                                value={opts.wordCount}
                                aria-label="Number of words"
                                onChange={(e) => setWords(+e.target.value)}
                                className="h-1 w-full cursor-pointer appearance-none rounded bg-neutral-200 dark:bg-neutral-700 accent-emerald-600"
                            />
                        </div>
                    </div>

                    <div>
                        <span className="w-full block text-neutral-700 dark:text-neutral-200 mb-2">Separator</span>
                        <div className="seg flex-wrap">
                            {SEPARATORS.map((s) => (
                                <button
                                    key={s.label}
                                    type="button"
                                    onClick={() => setOpts({ ...opts, separator: s.value })}
                                    aria-pressed={opts.separator === s.value}
                                >
                                    {s.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <span className="w-full block text-neutral-700 dark:text-neutral-200 mb-2">Capitals</span>
                        <div className="seg flex-wrap">
                            {CAPS.map((c) => (
                                <button
                                    key={c.value}
                                    type="button"
                                    onClick={() => setOpts({ ...opts, caps: c.value })}
                                    aria-pressed={opts.caps === c.value}
                                >
                                    {c.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <label className="relative flex items-center cursor-pointer py-1.5">
                        <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={opts.addNumber}
                            onChange={(e) => setOpts({ ...opts, addNumber: e.target.checked })}
                        />
                        <div className="switch"></div>
                        <span className="ml-3 text-sm text-neutral-700 dark:text-neutral-300">Add a number (for sites that require one)</span>
                    </label>
                    <label className="relative flex items-center cursor-pointer py-1.5">
                        <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={opts.addSymbol}
                            onChange={(e) => setOpts({ ...opts, addSymbol: e.target.checked })}
                        />
                        <div className="switch"></div>
                        <span className="ml-3 text-sm text-neutral-700 dark:text-neutral-300">Add a symbol (for sites that require one)</span>
                    </label>
                </div>

                <button type="button" onClick={regenerate} className="btn-primary w-full mt-6 py-3">
                    Generate new passphrase
                </button>
                <p className="mt-3 text-xs text-neutral-500 dark:text-neutral-400">
                    Made on your device with your browser&apos;s secure random generator. Nothing is sent anywhere.
                </p>
            </div>
        </div>
    )
}
